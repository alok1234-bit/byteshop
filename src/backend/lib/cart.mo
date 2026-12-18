import Map "mo:core/Map";
import UserTypes "../types/users";
import ProductTypes "../types/products";

module {
  public func getCart(
    carts : Map.Map<Principal, [UserTypes.CartItem]>,
    products : Map.Map<Nat, ProductTypes.Product>,
    userId : Principal,
  ) : [UserTypes.CartItemResolved] {
    let items = switch (carts.get(userId)) {
      case null [];
      case (?arr) arr;
    };
    items.filterMap<UserTypes.CartItem, UserTypes.CartItemResolved>(
      func(item) {
        switch (products.get(item.productId)) {
          case null null;
          case (?p) {
            let imageUrl = if (p.imageUrls.size() > 0) p.imageUrls[0] else "";
            let subtotal = p.price * item.quantity;
            ?{
              productId = item.productId;
              quantity = item.quantity;
              productName = p.name;
              price = p.price;
              imageUrl;
              stock = p.stock;
              subtotal;
              brand = p.brand;
              condition = ?p.condition;
              category = p.category;
            };
          };
        };
      }
    );
  };

  public func addToCart(
    carts : Map.Map<Principal, [UserTypes.CartItem]>,
    userId : Principal,
    productId : Nat,
    quantity : Nat,
  ) : () {
    let items = switch (carts.get(userId)) {
      case null [];
      case (?arr) arr;
    };
    let existing = items.find(
      func(i : UserTypes.CartItem) : Bool { i.productId == productId }
    );
    let updated = switch (existing) {
      case (?_item) {
        items.map(
          func(i) {
            if (i.productId == productId) { { i with quantity = i.quantity + quantity } } else i;
          }
        );
      };
      case null {
        let newItem : UserTypes.CartItem = { productId; quantity };
        items.concat([newItem]);
      };
    };
    carts.add(userId, updated);
  };

  public func removeFromCart(
    carts : Map.Map<Principal, [UserTypes.CartItem]>,
    userId : Principal,
    productId : Nat,
  ) : () {
    let items = switch (carts.get(userId)) {
      case null [];
      case (?arr) arr;
    };
    let updated = items.filter(
      func(i : UserTypes.CartItem) : Bool { i.productId != productId }
    );
    carts.add(userId, updated);
  };

  public func updateCartItem(
    carts : Map.Map<Principal, [UserTypes.CartItem]>,
    userId : Principal,
    productId : Nat,
    quantity : Nat,
  ) : () {
    let items = switch (carts.get(userId)) {
      case null [];
      case (?arr) arr;
    };
    let updated = if (quantity == 0) {
      items.filter(
        func(i : UserTypes.CartItem) : Bool { i.productId != productId }
      );
    } else {
      items.map(
        func(i) {
          if (i.productId == productId) { { i with quantity } } else i;
        }
      );
    };
    carts.add(userId, updated);
  };

  public func clearCart(
    carts : Map.Map<Principal, [UserTypes.CartItem]>,
    userId : Principal,
  ) : () {
    carts.add(userId, []);
  };
};
