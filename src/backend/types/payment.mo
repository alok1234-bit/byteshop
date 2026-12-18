import Debug "mo:core/Debug";

module {
  public type PaymentConfig = {
    razorpayKeyId : Text;
    razorpayKeySecret : Text;
    webhookSecret : Text;
    enableUpi : Bool;
    enableBankTransfer : Bool;
    enableCard : Bool;
    isLive : Bool;
  };
};
