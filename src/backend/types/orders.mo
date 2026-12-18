module {
  public type OrderStatus = {
    #pending;
    #processing;
    #shipped;
    #delivered;
    #cancelled;
  };

  public type ShippingAddress = {
    name : Text;
    phone : Text;
    email : Text;
    street : Text;
    city : Text;
    state : Text;
    zip : Text;
    country : Text;
  };

  public type OrderItem = {
    productId : Nat;
    productName : Text;
    price : Nat;
    quantity : Nat;
    imageUrl : Text;
  };

  public type Order = {
    id : Nat;
    userId : Principal;
    items : [OrderItem];
    shippingAddress : ShippingAddress;
    shippingMethod : Text;
    subtotal : Nat;
    discount : Nat;
    total : Nat;
    status : OrderStatus;
    trackingNumber : ?Text;
    couponCode : ?Text;
    stripePaymentIntentId : ?Text;
    razorpayPaymentId : ?Text;
    razorpayOrderId : ?Text;
    createdAt : Int;
  };

  public type CreateOrderInput = {
    items : [{ productId : Nat; quantity : Nat }];
    shippingAddress : ShippingAddress;
    shippingMethod : Text;
    couponCode : ?Text;
    stripePaymentIntentId : ?Text;
    razorpayPaymentId : ?Text;
    razorpayOrderId : ?Text;
  };
};
