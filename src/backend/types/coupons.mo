module {
  public type DiscountType = {
    #percentage;
    #fixed;
  };

  public type Coupon = {
    id : Nat;
    code : Text;
    discountType : DiscountType;
    discountValue : Nat;
    minPurchase : Nat;
    usageLimit : Nat;
    usedCount : Nat;
    expiresAt : Int;
    active : Bool;
  };

  public type CouponInput = {
    code : Text;
    discountType : DiscountType;
    discountValue : Nat;
    minPurchase : Nat;
    usageLimit : Nat;
    expiresAt : Int;
  };

  public type CouponValidation = {
    valid : Bool;
    discount : Nat;
    message : Text;
  };
};
