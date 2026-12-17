const back = (to, label) =>
  `<button class="back" onclick="go('${to}')">← ${label}</button>`;
function summary() {
  const lines = [
    ["Total MRP", money(t.mrp)],
    ["Product discount", "− " + money(t.mrp - t.sum)],
    ["Coupon discount", "− " + money(t.discount)],
    ["Delivery", t.fee ? money(t.fee) : "Free"],
  ];
  return `<aside class="box"><h2>Order summary (${t.count})</h2>
    ${lines.map(([k, v]) => `<p class="row">${k}<b>${v}</b></p>`).join("")}
    <h3 class="row total">Amount payable <span>${money(t.due)}</span></h3>
    <p class="green">You’re saving ${money(t.mrp - t.sum + t.discount)}</p>
    ${
      page === "checkout"
        ? `<div class="paybar"><b>${money(t.due)}</b><button id="pay" disabled class="dark full" onclick="pay()">Pay ${money(t.due)}</button></div>`
        : `<button class="dark full" onclick="go('checkout')">Checkout →</button>`
    }</aside>`;
}
function bag() {
  return (
    back("shop", "Continue shopping") +
    `<h1>Your bag <sup>(${t.count})</sup></h1>` +
    (!items.length
      ? empty("Your bag is empty")
      : `<div class="layout"><div>
    <div class="notice">${t.fee ? "Add " + money(1000 - t.sum) + " more for free delivery" : "✓ You’ve unlocked free delivery"}</div>
    ${items
      .map(
        (
          { id, size, qty },
          i,
        ) => `<div class="line row" role="group" aria-label="${shoes[id].name}, UK ${size}, quantity ${qty}">${photo(shoes[id])}
    <div class="grow"><small>Kadam</small><h2 class="itemTitle">${shoes[id].name}</h2>${price(shoes[id])}
    <div class="controls row"><select aria-label="UK size for ${shoes[id].name}" onchange="edit(${i},0,+this.value)">
    ${sizes.map((n) => `<option value="${n}" ${n === size ? "selected" : ""}>UK ${n}</option>`).join("")}</select>
    <div class="step row"><button aria-label="Decrease" ${qty === 1 ? "disabled" : ""} onclick="edit(${i},-1)">−</button>${qty}<button aria-label="Increase" onclick="edit(${i},1)">+</button></div></div>
    <button class="move" onclick="moveToWishlist(${i})">Move to wishlist</button></div>
    <button aria-label="Remove ${shoes[id].name}" onclick="edit(${i},-${qty})">${icon("close")}</button></div>`,
      )
      .join("")}
    <div class="row box"><button onclick="go('coupons')">${code ? code + " applied · Change" : "Apply coupon →"}</button>
    ${code ? `<button onclick="code='';go('bag')">Remove</button>` : ""}</div></div>${summary()}</div>`)
  );
}
let previous;
function moveToWishlist(i) {
  const { id, qty } = items[i];
  edit(i, -qty);
  if (!likes.includes(id)) likes.push(id);
  sync();
  header();
  toast(
    `Moved to wishlist${previous.code && !code ? " · Coupon removed" : ""} <button onclick="undo()">Undo</button>`,
  );
}
function edit(i, delta, size) {
  const control = size
    ? "select"
    : delta > 0
      ? "[aria-label=Increase]"
      : "[aria-label=Decrease]";
  const line = items[i];
  previous = structuredClone({ items, code, likes });
  line.qty += delta;
  if (!line.qty || size) items.splice(i, 1);
  if (size) merge(items, { ...line, size });
  const y = scrollY;
  go("bag");
  scrollTo(0, y);
  const index = items.findIndex(
    (row) => row.id === line.id && row.size === (size || line.size),
  );
  const row =
    document.querySelectorAll(".line")[
      index < 0 ? Math.min(i, items.length - 1) : index
    ];
  const focus =
    row?.querySelector(control + ":not(:disabled)") ||
    row?.querySelector("select") ||
    $(".empty button");
  focus?.focus({ preventScroll: true });
  $("#announce").textContent = t.count + " in bag, payable " + money(t.due);
  if (!line.qty)
    toast(
      `Removed${previous.code && !code ? " · Coupon no longer applies" : ""} <button onclick="undo()">Undo</button>`,
    );
}
document.addEventListener("keydown", (event) => {
  if (
    page === "bag" &&
    previous &&
    $("#toast button") &&
    (event.ctrlKey || event.metaKey) &&
    event.key.toLowerCase() === "z" &&
    !event.target.matches("input,textarea")
  ) {
    event.preventDefault();
    undo();
  }
});
function undo() {
  items = previous.items;
  code = previous.code;
  likes = previous.likes;
  go("bag");
}
function coupons() {
  const sorted = offers
    .slice()
    .sort((a, b) => saving(b, t.sum) - saving(a, t.sum));
  const best = sorted.find((o) => !reason(o, t.sum));
  return `<div class="narrow">${back("bag", "Bag")}<h1>Coupons</h1>
  <form class="row" onsubmit="event.preventDefault();applyOffer($('#manual').value)">
  <input class="grow" id="manual" aria-label="Coupon code" placeholder="Enter coupon code">
  <button class="dark">Apply</button></form><div class="error" role="alert"></div>
  ${[false, true]
    .map((locked) => {
      const group = sorted.filter((o) => Boolean(reason(o, t.sum)) === locked);
      return (
        `<h2>${locked ? "Unavailable" : "Available"} (${group.length})</h2>` +
        group
          .map(
            (o) => `<section class="box coupon ${locked ? "locked" : ""}">
    <div class="row"><b>${o.code} ${o === best ? "<strong>Best offer</strong>" : ""}</b>
    ${locked ? "" : `<button onclick="applyOffer('${o.code}')">${o.code === code ? "Applied" : "Apply"} →</button>`}</div>
    <h3>${o.flat ? money(o.flat) : o.percent + "%"} off</h3>
    ${o.flat ? "Flat discount on your bag" : "Save up to " + money(o.cap) + " on shoes"} · Minimum ${money(o.min)}
    <p>Expires ${new Date(o.expiry).toLocaleDateString("en-IN", { dateStyle: "medium", timeZone: "Asia/Kolkata" })}</p>
    <div class="row"><details><summary>Terms</summary>One code per order. The minimum uses sale prices before delivery. Offers end at midnight IST.</details><button onclick="copyCode('${o.code}')">Copy code</button></div><b class="${locked ? "" : "green"}">${reason(o, t.sum) || "Save " + money(saving(o, t.sum))}</b></section>`,
          )
          .join("")
      );
    })
    .join("")}</div>`;
}
function applyOffer(value) {
  const o = offers.find((x) => x.code === value.trim().toUpperCase());
  const error = o
    ? reason(o, t.sum)
    : value.trim()
      ? "Code not recognised. Try an available offer below."
      : "Enter a coupon code.";
  if (error) {
    $(".error").textContent = error;
    return;
  }
  code = o.code;
  go("bag");
}

async function copyCode(code) {
  try {
    await navigator.clipboard.writeText(code);
    toast("Copied " + code);
  } catch {
    $("#manual").value = code;
    $("#manual").select();
    toast("Code selected. Use your device’s Copy command.");
  }
}
