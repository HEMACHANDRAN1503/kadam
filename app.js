const $ = (s) => document.querySelector(s);
const main = $("main"),
  modal = $("dialog");
const paths = {
  heart: "M12 21L3 12C-3 4 7 0 12 6C17 0 27 4 21 12Z",
  bag: "M4 7H20L21 22H3ZM8 9V6A4 4 0 0 1 16 6V9",
  search: "M16 16L22 22M18 10A8 8 0 1 1 2 10A8 8 0 1 1 18 10",
  plus: "M12 5V19M5 12H19",
  sort: "M6 20V4L2 8M18 4V20L22 16",
  close: "M5 5L19 19M19 5L5 19",
};
const icon = (k) =>
  `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[k]}"/></svg>`;
const photo = (p) =>
  `<div role="img" aria-label="${p.name}, ${p.color}" class="photo" style="background-position:${((p.id % 4) * 100) / 3}% ${Math.floor(p.id / 4) * 50}%"></div>`;
const price = (p) => `<b>${money(p.price)}</b> <s>${money(p.mrp)}</s>`;
const sizes = [4, 5, 6, 7, 8, 9, 10, 11];
let {
  items = [],
  likes = [],
  code = "",
} = JSON.parse(localStorage.kadam || "{}");
let t,
  page,
  query = "",
  category = "All",
  sort = 0,
  wished = false,
  busy = false,
  timer;
function sync() {
  t = totals(items, code);
  if (code && !t.offer) {
    code = "";
    toast("Coupon removed because the bag no longer qualifies.");
  }
  localStorage.kadam = JSON.stringify({ items, likes, code });
}
function toast(msg) {
  clearTimeout(timer);
  $("#toast").innerHTML = msg;
  timer = setTimeout(
    () => {
      if (!$("#toast").contains(document.activeElement))
        $("#toast").innerHTML = "";
    },
    msg.includes("Undo") ? 10000 : 4500,
  );
}
function header() {
  $("header").innerHTML =
    `<div class="strip">FREE DELIVERY ABOVE ₹999 &nbsp; ✦ &nbsp; PAN INDIA</div><nav class="row wrap" aria-label="Store">
  <button class="logo" onclick="reset()" aria-label="Kadam home"><i>❮❮</i> KADAM</button>
  <div class="row actions">
  <label class="search row">${icon("search")}<input aria-label="Search shoes" type="search" placeholder="Search shoes" oninput="search(this.value)"></label>
  <button aria-label="Wishlist, ${likes.length} saved" aria-pressed="${wished}" onclick="wishlist()">${icon("heart")}</button>
  <button class="dark" onclick="go('bag')" aria-label="Bag, ${t.count} items">${icon("bag")} Bag <strong>${t.count}</strong></button>
  </div></nav>`;
  $("header input").value = query;
}
function go(next) {
  if (busy) return;
  modal.close();
  toast("");
  page = next;
  sync();
  header();
  main.className = page === "shop" ? "wrap" : "inner";
  main.innerHTML = { shop, bag, coupons, checkout, success }[page]();
  if (page === "shop") grid();
  if (page === "checkout") {
    const last = localStorage.kadamMethod;
    payment(
      ["Card", "Net banking", "UPI"].includes(last) ||
        (last === "Cash on delivery" && canCod(t.due))
        ? last
        : "UPI",
    );
  }
  main.removeAttribute("aria-busy");
  main.setAttribute("aria-labelledby", "heading");
  $("h1").id = "heading";
  document.title = "Kadam | " + $("h1").textContent;
  main.focus({ preventScroll: true });
  window.scrollTo(0, 0);
}
function reset() {
  query = "";
  category = "All";
  sort = 0;
  wished = false;
  go("shop");
}
function wishlist() {
  wished = !wished;
  category = "All";
  query = "";
  go("shop");
}
function search(value) {
  query = value;
  if (page !== "shop") {
    go("shop");
    $("header input").focus();
  } else grid();
}
function shop() {
  return `<h1>${wished ? "Wishlist" : "All shoes"} <sup id="count"></sup></h1>
  <div class="row tools"><div class="row filters">${[
    "All",
    "Lifestyle",
    "Running",
    "Court",
    "Trail",
  ]
    .map(
      (c) =>
        `<button aria-pressed="${category === c}" onclick="category='${c}';grid()">${c}</button>`,
    )
    .join("")}</div>
  <label class="row order">${icon("sort")}<select aria-label="Sort shoes" onchange="sort=this.selectedIndex;grid()">${["Featured", "Price: low to high", "Price: high to low", "Biggest discount"].map((v, i) => `<option ${i === sort ? "selected" : ""}>${v}</option>`).join("")}</select></label></div>
  <div id="grid"></div>`;
}
function grid() {
  document
    .querySelectorAll(".filters button")
    .forEach((b) => b.setAttribute("aria-pressed", b.textContent === category));
  const list = shoes.filter(
    (p) =>
      (!wished || likes.includes(p.id)) &&
      (category === "All" || category === p.type) &&
      ("kadam " + p.name + " " + p.type + " " + p.color)
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  if (sort)
    list.sort(
      (a, b) => [0, a.price - b.price, b.price - a.price, b.off - a.off][sort],
    );
  $("#announce").textContent = list.length + " shoes found";
  $("#count").textContent = "(" + list.length + ")";
  $("#grid").innerHTML =
    list
      .map(
        (p) => `<article>
    <button class="tile" aria-label="Choose size for ${p.name}, ${p.color}, ${p.off}% off" onclick="pick(${p.id})">${photo(p)}
    <span class="tag">${p.off}% OFF</span></button>
    <button class="heart" aria-label="Save ${p.name}" aria-pressed="${likes.includes(p.id)}" onclick="like(${p.id})">${icon("heart")}</button>
    <div class="row info"><div><small>KADAM / ${p.type}</small><h2>${p.name}</h2>${price(p)}</div>
    <button class="add" aria-label="Add ${p.name} to bag" onclick="pick(${p.id})">${icon("plus")}</button></div>
    </article>`,
      )
      .join("") ||
    empty(
      wished && !likes.length ? "Your wishlist is empty" : "No matching shoes",
    );
}
function empty(title) {
  return `<section class="empty"><h2>${title}</h2><button class="dark" onclick="reset()">Shop all shoes →</button></section>`;
}
function like(id) {
  likes = likes.includes(id) ? likes.filter((n) => n !== id) : likes.concat(id);

  const oldIndex = Array.from(document.querySelectorAll(".heart")).indexOf(
    document.activeElement,
  );
  sync();
  grid();
  const hearts = document.querySelectorAll(".heart");
  (hearts[Math.min(oldIndex, hearts.length - 1)] || $(".empty button"))?.focus({
    preventScroll: true,
  });
  $(".actions button").setAttribute(
    "aria-label",
    "Wishlist, " + likes.length + " saved",
  );
  toast(likes.includes(id) ? "Saved to wishlist" : "Removed from wishlist");
}
function show(content) {
  modal.innerHTML =
    `<button class="close" aria-label="Close" onclick="modal.close()">${icon("close")}</button>` +
    content;
  modal.setAttribute(
    "aria-label",
    modal.querySelector("h2")?.textContent || "Choose options",
  );
  modal.showModal();
}
function pick(id) {
  const p = shoes[id];
  show(`${photo(p)}<h2>Kadam ${p.name}</h2>${price(p)}
    <p>Select UK size</p><div class="sizes" role="group" aria-label="UK shoe size">${sizes.map((n) => `<button aria-pressed="false" onclick="choose(this)">${n}</button>`).join("")}</div>
    <button class="dark full" id="add" disabled onclick="add(${id})">Add to bag</button>`);
}
function choose(btn) {
  modal
    .querySelectorAll(".sizes button")
    .forEach((b) => b.setAttribute("aria-pressed", b === btn));
  $("#add").disabled = false;
}
function add(id) {
  merge(items, {
    id,
    qty: 1,
    size: Number($(".sizes [aria-pressed=true]").textContent),
  });
  modal.close();
  sync();
  header();
  $("#announce").textContent = t.count + " in bag";
  toast("Added to bag <button onclick=\"go('bag')\">View bag →</button>");
}
function start() {
  const img = new Image();
  img.onload = () => go("shop");
  img.onerror = () => {
    main.innerHTML =
      '<h1>Images unavailable</h1><p>Check your connection and try again.</p><button class="dark" onclick="start()">Retry</button>';
    main.removeAttribute("aria-busy");
  };
  img.src = "assets/shoes.png";
}
