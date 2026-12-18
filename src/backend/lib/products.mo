import Map "mo:core/Map";
import List "mo:core/List";
import Runtime "mo:core/Runtime";
import Types "../types/products";

module {
  public func listProducts(
    products : Map.Map<Nat, Types.Product>,
    category : ?Text,
    search : ?Text,
  ) : [Types.Product] {
    let iter = products.values().filter(
      func(p : Types.Product) : Bool {
        let matchCat = switch (category) {
          case null true;
          case (?cat) p.category == cat;
        };
        let matchSearch = switch (search) {
          case null true;
          case (?term) {
            let t = term.toLower();
            p.name.toLower().contains(#text t) or p.description.toLower().contains(#text t);
          };
        };
        p.published and matchCat and matchSearch;
      }
    );
    iter.toArray();
  };

  public func getProduct(
    products : Map.Map<Nat, Types.Product>,
    id : Nat,
  ) : ?Types.Product {
    products.get(id);
  };

  public func createProduct(
    products : Map.Map<Nat, Types.Product>,
    state : { var nextProductId : Nat },
    input : Types.ProductInput,
  ) : Types.Product {
    let id = state.nextProductId;
    state.nextProductId += 1;
    let product : Types.Product = {
      id;
      name = input.name;
      description = input.description;
      price = input.price;
      category = input.category;
      imageUrls = input.imageUrls;
      mediaUrls = input.mediaUrls;
      stock = input.stock;
      rating = 0.0;
      published = input.published;
      condition = input.condition;
      isFeatured = input.isFeatured;
      brand = input.brand;
    };
    products.add(id, product);
    product;
  };

  public func updateProduct(
    products : Map.Map<Nat, Types.Product>,
    id : Nat,
    input : Types.ProductInput,
  ) : ?Types.Product {
    switch (products.get(id)) {
      case null null;
      case (?existing) {
        let updated : Types.Product = {
          existing with
          name = input.name;
          description = input.description;
          price = input.price;
          category = input.category;
          imageUrls = input.imageUrls;
          mediaUrls = input.mediaUrls;
          stock = input.stock;
          published = input.published;
          condition = input.condition;
          isFeatured = input.isFeatured;
          brand = input.brand;
        };
        products.add(id, updated);
        ?updated;
      };
    };
  };

  public func deleteProduct(
    products : Map.Map<Nat, Types.Product>,
    id : Nat,
  ) : Bool {
    switch (products.get(id)) {
      case null false;
      case (?_) {
        products.remove(id);
        true;
      };
    };
  };

  public func getAllProductsAdmin(
    products : Map.Map<Nat, Types.Product>,
  ) : [Types.Product] {
    products.values().toArray();
  };

  public func getCategories() : [Types.Category] {
    [
      { id = "electronics"; name = "Electronics" },
      { id = "clothing"; name = "Clothing & Fashion" },
      { id = "home"; name = "Home & Garden" },
      { id = "sports"; name = "Sports & Outdoors" },
      { id = "books"; name = "Books & Media" },
    ];
  };

  public func addReview(
    reviews : Map.Map<Nat, List.List<Types.Review>>,
    productId : Nat,
    userId : Principal,
    rating : Nat,
    comment : Text,
    createdAt : Int,
  ) : () {
    let review : Types.Review = { userId; productId; rating; comment; createdAt };
    let existing = switch (reviews.get(productId)) {
      case (?list) list;
      case null {
        let newList = List.empty<Types.Review>();
        reviews.add(productId, newList);
        newList;
      };
    };
    existing.add(review);
  };

  public func getProductReviews(
    reviews : Map.Map<Nat, List.List<Types.Review>>,
    productId : Nat,
  ) : [Types.Review] {
    switch (reviews.get(productId)) {
      case null [];
      case (?list) list.toArray();
    };
  };

  public func seedProducts(
    products : Map.Map<Nat, Types.Product>,
    state : { var nextProductId : Nat },
  ) : () {
    let seeds : [Types.ProductInput] = [
      // Electronics
      {
        name = "Wireless Smartphone Pro";
        description = "Latest flagship smartphone with 5G connectivity, 108MP camera, and all-day battery life.";
        price = 79999;
        category = "electronics";
        imageUrls = [];
        mediaUrls = [];
        stock = 50;
        published = true;
        condition = "new";
        isFeatured = true;
        brand = null;
      },
      {
        name = "UltraBook Laptop 15";
        description = "Thin and light laptop with Intel Core i7, 16GB RAM, 512GB SSD, perfect for professionals.";
        price = 129999;
        category = "electronics";
        imageUrls = [];
        mediaUrls = [];
        stock = 50;
        published = true;
        condition = "new";
        isFeatured = false;
        brand = null;
      },
      // Clothing & Fashion
      {
        name = "Premium Winter Jacket";
        description = "Water-resistant down-fill jacket, keeps you warm in temperatures down to -20C.";
        price = 14999;
        category = "clothing";
        imageUrls = [];
        mediaUrls = [];
        stock = 50;
        published = true;
        condition = "new";
        isFeatured = false;
        brand = null;
      },
      {
        name = "Elegant Floral Dress";
        description = "Lightweight summer dress with floral print, available in multiple sizes.";
        price = 5999;
        category = "clothing";
        imageUrls = [];
        mediaUrls = [];
        stock = 50;
        published = true;
        condition = "new";
        isFeatured = false;
        brand = null;
      },
      // Home & Garden
      {
        name = "Barista Coffee Maker";
        description = "Professional 12-cup drip coffee maker with programmable timer and thermal carafe.";
        price = 8999;
        category = "home";
        imageUrls = [];
        mediaUrls = [];
        stock = 50;
        published = true;
        condition = "new";
        isFeatured = false;
        brand = null;
      },
      {
        name = "Modern Arc Floor Lamp";
        description = "Contemporary arc floor lamp with LED bulb included, perfect for reading corners.";
        price = 4999;
        category = "home";
        imageUrls = [];
        mediaUrls = [];
        stock = 50;
        published = true;
        condition = "new";
        isFeatured = false;
        brand = null;
      },
      // Sports & Outdoors
      {
        name = "Premium Yoga Mat";
        description = "Non-slip 6mm thick yoga mat with alignment lines, eco-friendly TPE material.";
        price = 3499;
        category = "sports";
        imageUrls = [];
        mediaUrls = [];
        stock = 50;
        published = true;
        condition = "new";
        isFeatured = false;
        brand = null;
      },
      {
        name = "Trail Running Shoes";
        description = "Lightweight trail running shoes with superior grip and breathable mesh upper.";
        price = 11999;
        category = "sports";
        imageUrls = [];
        mediaUrls = [];
        stock = 50;
        published = true;
        condition = "new";
        isFeatured = false;
        brand = null;
      },
    ];
    for (input in seeds.values()) {
      let id = state.nextProductId;
      state.nextProductId += 1;
      let product : Types.Product = {
        id;
        name = input.name;
        description = input.description;
        price = input.price;
        category = input.category;
        imageUrls = input.imageUrls;
        mediaUrls = input.mediaUrls;
        stock = input.stock;
        rating = 4.5;
        published = input.published;
        condition = input.condition;
        isFeatured = input.isFeatured;
        brand = input.brand;
      };
      products.add(id, product);
    };
  };
};
