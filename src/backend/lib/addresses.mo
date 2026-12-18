import Map "mo:core/Map";
import List "mo:core/List";
import UserTypes "../types/users";

module {
  public func getAddresses(
    addresses : Map.Map<Principal, List.List<UserTypes.Address>>,
    userId : Principal,
  ) : [UserTypes.Address] {
    switch (addresses.get(userId)) {
      case null [];
      case (?list) list.toArray();
    };
  };

  public func saveAddress(
    addresses : Map.Map<Principal, List.List<UserTypes.Address>>,
    state : { var nextAddressId : Nat },
    userId : Principal,
    input : UserTypes.AddressInput,
  ) : UserTypes.Address {
    let list = switch (addresses.get(userId)) {
      case null {
        let newList = List.empty<UserTypes.Address>();
        addresses.add(userId, newList);
        newList;
      };
      case (?existing) existing;
    };
    if (input.isDefault) {
      list.mapInPlace(
        func(a : UserTypes.Address) : UserTypes.Address { { a with isDefault = false } }
      );
    };
    let id = state.nextAddressId;
    state.nextAddressId += 1;
    let address : UserTypes.Address = {
      id;
      name = input.name;
      street = input.street;
      city = input.city;
      state = input.state;
      zip = input.zip;
      country = input.country;
      isDefault = input.isDefault;
    };
    list.add(address);
    address;
  };

  public func deleteAddress(
    addresses : Map.Map<Principal, List.List<UserTypes.Address>>,
    userId : Principal,
    id : Nat,
  ) : Bool {
    switch (addresses.get(userId)) {
      case null false;
      case (?list) {
        let sizeBefore = list.size();
        let filtered = list.filter(
          func(a : UserTypes.Address) : Bool { a.id != id }
        );
        if (filtered.size() == sizeBefore) return false;
        list.clear();
        list.append(filtered);
        true;
      };
    };
  };
};
