let address = "Aditi Rao · 24 Lake Road, Bengaluru, Karnataka 560001";
const saved = address;
let method,
  order,
  slot = "9 am – 1 pm";
const slots = [slot, "1 pm – 5 pm", "5 pm – 9 pm"];
const escapeText = (s) =>
  s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
function checkout() {
  return `${back("bag", "Bag")}<h1>Checkout</h1><div class="layout"><div>
  <section class="box"><div class="row"><h2>Delivery address</h2><button onclick="addressForm()">Change</button></div>
  <p>${escapeText(address)}</p><button onclick="addressForm()">+ Add address</button>
  <label>Delivery window<select onchange="slot=this.value">${slots.map((v) => `<option ${v === slot ? "selected" : ""}>${v}</option>`).join("")}</select></label></section>
  <section class="box"><h2>Payment method</h2><p>Demo checkout · Use fictional details only.</p>
  <div class="methods">${["UPI", "Card", "Net banking", "Cash on delivery"].map((m) => `<button ${m.startsWith("Cash") && !canCod(t.due) ? "disabled" : ""} onclick="payment('${m}')">${m}</button>`).join("")}</div>
  ${canCod(t.due) ? "" : "<p>Cash on delivery requires a total below ₹5,000.</p>"}
  <div id="fields" role="group" aria-label="Payment details" oninput="validate()"></div><div role="alert" class="error"></div></section>
  </div>${summary()}</div>`;
}
function addressForm() {
  show(`<h2>Delivery address</h2><button onclick="address=saved;go('checkout')">Use saved address</button>${saved}
  <form autocomplete="off" onsubmit="event.preventDefault();saveAddress(this)">
  <h3>New demo address</h3>
  ${["Full name", "House and street", "City", "State", "PIN code"].map((name, i) => `<label>${name}<input required pattern="${i === 4 ? "[1-9][0-9]{5}" : ".*\\S.*"}" maxlength="${i === 4 ? 6 : 80}" placeholder="${i === 4 ? "6 digits" : name}"></label>`).join("")}
  <button class="dark full">Use this address</button></form>`);
}
function saveAddress(form) {
  address = Array.from(form.querySelectorAll("input"), (i) =>
    i.value.trim(),
  ).join(", ");
  go("checkout");
}
const banks = [
  "HDFC Bank",
  "ICICI Bank",
  "SBI",
  "Axis Bank",
  "Bank of Baroda",
  "Canara Bank",
  "Federal Bank",
  "IDFC FIRST Bank",
  "Indian Bank",
  "Kotak Mahindra Bank",
  "Punjab National Bank",
  "Union Bank",
  "Yes Bank",
];
const testCards = ["4111111111111111", "5555555555554444", "6070000000000000"];
const picks = (list) =>
  `<div class="methods">${list.map((v) => `<button onclick="selectPick(this)">${v}</button>`).join("")}</div>`;
function payment(m) {
  method = m;
  document
    .querySelectorAll(".box>.methods button")
    .forEach((b) => b.setAttribute("aria-pressed", b.textContent === m));
  $("#fields").innerHTML = {
    UPI: `${picks(["Google Pay", "PhonePe", "Paytm"])}<label>Or enter UPI ID<input id="upi" autocomplete="off" placeholder="demo@upi"></label>Try fail@upi to simulate a failure.`,
    Card: `<p>Choose a test number or type one of these demo numbers. Never enter a real card.</p>
      ${picks(testCards.map((n) => network(n) + " " + n))}
      <button class="saved" onclick="fillDemo()">Use saved demo Visa •••• 1111</button>
      <label>Demo number <span id="brand"></span><input id="number" inputmode="numeric" maxlength="19" autocomplete="off" placeholder="0000 0000 0000 0000"></label>
      <div class="row"><label>Expiry<input aria-label="Expiry MM/YY" id="expiry" placeholder="MM/YY" maxlength="5" inputmode="numeric" autocomplete="off"></label>
      <label>Test CVV<input aria-label="Test CVV, three digits" id="security" type="password" inputmode="numeric" maxlength="3" autocomplete="new-password" placeholder="123"></label></div>
      <label>Name on card<input id="holder" autocomplete="off" placeholder="Demo User"></label>`,
    "Net banking": `${picks(banks.slice(0, 3))}<label>All banks<select id="bank"><option value="">Choose bank</option>${banks.map((b) => `<option>${b}</option>`).join("")}</select></label>`,
    "Cash on delivery": "Pay in cash when your shoes arrive.",
  }[m];
  $("#pay").textContent =
    (m.startsWith("Cash") ? "Place order · " : "Pay ") + money(t.due);
  validate();
}
function fillDemo() {
  $("#number").value = testCards[0];
  $("#expiry").value = "12/35";
  $("#holder").value = "Demo User";
  $("#security").value = "";
  $("#security").focus();
  validate();
}
function selectPick(btn) {
  if (method === "Card") $("#number").value = btn.textContent.split(" ")[1];
  if (method === "Net banking") $("#bank").value = btn.textContent;
  if (method === "UPI") {
    $("#upi").value = "";
    document
      .querySelectorAll("#fields button")
      .forEach((b) => b.setAttribute("aria-pressed", b === btn));
  }
  validate();
}
const selectedApp = () => $("#fields [aria-pressed=true]")?.textContent;
function validate() {
  let ok = false,
    error = "";
  if (method === "UPI") {
    const value = $("#upi").value.trim();
    if (value)
      document
        .querySelectorAll("#fields button")
        .forEach((b) => b.setAttribute("aria-pressed", false));
    ok = selectedApp() || validUpi(value);
    if (value && !ok) error = "Use a UPI ID like demo@upi.";
  } else if (method === "Card") {
    const digits = (id) => $(id).value.replace(/\D/g, "");
    const n = digits("#number").slice(0, 16),
      exp = digits("#expiry").slice(0, 4);
    $("#number").value = n.replace(/(\d{4})(?=\d)/g, "$1 ");
    $("#brand").textContent = network(n);
    $("#expiry").value = exp.replace(/^(\d\d)(\d)/, "$1/$2");
    $("#security").value = digits("#security");
    if (n && !testCards.some((c) => c.startsWith(n))) {
      $("#number").value = "";
      error = "Use one of the demo numbers above.";
    } else if (exp.length === 4 && !validExpiry($("#expiry").value))
      error = "Enter a valid current or future month.";
    ok =
      testCards.includes(n) &&
      validExpiry($("#expiry").value) &&
      digits("#security").length === 3 &&
      /^[\p{L} .'-]{2,}$/u.test($("#holder").value.trim()) &&
      /\p{L}/u.test($("#holder").value);
  } else ok = method === "Net banking" ? $("#bank").value : canCod(t.due);
  if (method === "Net banking" || method === "Card") {
    document.querySelectorAll("#fields .methods button").forEach((btn) => {
      const active =
        method === "Net banking"
          ? btn.textContent === $("#bank").value
          : btn.textContent.endsWith(
              " " + $("#number").value.replaceAll(" ", ""),
            );
      btn.setAttribute("aria-pressed", active);
    });
  }
  $(".error").textContent = error;
  $("#pay").disabled = !ok || busy;
  return ok;
}
modal.oncancel = (e) => {
  if (busy) e.preventDefault();
};
function pay() {
  if (busy || !validate()) return;
  const current = totals(items, code);
  if (current.due !== t.due) {
    go("bag");
    toast("Your total changed. Review the bag before paying.");
    return;
  }
  const fail =
    method === "UPI" && $("#upi").value.trim().toLowerCase() === "fail@upi";
  const detail = selectedApp() || $("#bank")?.value || $("#brand")?.textContent;
  busy = true;
  $("#pay").disabled = true;
  modal.setAttribute("aria-label", "Processing order");
  modal.innerHTML =
    '<h2 role="status">Processing order…</h2><progress></progress>';
  modal.showModal();
  setTimeout(() => {
    busy = false;
    modal.close();
    if (fail) {
      $("#upi").value = "";
      validate();
      $(".error").textContent =
        "Payment failed. No charge was made. Choose an app or enter another ID to retry.";
      $("#upi").focus();
      return;
    }
    localStorage.kadamMethod = method;
    order = {
      ...t,
      items,
      slot,
      method: method + (detail ? " · " + detail : ""),
      date: new Date(),
      id: "KD-" + Date.now().toString(36).toUpperCase(),
    };
    slot = slots[0];
    items = [];
    code = "";
    address = saved;
    go("success");
  }, 1700);
}
function success() {
  const dateOptions = { dateStyle: "medium", timeZone: "Asia/Kolkata" };
  const eta = new Date(order.date.getTime() + 4 * 86400000);
  return `<div class="narrow"><div class="check">✓</div><h1>Order confirmed</h1>
    <p>${order.id} · ${order.date.toLocaleString("en-IN", { ...dateOptions, timeStyle: "short" })} IST</p>
    <section class="box"><h2 class="row">${order.method.startsWith("Cash") ? "Due on delivery" : "Amount paid"} <span>${money(order.due)}</span></h2>
    ${order.method}<p class="green">Estimated delivery · ${eta.toLocaleDateString("en-IN", dateOptions)} · ${order.slot}</p>
    ${order.items.map(({ id, size, qty }) => `<div class="row line">${photo(shoes[id])}<div class="grow"><b>${shoes[id].name}</b><br>UK ${size} × ${qty}</div>${money(shoes[id].price * qty)}</div>`).join("")}
    Discount ${money(order.discount)} · Delivery ${money(order.fee)}</section>
    <button class="dark full" onclick="reset()">Continue shopping →</button>
    <button class="full" onclick="print()">Print / Save receipt</button></div>`;
}
