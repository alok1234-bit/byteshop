import Runtime "mo:core/Runtime";
import AccessControl "mo:caffeineai-authorization/access-control";
import SettingsTypes "../types/settings";
import SettingsLib "../lib/settings";

mixin (
  accessControlState : AccessControl.AccessControlState,
  settingsState : { var settings : ?SettingsTypes.SiteSettings },
) {
  /// Public query: return site settings (defaults if not configured).
  public query func getSiteSettings() : async SettingsTypes.SiteSettings {
    SettingsLib.getSettings(settingsState);
  };

  /// Admin-only: update site settings with partial input.
  public shared ({ caller }) func updateSiteSettings(
    input : SettingsTypes.SiteSettingsInput
  ) : async { #ok : SettingsTypes.SiteSettings; #err : Text } {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      return #err "Unauthorized: Only admins can update site settings";
    };
    let updated = SettingsLib.updateSettings(settingsState, input);
    #ok updated;
  };
};
