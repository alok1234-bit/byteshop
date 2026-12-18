import Map "mo:core/Map";
import List "mo:core/List";
import Set "mo:core/Set";
import AccessControl "mo:caffeineai-authorization/access-control";
import MixinAuthorization "mo:caffeineai-authorization/MixinAuthorization";
import ProductTypes "types/products";
import UserTypes "types/users";
import OrderTypes "types/orders";
import CouponTypes "types/coupons";
import ProductsApi "mixins/products-api";
import CartApi "mixins/cart-api";
import WishlistApi "mixins/wishlist-api";
import OrdersApi "mixins/orders-api";
import AddressesApi "mixins/addresses-api";
import CouponsApi "mixins/coupons-api";
import UserProfileApi "mixins/userprofile-api";
import ProductLib "lib/products";
import CouponLib "lib/coupons";
import AdminTypes "types/admin";
import AdminApi "mixins/admin-api";

import EmailAuthApi "mixins/email-auth-api";
import InvoiceTypes "types/invoice";
import SettingsTypes "types/settings";
import PaymentTypes "types/payment";
import SettingsApi "mixins/settings-api";
import InvoiceApi "mixins/invoice-api";
import PaymentApi "mixins/payment-api";
import AdminLib "lib/admin";




actor {
  // Authorization
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // Shared mutable counters wrapped in record (passed by reference to mixins)
  let state = {
    var nextProductId : Nat = 1;
    var nextOrderId : Nat = 1;
    var nextAddressId : Nat = 1;
    var nextCouponId : Nat = 1;
    var seeded : Bool = false;
  };

  // Admin domain state
  let adminPinState = { var pinHash : ?Text = ?"320472330" };
  // Admin username/password credential state
  // Default: username="ALOK", password="Alok@1234" (hashed with adminSalt)
  // salt = fnv1a("byteshop-admin-salt|ALOK") = computed at init below
  let adminCredState = {
    var username : Text = "ALOK";
    var passwordHash : Text = "";
    var salt : Text = "";
    var failedAttempts : Nat = 0;
    var lockoutUntil : Int = 0;
  };
  let adminState = { var nextCategoryId : Nat = 1 };
  let categories = Map.empty<Nat, AdminTypes.Category>();
  let auditLog = List.empty<AdminTypes.AuditEntry>();

  // Settings, payment, invoices
  let settingsState = { var settings : ?SettingsTypes.SiteSettings = null };
  let paymentState = { var config : ?PaymentTypes.PaymentConfig = null };
  let invoices = Map.empty<Text, InvoiceTypes.Invoice>();
  let invoicesByOrder = Map.empty<Text, Text>();

  // Domain state
  let products = Map.empty<Nat, ProductTypes.Product>();
  let reviews = Map.empty<Nat, List.List<ProductTypes.Review>>();
  let carts = Map.empty<Principal, [UserTypes.CartItem]>();
  let wishlists = Map.empty<Principal, Set.Set<Nat>>();
  let orders = Map.empty<Nat, OrderTypes.Order>();
  let addresses = Map.empty<Principal, List.List<UserTypes.Address>>();
  let coupons = Map.empty<Text, CouponTypes.Coupon>();
  let profiles = Map.empty<Principal, UserTypes.UserProfile>();
  // Email auth domain state
  let emailCredentials = Map.empty<Text, UserTypes.EmailCredentials>();
  let otpRecords = Map.empty<Text, UserTypes.OtpRecord>();


  // Always recompute admin credentials on startup so they are
  // reliable regardless of prior canister state.
  // Username is permanently ALOK (single-admin enforcement).
  let _adminSalt = AdminLib.adminSalt("ALOK");
  adminCredState.username := "ALOK";
  adminCredState.salt := _adminSalt;
  adminCredState.passwordHash := AdminLib.hashPassword("Alok@1234", _adminSalt);

  // Seed sample data and default categories on first initialization
  if (not state.seeded) {
    ProductLib.seedProducts(products, state);
    CouponLib.seedCoupons(coupons, state);
    // Seed default categories
    let defaultCats : [(Text, Text)] = [
      ("Electronics", ""),
      ("Clothing & Fashion", ""),
      ("Home & Garden", ""),
      ("Sports & Outdoors", ""),
      ("Books & Media", ""),
    ];
    for ((name, desc) in defaultCats.values()) {
      let cid = adminState.nextCategoryId;
      adminState.nextCategoryId += 1;
      let cat : AdminTypes.Category = {
        id = cid;
        name;
        description = desc;
        parentId = null;
        imageUrl = null;
        createdAt = 0;
      };
      categories.add(cid, cat);
    };
    state.seeded := true;
  };

  // Mixins
  include ProductsApi(accessControlState, products, reviews, state);
  include CartApi(accessControlState, carts, products);
  include WishlistApi(accessControlState, wishlists, products);
  include OrdersApi(accessControlState, orders, products, coupons, invoices, invoicesByOrder, settingsState, state);
  include AddressesApi(accessControlState, addresses, state);
  include CouponsApi(accessControlState, coupons, state);
  include UserProfileApi(accessControlState, profiles);
  include EmailAuthApi(emailCredentials, otpRecords);
  include AdminApi(accessControlState, categories, auditLog, adminPinState, adminState, products, adminCredState);
  include SettingsApi(accessControlState, settingsState);
  include InvoiceApi(accessControlState, invoices, invoicesByOrder, settingsState);
  include PaymentApi(accessControlState, paymentState);
};
