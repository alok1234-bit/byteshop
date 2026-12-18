import Debug "mo:core/Debug";
import Nat32 "mo:core/Nat32";

let pin = "654789";
let acc = pin.foldLeft<Nat32>(
  2166136261,
  func(h, c) {
    let code = c.toNat32();
    (h ^ code) *% 16777619;
  },
);
Debug.print(acc.toText());
