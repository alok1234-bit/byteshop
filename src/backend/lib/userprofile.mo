import Map "mo:core/Map";
import UserTypes "../types/users";

module {
  public func getUserProfile(
    profiles : Map.Map<Principal, UserTypes.UserProfile>,
    userId : Principal,
  ) : ?UserTypes.UserProfile {
    profiles.get(userId);
  };

  public func updateEmailSubscription(
    profiles : Map.Map<Principal, UserTypes.UserProfile>,
    userId : Principal,
    email : ?Text,
  ) : () {
    let existing = switch (profiles.get(userId)) {
      case (?p) p;
      case null ({ principal = userId; emailSubscription = null });
    };
    profiles.add(userId, { existing with emailSubscription = email });
  };
};
