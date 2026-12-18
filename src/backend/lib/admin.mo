import Map "mo:core/Map";
import List "mo:core/List";
import Time "mo:core/Time";
import Nat "mo:core/Nat";
import Nat32 "mo:core/Nat32";
import AdminTypes "../types/admin";
import Char "mo:core/Char";
import Int "mo:core/Int";

module {
  // --- Admin credential helpers ---

  /// FNV-1a over a text string.
  func fnv1a(input : Text) : Nat32 {
    input.foldLeft<Nat32>(
      2166136261,
      func(h, c) {
        (h ^ c.toNat32()) *% 16777619;
      },
    );
  };

  /// Hash a password + salt using two rounds of FNV-1a (mirrors email-auth approach).
  public func hashPassword(password : Text, salt : Text) : Text {
    let round1 = fnv1a(salt # password);
    let round2 = fnv1a(round1.toText() # password # salt);
    round2.toText();
  };

  /// Generate a deterministic salt from username + a constant.
  public func adminSalt(username : Text) : Text {
    fnv1a("byteshop-admin-salt|" # username).toText();
  };

  /// Check whether the credential state is locked out.
  public func isAdminCredLockedOut(
    failedAttempts : Nat,
    lockoutUntil : Int,
    nowNs : Int,
  ) : Bool {
    let _ = failedAttempts; // parameter reserved for future expansion
    nowNs < lockoutUntil;
  };

  /// Return updated (failedAttempts, lockoutUntil) after a bad attempt.
  public func recordAdminCredFailure(
    failedAttempts : Nat,
    nowNs : Int,
  ) : (Nat, Int) {
    let next = failedAttempts + 1;
    let lockout : Int = if (next >= 5) { nowNs + 900_000_000_000 } else { 0 };
    (next, lockout);
  };

  // --- PIN helpers ---
  /// Hash a 6-digit PIN using FNV-1a (wrapping Nat32 arithmetic).
  public func hashPin(pin : Text) : Text {
    // FNV-1a fold over char Unicode code points
    let acc = pin.foldLeft<Nat32>(
      2166136261,
      func(h, c) {
        let code = c.toNat32();
        (h ^ code) *% 16777619;
      },
    );
    acc.toText();
  };

  /// Verify a raw PIN against the stored hash.
  public func verifyPin(pin : Text, storedHash : Text) : Bool {
    hashPin(pin) == storedHash;
  };

  /// Generate a session token string combining principal + timestamp.
  public func generateSessionToken(principalText : Text, nowNs : Int) : Text {
    principalText # "|" # nowNs.toText();
  };

  // --- Category helpers ---

  /// Insert a new category into the map, auto-incrementing the ID.
  public func upsertCategory(
    categories : Map.Map<Nat, AdminTypes.Category>,
    state : { var nextCategoryId : Nat },
    input : AdminTypes.CategoryInput,
  ) : AdminTypes.Category {
    let id = state.nextCategoryId;
    state.nextCategoryId += 1;
    let category : AdminTypes.Category = {
      id;
      name = input.name;
      description = input.description;
      parentId = input.parentId;
      imageUrl = input.imageUrl;
      createdAt = Time.now();
    };
    categories.add(id, category);
    category;
  };

  /// Update an existing category by id.
  public func updateCategory(
    categories : Map.Map<Nat, AdminTypes.Category>,
    id : Nat,
    input : AdminTypes.CategoryInput,
  ) : { #ok : AdminTypes.Category; #err : Text } {
    switch (categories.get(id)) {
      case null { #err "Category not found" };
      case (?existing) {
        let updated : AdminTypes.Category = {
          existing with
          name = input.name;
          description = input.description;
          parentId = input.parentId;
          imageUrl = input.imageUrl;
        };
        categories.add(id, updated);
        #ok updated;
      };
    };
  };

  /// Delete a category, rejecting if any products still reference it.
  public func deleteCategory(
    categories : Map.Map<Nat, AdminTypes.Category>,
    id : Nat,
    productCount : Nat,
  ) : { #ok : (); #err : Text } {
    if (productCount > 0) {
      return #err("Cannot delete category: " # productCount.toText() # " product(s) still reference it");
    };
    switch (categories.get(id)) {
      case null { #err "Category not found" };
      case (?_) {
        categories.remove(id);
        #ok ();
      };
    };
  };

  /// Return all categories as an array.
  public func listCategories(
    categories : Map.Map<Nat, AdminTypes.Category>
  ) : [AdminTypes.Category] {
    categories.values().toArray();
  };

  /// Return direct children of parentId.
  public func listSubcategories(
    categories : Map.Map<Nat, AdminTypes.Category>,
    parentId : Nat,
  ) : [AdminTypes.Category] {
    categories.values().filter(
      func(c : AdminTypes.Category) : Bool {
        switch (c.parentId) {
          case (?pid) pid == parentId;
          case null false;
        };
      }
    ).toArray();
  };

  // --- Audit log helpers ---

  /// Append a new audit entry. Trims the list to the last 1000 entries.
  public func addAuditLog(
    auditLog : List.List<AdminTypes.AuditEntry>,
    adminPrincipal : Text,
    action : Text,
    details : Text,
    nowNs : Int,
  ) : () {
    let entry : AdminTypes.AuditEntry = {
      timestamp = nowNs;
      adminPrincipal;
      action;
      details;
    };
    auditLog.add(entry);
    if (auditLog.size() > 1000) {
      auditLog.truncate(1000);
    };
  };

  /// Return the last 100 audit entries.
  public func getAuditLogs(
    auditLog : List.List<AdminTypes.AuditEntry>
  ) : [AdminTypes.AuditEntry] {
    let total = auditLog.size();
    let from : Nat = if (total > 100) { total - 100 } else { 0 };
    auditLog.sliceToArray(from, total);
  };
};
