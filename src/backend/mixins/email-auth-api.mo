import Map "mo:core/Map";
import Time "mo:core/Time";
import UserTypes "../types/users";
import EmailAuthLib "../lib/email-auth";

mixin (
  emailCredentials : Map.Map<Text, UserTypes.EmailCredentials>,
  otpRecords : Map.Map<Text, UserTypes.OtpRecord>,
) {

  /// Initiate signup: validate email, check uniqueness, generate OTP.
  /// Returns the plaintext OTP for the frontend to display (email is DISABLED).
  public shared func signupInitiate(email : Text, password : Text) : async { #ok : { otp : Text }; #err : Text } {
    let normalizedEmail = EmailAuthLib.normalizeEmail(email);

    // Validate email format
    if (not EmailAuthLib.isValidEmail(normalizedEmail)) {
      return #err "Invalid email address format";
    };

    // Validate password length
    if (password.size() < 6) {
      return #err "Password must be at least 6 characters";
    };

    // Check email not already registered AND verified
    switch (emailCredentials.get(normalizedEmail)) {
      case (?existing) {
        if (existing.isVerified) {
          return #err "Email is already registered";
        };
        // Allow re-initiation for unverified accounts (fall through)
      };
      case null {};
    };

    let nowNs = Time.now();

    // Rate limit: max 3 OTP generations per 15 min
    let existingOtp = otpRecords.get(normalizedEmail);
    if (not EmailAuthLib.canGenerateOtp(existingOtp, nowNs)) {
      return #err "Too many OTP requests. Please wait 15 minutes before trying again";
    };

    // Generate OTP and salt
    let otp = EmailAuthLib.generateOtp(normalizedEmail, nowNs);
    let salt = EmailAuthLib.generateSalt(normalizedEmail, nowNs);
    let otpHash = EmailAuthLib.hashOtp(otp, salt);

    // Store (or refresh) OTP record
    let genCount = switch (existingOtp) {
      case null 1;
      case (?rec) {
        // Reset count if window expired, otherwise increment
        if (nowNs - rec.lastGeneratedAt > 15 * 60 * 1_000_000_000) 1
        else rec.generationCount + 1;
      };
    };
    let otpRecord = EmailAuthLib.buildOtpRecord(normalizedEmail, otpHash, genCount, nowNs);
    otpRecords.add(normalizedEmail, otpRecord);

    // Store pending credentials (unverified)
    let cred = EmailAuthLib.buildCredentials(normalizedEmail, password, salt, nowNs);
    emailCredentials.add(normalizedEmail, cred);

    #ok { otp };
  };

  /// Verify OTP and complete signup. Returns a session token on success.
  public shared func signupVerify(email : Text, otp : Text) : async { #ok : Text; #err : Text } {
    let normalizedEmail = EmailAuthLib.normalizeEmail(email);

    // Look up OTP record
    let otpRecord = switch (otpRecords.get(normalizedEmail)) {
      case null { return #err "No pending signup for this email" };
      case (?r) r;
    };

    // Look up credentials
    let cred = switch (emailCredentials.get(normalizedEmail)) {
      case null { return #err "No pending signup for this email" };
      case (?c) c;
    };

    if (cred.isVerified) {
      return #err "Email is already verified";
    };

    let nowNs = Time.now();

    // Verify OTP
    switch (EmailAuthLib.verifyOtp(otpRecord, otp, cred.salt, nowNs)) {
      case (#err msg) { return #err msg };
      case (#ok) {};
    };

    // Mark as verified
    emailCredentials.add(normalizedEmail, { cred with isVerified = true; failedAttempts = 0 });

    // Remove OTP record
    otpRecords.remove(normalizedEmail);

    // Generate and return session token
    let token = EmailAuthLib.generateSessionToken(normalizedEmail, nowNs);

    #ok token;
  };

  /// Login with email and password. Returns a session token.
  public shared func loginEmail(email : Text, password : Text) : async { #ok : Text; #err : Text } {
    let normalizedEmail = EmailAuthLib.normalizeEmail(email);
    let nowNs = Time.now();

    // Generic error to avoid leaking which part failed
    let genericErr = "Invalid email or password";

    let cred = switch (emailCredentials.get(normalizedEmail)) {
      case null { return #err genericErr };
      case (?c) c;
    };

    if (not cred.isVerified) {
      return #err "Email not verified. Please complete signup first";
    };

    // Check lockout
    if (EmailAuthLib.isLockedOut(cred, nowNs)) {
      return #err "Account temporarily locked. Please try again later";
    };

    // Verify password
    let expectedHash = EmailAuthLib.hashPassword(password, cred.salt);
    if (expectedHash != cred.passwordHash) {
      // Record failed attempt
      emailCredentials.add(normalizedEmail, EmailAuthLib.recordFailedAttempt(cred, nowNs));
      return #err genericErr;
    };

    // Success — reset failed attempts
    emailCredentials.add(normalizedEmail, EmailAuthLib.recordSuccessfulLogin(cred));

    let token = EmailAuthLib.generateSessionToken(normalizedEmail, nowNs);
    #ok token;
  };

  /// Check whether an email address is already registered.
  public query func checkEmailRegistered(email : Text) : async Bool {
    let normalizedEmail = EmailAuthLib.normalizeEmail(email);
    switch (emailCredentials.get(normalizedEmail)) {
      case null false;
      case (?cred) cred.isVerified;
    };
  };
};
