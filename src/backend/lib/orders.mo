import Map "mo:core/Map";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import OrderTypes "../types/orders";
import ProductTypes "../types/products";
import CouponTypes "../types/coupons";
import InvoiceTypes "../types/invoice";
import SettingsTypes "../types/settings";
import InvoiceLib "./invoice";

module {
  public func createOrder(
    orders : Map.Map<Nat, OrderTypes.Order>,
    products : Map.Map<Nat, ProductTypes.Product>,
    coupons : Map.Map<Text, CouponTypes.Coupon>,
    invoices : Map.Map<Text, InvoiceTypes.Invoice>,
    invoicesByOrder : Map.Map<Text, Text>,
    settingsState : { var settings : ?SettingsTypes.SiteSettings },
    state : { var nextOrderId : Nat },
    userId : Principal,
    input : OrderTypes.CreateOrderInput,
    createdAt : Int,
  ) : OrderTypes.Order {
    var subtotal : Nat = 0;
    let orderItems = input.items.map(
      func(lineItem) {
        let product = switch (products.get(lineItem.productId)) {
          case null Runtime.trap("Product not found: " # lineItem.productId.toText());
          case (?p) p;
        };
        if (product.stock < lineItem.quantity) {
          Runtime.trap("Insufficient stock for: " # product.name);
        };
        let updatedProduct : ProductTypes.Product = { product with stock = product.stock - lineItem.quantity };
        products.add(lineItem.productId, updatedProduct);
        let itemTotal = product.price * lineItem.quantity;
        subtotal += itemTotal;
        let imageUrl = if (product.imageUrls.size() > 0) product.imageUrls[0] else "";
        {
          productId = lineItem.productId;
          productName = product.name;
          price = product.price;
          quantity = lineItem.quantity;
          imageUrl;
        };
      }
    );
    var discount : Nat = 0;
    switch (input.couponCode) {
      case null ();
      case (?code) {
        switch (coupons.get(code)) {
          case null ();
          case (?coupon) {
            if (coupon.active and subtotal >= coupon.minPurchase) {
              discount := switch (coupon.discountType) {
                case (#percentage) subtotal * coupon.discountValue / 100;
                case (#fixed) if (coupon.discountValue > subtotal) subtotal else coupon.discountValue;
              };
              let updatedCoupon : CouponTypes.Coupon = { coupon with usedCount = coupon.usedCount + 1 };
              coupons.add(code, updatedCoupon);
            };
          };
        };
      };
    };
    let total : Nat = if (discount >= subtotal) 0 else subtotal - discount;
    let id = state.nextOrderId;
    state.nextOrderId += 1;
    let order : OrderTypes.Order = {
      id;
      userId;
      items = orderItems;
      shippingAddress = input.shippingAddress;
      shippingMethod = input.shippingMethod;
      subtotal;
      discount;
      total;
      status = #pending;
      trackingNumber = null;
      couponCode = input.couponCode;
      stripePaymentIntentId = input.stripePaymentIntentId;
      razorpayPaymentId = input.razorpayPaymentId;
      razorpayOrderId = input.razorpayOrderId;
      createdAt;
    };
    orders.add(id, order);
    // Auto-create invoice after order is placed
    let paymentMethod = switch (input.razorpayPaymentId) {
      case (?_) "razorpay";
      case null switch (input.stripePaymentIntentId) {
        case (?_) "card";
        case null "cod";
      };
    };
    let paymentRef = switch (input.razorpayPaymentId) {
      case (?ref) ref;
      case null switch (input.stripePaymentIntentId) {
        case (?ref) ref;
        case null "";
      };
    };
    ignore InvoiceLib.createInvoice(
      invoices,
      invoicesByOrder,
      order,
      settingsState,
      paymentMethod,
      paymentRef,
      0,
      0,
      input.shippingAddress.name,
      input.shippingAddress.email,
      input.shippingAddress.phone,
    );
    order;
  };

  public func getOrders(
    orders : Map.Map<Nat, OrderTypes.Order>,
    userId : Principal,
  ) : [OrderTypes.Order] {
    orders.values().filter(
      func(o : OrderTypes.Order) : Bool { Principal.equal(o.userId, userId) }
    ).toArray();
  };

  public func getOrderById(
    orders : Map.Map<Nat, OrderTypes.Order>,
    userId : Principal,
    id : Nat,
  ) : ?OrderTypes.Order {
    switch (orders.get(id)) {
      case null null;
      case (?order) {
        if (Principal.equal(order.userId, userId)) ?order else null;
      };
    };
  };

  public func updateOrderStatus(
    orders : Map.Map<Nat, OrderTypes.Order>,
    id : Nat,
    status : OrderTypes.OrderStatus,
    trackingNumber : ?Text,
  ) : ?OrderTypes.Order {
    switch (orders.get(id)) {
      case null null;
      case (?order) {
        let updated : OrderTypes.Order = { order with status; trackingNumber };
        orders.add(id, updated);
        ?updated;
      };
    };
  };

  public func getAllOrders(
    orders : Map.Map<Nat, OrderTypes.Order>,
  ) : [OrderTypes.Order] {
    orders.values().toArray();
  };
};
