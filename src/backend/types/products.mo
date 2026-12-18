module {
  public type Product = {
    id : Nat;
    name : Text;
    description : Text;
    price : Nat;
    category : Text;
    imageUrls : [Text];
    mediaUrls : [Text];
    stock : Nat;
    rating : Float;
    published : Bool;
    condition : Text;
    isFeatured : Bool;
    brand : ?Text;
  };

  public type ProductInput = {
    name : Text;
    description : Text;
    price : Nat;
    category : Text;
    imageUrls : [Text];
    mediaUrls : [Text];
    stock : Nat;
    published : Bool;
    condition : Text;
    isFeatured : Bool;
    brand : ?Text;
  };

  public type Category = {
    id : Text;
    name : Text;
  };

  public type Review = {
    userId : Principal;
    productId : Nat;
    rating : Nat;
    comment : Text;
    createdAt : Int;
  };
};
