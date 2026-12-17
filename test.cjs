// Run the browser pricing script in a separate context without a DOM.
const assert = require("node:assert/strict");
const vm = require("node:vm");
const fs = require("node:fs");
const context = vm.createContext({});
vm.runInContext(fs.readFileSync("store.js", "utf8"), context);
const { totals, merge, canCod, network, validExpiry, validUpi, reason } =
  vm.runInContext(
    "({totals,merge,canCod,network,validExpiry,validUpi,reason})",
    context,
  );
const bag = [];
merge(bag, { id: 9, size: 7, qty: 1 });
assert.equal(totals(bag).fee, 49);
assert.equal(totals(bag, "DOUBLE").discount, 0);
merge(bag, { id: 9, size: 7, qty: 1 });
assert.equal(bag.length, 1);
assert.equal(totals(bag).fee, 0);
assert.equal(totals(bag, "STEP10").discount, 150);
merge(bag, { id: 0, size: 7, qty: 1 });
assert.equal(totals(bag, "KADAM15").discount, 500);
assert.equal(totals(bag, "DOUBLE").due, 3747);
assert.equal(totals([]).due, 0);
assert.equal(canCod(5000), false);
assert.equal(canCod(4999), true);
assert.equal(network("4111"), "Visa");
assert.equal(network("5555"), "Mastercard");
assert.equal(network("6070"), "RuPay");
assert(!validExpiry("00/32") && !validExpiry("12/21"));
assert(validUpi("demo@upi") && !validUpi("demo@"));
assert(reason({ expiry: "2020-01-01" }, 500));
console.log("All checks passed");
