const shoes = [
  ["Dilli 01", "Lifestyle", 2399, 2999, "Ivory / Green"],
  ["Gully Club", "Court", 1799, 2999, "Cobalt"],
  ["Tez Pro", "Running", 3149, 4499, "Silver"],
  ["Sahyadri", "Trail", 3599, 3999, "Onyx"],
  ["Gully Low", "Court", 1999, 2499, "Wine"],
  ["Bandra High", "Lifestyle", 899, 1499, "Sand"],
  ["Raftaar", "Running", 2799, 3499, "Orange"],
  ["Colaba", "Lifestyle", 2099, 2999, "Pine"],
  ["Jaipur", "Court", 1499, 1999, "Rose"],
  ["Tez Lite", "Running", 999, 1999, "Navy"],
  ["Kullu Trek", "Trail", 4199, 5999, "Tan"],
  ["Dilli 02", "Lifestyle", 1899, 2499, "White"],
].map(([name, type, price, mrp, color], id) => ({
  id,
  name,
  type,
  price,
  mrp,
  color,
  off: Math.round(100 * (1 - price / mrp)),
}));

const offers = [
  { code: "STEP10", min: 0, percent: 10, cap: 150 },
  { code: "FIRST200", min: 1200, flat: 200 },
  { code: "KADAM15", min: 1999, percent: 15, cap: 500 },
  { code: "DOUBLE", min: 4000, flat: 650 },
  { code: "RUN20", min: 5500, percent: 20, cap: 1500 },
].map((o) => ({ ...o, expiry: "2028-12-31" }));

function saving(o, sum) {
  return o.flat || Math.min(o.cap, Math.round((sum * o.percent) / 100));
}
function reason(o, sum) {
  if (Date.now() >= Date.parse(o.expiry + "T23:59:59.999+05:30") + 1)
    return "Offer expired";
  return sum < o.min ? "Add " + money(o.min - sum) + " more to unlock" : "";
}
const money = (n) => "₹" + n.toLocaleString("en-IN");
function totals(items, code) {
  let mrp = 0,
    sum = 0,
    count = 0;
  for (const { id, qty } of items) {
    mrp += shoes[id].mrp * qty;
    sum += shoes[id].price * qty;
    count += qty;
  }
  const offer = offers.find((o) => o.code === code && !reason(o, sum));
  const discount = offer ? saving(offer, sum) : 0;
  const fee = sum && sum <= 999 ? 49 : 0;
  return { mrp, sum, count, offer, discount, fee, due: sum - discount + fee };
}
function merge(items, line) {
  const match = items.find((i) => i.id === line.id && i.size === line.size);
  if (match) match.qty += line.qty;
  else items.push(line);
}
function network(n) {
  if (/^4/.test(n)) return "Visa";
  if (/^(5[1-5]|2[2-7])/.test(n)) return "Mastercard";
  if (/^(60|65|81|82|508|353|356)/.test(n)) return "RuPay";
  return "";
}
function validExpiry(value) {
  if (!/^(0[1-9]|1[0-2])\/\d\d$/.test(value)) return false;
  const [month, year] = value.split("/").map(Number);
  return new Date(2000 + year, month, 1) > new Date();
}
const validUpi = (s) => /^[\w.-]{2,}@[a-zA-Z][\w.-]+$/.test(s);
const canCod = (due) => due < 5000;
