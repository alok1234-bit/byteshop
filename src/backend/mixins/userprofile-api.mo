import Map "mo:core/Map";
import AccessControl "mo:caffeineai-authorization/access-control";
import UserTypes "../types/users";
import UserProfileLib "../lib/userprofile";

mixin (
  accessControlState : AccessControl.AccessControlState,
  profiles : Map.Map<Principal, UserTypes.UserProfile>,
) {
  public query ({ caller }) func getUserProfile() : async ?UserTypes.UserProfile {
    UserProfileLib.getUserProfile(profiles, caller);
  };

  public shared ({ caller }) func updateEmailSubscription(email : ?Text) : async () {
    UserProfileLib.updateEmailSubscription(profiles, caller, email);
  };

  public query ({ caller }) func isAdmin() : async Bool {
    AccessControl.isAdmin(accessControlState, caller);
  };

  public query ({ caller }) func getCallerUserProfile() : async ?UserTypes.UserProfile {
    UserProfileLib.getUserProfile(profiles, caller);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserTypes.UserProfile) : async () {
    profiles.add(caller, { profile with principal = caller });
  };
};
