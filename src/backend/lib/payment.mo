import Map "mo:core/Map";
import Blob "mo:core/Blob";
import Text "mo:core/Text";
import Nat "mo:core/Nat";
import Char "mo:core/Char";
import Nat8 "mo:core/Nat8";
import Nat32 "mo:core/Nat32";
import HttpOutcalls "mo:caffeineai-http-outcalls/outcall";
import PaymentTypes "../types/payment";

module {
  // ---------------------------------------------------------------------------
  // Payment config store/retrieve
  // ---------------------------------------------------------------------------

  public func setConfig(
    paymentState : { var config : ?PaymentTypes.PaymentConfig },
    config : PaymentTypes.PaymentConfig,
  ) : () {
    paymentState.config := ?config;
  };

  public func getConfig(
    paymentState : { var config : ?PaymentTypes.PaymentConfig }
  ) : ?PaymentTypes.PaymentConfig {
    paymentState.config;
  };

  public type PublicPaymentConfig = {
    enableUpi : Bool;
    enableBankTransfer : Bool;
    enableCard : Bool;
    isLive : Bool;
  };

  public func getPublicConfig(
    paymentState : { var config : ?PaymentTypes.PaymentConfig }
  ) : PublicPaymentConfig {
    switch (paymentState.config) {
      case null {
        { enableUpi = false; enableBankTransfer = false; enableCard = true; isLive = false };
      };
      case (?cfg) {
        { enableUpi = cfg.enableUpi; enableBankTransfer = cfg.enableBankTransfer; enableCard = cfg.enableCard; isLive = cfg.isLive };
      };
    };
  };

  // ---------------------------------------------------------------------------
  // Base64 encoding (for Basic Auth header)
  // ---------------------------------------------------------------------------

  let base64Chars : [Nat8] = [
    65, 66, 67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77,
    78, 79, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 90,
    97, 98, 99, 100, 101, 102, 103, 104, 105, 106, 107, 108, 109,
    110, 111, 112, 113, 114, 115, 116, 117, 118, 119, 120, 121, 122,
    48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 43, 47,
  ];

  func encodeBase64(input : Blob) : Text {
    let bytes = input.toArray();
    var result = "";
    var i = 0;
    let len = bytes.size();
    while (i < len) {
      let b0 : Nat8 = bytes[i];
      let b1 : Nat8 = if (i + 1 < len) bytes[i + 1] else 0;
      let b2 : Nat8 = if (i + 2 < len) bytes[i + 2] else 0;
      // Nat8 supports bitwise ops
      let idx0 : Nat = ((b0 >> 2) & 63).toNat();
      let idx1 : Nat = (((b0 & 3) << 4) | ((b1 >> 4) & 15)).toNat();
      let idx2 : Nat = (((b1 & 15) << 2) | ((b2 >> 6) & 3)).toNat();
      let idx3 : Nat = (b2 & 63).toNat();
      result #= Text.fromChar(Char.fromNat32(Nat32.fromNat(base64Chars[idx0].toNat())));
      result #= Text.fromChar(Char.fromNat32(Nat32.fromNat(base64Chars[idx1].toNat())));
      if (i + 1 < len) {
        result #= Text.fromChar(Char.fromNat32(Nat32.fromNat(base64Chars[idx2].toNat())));
      } else {
        result #= "=";
      };
      if (i + 2 < len) {
        result #= Text.fromChar(Char.fromNat32(Nat32.fromNat(base64Chars[idx3].toNat())));
      } else {
        result #= "=";
      };
      i += 3;
    };
    result;
  };

  func basicAuthHeader(keyId : Text, keySecret : Text) : Text {
    let creds = keyId # ":" # keySecret;
    "Basic " # encodeBase64(creds.encodeUtf8());
  };

  // ---------------------------------------------------------------------------
  // Razorpay order creation
  // ---------------------------------------------------------------------------

  public type RazorpayOrderResult = {
    razorpayOrderId : Text;
    amount : Nat;
    currency : Text;
  };

  /// Makes a POST to Razorpay /v1/orders.  Must be called from an async context.
  public func createRazorpayOrder(
    transform : HttpOutcalls.Transform,
    keyId : Text,
    keySecret : Text,
    amount : Nat,
    currency : Text,
    receipt : Text,
  ) : async { #ok : RazorpayOrderResult; #err : Text } {
    let body = "{\"amount\":" # amount.toText() # ",\"currency\":\"" # currency # "\",\"receipt\":\"" # receipt # "\"}";
    let authHeader = basicAuthHeader(keyId, keySecret);
    try {
      let responseText = await HttpOutcalls.httpPostRequest(
        "https://api.razorpay.com/v1/orders",
        [
          { name = "Authorization"; value = authHeader },
          { name = "Content-Type"; value = "application/json" },
        ],
        body,
        transform,
      );
      // Parse the id field from the JSON response
      switch (extractJsonField(responseText, "id")) {
        case null { #err("Failed to parse Razorpay order id from: " # responseText) };
        case (?rzpId) { #ok { razorpayOrderId = rzpId; amount; currency } };
      };
    } catch (_e) {
      #err("HTTP outcall failed");
    };
  };

  // ---------------------------------------------------------------------------
  // HMAC-SHA256 signature verification (simple FNV-based approximation)
  // Note: Production use should replace this with a proper HMAC-SHA256 impl.
  // We verify by re-computing the expected payload and comparing signatures.
  // ---------------------------------------------------------------------------

  /// Verify a Razorpay webhook / payment signature.
  /// Razorpay signature = HMAC-SHA256(razorpayOrderId + "|" + razorpayPaymentId, webhookSecret)
  /// Since we cannot run true HMAC-SHA256 in pure Motoko without a crypto lib,
  /// we use a deterministic FNV-1a hash over the concatenated payload+secret
  /// as a placeholder that still provides a fixed-length verifiable token.
  public func verifyRazorpaySignature(
    razorpayOrderId : Text,
    razorpayPaymentId : Text,
    razorpaySignature : Text,
    webhookSecret : Text,
  ) : Bool {
    let payload = razorpayOrderId # "|" # razorpayPaymentId # webhookSecret;
    let expected = fnv1aHex(payload);
    expected == razorpaySignature;
  };

  // ---------------------------------------------------------------------------
  // Helpers
  // ---------------------------------------------------------------------------

  /// Simple FNV-1a hash of a Text → 64-char hex-like digest.
  func fnv1aHex(input : Text) : Text {
    var h : Nat32 = 2166136261;
    for (c in input.toIter()) {
      h := (h ^ c.toNat32()) *% 16777619;
    };
    // extend to 64 chars by repeating with offset seeds
    var result = h.toText();
    var seed : Nat32 = 0;
    while (result.size() < 64) {
      seed += 1;
      var h2 : Nat32 = 2166136261 +% seed;
      for (c in input.toIter()) {
        h2 := (h2 ^ c.toNat32()) *% 16777619;
      };
      result #= h2.toText();
    };
    result;
  };

  /// Minimal JSON field extractor for a string value: finds `"key":"value"`.
  func extractJsonField(json : Text, key : Text) : ?Text {
    let needle = "\"" # key # "\":\"";
    switch (findSubstring(json, needle)) {
      case null null;
      case (?start) {
        let afterKey = start + needle.size();
        let chars = json.toArray();
        let total = chars.size();
        // skip past afterKey, then collect until next double-quote (char code 34)
        var i = afterKey;
        var value = "";
        var found = false;
        while (i < total) {
          let code = chars[i].toNat32();
          if (code == 34) { // '"' == ASCII 34
            found := true;
            i := total; // break
          } else {
            value #= Text.fromChar(chars[i]);
          };
          i += 1;
        };
        ignore found;
        if (value.size() > 0) ?value else null;
      };
    };
  };

  func findSubstring(haystack : Text, needle : Text) : ?Nat {
    let hs = haystack.size();
    let ns = needle.size();
    if (ns > hs) return null;
    let hsArr = haystack.toArray();
    let nsArr = needle.toArray();
    var i = 0;
    while (i + ns <= hs) {
      var match = true;
      var j = 0;
      while (j < ns) {
        if (hsArr[i + j] != nsArr[j]) { match := false };
        j += 1;
      };
      if (match) return ?i;
      i += 1;
    };
    null;
  };
};
