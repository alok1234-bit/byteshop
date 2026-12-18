import Map "mo:core/Map";
import List "mo:core/List";
import Runtime "mo:core/Runtime";
import Time "mo:core/Time";
import AccessControl "mo:caffeineai-authorization/access-control";
import ProductTypes "../types/products";
import ProductLib "../lib/products";

mixin (
  accessControlState : AccessControl.AccessControlState,
  products : Map.Map<Nat, ProductTypes.Product>,
  reviews : Map.Map<Nat, List.List<ProductTypes.Review>>,
  state : { var nextProductId : Nat },
) {
  public query func listProducts(category : ?Text, search : ?Text) : async [ProductTypes.Product] {
    ProductLib.listProducts(products, category, search);
  };

  public query func getProduct(id : Nat) : async ?ProductTypes.Product {
    ProductLib.getProduct(products, id);
  };

  public query func getCategories() : async [ProductTypes.Category] {
    ProductLib.getCategories();
  };

  public query ({ caller }) func getAllProductsAdmin() : async [ProductTypes.Product] {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can view all products");
    };
    ProductLib.getAllProductsAdmin(products);
  };

  public shared ({ caller }) func createProduct(input : ProductTypes.ProductInput) : async ProductTypes.Product {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can create products");
    };
    ProductLib.createProduct(products, state, input);
  };

  public shared ({ caller }) func updateProduct(id : Nat, input : ProductTypes.ProductInput) : async ?ProductTypes.Product {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can update products");
    };
    ProductLib.updateProduct(products, id, input);
  };

  public shared ({ caller }) func deleteProduct(id : Nat) : async Bool {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can delete products");
    };
    ProductLib.deleteProduct(products, id);
  };

  public shared ({ caller }) func addReview(productId : Nat, rating : Nat, comment : Text) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Must be logged in to add reviews");
    };
    ProductLib.addReview(reviews, productId, caller, rating, comment, Time.now());
  };

  public query func getProductReviews(productId : Nat) : async [ProductTypes.Review] {
    ProductLib.getProductReviews(reviews, productId);
  };
};
