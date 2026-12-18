import Debug "mo:core/Debug";

module {
  public type SocialLinks = {
    twitter : ?Text;
    instagram : ?Text;
    facebook : ?Text;
  };

  public type SiteSettings = {
    siteName : Text;
    siteDescription : Text;
    contactEmail : Text;
    contactPhone : Text;
    businessAddress : Text;
    socialLinks : SocialLinks;
  };

  public type SiteSettingsInput = {
    siteName : ?Text;
    siteDescription : ?Text;
    contactEmail : ?Text;
    contactPhone : ?Text;
    businessAddress : ?Text;
    socialLinks : ?SocialLinks;
  };
};
