import { test } "mo:mops-tests";
import Admin "../lib/admin";

test("hashPin 654789", func() {
  let result = Admin.hashPin("654789");
  assert result == "320472330";
});
