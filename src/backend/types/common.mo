import Time "mo:core/Time";

module {
  public type UserId = Principal;
  public type Timestamp = Int;
  public type ProductId = Nat;
  public type OrderId = Nat;
  public type AddressId = Nat;
  public type CouponId = Nat;

  public func now() : Timestamp { Time.now() };
};
