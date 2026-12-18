import Map "mo:core/Map";
import Set "mo:core/Set";
import Array "mo:core/Array";
import ProductTypes "../types/products";

module {
  public func getWishlist(
    wishlists : Map.Map<Principal, Set.Set<Nat>>,
    products : Map.Map<Nat, ProductTypes.Product>,
    userId : Principal,
  ) : [ProductTypes.Product] {
    let ids = switch (wishlists.get(userId)) {
      case null Set.empty<Nat>();
      case (?s) s;
    };
    let arr = ids.toArray();
    arr.filterMap<Nat, ProductTypes.Product>(
      func(id : Nat) : ?ProductTypes.Product { products.get(id) }
    );
  };

  public func addToWishlist(
    wishlists : Map.Map<Principal, Set.Set<Nat>>,
    userId : Principal,
    productId : Nat,
  ) : () {
    let s = switch (wishlists.get(userId)) {
      case null {
        let newSet = Set.empty<Nat>();
        wishlists.add(userId, newSet);
        newSet;
      };
      case (?existing) existing;
    };
    s.add(productId);
  };

  public func removeFromWishlist(
    wishlists : Map.Map<Principal, Set.Set<Nat>>,
    userId : Principal,
    productId : Nat,
  ) : () {
    switch (wishlists.get(userId)) {
      case null ();
      case (?s) s.remove(productId);
    };
  };
};
