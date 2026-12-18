import Map "mo:core/Map";
import Time "mo:core/Time";
import InvoiceTypes "../types/invoice";
import OrderTypes "../types/orders";
import SettingsTypes "../types/settings";
import SettingsLib "./settings";

module {
  public func createInvoice(
    invoices : Map.Map<Text, InvoiceTypes.Invoice>,
    invoicesByOrder : Map.Map<Text, Text>,
    order : OrderTypes.Order,
    settingsState : { var settings : ?SettingsTypes.SiteSettings },
    paymentMethod : Text,
    paymentRef : Text,
    shippingCost : Nat,
    taxAmount : Nat,
    customerName : Text,
    customerEmail : Text,
    customerPhone : Text,
  ) : InvoiceTypes.Invoice {
    let settings = SettingsLib.getSettings(settingsState);
    let nowNs = Time.now();
    let invoiceId = "inv-" # order.id.toText() # "-" # nowNs.toText();
    let invoiceNumber = "INV-" # nowNs.toText();
    let items = order.items.map(
      func(item) : InvoiceTypes.InvoiceItem {
        {
          productId = item.productId;
          productName = item.productName;
          quantity = item.quantity;
          unitPrice = item.price;
          lineTotal = item.price * item.quantity;
        };
      }
    );
    let invoice : InvoiceTypes.Invoice = {
      invoiceId;
      orderId = order.id.toText();
      invoiceNumber;
      issuedAt = nowNs;
      customerName;
      customerEmail;
      customerPhone;
      items;
      subtotal = order.subtotal;
      shippingCost;
      taxAmount;
      totalAmount = order.total + shippingCost + taxAmount;
      paymentMethod;
      paymentRef;
      shippingAddress = order.shippingAddress;
      shopName = settings.siteName;
      shopAddress = settings.businessAddress;
      shopContact = settings.contactEmail;
    };
    invoices.add(invoiceId, invoice);
    invoicesByOrder.add(order.id.toText(), invoiceId);
    invoice;
  };

  public func getInvoice(
    invoices : Map.Map<Text, InvoiceTypes.Invoice>,
    invoiceId : Text,
  ) : ?InvoiceTypes.Invoice {
    invoices.get(invoiceId);
  };

  public func getInvoiceByOrderId(
    invoices : Map.Map<Text, InvoiceTypes.Invoice>,
    invoicesByOrder : Map.Map<Text, Text>,
    orderId : Text,
  ) : ?InvoiceTypes.Invoice {
    switch (invoicesByOrder.get(orderId)) {
      case null null;
      case (?iid) invoices.get(iid);
    };
  };

  public func getAllInvoices(
    invoices : Map.Map<Text, InvoiceTypes.Invoice>
  ) : [InvoiceTypes.Invoice] {
    invoices.values().toArray();
  };
};
