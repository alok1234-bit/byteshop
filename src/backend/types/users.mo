module {
  public type Address = {
    id : Nat;
    name : Text;
    street : Text;
    city : Text;
    state : Text;
    zip : Text;
    country : Text;
    isDefault : Bool;
  };

  public type AddressInput = {
    name : Text;
    street : Text;
    city : Text;
    state : Text;
    zip : Text;
    country : Text;
    isDefault : Bool;
  };

  public type UserProfile = {
    principal : Principal;
    emailSubscription : ?Text;
  };

  public type CartItem = {
    productId : Nat;
    quantity : Nat;
  };

  public type CartItemResolved = {
    productId : Nat;
    quantity : Nat;
    productName : Text;
    price : Nat;
    imageUrl : Text;
    stock : Nat;
    subtotal : Nat;
    brand : ?Text;
    condition : ?Text;
    category : Text;
  };
  public type EmailCredentials = {
    emailAddress : Text;
    passwordHash : Text;
    salt : Text;
    createdAt : Int;
    isVerified : Bool;
    failedAttempts : Nat;
    lockoutUntil : Int;
  };

  public type OtpRecord = {
    email : Text;
    otpHash : Text;
    expiresAt : Int;
    generationCount : Nat;
    lastGeneratedAt : Int;
  };
};
