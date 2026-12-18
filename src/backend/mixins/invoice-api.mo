import Map "mo:core/Map";
import Runtime "mo:core/Runtime";
import AccessControl "mo:caffeineai-authorization/access-control";
import InvoiceTypes "../types/invoice";
import SettingsTypes "../types/settings";
import InvoiceLib "../lib/invoice";

mixin (
  accessControlState : AccessControl.AccessControlState,
  invoices : Map.Map<Text, InvoiceTypes.Invoice>,
  invoicesByOrder : Map.Map<Text, Text>,
  settingsState : { var settings : ?SettingsTypes.SiteSettings },
) {
  /// Admin or order owner: get invoice by invoiceId.
  public query ({ caller }) func getInvoice(invoiceId : Text) : async ?InvoiceTypes.Invoice {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    InvoiceLib.getInvoice(invoices, invoiceId);
  };

  /// Admin or order owner: get invoice by orderId.
  public query ({ caller }) func getInvoiceByOrderId(orderId : Text) : async ?InvoiceTypes.Invoice {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    InvoiceLib.getInvoiceByOrderId(invoices, invoicesByOrder, orderId);
  };

  /// Admin-only: list all invoices.
  public query ({ caller }) func getAllInvoices() : async [InvoiceTypes.Invoice] {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admins can list all invoices");
    };
    InvoiceLib.getAllInvoices(invoices);
  };
};
