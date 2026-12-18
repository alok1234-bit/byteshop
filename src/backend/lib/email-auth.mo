import Map "mo:core/Map";
import Time "mo:core/Time";
import Nat32 "mo:core/Nat32";
import Nat "mo:core/Nat";
import Int "mo:core/Int";
import Text "mo:core/Text";
import UserTypes "../types/users";

module {

  // --- Hashing helpers ---

  /// FNV-1a hash over text characters, returns Nat32 as Text.
  func fnv1a(input : Text) : Nat32 {
    input.foldLeft<Nat32>(
      2166136261,
      func(h, c) {
        (h ^ c.toNat32()) *% 16777619;
      },
    );
  };

  /// Hash password with salt using two rounds of FNV-1a.
  public func hashPassword(password : Text, salt : Text) : Text {
    let round1 = fnv1a(salt # password);
    let round2 = fnv1a(round1.toText() # password # salt);
    round2.toText();
  };

  /// Hash OTP with salt.
  public func hashOtp(otp : Text, salt : Text) : Text {
    fnv1a(salt # otp # salt).toText();
  };

  /// Generate a simple salt from email + current time.
  public func generateSalt(email : Text, nowNs : Int) : Text {
    fnv1a(email # nowNs.toText()).toText();
  };

  /// Generate a 6-digit OTP from current time + email.
  public func generateOtp(email : Text, nowNs : Int) : Text {
    let raw = fnv1a(email # nowNs.toText() # email);
    let n : Nat = raw.toNat() % 1000000;
    // Zero-pad to 6 digits
    let s = n.toText();
    let pad = if (s.size() >= 6) { s } else {
      var padded = s;
      var i = s.size();
      while (i < 6) {
        padded := "0" # padded;
        i += 1;
      };
      padded;
    };
    pad;
  };

  // --- Email validation ---

  /// Minimal email format check: must contain exactly one '@' with non-empty parts.
  public func isValidEmail(email : Text) : Bool {
    let parts = email.split(#char '@').toArray();
    if (parts.size() != 2) return false;
    let local = parts[0];
    let domain = parts[1];
    if (local.size() == 0 or domain.size() == 0) return false;
    domain.contains(#char '.');
  };

  /// Normalize email to lowercase.
  public func normalizeEmail(email : Text) : Text {
    email.toLower();
  };

  // --- Rate limit helpers ---

  // 15 minutes in nanoseconds (900_000_000_000)
  // 10 minutes OTP expiry in nanoseconds (600_000_000_000)

  public let MAX_OTP_GEN : Nat = 3;
  public let MAX_LOGIN_ATTEMPTS : Nat = 5;
  public let MAX_VERIFY_ATTEMPTS : Nat = 5;

  /// Check OTP generation rate limit. Returns true if allowed.
  public func canGenerateOtp(otp : ?UserTypes.OtpRecord, nowNs : Int) : Bool {
    switch (otp) {
      case null true;
      case (?rec) {
        // Reset window if older than 15 min
        if (nowNs - rec.lastGeneratedAt > 900_000_000_000) return true;
        rec.generationCount < MAX_OTP_GEN;
      };
    };
  };

  /// Build a fresh OtpRecord.
  public func buildOtpRecord(
    email : Text,
    otpHash : Text,
    generationCount : Nat,
    nowNs : Int,
  ) : UserTypes.OtpRecord {
    {
      email;
      otpHash;
      expiresAt = nowNs + 600_000_000_000; // 10 min
      generationCount;
      lastGeneratedAt = nowNs;
    };
  };

  /// Verify OTP hash and expiry. Returns #ok or descriptive #err.
  public func verifyOtp(
    record : UserTypes.OtpRecord,
    otp : Text,
    salt : Text,
    nowNs : Int,
  ) : { #ok; #err : Text } {
    if (nowNs > record.expiresAt) return #err "OTP has expired";
    if (hashOtp(otp, salt) == record.otpHash) #ok
    else #err "Invalid OTP";
  };

  // --- Signup helpers ---

  /// Create a new EmailCredentials record (unverified).
  public func buildCredentials(
    emailAddress : Text,
    password : Text,
    salt : Text,
    nowNs : Int,
  ) : UserTypes.EmailCredentials {
    {
      emailAddress;
      passwordHash = hashPassword(password, salt);
      salt;
      createdAt = nowNs;
      isVerified = false;
      failedAttempts = 0;
      lockoutUntil = 0;
    };
  };

  /// Check if an account is locked out.
  public func isLockedOut(cred : UserTypes.EmailCredentials, nowNs : Int) : Bool {
    nowNs < cred.lockoutUntil;
  };

  /// Record a failed login attempt. Returns updated credentials.
  public func recordFailedAttempt(
    cred : UserTypes.EmailCredentials,
    nowNs : Int,
  ) : UserTypes.EmailCredentials {
    let newAttempts = cred.failedAttempts + 1;
    let lockoutUntil = if (newAttempts >= MAX_LOGIN_ATTEMPTS) {
      nowNs + 900_000_000_000; // 15 min lockout
    } else {
      cred.lockoutUntil;
    };
    { cred with failedAttempts = newAttempts; lockoutUntil };
  };

  /// Reset failed attempts after a successful login.
  public func recordSuccessfulLogin(cred : UserTypes.EmailCredentials) : UserTypes.EmailCredentials {
    { cred with failedAttempts = 0; lockoutUntil = 0 };
  };

  /// Generate a simple session token from email + timestamp.
  public func generateSessionToken(email : Text, nowNs : Int) : Text {
    email # "|email|" # nowNs.toText() # "|" # fnv1a(email # nowNs.toText()).toText();
  };
};
