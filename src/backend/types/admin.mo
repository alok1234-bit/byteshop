import Debug "mo:core/Debug";

module {
  public type CategoryId = Nat;

  public type Category = {
    id : CategoryId;
    name : Text;
    description : Text;
    parentId : ?CategoryId;
    imageUrl : ?Text;
    createdAt : Int;
  };

  public type CategoryInput = {
    name : Text;
    description : Text;
    parentId : ?CategoryId;
    imageUrl : ?Text;
  };

  public type AuditEntry = {
    timestamp : Int;
    adminPrincipal : Text;
    action : Text;
    details : Text;
  };
};
