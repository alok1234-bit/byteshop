import Map "mo:core/Map";
import List "mo:core/List";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import AccessControl "mo:caffeineai-authorization/access-control";
import UserTypes "../types/users";
import AddressLib "../lib/addresses";

mixin (
  accessControlState : AccessControl.AccessControlState,
  addresses : Map.Map<Principal, List.List<UserTypes.Address>>,
  state : { var nextAddressId : Nat },
) {
  public query ({ caller }) func getAddresses() : async [UserTypes.Address] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    AddressLib.getAddresses(addresses, caller);
  };

  public shared ({ caller }) func saveAddress(input : UserTypes.AddressInput) : async UserTypes.Address {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    AddressLib.saveAddress(addresses, state, caller, input);
  };

  public shared ({ caller }) func deleteAddress(id : Nat) : async Bool {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized");
    };
    AddressLib.deleteAddress(addresses, caller, id);
  };
};
