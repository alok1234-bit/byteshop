import Map "mo:core/Map";
import Runtime "mo:core/Runtime";
import Time "mo:core/Time";
import AccessControl "mo:caffeineai-authorization/access-control";
import CouponTypes "../types/coupons";
import CouponLib "../lib/coupons";

mixin (
  accessControlState : AccessControl.AccessControlState,
  coupons : Map.Map<Text, CouponTypes.Coupon>,
  state : { var nextCouponId : Nat },
) {
  public shared ({ caller }) func createCoupon(input : CouponTypes.CouponInput) : async CouponTypes.Coupon {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can create coupons");
    };
    CouponLib.createCoupon(coupons, state, input);
  };

  public query func validateCoupon(code : Text, orderTotal : Nat) : async CouponTypes.CouponValidation {
    CouponLib.validateCoupon(coupons, code, orderTotal, Time.now());
  };

  public query ({ caller }) func getCoupons() : async [CouponTypes.Coupon] {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can list coupons");
    };
    CouponLib.getCoupons(coupons);
  };

  public shared ({ caller }) func deleteCoupon(code : Text) : async Bool {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can delete coupons");
    };
    switch (coupons.get(code)) {
      case null false;
      case (?_) {
        coupons.remove(code);
        true;
      };
    };
  };
};
