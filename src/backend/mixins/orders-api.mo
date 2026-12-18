import Map "mo:core/Map";
import Runtime "mo:core/Runtime";
import Time "mo:core/Time";
import Principal "mo:core/Principal";
import AccessControl "mo:caffeineai-authorization/access-control";
import OrderTypes "../types/orders";
import ProductTypes "../types/products";
import CouponTypes "../types/coupons";
import OrderLib "../lib/orders";
import InvoiceTypes "../types/invoice";
import SettingsTypes "../types/settings";

mixin (
  accessControlState : AccessControl.AccessControlState,
  orders : Map.Map<Nat, OrderTypes.Order>,
  products : Map.Map<Nat, ProductTypes.Product>,
  coupons : Map.Map<Text, CouponTypes.Coupon>,
  invoices : Map.Map<Text, InvoiceTypes.Invoice>,
  invoicesByOrder : Map.Map<Text, Text>,
  settingsState : { var settings : ?SettingsTypes.SiteSettings },
  state : { var nextOrderId : Nat },
) {
  public shared ({ caller }) func createOrder(input : OrderTypes.CreateOrderInput) : async OrderTypes.Order {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Must be logged in to place orders");
    };
    OrderLib.createOrder(orders, products, coupons, invoices, invoicesByOrder, settingsState, state, caller, input, Time.now());
  };

  public query ({ caller }) func getOrders() : async [OrderTypes.Order] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    OrderLib.getOrders(orders, caller);
  };

  public query ({ caller }) func getOrderById(id : Nat) : async ?OrderTypes.Order {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    OrderLib.getOrderById(orders, caller, id);
  };

  public shared ({ caller }) func updateOrderStatus(id : Nat, status : OrderTypes.OrderStatus, trackingNumber : ?Text) : async ?OrderTypes.Order {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can update order status");
    };
    OrderLib.updateOrderStatus(orders, id, status, trackingNumber);
  };

  public query ({ caller }) func getAllOrders() : async [OrderTypes.Order] {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can view all orders");
    };
    OrderLib.getAllOrders(orders);
  };
};
