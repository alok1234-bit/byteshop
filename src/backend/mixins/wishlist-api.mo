import Map "mo:core/Map";
import Set "mo:core/Set";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import AccessControl "mo:caffeineai-authorization/access-control";
import ProductTypes "../types/products";
import WishlistLib "../lib/wishlist";

mixin (
  accessControlState : AccessControl.AccessControlState,
  wishlists : Map.Map<Principal, Set.Set<Nat>>,
  products : Map.Map<Nat, ProductTypes.Product>,
) {
  public query ({ caller }) func getWishlist() : async [ProductTypes.Product] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    WishlistLib.getWishlist(wishlists, products, caller);
  };

  public shared ({ caller }) func addToWishlist(productId : Nat) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    WishlistLib.addToWishlist(wishlists, caller, productId);
  };

  public shared ({ caller }) func removeFromWishlist(productId : Nat) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    WishlistLib.removeFromWishlist(wishlists, caller, productId);
  };
};
