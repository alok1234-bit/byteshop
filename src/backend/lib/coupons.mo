import Map "mo:core/Map";
import CouponTypes "../types/coupons";

module {
  public func createCoupon(
    coupons : Map.Map<Text, CouponTypes.Coupon>,
    state : { var nextCouponId : Nat },
    input : CouponTypes.CouponInput,
  ) : CouponTypes.Coupon {
    let id = state.nextCouponId;
    state.nextCouponId += 1;
    let coupon : CouponTypes.Coupon = {
      id;
      code = input.code;
      discountType = input.discountType;
      discountValue = input.discountValue;
      minPurchase = input.minPurchase;
      usageLimit = input.usageLimit;
      usedCount = 0;
      expiresAt = input.expiresAt;
      active = true;
    };
    coupons.add(input.code, coupon);
    coupon;
  };

  public func validateCoupon(
    coupons : Map.Map<Text, CouponTypes.Coupon>,
    code : Text,
    orderTotal : Nat,
    now : Int,
  ) : CouponTypes.CouponValidation {
    switch (coupons.get(code)) {
      case null ({ valid = false; discount = 0; message = "Coupon not found" });
      case (?coupon) {
        if (not coupon.active) {
          return { valid = false; discount = 0; message = "Coupon is inactive" };
        };
        if (coupon.expiresAt > 0 and now > coupon.expiresAt) {
          return { valid = false; discount = 0; message = "Coupon has expired" };
        };
        if (coupon.usageLimit > 0 and coupon.usedCount >= coupon.usageLimit) {
          return { valid = false; discount = 0; message = "Coupon usage limit reached" };
        };
        if (orderTotal < coupon.minPurchase) {
          return { valid = false; discount = 0; message = "Order total below minimum purchase amount" };
        };
        let discount = switch (coupon.discountType) {
          case (#percentage) orderTotal * coupon.discountValue / 100;
          case (#fixed) if (coupon.discountValue > orderTotal) orderTotal else coupon.discountValue;
        };
        { valid = true; discount; message = "Coupon applied successfully" };
      };
    };
  };

  public func getCoupons(
    coupons : Map.Map<Text, CouponTypes.Coupon>,
  ) : [CouponTypes.Coupon] {
    coupons.values().toArray();
  };

  public func applyCoupon(
    coupons : Map.Map<Text, CouponTypes.Coupon>,
    code : Text,
  ) : () {
    switch (coupons.get(code)) {
      case null ();
      case (?coupon) {
        let updated : CouponTypes.Coupon = { coupon with usedCount = coupon.usedCount + 1 };
        coupons.add(code, updated);
      };
    };
  };

  public func seedCoupons(
    coupons : Map.Map<Text, CouponTypes.Coupon>,
    state : { var nextCouponId : Nat },
  ) : () {
    // SAVE10: 10% off, min $50
    let c1 : CouponTypes.Coupon = {
      id = state.nextCouponId;
      code = "SAVE10";
      discountType = #percentage;
      discountValue = 10;
      minPurchase = 5000;
      usageLimit = 0;
      usedCount = 0;
      expiresAt = 0;
      active = true;
    };
    state.nextCouponId += 1;
    coupons.add("SAVE10", c1);
    // FLAT20: fixed $20 off, min $100
    let c2 : CouponTypes.Coupon = {
      id = state.nextCouponId;
      code = "FLAT20";
      discountType = #fixed;
      discountValue = 2000;
      minPurchase = 10000;
      usageLimit = 0;
      usedCount = 0;
      expiresAt = 0;
      active = true;
    };
    state.nextCouponId += 1;
    coupons.add("FLAT20", c2);
  };
};
