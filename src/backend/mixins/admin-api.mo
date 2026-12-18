import Map "mo:core/Map";
import List "mo:core/List";
import Runtime "mo:core/Runtime";
import Time "mo:core/Time";
import AccessControl "mo:caffeineai-authorization/access-control";
import AdminTypes "../types/admin";
import AdminLib "../lib/admin";
import ProductTypes "../types/products";

mixin (
  accessControlState : AccessControl.AccessControlState,
  categories : Map.Map<Nat, AdminTypes.Category>,
  auditLog : List.List<AdminTypes.AuditEntry>,
  adminPinState : { var pinHash : ?Text },
  adminState : { var nextCategoryId : Nat },
  products : Map.Map<Nat, ProductTypes.Product>,
  adminCredState : {
    var username : Text;
    var passwordHash : Text;
    var salt : Text;
    var failedAttempts : Nat;
    var lockoutUntil : Int;
  },
) {
  // Canister-level constant: the one and only admin username (cannot be changed)
  let ADMIN_USERNAME : Text = "ALOK";

  // --- Admin PIN Authentication ---

  /// Admin-only: set (or reset) the 6-digit PIN.
  public shared ({ caller }) func setAdminPin(pin : Text) : async { #ok : (); #err : Text } {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      return #err "Unauthorized: Only admins can set the admin PIN";
    };
    if (pin.size() != 6) {
      return #err "PIN must be exactly 6 digits";
    };
    adminPinState.pinHash := ?AdminLib.hashPin(pin);
    AdminLib.addAuditLog(auditLog, caller.toText(), "setAdminPin", "Admin PIN updated", Time.now());
    #ok ();
  };

  /// Public: verify the supplied 6-digit PIN.
  /// If correct, assigns #admin role to the caller (no pre-existing role required).
  public shared ({ caller }) func verifyAdminPin(pin : Text) : async { #ok : (); #err : Text } {
    switch (adminPinState.pinHash) {
      case null { return #err "Admin PIN not configured" };
      case (?storedHash) {
        if (not AdminLib.verifyPin(pin, storedHash)) {
          return #err "Invalid PIN";
        };
        // PIN correct — assign #admin role to this caller
        AccessControl.assignRole(accessControlState, caller, caller, #admin);
        AdminLib.addAuditLog(auditLog, caller.toText(), "verifyAdminPin", "Admin PIN verified and admin role assigned", Time.now());
        #ok ();
      };
    };
  };

  /// Admin-only: obtain a session token string (called after role is already assigned).
  public shared ({ caller }) func getAdminSessionToken() : async { #ok : Text; #err : Text } {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      return #err "Unauthorized: Only admins can obtain session tokens";
    };
    let token = AdminLib.generateSessionToken(caller.toText(), Time.now());
    #ok token;
  };

  /// Public: verify admin username + password.
  /// If valid, assigns #admin role to the caller.
  /// Only accepts username ALOK — single-admin enforcement.
  /// Rate-limited: max 5 failed attempts before 15-minute lockout.
  public shared ({ caller }) func verifyAdminCredentials(username : Text, password : Text) : async { #ok : Text; #err : Text } {
    let now = Time.now();
    if (AdminLib.isAdminCredLockedOut(adminCredState.failedAttempts, adminCredState.lockoutUntil, now)) {
      return #err "Too many failed attempts — try again later";
    };
    // Hard-enforce single admin: username MUST be ALOK
    if (username != ADMIN_USERNAME) {
      let (attempts, lockout) = AdminLib.recordAdminCredFailure(adminCredState.failedAttempts, now);
      adminCredState.failedAttempts := attempts;
      if (lockout > 0) { adminCredState.lockoutUntil := lockout };
      return #err "Invalid username or password";
    };
    // Verify stored username also matches (defensive)
    if (username != adminCredState.username) {
      let (attempts, lockout) = AdminLib.recordAdminCredFailure(adminCredState.failedAttempts, now);
      adminCredState.failedAttempts := attempts;
      if (lockout > 0) { adminCredState.lockoutUntil := lockout };
      return #err "Invalid username or password";
    };
    let hash = AdminLib.hashPassword(password, adminCredState.salt);
    if (hash != adminCredState.passwordHash) {
      let (attempts, lockout) = AdminLib.recordAdminCredFailure(adminCredState.failedAttempts, now);
      adminCredState.failedAttempts := attempts;
      if (lockout > 0) { adminCredState.lockoutUntil := lockout };
      return #err "Invalid username or password";
    };
    // Success — reset rate limit, assign #admin role to caller, return token
    adminCredState.failedAttempts := 0;
    adminCredState.lockoutUntil := 0;
    AccessControl.assignRole(accessControlState, caller, caller, #admin);
    let token = AdminLib.generateSessionToken(username, now);
    AdminLib.addAuditLog(auditLog, caller.toText(), "verifyAdminCredentials", "Admin credentials login — admin role assigned to " # caller.toText(), now);
    #ok token;
  };

  /// Admin-only: update the admin password.
  /// Username is permanently locked to ALOK — single-admin enforcement.
  public shared ({ caller }) func setAdminCredentials(username : Text, password : Text) : async { #ok : (); #err : Text } {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      return #err "Unauthorized: Only admins can update admin credentials";
    };
    // Username MUST remain ALOK
    if (username != ADMIN_USERNAME) {
      return #err ("Username cannot be changed: only '" # ADMIN_USERNAME # "' is permitted");
    };
    if (password.size() < 6) {
      return #err "Password must be at least 6 characters";
    };
    let newSalt = AdminLib.adminSalt(ADMIN_USERNAME);
    adminCredState.salt := newSalt;
    adminCredState.passwordHash := AdminLib.hashPassword(password, newSalt);
    adminCredState.failedAttempts := 0;
    adminCredState.lockoutUntil := 0;
    AdminLib.addAuditLog(auditLog, caller.toText(), "setAdminCredentials", "Admin password updated (username locked to ALOK)", Time.now());
    #ok ();
  };

  // --- Category Management ---

  /// Admin-only: create a new category.
  public shared ({ caller }) func createCategory(input : AdminTypes.CategoryInput) : async { #ok : AdminTypes.Category; #err : Text } {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      return #err "Unauthorized: Only admins can create categories";
    };
    if (input.name.size() == 0) {
      return #err "Category name must not be empty";
    };
    let category = AdminLib.upsertCategory(categories, adminState, input);
    AdminLib.addAuditLog(auditLog, caller.toText(), "createCategory", "Created: " # input.name, Time.now());
    #ok category;
  };

  /// Admin-only: update an existing category.
  public shared ({ caller }) func updateCategory(id : Nat, input : AdminTypes.CategoryInput) : async { #ok : AdminTypes.Category; #err : Text } {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      return #err "Unauthorized: Only admins can update categories";
    };
    let result = AdminLib.updateCategory(categories, id, input);
    switch (result) {
      case (#ok _) {
        AdminLib.addAuditLog(auditLog, caller.toText(), "updateCategory", "Updated id=" # id.toText() # " name=" # input.name, Time.now());
      };
      case (#err _) {};
    };
    result;
  };

  /// Admin-only: delete a category (fails if products still reference it).
  public shared ({ caller }) func deleteCategory(id : Nat) : async { #ok : (); #err : Text } {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      return #err "Unauthorized: Only admins can delete categories";
    };
    let catName = switch (categories.get(id)) {
      case null { return #err "Category not found" };
      case (?c) c.name;
    };
    let productCount = products.values().filter(
      func(p : ProductTypes.Product) : Bool { p.category == catName }
    ).size();
    let result = AdminLib.deleteCategory(categories, id, productCount);
    switch (result) {
      case (#ok _) {
        AdminLib.addAuditLog(auditLog, caller.toText(), "deleteCategory", "Deleted id=" # id.toText() # " name=" # catName, Time.now());
      };
      case (#err _) {};
    };
    result;
  };

  /// Public query: returns all categories.
  public query func listCategories() : async [AdminTypes.Category] {
    AdminLib.listCategories(categories);
  };

  /// Public query: returns direct children of a category.
  public query func listSubcategories(parentId : Nat) : async [AdminTypes.Category] {
    AdminLib.listSubcategories(categories, parentId);
  };

  // --- Admin Audit Log ---

  /// Admin-only: retrieve the last 100 audit log entries.
  public query ({ caller }) func getAuditLogs() : async [AdminTypes.AuditEntry] {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can view audit logs");
    };
    AdminLib.getAuditLogs(auditLog);
  };
};
