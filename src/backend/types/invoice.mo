import OrderTypes "orders";

module {
  public type InvoiceItem = {
    productId : Nat;
    productName : Text;
    quantity : Nat;
    unitPrice : Nat;
    lineTotal : Nat;
  };

  public type Invoice = {
    invoiceId : Text;
    orderId : Text;
    invoiceNumber : Text;
    issuedAt : Int;
    customerName : Text;
    customerEmail : Text;
    customerPhone : Text;
    items : [InvoiceItem];
    subtotal : Nat;
    shippingCost : Nat;
    taxAmount : Nat;
    totalAmount : Nat;
    paymentMethod : Text;
    paymentRef : Text;
    shippingAddress : OrderTypes.ShippingAddress;
    shopName : Text;
    shopAddress : Text;
    shopContact : Text;
  };
};
