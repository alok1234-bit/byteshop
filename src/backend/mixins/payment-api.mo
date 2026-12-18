import Runtime "mo:core/Runtime";
import AccessControl "mo:caffeineai-authorization/access-control";
import HttpOutcalls "mo:caffeineai-http-outcalls/outcall";
import PaymentTypes "../types/payment";
import PaymentLib "../lib/payment";

mixin (
  accessControlState : AccessControl.AccessControlState,
  paymentState : { var config : ?PaymentTypes.PaymentConfig },
) {
  /// HTTP transform function required by the outcalls extension.
  public query func transformPaymentResponse(input : HttpOutcalls.TransformationInput) : async HttpOutcalls.TransformationOutput {
    HttpOutcalls.transform(input);
  };

  /// Admin-only: store Razorpay credentials and payment toggles.
  public shared ({ caller }) func setPaymentConfig(
    config : PaymentTypes.PaymentConfig
  ) : async { #ok; #err : Text } {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      return #err "Unauthorized: Only admins can update payment config";
    };
    PaymentLib.setConfig(paymentState, config);
    #ok;
  };

  /// Admin-only: retrieve full payment config including keys.
  public query ({ caller }) func getPaymentConfig() : async ?PaymentTypes.PaymentConfig {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can view payment config");
    };
    PaymentLib.getConfig(paymentState);
  };

  /// Public query: return only the payment method toggles (no keys).
  public query func getPublicPaymentConfig() : async PaymentLib.PublicPaymentConfig {
    PaymentLib.getPublicConfig(paymentState);
  };

  /// Create a Razorpay order via HTTP outcall. Amount in smallest currency unit (paise).
  public shared ({ caller }) func createRazorpayOrder(
    amount : Nat,
    currency : Text,
    orderId : Text,
  ) : async { #ok : PaymentLib.RazorpayOrderResult; #err : Text } {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      return #err "Unauthorized: Must be logged in";
    };
    switch (PaymentLib.getConfig(paymentState)) {
      case null { #err "Payment not configured" };
      case (?cfg) {
        await PaymentLib.createRazorpayOrder(
          transformPaymentResponse,
          cfg.razorpayKeyId,
          cfg.razorpayKeySecret,
          amount,
          currency,
          orderId,
        );
      };
    };
  };

  /// Verify a Razorpay payment signature (HMAC check).
  public query ({ caller }) func verifyRazorpayPayment(
    razorpayOrderId : Text,
    razorpayPaymentId : Text,
    razorpaySignature : Text,
  ) : async { #ok; #err : Text } {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    switch (PaymentLib.getConfig(paymentState)) {
      case null { #err "Payment not configured" };
      case (?cfg) {
        if (PaymentLib.verifyRazorpaySignature(razorpayOrderId, razorpayPaymentId, razorpaySignature, cfg.webhookSecret)) {
          #ok;
        } else {
          #err "Invalid signature";
        };
      };
    };
  };
};
