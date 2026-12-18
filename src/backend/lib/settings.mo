import Map "mo:core/Map";
import SettingsTypes "../types/settings";

module {
  /// Default SiteSettings to return when nothing has been persisted yet.
  public let defaults : SettingsTypes.SiteSettings = {
    siteName = "ByteShop";
    siteDescription = "Your one-stop online shop";
    contactEmail = "support@byteshop.store";
    contactPhone = "";
    businessAddress = "";
    socialLinks = { twitter = null; instagram = null; facebook = null };
  };

  /// Return persisted settings or the defaults.
  public func getSettings(
    settingsState : { var settings : ?SettingsTypes.SiteSettings }
  ) : SettingsTypes.SiteSettings {
    switch (settingsState.settings) {
      case (?s) s;
      case null defaults;
    };
  };

  /// Merge an input patch over existing (or default) settings and persist.
  public func updateSettings(
    settingsState : { var settings : ?SettingsTypes.SiteSettings },
    input : SettingsTypes.SiteSettingsInput,
  ) : SettingsTypes.SiteSettings {
    let current = getSettings(settingsState);
    let updated : SettingsTypes.SiteSettings = {
      siteName = switch (input.siteName) { case (?v) v; case null current.siteName };
      siteDescription = switch (input.siteDescription) { case (?v) v; case null current.siteDescription };
      contactEmail = switch (input.contactEmail) { case (?v) v; case null current.contactEmail };
      contactPhone = switch (input.contactPhone) { case (?v) v; case null current.contactPhone };
      businessAddress = switch (input.businessAddress) { case (?v) v; case null current.businessAddress };
      socialLinks = switch (input.socialLinks) { case (?v) v; case null current.socialLinks };
    };
    settingsState.settings := ?updated;
    updated;
  };
};
