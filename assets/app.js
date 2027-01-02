"use strict";
/* ================= Omni app ================= */
const $  = (s, c=document) => c.querySelector(s);
const $$ = (s, c=document) => [...c.querySelectorAll(s)];
const money = n => "$" + n.toFixed(2);
/* Main marketing page carries the Orbin name; every other page stays Omni.
   Shared strings rendered on the home page are rebranded at render time. */
const IS_HOME = document.body.classList.contains("home");
const brandify = str => IS_HOME ? String(str).replace(/OMNI/g,"ORBIN").replace(/Omni/g,"Orbin") : str;

/* ---------- (a) Cross-page links ----------
   The old in-page view switcher was removed in the 2026-12-24 cleanup:
   Dashboard, Terminal, Checkout, Billing, Console and Documentation are
   standalone pages (sample-2 to sample-7). The only data-view-link
   buttons left are the dashboard header actions, which route to the
   Checkout and Terminal pages. */
const VIEW_PAGES = {checkout: "sample-4.html", terminal: "sample-3.html"};
$$("[data-view-link]").forEach(el => el.addEventListener("click", () => {
  const page = VIEW_PAGES[el.dataset.viewLink];
  if(page) location.href = page;
}));

/* ---------- (b) QR generation ---------- */
function qrPattern(seedStr){
  /* deterministic PRNG from a string seed */
  let seed = 2166136261;
  for(const ch of seedStr){ seed ^= ch.charCodeAt(0); seed = Math.imul(seed, 16777619); }
  const rand = () => { seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; return ((seed >>> 0) % 1000) / 1000; };
  const N = 21, grid = Array.from({length:N}, () => Array(N).fill(0));
  const finder = (x0,y0) => {
    for(let y=0;y<7;y++) for(let x=0;x<7;x++){
      const edge = x===0||x===6||y===0||y===6, core = x>=2&&x<=4&&y>=2&&y<=4;
      grid[y0+y][x0+x] = (edge||core) ? 1 : 0;
    }
  };
  for(let y=0;y<N;y++) for(let x=0;x<N;x++) grid[y][x] = rand() > 0.52 ? 1 : 0;
  finder(0,0); finder(N-7,0); finder(0,N-7);
  /* clear centre for the gradient dot */
  for(let y=9;y<12;y++) for(let x=9;x<12;x++) grid[y][x] = 0;
  return grid;
}
$$("[data-qr]").forEach((el, idx) => {
  const size = parseInt(el.dataset.qr, 10) || 80;
  el.style.width = size + "px"; el.style.height = size + "px";
  el.style.display = "grid";
  el.style.gridTemplateColumns = "repeat(21, 1fr)";
  el.style.gridTemplateRows = "repeat(21, 1fr)";
  const grid = qrPattern("omni-renpay-" + idx + "-" + size);
  const frag = document.createDocumentFragment();
  grid.flat().forEach(v => {
    const c = document.createElement("span");
    c.className = "qr-cell" + (v ? " on" : "");
    frag.appendChild(c);
  });
  el.appendChild(frag);
  const core = document.createElement("span");
  core.className = "qr-core"; core.innerHTML = "<i></i>";
  el.appendChild(core);
});

/* ---------- (d) Code tabs ---------- */
$$(".code-tab").forEach(tab => tab.addEventListener("click", () => {
  $$(".code-tab").forEach(t => t.classList.toggle("active", t === tab));
  ["curl","js","renpay"].forEach(k => { const p = $("#code-" + k); if(p) p.hidden = k !== tab.dataset.code; });
}));

/* ---------- (e) Alfie approve ---------- */
$$("[data-alfie-approve]").forEach(btn => btn.addEventListener("click", () => {
  const wrap = btn.closest(".fc-actions, .insight");
  const done = wrap ? wrap.querySelector(".fc-done") : null;
  btn.hidden = true;
  if(done) done.hidden = false;
}));

/* ---------- (f) Dashboard chart ---------- */
const CHARTS = {
  today: { caption:"Today by hour · Peak 8 to 10 am", bars:[["7a",34],["8a",78],["9a",96],["10a",82],["11a",54],["12p",66],["1p",58],["2p",44],["3p",48],["4p",62],["5p",74],["6p",88],["7p",52]] },
  week:  { caption:"This week by day · Friday is your biggest day", bars:[["Mon",58],["Tue",64],["Wed",61],["Thu",86],["Fri",100],["Sat",92],["Sun",47]] },
  month: { caption:"November by week · Up 18% on October", bars:[["Wk 1",62],["Wk 2",71],["Wk 3",84],["Wk 4",96]] },
};
/* Sample 2 pick 3: hourly vs last Thursday (guarded by s2 markup) */
const S2_LAST_THU = [30,63,75,68,47,55,50,41,43,53,61,70,45];
function renderChart(key){
  const d = CHARTS[key]; if(!d || !$("#chart-bars")) return;
  const max = Math.max(...d.bars.map(b => b[1]));
  const s2Extra = $("#s2-chart-extra");
  if(s2Extra && key === "today"){
    const todayTotal = d.bars.reduce((a,b) => a + b[1], 0);
    const lastTotal = S2_LAST_THU.reduce((a,b) => a + b, 0);
    $("#chart-bars").innerHTML = d.bars.map(([label,v],i) => {
      const last = S2_LAST_THU[i];
      const todayAmt = Math.round(v / todayTotal * 3842.16);
      const lastAmt = Math.round(last / lastTotal * (3842.16 / 1.18));
      return `<div class="s2-pair" title="${label} · $${todayAmt} today · $${lastAmt} last Thursday"><div class="bar s2-last" style="height:${Math.max(6, last)}%"><i>Last Thu $${lastAmt}</i></div><div class="bar s2-today${v === max ? " hot" : ""}" style="height:${Math.max(6, v)}%"><i>Today $${todayAmt}</i></div></div>`;
    }).join("");
    $("#chart-caption").textContent = "Today by hour vs last Thursday · Peak 8 to 10 am";
    s2Extra.hidden = false;
  } else {
    $("#chart-bars").innerHTML = d.bars.map(([label,v]) =>
      `<div class="bar${v === max ? " hot" : ""}" style="height:${Math.max(6, v)}%"><i>${label} · ${v}</i></div>`).join("");
    $("#chart-caption").textContent = (s2Extra && key === "month")
      ? "December by week · Up 18% on November" : d.caption;
    if(s2Extra) s2Extra.hidden = true;
  }
  const axis = $(".chart-axis");
  if(axis) axis.innerHTML = d.bars.filter((_,i) => i % Math.ceil(d.bars.length/7) === 0).map(b => `<span>${b[0]}</span>`).join("");
}
$$("[data-chart]").forEach(btn => btn.addEventListener("click", () => {
  $$("[data-chart]").forEach(b => b.classList.toggle("active", b === btn));
  renderChart(btn.dataset.chart);
}));
renderChart("today");

/* ---------- (g) Terminal POS (guarded: absent on Sample 2) ---------- */
if($("#pos-items")){
const ITEMS = [
  { id:"espresso",  name:"Espresso",        price:3.75,  img:"https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?w=500&h=375&q=75&auto=format&fit=crop", alt:"Cup of espresso" },
  { id:"latte",     name:"Café latte",      price:5.50,  img:"https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=500&h=375&q=75&auto=format&fit=crop", alt:"Café lattes with latte art" },
  { id:"capp",      name:"Cappuccino",      price:5.25,  img:"https://images.unsplash.com/photo-1572442388796-11668a67e53d?w=500&h=375&q=75&auto=format&fit=crop", alt:"Cappuccino with latte art" },
  { id:"beans",     name:"House beans 1 kg",price:32.00, img:"https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=500&h=375&q=75&auto=format&fit=crop", alt:"Bag of house coffee beans" },
  { id:"mug",       name:"Stoneware mug",   price:19.00, img:"https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=500&h=375&q=75&auto=format&fit=crop", alt:"White stoneware mug" },
  { id:"croissant", name:"Croissant",       price:4.25,  img:"https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=500&h=375&q=75&auto=format&fit=crop", alt:"Fresh croissants" },
  { id:"sandwich",  name:"Turkey sandwich", price:12.75, img:"https://images.unsplash.com/photo-1509722747041-616f39b57569?w=500&h=375&q=75&auto=format&fit=crop", alt:"Turkey sandwich on a board" },
  { id:"tea",       name:"Herbal tea",      price:4.00,  img:"https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=500&h=375&q=75&auto=format&fit=crop", alt:"Cup of herbal tea with biscuits" },
  { id:"giftcard",  name:"Gift card $25",   price:25.00, img:"https://thecrochetboutique.co.uk/cdn/shop/files/giftcard01.jpg?v=1730761750&width=533", alt:"Gift card in a kraft envelope" },
];
const cart = new Map(); /* id -> qty */
const posItems = $("#pos-items");
posItems.innerHTML = ITEMS.map(i =>
  `<button class="pos-item" data-item="${i.id}" aria-label="Add ${i.name}, ${money(i.price)}"><img class="pos-item-img" src="${i.img}" alt="${i.alt}" loading="lazy"><span class="pos-copy"><strong>${i.name}</strong><small>${money(i.price)}</small></span></button>`).join("");
$$(".pos-item", posItems).forEach(b => b.addEventListener("click", () => {
  const id = b.dataset.item;
  cart.set(id, (cart.get(id) || 0) + 1);
  renderCart();
}));
function cartTotals(){
  let sub = 0;
  cart.forEach((qty,id) => { const it = ITEMS.find(i => i.id === id); sub += it.price * qty; });
  const tax = sub * 0.13;
  return { sub, tax, total: sub + tax };
}
function renderCart(){
  const lines = $("#cart-lines");
  if(cart.size === 0){
    lines.innerHTML = `<p class="cart-empty">Tap an item to start a sale.</p>`;
  } else {
    lines.innerHTML = [...cart.entries()].map(([id,qty]) => {
      const it = ITEMS.find(i => i.id === id);
      return `<div class="cart-line"><img class="cl-thumb" src="${it.img}" alt=""><span class="cl-name">${it.name}<small>${money(it.price)} each</small></span>
        <span class="qty"><button data-qty="${id}|-1" aria-label="Remove one">−</button><b>${qty}</b><button data-qty="${id}|1" aria-label="Add one">+</button></span>
        <span class="cl-amt">${money(it.price * qty)}</span></div>`;
    }).join("");
    $$("[data-qty]", lines).forEach(b => b.addEventListener("click", () => {
      const [id, d] = b.dataset.qty.split("|");
      const q = (cart.get(id) || 0) + parseInt(d, 10);
      if(q <= 0) cart.delete(id); else cart.set(id, q);
      renderCart();
    }));
  }
  const t = cartTotals();
  $("#ct-sub").textContent = money(t.sub);
  $("#ct-tax").textContent = money(t.tax);
  $("#ct-total").textContent = money(t.total);
  $("#cust-amount").textContent = money(t.total);
}
$("#cart-clear").addEventListener("click", () => { cart.clear(); renderCart(); });

function showPayState(which){
  ["idle","processing","done"].forEach(s => { const el = $("#pay-state-" + s); if(el) el.hidden = s !== which; });
}
let lastPayment = { method:"RenPay", total:0 };
function startPayment(method){
  if(cartTotals().total <= 0){
    /* preseed a demo sale (the $48.50 café basket used across the site) */
    cart.clear();
    cart.set("beans", 1); cart.set("latte", 1); cart.set("croissant", 1);
    renderCart();
  }
  const t = cartTotals();
  lastPayment = { method, total: t.total };
  const title = $("#processing-title"), sub = $("#processing-sub");
  if(method === "RenPay"){
    title.textContent = "Waiting for RenPay…";
    sub.textContent = "Confirm in your RenPay app. Alfie is verifying the payment inside Renda, no card rails involved.";
  } else {
    title.textContent = "Processing card…";
    sub.textContent = "Alfie is screening this card payment while the terminal talks to your bank.";
  }
  showPayState("processing");
  setTimeout(() => {
    $("#done-sub").textContent = (method === "RenPay" ? "RenPay" : "Card") + " · Paid in full · " + money(t.total);
    $("#receipt-lines").innerHTML =
      [...cart.entries()].map(([id,qty]) => {
        const it = ITEMS.find(i => i.id === id);
        return `<div><span>${it.name} × ${qty}</span><strong>${money(it.price * qty)}</strong></div>`;
      }).join("") +
      `<div><span>HST (13%)</span><strong>${money(t.tax)}</strong></div>` +
      `<div class="grand"><span>Total</span><strong>${money(t.total)}</strong></div>`;
    showPayState("done");
  }, 1600);
}
$("#btn-renpay").addEventListener("click", () => startPayment("RenPay"));
$("#btn-card").addEventListener("click", () => startPayment("Card"));
$("#btn-new-sale").addEventListener("click", () => { cart.clear(); renderCart(); showPayState("idle"); });
renderCart();
}


/* ---------- (g2) POS devices: Register, Stand, Tap (sample-3 only) ---------- */
if($("[data-device-pos]") || $("#tap-items")){
const DEV_ITEMS = [
  { id:"latte", name:"Café latte", price:5.50, img:"https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=500&h=375&q=75&auto=format&fit=crop", alt:"Café lattes with latte art" },
  { id:"capp", name:"Cappuccino", price:5.25, img:"https://images.unsplash.com/photo-1572442388796-11668a67e53d?w=500&h=375&q=75&auto=format&fit=crop", alt:"Cappuccino with latte art" },
  { id:"croissant", name:"Croissant", price:4.25, img:"https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=500&h=375&q=75&auto=format&fit=crop", alt:"Fresh croissants" },
  { id:"sandwich", name:"Turkey sandwich", price:12.75, img:"https://images.unsplash.com/photo-1509722747041-616f39b57569?w=500&h=375&q=75&auto=format&fit=crop", alt:"Turkey sandwich on a board" },
  { id:"beans", name:"House beans 1 kg", price:32.00, img:"https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=500&h=375&q=75&auto=format&fit=crop", alt:"Bag of house coffee beans" },
  { id:"mug", name:"Stoneware mug", price:19.00, img:"https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=500&h=375&q=75&auto=format&fit=crop", alt:"White stoneware mug" },
];
function devTotals(cart, custom){
  let sub = custom || 0;
  cart.forEach((qty,id) => { const it = DEV_ITEMS.find(i => i.id === id); if(it) sub += it.price * qty; });
  const tax = sub * 0.13;
  return { sub, tax, total: sub + tax };
}
function devLines(cart, custom){
  const rows = [...cart.entries()].map(([id,qty]) => {
    const it = DEV_ITEMS.find(i => i.id === id);
    return { name: it.name, qty, amt: it.price * qty, img: it.img };
  });
  if(custom > 0) rows.push({ name:"Custom amount", qty:1, amt:custom, img:null });
  return rows;
}
function fillDevGrid(grid, onAdd){
  if(!grid) return;
  grid.innerHTML = DEV_ITEMS.map(i =>
    `<button class="pos-item" data-dev-item="${i.id}" aria-label="Add ${i.name}, ${money(i.price)}"><img class="pos-item-img" src="${i.img}" alt="${i.alt}" loading="lazy"><span class="pos-copy"><strong>${i.name}</strong><small>${money(i.price)}</small></span></button>`).join("");
  $$("[data-dev-item]", grid).forEach(b => b.addEventListener("click", () => onAdd(b.dataset.devItem)));
}
/* Register and Stand share one engine: seller cart syncs to customer display */
$$("[data-device-pos]").forEach(root => {
  const cart = new Map();
  const linesEl = $(".s3-lines", root), custLines = $(".s3-cust-lines", root);
  const chargeBtn = $("[data-charge]", root), payBox = $("[data-cust-pay]", root);
  const status = $("[data-cust-status]", root);
  function showState(which){
    $("[data-cust-main]", root).hidden = which !== "main";
    $("[data-cust-processing]", root).hidden = which !== "processing";
    $("[data-cust-done]", root).hidden = which !== "done";
  }
  function render(){
    const rows = devLines(cart, 0), t = devTotals(cart, 0);
    linesEl.innerHTML = rows.length ? rows.map(r =>
      `<div class="cart-line"><img class="cl-thumb" src="${r.img}" alt=""><span class="cl-name">${r.name}<small>${money(r.amt / r.qty)} each</small></span><b>× ${r.qty}</b><span class="cl-amt">${money(r.amt)}</span></div>`).join("")
      : `<p class="cart-empty">Tap an item to start a sale.</p>`;
    custLines.innerHTML = rows.map(r =>
      `<div><span>${r.name} × ${r.qty}</span><strong>${money(r.amt)}</strong></div>`).join("");
    $("[data-sub]", root).textContent = money(t.sub);
    $("[data-tax]", root).textContent = money(t.tax);
    $("[data-total]", root).textContent = money(t.total);
    $("[data-cust-amount]", root).textContent = money(t.total);
    chargeBtn.disabled = t.total <= 0;
    if(payBox.hidden) status.textContent = rows.length ? "Check your order. The seller will send it to payment." : "Your order will appear here.";
  }
  fillDevGrid($(".s3-items", root), id => { cart.set(id, (cart.get(id) || 0) + 1); render(); });
  $("[data-clear]", root).addEventListener("click", () => { cart.clear(); payBox.hidden = true; showState("main"); render(); });
  chargeBtn.addEventListener("click", () => {
    payBox.hidden = false;
    status.textContent = "How would you like to pay?";
    payBox.scrollIntoView({behavior:"smooth", block:"nearest"});
  });
  $$("[data-pay]", root).forEach(b => b.addEventListener("click", () => {
    const method = b.dataset.pay, t = devTotals(cart, 0);
    $("[data-processing-title]", root).textContent = method === "RenPay" ? "Waiting for RenPay…" : "Processing card…";
    showState("processing");
    setTimeout(() => {
      $("[data-done-sub]", root).textContent = method + " · Paid in full · " + money(t.total);
      $(".s3-receipt", root).innerHTML =
        devLines(cart, 0).map(r => `<div><span>${r.name} × ${r.qty}</span><strong>${money(r.amt)}</strong></div>`).join("") +
        `<div><span>HST (13%)</span><strong>${money(t.tax)}</strong></div>` +
        `<div class="grand"><span>Total</span><strong>${money(t.total)}</strong></div>`;
      showState("done");
    }, 1400);
  }));
  $("[data-new-sale]", root).addEventListener("click", () => { cart.clear(); payBox.hidden = true; showState("main"); render(); });
  render();
});
/* Tap: screenless reader, seller sets the price in the phone app */
if($("#tap-items")){
  const cart = new Map();
  const customInput = $("#tap-custom"), sendBtn = $("#tap-send");
  const reader = $("#tap-reader"), readerStatus = $("#tap-reader-status");
  const sellerStatus = $("#tap-seller-status");
  const custom = () => Math.max(0, parseFloat(customInput.value) || 0);
  function render(){
    const rows = devLines(cart, custom()), t = devTotals(cart, custom());
    $("#tap-lines").innerHTML = rows.length ? rows.map(r =>
      `<div class="cart-line">${r.img ? `<img class="cl-thumb" src="${r.img}" alt="">` : ""}<span class="cl-name">${r.name}</span><b>× ${r.qty}</b><span class="cl-amt">${money(r.amt)}</span></div>`).join("")
      : `<p class="cart-empty">Add items or enter an amount.</p>`;
    $("#tap-sub").textContent = money(t.sub);
    $("#tap-tax").textContent = money(t.tax);
    $("#tap-total").textContent = money(t.total);
    sendBtn.disabled = t.total <= 0;
  }
  function resetTap(){
    cart.clear(); customInput.value = "";
    reader.className = "s3-reader";
    readerStatus.textContent = "Ready when you are";
    sellerStatus.textContent = "Tap is idle. The price lives in the app, not on the reader.";
    $("#tap-prompt-title").textContent = "Waiting for the seller";
    $("#tap-prompt-sub").textContent = "The seller sets the amount in the Omni app and sends it to Tap. Then you tap your card or phone on the reader.";
    $("#tap-prompt-amount").hidden = true;
    $("#tap-actions").hidden = true;
    $("#tap-done").hidden = true;
    render();
  }
  fillDevGrid($("#tap-items"), id => { cart.set(id, (cart.get(id) || 0) + 1); render(); });
  customInput.addEventListener("input", render);
  $("#tap-clear").addEventListener("click", resetTap);
  sendBtn.addEventListener("click", () => {
    const t = devTotals(cart, custom());
    reader.className = "s3-reader waiting";
    readerStatus.textContent = "Waiting for tap";
    sellerStatus.textContent = "Sent " + money(t.total) + " to Tap. Ask the customer to tap their card or phone on the reader.";
    $("#tap-prompt-title").textContent = "Tap to pay";
    $("#tap-prompt-sub").textContent = "Hold your card or phone against the Tap reader. The amount came from the seller app.";
    const amt = $("#tap-prompt-amount");
    amt.textContent = money(t.total); amt.hidden = false;
    $("#tap-actions").hidden = false;
    $("#tap-done").hidden = true;
  });
  function tapPaid(method){
    const t = devTotals(cart, custom());
    reader.className = "s3-reader approved";
    readerStatus.textContent = "Approved";
    sellerStatus.textContent = "Paid " + money(t.total) + " by " + method + ". Alfie reconciled the sale.";
    $("#tap-prompt-title").textContent = "Thank you";
    $("#tap-prompt-sub").textContent = "Payment complete. Your receipt is below.";
    $("#tap-actions").hidden = true;
    $("#tap-done-sub").textContent = method + " · Paid in full · " + money(t.total);
    $("#tap-receipt").innerHTML =
      devLines(cart, custom()).map(r => `<div><span>${r.name} × ${r.qty}</span><strong>${money(r.amt)}</strong></div>`).join("") +
      `<div><span>HST (13%)</span><strong>${money(t.tax)}</strong></div>` +
      `<div class="grand"><span>Total</span><strong>${money(t.total)}</strong></div>`;
    $("#tap-done").hidden = false;
  }
  $("#tap-simulate").addEventListener("click", () => tapPaid("Card tap"));
  $("#tap-renpay").addEventListener("click", () => tapPaid("RenPay"));
  $("#tap-new-sale").addEventListener("click", resetTap);
  render();
}
}

/* ---------- (h) Checkout (guarded: absent on Sample 2) ---------- */
if($("#cc-num")){
const ccNum = $("#cc-num"), ccExp = $("#cc-exp"), ccCvc = $("#cc-cvc");
ccNum.addEventListener("input", () => {
  const d = ccNum.value.replace(/\D/g,"").slice(0,16);
  ccNum.value = d.replace(/(\d{4})(?=\d)/g, "$1 ");
});
ccExp.addEventListener("input", () => {
  let d = ccExp.value.replace(/\D/g,"").slice(0,4);
  ccExp.value = d.length > 2 ? d.slice(0,2) + " / " + d.slice(2) : d;
});
ccCvc.addEventListener("input", () => { ccCvc.value = ccCvc.value.replace(/\D/g,"").slice(0,4); });
function checkoutSuccess(method){
  $("#co-success-sub").textContent = "Paid with " + method + " · $143.51 to Maple & Main Café";
  $("#co-main").hidden = true;
  $("#co-success").hidden = false;
  $("#co-success").scrollIntoView({behavior:"smooth", block:"center"});
}
$("#co-form").addEventListener("submit", e => { e.preventDefault(); checkoutSuccess("card"); });
$$("[data-pay-sim]").forEach(b => b.addEventListener("click", () => checkoutSuccess(b.dataset.paySim)));
$("#co-again").addEventListener("click", () => {
  $("#co-success").hidden = true;
  $("#co-main").hidden = false;
});
}

/* ---------- (i) FAQ accordion ---------- */
$$(".faq-q").forEach(q => q.addEventListener("click", () => {
  const item = q.closest(".faq-item"), a = item.querySelector(".faq-a");
  const open = item.classList.toggle("open");
  q.setAttribute("aria-expanded", open);
  if(a) a.hidden = !open;
}));

/* ---------- (j) Devices: modal + see more ---------- */
const DEVICES = {
  register:{ name:"Omni Register", price:"$999", monthly:"or $84/mo over 12 months", best:"Best for counters",
    desc:"Two screens: yours runs the sale, theirs checks out fast, with RenPay QR built into the customer display. The full counter setup for cafés, restaurants and busy retail.",
    img:"https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=1000&q=80&auto=format&fit=crop",
    specs:["Dual screens: 15.6in staff, 10.1in customer","Wi-Fi, Ethernet and 4G backup","Payments: tap, chip, swipe, wallets, Interac, RenPay QR","Built-in receipt printer and cash drawer port","All-day counter power, no battery swaps"],
    box:"Register, customer display, power supply, starter receipt roll, quick-start guide." },
  terminal:{ name:"Omni Terminal", price:"$399", monthly:"or $34/mo over 12 months", best:"Best for tableside",
    desc:"The all-in-one terminal with receipt printing, for the counter or the table. Take the payment where the customer is, then settle up without going back to the till.",
    img:"https://images.unsplash.com/photo-1556740738-b6a63e27c4df?w=1000&q=80&auto=format&fit=crop",
    specs:["5.5in touchscreen with PIN on glass","Wi-Fi and 4G, works anywhere in the building","Payments: tap, chip, wallets, Interac, RenPay QR","Built-in receipt printer","Battery: a full shift, about 12 hours"],
    box:"Terminal, charging dock, starter receipt rolls, quick-start guide." },
  stand:{ name:"Omni Stand", price:"$249", monthly:"or $21/mo over 12 months", best:"Best for tablet POS",
    desc:"The swivelling stand that turns a tablet into a full point of sale. Spin it to the customer for tips, signatures and RenPay QR confirmation.",
    img:"https://images.unsplash.com/photo-1556742111-541e53eabd98?w=1000&q=80&auto=format&fit=crop",
    specs:["Fits most 10 to 13in tablets","Swivels 180 degrees for customer checkout","Payments via paired Omni Reader or Tap on Phone","RenPay QR shown on the tablet display","Countertop or wall mount options"],
    box:"Stand, tablet mount kit, cable set, quick-start guide. Tablet and reader sold separately." },
  reader:{ name:"Omni Reader", price:"$69", monthly:"first reader free for new sellers", best:"Best on the go",
    desc:"The pocket reader for every tap and insert, at markets, on site and on the go. Pairs with the Omni app on your phone in seconds.",
    img:"https://images.unsplash.com/photo-1556741533-6e6a62bd8b49?w=1000&q=80&auto=format&fit=crop",
    specs:["Pocket size, 90 grams","Bluetooth pairing with the Omni app","Payments: tap, chip, wallets, Interac","RenPay QR shown in the app at checkout","Battery: about a week of market days"],
    box:"Reader, USB-C charging cable, lanyard, quick-start guide." },
  handheld:{ name:"Omni Handheld", price:"$329", monthly:"or $28/mo over 12 months", best:"Part of the full lineup",
    desc:"A lighter terminal your team carries all shift, with ordering built in. Orders fire straight to the kitchen or prep queue while the payment happens at the table.",
    img:"https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1000&q=80&auto=format&fit=crop",
    specs:["5in touchscreen, one-hand friendly","Wi-Fi and 4G","Payments: tap, chip, wallets, Interac, RenPay QR","Ordering and bill splitting built in","Battery: about 10 hours"],
    box:"Handheld, charging cable, wrist strap, quick-start guide." },
  kiosk:{ name:"Omni Kiosk", price:"$1,299", monthly:"or $108/mo over 12 months", best:"Part of the full lineup",
    desc:"Self-serve ordering and payment for busy counters and quick-service lines. Customers order, pay by card or RenPay, and your team focuses on making, not taking, orders.",
    img:"https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1000&q=80&auto=format&fit=crop",
    specs:["21.5in customer touchscreen","Countertop, wall or floor stand mounting","Payments: tap, chip, wallets, Interac, RenPay QR","Built-in receipt printer","Menu and ordering software included"],
    box:"Kiosk display, stand of your choice, printer, power kit, setup guide." },
  tapphone:{ name:"Omni Tap on Phone", price:"$0", monthly:"included with every account", best:"Part of the full lineup",
    desc:"No hardware at all. Your phone becomes the terminal: accept taps on the phone itself, and show a RenPay QR for card-free payment. Perfect for markets, trades and pop-ups.",
    img:"https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=1000&q=80&auto=format&fit=crop",
    specs:["Works on recent iPhone and Android phones","Payments: tap on phone, wallets, RenPay QR","No reader, no rental, no shipping wait","Same dashboard, payouts and Alfie features","Unlimited devices on one account"],
    box:"Nothing to unbox. Download the Omni app and sign in." },
};
const modal = $("#device-modal");
function openDevice(key){
  const d = DEVICES[key]; if(!d || !modal) return;
  $("#dm-name").textContent = brandify(d.name);
  $("#dm-price").textContent = d.price;
  $("#dm-monthly").textContent = d.monthly;
  $("#dm-best").textContent = d.best;
  $("#dm-desc").textContent = brandify(d.desc);
  const img = $("#dm-img"); img.src = d.img; img.alt = brandify(d.name);
  $("#dm-specs").innerHTML = d.specs.map(s => `<li>${brandify(s)}</li>`).join("");
  $("#dm-box").textContent = brandify(d.box);
  modal.hidden = false;
}
function closeDevice(){ if(modal) modal.hidden = true; }
$$(".hw-card.clickable").forEach(card => {
  card.addEventListener("click", e => { if(e.target.closest("button, a")) return; openDevice(card.dataset.device); });
  card.addEventListener("keydown", e => { if(e.key === "Enter" || e.key === " "){ e.preventDefault(); openDevice(card.dataset.device); } });
});
const dmClose = $("#dm-close"); if(dmClose) dmClose.addEventListener("click", closeDevice);
if(modal) modal.addEventListener("click", e => { if(e.target === modal) closeDevice(); });
const dmCta = $("#dm-cta"); if(dmCta) dmCta.addEventListener("click", closeDevice);
const seeMore = $("#hw-see-more");
if(seeMore) seeMore.addEventListener("click", () => {
  const extra = $("#hw-extra"); const show = extra.hidden;
  extra.hidden = !show;
  seeMore.textContent = show ? "Show fewer devices" : "See more devices";
  seeMore.setAttribute("aria-expanded", show);
});

/* ---------- (k) Dashboard: orders advance + inventory dismiss ---------- */
const ORDER_FLOW = ["New","Preparing","Ready","Completed"];
$$("[data-order-next]").forEach(btn => btn.addEventListener("click", () => {
  const i = ORDER_FLOW.indexOf(btn.textContent.trim());
  const next = ORDER_FLOW[Math.min(i + 1, ORDER_FLOW.length - 1)];
  btn.textContent = next;
  btn.classList.toggle("mid", next === "Preparing");
  btn.classList.toggle("done", next === "Ready" || next === "Completed");
  if(next === "Completed") btn.disabled = true;
}));
$$("[data-dismiss]").forEach(btn => btn.addEventListener("click", () => {
  const row = btn.closest(".stock-row"); if(row) row.hidden = true;
}));

/* ---------- (l) Marketing dropdowns + business-type links ---------- */
function closeDropdowns(){
  $$(".mkt-dd").forEach(dd => {
    dd.classList.remove("open");
    const b = dd.querySelector(".mkt-dd-btn"); if(b) b.setAttribute("aria-expanded","false");
  });
}
$$(".mkt-dd-btn").forEach(btn => btn.addEventListener("click", e => {
  e.stopPropagation();
  const dd = btn.closest(".mkt-dd");
  const wasOpen = dd.classList.contains("open");
  closeDropdowns();
  if(!wasOpen){ dd.classList.add("open"); btn.setAttribute("aria-expanded","true"); }
}));
document.addEventListener("click", e => { if(!e.target.closest(".mkt-dd")) closeDropdowns(); });
document.addEventListener("keydown", e => { if(e.key === "Escape") closeDropdowns(); });
$$(".mkt-dd-panel .dd-item").forEach(item => item.addEventListener("click", closeDropdowns));

/* ---------- (n) Dashboard Alfie: collapsible rail, Ask Alfie ---------- */

/* Collapsible Alfie rails: one generic, class-based wiring that covers every rail
   (café dashboard, billing, and any future one). The collapse button and the strip
   are looked up inside each .dash-body's own rail, so no rail depends on id bindings. */
$$(".dash-body").forEach(body => {
  const rail = body.querySelector(".alfie-rail");
  if(!rail) return;
  const collapseBtn = rail.querySelector(".rail-collapse-btn");
  const stripBtn = rail.querySelector(".rail-strip");
  if(collapseBtn) collapseBtn.addEventListener("click", () => body.classList.add("alfie-homeollapsed"));
  if(stripBtn) stripBtn.addEventListener("click", () => body.classList.remove("alfie-homeollapsed"));
});

const alfieDrawer = $("#alfie-drawer");
const alfieScrim = $("#alfie-scrim");
const alfieThread = $("#alfie-thread");
function openAlfieDrawer(){
  if(alfieDrawer){ alfieDrawer.classList.add("open"); alfieDrawer.setAttribute("aria-hidden","false"); }
  if(document.body.classList.contains("sample-2")) document.body.classList.add("s2-alfie-open");
  if(document.body.classList.contains("sample-5")) document.body.classList.add("s5-alfie-open");
  if(alfieScrim) alfieScrim.hidden = false;
  const inp = $("#alfie-drawer-input"); if(inp) inp.focus();
}
function closeAlfieDrawer(){
  if(alfieDrawer){ alfieDrawer.classList.remove("open"); alfieDrawer.setAttribute("aria-hidden","true"); }
  document.body.classList.remove("s2-alfie-open");
  document.body.classList.remove("s5-alfie-open");
  if(alfieScrim) alfieScrim.hidden = true;
}
$$(".alfie-open-btn").forEach(btn => btn.addEventListener("click", () => {
  setAlfieContext(btn.dataset.alfieContext || "dashboard");
  openAlfieDrawer();
}));
const alfieDrawerClose = $("#alfie-drawer-close");
if(alfieDrawerClose) alfieDrawerClose.addEventListener("click", closeAlfieDrawer);
if(alfieScrim) alfieScrim.addEventListener("click", closeAlfieDrawer);
document.addEventListener("keydown", e => { if(e.key === "Escape") closeAlfieDrawer(); });

function alfieAnswer(q){
  const t = q.toLowerCase();
  const s2 = document.body.classList.contains("sample-2");
  if(/barista|afford|hire|hiring|staff|second location|expand/.test(t))
    return "Yes, comfortably. You are at $16,240 of your $20,000 weekly goal with " + (s2 ? "three" : "two") + " days left, and expected payouts over the next 7 days are $18,420, against $3,180 in supplier bills and $4,200 of rent on " + (s2 ? "Jan 1" : "Dec 1") + ". A second barista at about 20 hours a week would run roughly $1,500 a month. You would still hold a healthy buffer, and Saturday is your second biggest day, so the extra hands would likely pay for themselves in faster service.";
  if(/hst|tax/.test(t))
    return "Alfie has set aside $412.66 of HST so far, moved into " + "your " + (IS_HOME ? "Orbin" : "Omni") + " tax reserve" + " as each sale landed today. It comes out of today's $3,842.16 in sales and is on track for the quarter. There is nothing for you to do, and the reserve keeps growing with every card and RenPay sale.";
  if(/fee|fees|charge|charges/.test(t))
    return "Card fees were higher this week because the mix changed, not the rates. Online card orders were a bigger share than usual, and those carry the 2.7 percent online rate instead of the in-person rate. The offset: 31 percent of today's sales came through RenPay QR, and those carry no card fees at all. Keeping the RenPay sign at the counter is the cheapest fix.";
  if(/cash|payout|friday|position|bank|money/.test(t))
    return "Your next payout is $3,611.58 and it lands tomorrow in " + "your linked bank account" + ". After the $1,240 Northwind Roasters invoice, that payout alone leaves about $2,180 of headroom. Over the next 7 days, expected payouts total $18,420, with $3,180 in supplier bills and $4,200 of rent going out, leaving roughly $11,000 free. No shortfall expected.";
  if(/goal|week|sales|today|doing/.test(t))
    return "Today is a strong day: $3,842.16 in sales across 96 payments, up 18 percent on last Thursday, with the peak between 8 and 10 am. For the week you are at $16,240 of the $20,000 goal, 81 percent, with " + (s2 ? "three" : "two") + " days left. Based on your usual Saturday, Alfie expects the weekend to close the gap.";
  return "Here is where Maple & Main stands: $3,842.16 in sales today across 96 payments, $412.66 of HST set aside in " + "your " + (IS_HOME ? "Orbin" : "Omni") + " tax reserve" + ", and a payout of $3,611.58 landing tomorrow. You are at 81 percent of the $20,000 weekly goal. Ask me about cash position, fees, tax, or whether you can afford something, and I will run it against these numbers.";
}
/* Alfie drawer context: "dashboard" (Maple & Main Café) or "billing" (Loopwork AI).
   The rail that opened the drawer (or last asked a question) sets the context;
   chips, placeholder and answers follow it. Default is dashboard. */
let alfieContext = "dashboard";
const ALFIE_CHIPS = {
  dashboard: ["Can we afford a second barista in December?","What is our cash position next Friday?","Why were card fees higher this week?"],
  billing: ["How much did Alfie recover this month?","Why is MRR up this month?","What caused the usage spike?","When is the next invoice run?"]
};
const ALFIE_INTROS = {
  dashboard: "Back to Maple & Main: $3,842.16 in sales today, $412.66 of HST set aside, and $3,611.58 landing tomorrow. Ask me about cash position, fees, or the weekly goal.",
  billing: "Loopwork AI billing, at a glance: MRR is $48,290, November usage revenue is $18,940, and Alfie has recovered $1,940 of $2,314 in failed payments. Ask me about dunning, the usage spike, or the next invoice run."
};
function bindAlfieChip(chip){
  chip.addEventListener("click", () => {
    openAlfieDrawer();
    postAlfieThread(chip.textContent.trim());
  });
}
function setAlfieContext(ctx){
  if(!ALFIE_CHIPS[ctx]) ctx = "dashboard";
  const changed = ctx !== alfieContext;
  alfieContext = ctx;
  const chipsEl = $("#alfie-homehips");
  if(chipsEl){
    chipsEl.innerHTML = "";
    ALFIE_CHIPS[ctx].forEach(text => {
      const b = document.createElement("button");
      b.className = "alfie-homehip"; b.textContent = text;
      bindAlfieChip(b);
      chipsEl.appendChild(b);
    });
  }
  const drawerInput = $("#alfie-drawer-input");
  if(drawerInput) drawerInput.placeholder = ctx === "billing" ? "Ask Alfie about Loopwork billing…" : "Ask Alfie about Maple & Main…";
  if(changed && alfieThread){
    const intro = document.createElement("div");
    intro.className = "alfie-msg bot"; intro.textContent = ALFIE_INTROS[ctx];
    alfieThread.appendChild(intro);
    alfieThread.scrollTop = alfieThread.scrollHeight;
  }
}
function billAlfieAnswer(q){
  const t = q.toLowerCase();
  if(/recover|dunning|failed|declin|retry|atlas/.test(t))
    return "Alfie has recovered $1,940 of the $2,314 in failed payments this month, 84 percent, mostly by finding newer cards on file and timing retries to payday. $374 is still in dunning across 3 invoices. The biggest one, Atlas Robotics at $612, is ready to retry right now: approve it in the Dunning panel or in the billing rail and it goes out today.";
  if(/mrr|recurring|grow|revenue|up/.test(t))
    return "MRR is $48,290, up 12.4 percent on October (about $42,960). Growth came from both sides: subscriptions climbed to 1,284 active, and usage revenue added $18,940 on top of plan fees. If trials convert at the usual rate, December opens stronger again.";
  if(/usage|spike|api|meter|token/.test(t))
    return "Usage revenue is $18,940 for November. API calls did most of it: 42.8M events worth $9,412, peaking at 5.6M calls in a single day. AI tokens added $7,605 (1.9B tokens) and seats $3,923. The spike tracks your busiest customers scaling mid-month, not a metering error; every event arrived through omni.usage.record and was rated against each plan.";
  if(/invoice|run|next|bill|dec/.test(t))
    return "The next invoice run is December 1. All 1,284 active subscriptions renew that day, and November usage gets billed with them: 42.8M API calls, 1.9B tokens and seat counts, rated per plan. Invoices go out automatically, and anything that fails drops straight into dunning for Alfie to work.";
  if(/trial/.test(t))
    return "96 of your 1,284 subscriptions are on free trials. The nearest cohort ends December 9, Fernway Studio among them. Alfie sends the conversion nudge three days before a trial ends, with the card already on file, so most upgrades happen without a sales touch.";
  if(/subscription|plan|customer|active/.test(t))
    return "You have 1,284 active subscriptions. The largest is Copperline Systems on Enterprise at $4,800 MRR, then Northwind Labs on Scale at $1,450. One account needs eyes: Atlas Robotics is past due at $612, and its retry is waiting on your approval.";
  return "Here is Loopwork AI billing right now: MRR $48,290 (up 12.4 percent), 1,284 active subscriptions, $18,940 of November usage revenue, and $1,940 of $2,314 in failed payments already recovered by Alfie. Ask me about dunning, the usage spike, or the December 1 invoice run.";
}
function postAlfieThread(q){
  if(!alfieThread || !q) return;
  const u = document.createElement("div");
  u.className = "alfie-msg user"; u.textContent = q;
  alfieThread.appendChild(u);
  const a = document.createElement("div");
  a.className = "alfie-msg bot"; a.textContent = (alfieContext === "billing" ? billAlfieAnswer : alfieAnswer)(q);
  alfieThread.appendChild(a);
  alfieThread.scrollTop = alfieThread.scrollHeight;
}
function submitAlfieAsk(input, openDrawer){
  if(!input) return;
  const q = input.value.trim(); if(!q) return;
  input.value = "";
  if(openDrawer) openAlfieDrawer();
  postAlfieThread(q);
}
const railAskInput = $("#alfie-ask-input");
const railAskSend = $("#alfie-ask-send");
if(railAskSend) railAskSend.addEventListener("click", () => { setAlfieContext("dashboard"); submitAlfieAsk(railAskInput, true); });
if(railAskInput) railAskInput.addEventListener("keydown", e => { if(e.key === "Enter"){ setAlfieContext("dashboard"); submitAlfieAsk(railAskInput, true); } });
const billAskInput = $("#bill-alfie-ask-input");
const billAskSend = $("#bill-alfie-ask-send");
if(billAskSend) billAskSend.addEventListener("click", () => { setAlfieContext("billing"); submitAlfieAsk(billAskInput, true); });
if(billAskInput) billAskInput.addEventListener("keydown", e => { if(e.key === "Enter"){ setAlfieContext("billing"); submitAlfieAsk(billAskInput, true); } });
const drawerAskInput = $("#alfie-drawer-input");
const drawerAskSend = $("#alfie-drawer-send");
if(drawerAskSend) drawerAskSend.addEventListener("click", () => submitAlfieAsk(drawerAskInput, false));
if(drawerAskInput) drawerAskInput.addEventListener("keydown", e => { if(e.key === "Enter") submitAlfieAsk(drawerAskInput, false); });
$$(".alfie-homehip").forEach(bindAlfieChip);

/* ---------- (k) Dashboard sub-screens (first dashboard only) ---------- */
const DASH_TITLES = {overview:"Good evening, Jordan", payments:"Payments", orders:"Orders", invoices:"Invoices", items:"Items & inventory", customers:"Customers", team:"Team", devices:"Devices", payouts:"Payouts", memberships:"Memberships", loyalty:"Loyalty", campaigns:"Campaigns", reports:"Reports", disputes:"Disputes", settings:"Settings"};
let currentDashScreen = "";
function openDashScreen(name){
  const enteringSettings = name === "settings" && currentDashScreen !== "settings";
  currentDashScreen = name;
  $$("#view-dashboard [data-dash-link]").forEach(l => l.classList.toggle("active", l.dataset.dashLink === name));
  $$("#view-dashboard .dash-screen").forEach(sc => { sc.hidden = sc.dataset.screen !== name; });
  const h2 = $("#view-dashboard .dash-head h2");
  if(h2 && DASH_TITLES[name]) h2.textContent = DASH_TITLES[name];
  /* Settings starts with Alfie closed: collapse the rail and close the
     drawer on entry only, so the user can still open either while there. */
  if(enteringSettings){
    closeAlfieDrawer();
    const dashBody = $("#view-dashboard .dash-body");
    if(dashBody) dashBody.classList.add("alfie-homeollapsed");
  }
}
$$("#view-dashboard [data-dash-link]").forEach(link => link.addEventListener("click", e => {
  e.preventDefault();
  const name = link.dataset.dashLink;
  openDashScreen(name);
  if(location.hash !== "#" + name) history.pushState(null, "", "#" + name);
  /* pushState does not fire hashchange; Settings needs it to return to
     its landing when the sidebar link is used from a subpage. */
  if(name === "settings") window.dispatchEvent(new HashChangeEvent("hashchange"));
}));
/* Deep links: sample-2.html#memberships opens that screen on load,
   and hash/back navigation keeps the screen in sync. Report screens
   (report-*) are handled by the Reports block below. */
function dashFromHash(){
  const name = location.hash.slice(1);
  if(!name) openDashScreen("overview");
  else if(DASH_TITLES[name]) openDashScreen(name);
}
if($("#view-dashboard")){
  dashFromHash();
  window.addEventListener("hashchange", dashFromHash);
  window.addEventListener("popstate", dashFromHash);
}


/* ---------- Sample 2: Settings rebuild (grouped, tabbed, 360 coverage) ---------- */
(function(){
  const root = $("#s2-settings-root");
  if(!root) return;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const F = (label,type,value,extra) => Object.assign({label,type:type||"text",value:value||""},extra||{});
  const T = (label,on,note) => ({label,on:!!on,note:note||""});
  const R = (title,sub,value) => ({title,sub,value});
  const A = (label,msg,extra) => Object.assign({label,msg},extra||{});
  const SEC = (title,extra) => Object.assign({title},extra||{});
  const TAB = (id,title,sections) => ({id,title,sections});
  const PAGE = (id,group,icon,title,desc,tabs) => ({id,group,icon,title,desc,tabs});

  const PAGES = [
  PAGE("personal","Personal settings","◉","Personal details","Contact information, password, authentication methods and active sessions.",[
    TAB("profile","Profile",[SEC("Your details",{fields:[F("Full name","text","Jordan Kim",{required:1}),F("Email","email","jordan@mapleandmain.ca",{required:1}),F("Phone","tel","(416) 555-0148"),F("Role","select","Owner",{options:["Owner","Manager","Shift lead","Barista"]}),F("Time zone","select","America/Toronto",{options:["America/Toronto","America/Vancouver","America/Winnipeg","America/Halifax"]}),F("Language","select","English (Canada)",{options:["English (Canada)","Français (Canada)"]})]}),
    SEC("Sign-in and security",{toggles:[T("Two-factor authentication",1),T("Biometric sign-in on this device",1),T("Email me about new sign-ins",1)],rows:[R("Password","Last changed 42 days ago","Change"),R("Active sessions","MacBook Pro, Toronto · iPhone, Toronto","2 active")],actions:[A("Change password","Password reset link sent to jordan@mapleandmain.ca ✓"),A("Sign out other sessions","Other sessions signed out ✓")]})])
  ]),
  PAGE("communication","Personal settings","✉","Communication preferences","Customize the emails, SMS and push notifications you receive.",[
    TAB("you","For you",[SEC("Delivery",{fields:[F("Notification email","email","jordan@mapleandmain.ca",{required:1}),F("SMS number","tel","(416) 555-0148"),F("Daily summary time","time","08:00")],toggles:[T("Daily Alfie summary by email",1),T("Payout notifications",1),T("Dispute and chargeback alerts",1),T("Low stock and device alerts",1),T("Product updates from Omni",0)]}),
    SEC("Team notifications",{note:"Choose who on your team receives operational emails.",toggles:[T("Managers get payout emails",1),T("Shift leads get low stock alerts",1),T("Owners only get fee and pricing emails",1)],actions:[A("Manage team recipients","Team notification recipients saved ✓",{goto:"team"})]})])
  ]),
  PAGE("business","Account settings","▦","Business","Account details, account health, public info, legal entity and custom domains.",[
    TAB("account-details","Account details",[SEC("Account",{fields:[F("Account name","text","Maple & Main Café",{required:1}),F("Omni account ID","text","omni_acct_maple_main",{readonly:1}),F("Business address","text","2148 Danforth Ave",{required:1}),F("City","text","Toronto",{required:1}),F("Province","select","Ontario",{options:["Ontario","British Columbia","Alberta","Quebec","Manitoba","Nova Scotia"]}),F("Postal code","text","M4C 1J2",{required:1}),F("Phone","tel","(416) 555-0148"),F("Support email","email","hello@mapleandmain.ca",{required:1})],toggles:[T("Phone verification complete",1)]})]),
    TAB("account-status","Account status",[SEC("Health",{rows:[R("Payments","Accepting cards, Interac and RenPay QR","Active"),R("Payouts","Next payout $3,611.58 to linked bank","On schedule"),R("Identity verification","Business and owner verified","Verified"),R("Dispute rate","1 dispute in 90 days","Healthy")],note:"Alfie watches account health and prepares anything that needs your attention before it can affect payments or payouts."})]),
    TAB("business-details","Business details",[SEC("Legal and public details",{fields:[F("Legal business name","text","Maple & Main Café Inc.",{required:1}),F("Business type","select","Corporation",{options:["Sole proprietorship","Partnership","Corporation","Nonprofit"]}),F("Industry","select","Food and beverage",{options:["Food and beverage","Retail","Beauty and wellness","Fitness and memberships","Professional services","E-commerce"]}),F("Website","url","https://mapleandmain.ca"),F("Statement descriptor","text","MAPLE MAIN CAFE",{required:1}),F("Public phone","tel","(416) 555-0148")]})]),
    TAB("tax-details","Tax details",[SEC("Tax registration",{fields:[F("HST/GST number","text","123456789 RT0001"),F("HST rate (%)","number","13",{min:0,max:30,step:"0.1",required:1}),F("Tax reserve account","select","Linked bank, separate reserve",{options:["Linked bank, separate reserve","Same account as payouts","Do not reserve automatically"]})],toggles:[T("Alfie sets tax aside from every sale",1),T("Charge tax by default on new items",1)],note:"Tax reserve is separate from payouts so HST is ready when it is due."})]),
    TAB("branding","Branding",[SEC("Customer-facing brand",{fields:[F("Display name","text","Maple & Main Café",{required:1}),F("Logo text","text","M&M"),F("Accent","select","Black gradient",{options:["Black gradient","Silver gradient","Charcoal","Slate blue"]}),F("Receipt footer","text","Thank you for supporting local.")],toggles:[T("Show logo on receipts",1),T("Show logo on checkout and portal",1)],actions:[A("Preview customer portal","Opening the branded customer portal preview",{href:"sample-8.html"})]})]),
    TAB("locations","Locations",[SEC("Locations",{rows:[R("Danforth","2148 Danforth Ave, Toronto","Primary"),R("Scarborough","Kingston Road, Scarborough","Active"),R("King Street","King Street West, Toronto","Active")],fields:[F("Default location","select","Danforth",{options:["Danforth","Scarborough","King Street","All locations"]})],actions:[A("Add location","Location draft created. Add its devices and team next ✓")]})]),
    TAB("customer-emails","Customer emails",[SEC("Receipts and messages",{fields:[F("From name","text","Maple & Main Café",{required:1}),F("Reply-to email","email","hello@mapleandmain.ca",{required:1}),F("Receipt subject","text","Your Maple & Main receipt")],toggles:[T("Email receipts to customers",1),T("Print paper receipts by default",0),T("Send membership renewal reminders",1),T("Send failed payment recovery emails",1)]})])
  ]),
  PAGE("payouts","Account settings","⬢","Linked accounts and payouts","Bank accounts, payout timing, transfer rules and settlement currency.",[
    TAB("bank","Bank account",[SEC("Where payouts land",{rows:[R("Linked bank account","Maple & Main Café · chequing ending 4821","Linked"),R("Tax reserve","Held separately by Alfie","Active"),R("Renda Business account","Optional alternative, not required","Not linked")],note:"Omni is for any business. Payouts land in your linked bank account, whichever bank you use. A Renda Business account can be linked instead, but no Renda account is required.",actions:[A("Update bank account","Bank update flow started. The current account stays active until verified ✓"),A("Link Renda Business instead","Renda linking is optional. Your current bank remains the payout account ✓")]})]),
    TAB("schedule","Payout schedule",[SEC("Timing",{fields:[F("Payout speed","select","Next business day",{options:["Next business day","2 business days","Weekly on Friday"]}),F("Minimum payout ($)","number","10",{min:0,step:"0.01"}),F("Settlement currency","select","CAD",{options:["CAD","USD"]})],toggles:[T("Automatic payouts",1),T("Hold payouts below the minimum",1),T("Notify me when a payout is sent",1)]})])
  ]),
  PAGE("team-security","Account settings","⬣","Team and security","Team members, roles, account security, authorized apps and shared resources.",[
    TAB("team","Team",[SEC("People and access",{rows:[R("Jordan Kim","Owner · full dashboard access","Owner"),R("Amara S.","Shift lead · payments and refunds","Active"),R("Mateo T.","Barista · take payments","Active")],actions:[A("Invite team member","Invite draft ready. Choose a role in Team to send it ✓",{goto:"team"}),A("Open Team","Opening Team",{goto:"team"})]})]),
    TAB("roles","Roles and permissions",[SEC("Defaults",{fields:[F("Default new member access","select","Take payments",{options:["Take payments","Take payments and refunds","Full dashboard access"]}),F("Refund approval limit ($)","number","50",{min:0,step:"1"})],toggles:[T("Require manager approval for voids",1),T("Require owner approval for bank changes",1),T("Require two-factor for owners and managers",1)]})]),
    TAB("apps","Authorized apps",[SEC("Connected tools",{rows:[R("Accounting export","Nightly sales and tax summary","Connected"),R("Developer Console","API keys, webhooks and logs","Connected")],actions:[A("Open Developer Console","Opening Developer Console",{href:"sample-6.html"})]})])
  ]),
  PAGE("approvals","Account settings","⚖","Approvals","Manage rules and approvals for highly sensitive actions.",[
    TAB("rules","Approval rules",[SEC("Sensitive actions",{fields:[F("Refund approval above ($)","number","50",{min:0}),F("Discount approval above (%)","number","15",{min:0,max:100}),F("Cash payout approval above ($)","number","100",{min:0})],toggles:[T("Owner approval for payout account changes",1),T("Manager approval for voids",1),T("Two-person approval for closing the account",1)],note:"Alfie can prepare sensitive actions, but a person with the right role approves them."})])
  ]),
  PAGE("plans-fees","Account settings","◍","Plans and fees","Cost management for your Omni products and services.",[
    TAB("pricing","Pricing",[SEC("Payments",{note:"Concept pricing shown for this preview. Payments are processed by licensed partners and final pricing can vary by business.",rows:[R("In-person cards","Tap, chip and swipe at the counter","2.4% + 15¢"),R("Interac","Debit at the counter","0.7% + 7¢"),R("RenPay QR","Customer pays by QR, settled instantly","1.5%"),R("Online checkout","Cards on your website and payment links","2.7% + 30¢"),R("Keyed payments","Card details entered by hand","3.2% + 15¢")]}),
    SEC("Devices and products",{rows:[R("Omni Register","Counter display for seller and customer","$999"),R("Omni Terminal","Handheld tableside terminal","$399"),R("Omni Stand","Tablet stand for the counter","$249"),R("Omni Tap","Screenless reader paired with the phone app","$69"),R("Memberships and customer portal","Recurring plans, member self-service and recovery","Included")],actions:[A("See devices","Opening Devices",{goto:"devices"})]})]),
    TAB("invoice-history","Invoice history",[SEC("Omni invoices",{rows:[R("November 2026","Processing and product fees","Paid"),R("October 2026","Processing and product fees","Paid"),R("September 2026","Processing and product fees","Paid")],actions:[A("Download latest invoice","Latest Omni invoice prepared for download ✓")]})]),
    TAB("fees","Fees",[SEC("Fee breakdown",{rows:[R("Today","96 payments · gross $3,842.16","$65.68 fees"),R("RenPay savings","31% of sales paid by RenPay QR","$33.09 avoided"),R("Dispute fee","Only if a dispute is lost","$15.00")],toggles:[T("Email a monthly fee summary",1),T("Alfie explains unusual fee changes",1)]})])
  ]),
  PAGE("compliance","Account settings","▤","Compliance and documents","PCI compliance, identity documents, agreements and legacy exports.",[
    TAB("documents","Documents",[SEC("Verification",{rows:[R("Business registration","Maple & Main Café Inc.","Verified"),R("Owner identity","Government ID checked","Verified"),R("PCI compliance","Handled by certified processors","Covered"),R("Processing agreement","Licensed partner terms","Accepted")],actions:[A("Upload document","Document upload started ✓"),A("Download agreements","Agreements prepared for download ✓")]})])
  ]),
  PAGE("data","Account settings","⬡","Data and privacy","Exports, retention, customer data requests and account closure.",[
    TAB("exports","Exports",[SEC("Your data",{fields:[F("Export format","select","CSV",{options:["CSV","JSON"]}),F("Scheduled export","select","Monthly",{options:["Off","Weekly","Monthly","Quarterly"]})],toggles:[T("Include customer contact details in exports",0),T("Email export links only to owners",1)],actions:[A("Export account data","Account export prepared. A secure download link was emailed ✓")]})]),
    TAB("danger","Danger zone",[SEC("Close or transfer",{note:"Closing stops new payments and memberships after final payouts and tax reserve are settled. This preview does not close anything.",fields:[F("Type CLOSE to confirm","text","",{placeholder:"CLOSE"})],actions:[A("Request account closure","Closure request recorded for owner review. Nothing has closed ✓",{danger:1,confirmField:"Type CLOSE to confirm",confirmValue:"CLOSE"})]})])
  ]),

  PAGE("payments","Product settings","▣","Payments","Payment methods, RenPay QR, Interac, tipping, refunds and receipts.",[
    TAB("methods","Payment methods",[SEC("Accepted at checkout",{toggles:[T("Cards, tap and chip",1),T("Interac debit",1),T("RenPay QR",1),T("Apple Pay and Google Pay",1),T("Cash",1),T("Gift cards",1)],fields:[F("Default payment method","select","RenPay QR",{options:["RenPay QR","Card","Interac","Cash"]})]})]),
    TAB("tipping","Tipping",[SEC("Tip prompt",{note:"Tipping is also managed on the Team screen, where recorded tips and pooling live.",toggles:[T("Accept tips",1),T("Allow a custom tip amount",1)],fields:[F("Preset 1 (%)","number","15",{min:0,max:100}),F("Preset 2 (%)","number","18",{min:0,max:100}),F("Preset 3 (%)","number","20",{min:0,max:100}),F("How tips are shared","select","Pooled across the shift",{options:["Pooled across the shift","Kept by each team member"]})],actions:[A("Open tipping and recorded tips","Opening Team tipping settings",{goto:"team"})]})]),
    TAB("refunds","Refunds",[SEC("Refund rules",{fields:[F("Refund window (days)","number","30",{min:0}),F("Manager approval above ($)","number","50",{min:0})],toggles:[T("Allow refunds to original payment method",1),T("Email refund receipts",1),T("Alfie flags duplicate charges",1)]})])
  ]),
  PAGE("pos","Product settings","▥","Point of sale and devices","Register, Stand, Terminal, Tap, printers, cash drawer and offline mode.",[
    TAB("devices","Devices",[SEC("Paired devices",{rows:[R("Register 1","Danforth counter · customer display on","Online"),R("Omni Terminal","Tableside · battery 82%","Online"),R("Omni Reader","Market stall · battery 24%","Charge soon")],actions:[A("Open Devices","Opening Devices and cash drawer",{goto:"devices"}),A("Pair a device","Pairing started. Enter the code shown on the device ✓",{goto:"devices"})]})]),
    TAB("counter","Counter setup",[SEC("At the counter",{toggles:[T("Customer display shows items and total",1),T("Print receipts automatically",0),T("Open cash drawer on cash sales",1),T("Offline payments when internet drops",1)],fields:[F("Offline limit per payment ($)","number","100",{min:0}),F("Receipt printer","select","Counter printer",{options:["Counter printer","Kitchen printer","No printer"]})]})])
  ]),
  PAGE("checkout","Product settings","⬔","Checkout and payment links","Online checkout, payment links, QR codes and buy buttons.",[
    TAB("checkout","Checkout",[SEC("Online checkout",{fields:[F("Checkout display name","text","Maple & Main Café",{required:1}),F("Success message","text","Order confirmed. See you soon."),F("Abandoned checkout reminder","select","After 2 hours",{options:["Off","After 30 minutes","After 2 hours","Next day"]})],toggles:[T("RenPay at online checkout",1),T("Apple Pay and Google Pay",1),T("Save cards for returning customers",1)],actions:[A("Preview online checkout","Opening Omni online checkout",{href:"sample-4.html"})]})]),
    TAB("links","Payment links",[SEC("Links and QR",{toggles:[T("Payment links expire after 7 days",1),T("Allow customers to enter their own amount",0),T("Show RenPay QR on printed receipts",1)],actions:[A("Create payment link","Payment link draft created ✓",{goto:"payments"})]})])
  ]),
  PAGE("memberships","Product settings","◎","Memberships and customer portal","Plans, freezes, failed payment recovery and member self-service.",[
    TAB("memberships","Memberships",[SEC("Recurring members",{rows:[R("Coffee Club","$29 per month","Active"),R("Beans at Home","$39 per month","Active"),R("All-Access Café","$79 per month","Active")],toggles:[T("Members can freeze or pause",1),T("Alfie recovers failed membership payments",1),T("Send renewal reminders",1)],actions:[A("Open Memberships","Opening Memberships",{goto:"memberships"})]})]),
    TAB("portal","Customer portal",[SEC("Optional hosted portal",{note:"Businesses with their own account pages can keep them and let Omni power the recurring payment behind the scenes.",toggles:[T("Customer portal enabled",1),T("Members can update card",1),T("Members can change plan",1),T("Members can pause",1),T("Members can cancel",1),T("Members can download invoices",1)],actions:[A("Preview portal","Opening customer portal preview",{href:"sample-8.html"}),A("Copy portal link","Portal link copied ✓")]})])
  ]),
  PAGE("loyalty","Product settings","✦","Loyalty","Points, rewards, enrolment and member recognition.",[
    TAB("program","Program",[SEC("Maple & Main Rewards",{fields:[F("Program name","text","Maple & Main Rewards",{required:1}),F("Points per $1","number","1",{min:0,step:"0.5"}),F("Reward at points","number","400",{min:1}),F("Reward","text","Free latte",{required:1})],toggles:[T("Program active",1),T("Enrol RenPay customers automatically",1)],actions:[A("Open Loyalty","Opening Loyalty",{goto:"loyalty"})]})])
  ]),
  PAGE("campaigns","Product settings","➤","Campaigns","Offers, audiences, channels and sending rules.",[
    TAB("sending","Sending",[SEC("Campaign defaults",{fields:[F("Default channel","select","Email",{options:["Email","SMS","RenPay QR and receipts","Counter sign"]}),F("Quiet hours start","time","21:00"),F("Quiet hours end","time","08:00")],toggles:[T("Only send to opted-in customers",1),T("Alfie suggests quiet-hour offers",1)],actions:[A("Open Campaigns","Opening Campaigns",{goto:"campaigns"})]})])
  ]),
  PAGE("items","Product settings","▦","Items and inventory","Catalogue, stock alerts, taxes by item and supplier orders.",[
    TAB("inventory","Inventory",[SEC("Stock",{fields:[F("Low stock threshold","number","6",{min:0}),F("Default category","select","Drinks",{options:["Drinks","Food","Retail","Other"]})],toggles:[T("Track inventory",1),T("Alfie prepares supplier orders",1),T("Warn before selling out-of-stock items",1)],actions:[A("Open Items and inventory","Opening Items and inventory",{goto:"items"})]})])
  ]),
  PAGE("orders","Product settings","☰","Orders","Pickup, fulfilment, order notifications and kitchen flow.",[
    TAB("fulfilment","Fulfilment",[SEC("Order flow",{fields:[F("Default preparation time (minutes)","number","10",{min:0}),F("Pickup instructions","text","Collect at the Danforth counter.")],toggles:[T("Accept online pickup orders",1),T("Notify customers when ready",1),T("Print kitchen tickets",1)],actions:[A("Open Orders","Opening Orders",{goto:"orders"})]})])
  ]),
  PAGE("invoices","Product settings","▤","Invoices","Invoice branding, due dates, reminders and payment options.",[
    TAB("invoicing","Invoicing",[SEC("Invoice defaults",{fields:[F("Payment terms","select","Due in 14 days",{options:["Due on receipt","Due in 7 days","Due in 14 days","Due in 30 days"]}),F("Invoice prefix","text","MM-"),F("Late reminder","select","3 days after due date",{options:["Off","On due date","3 days after due date","7 days after due date"]})],toggles:[T("Accept RenPay on invoices",1),T("Accept cards on invoices",1),T("Alfie sends polite reminders",1)],actions:[A("Open Invoices","Opening Invoices",{goto:"invoices"})]})])
  ]),
  PAGE("disputes","Product settings","⬣","Disputes","Chargeback alerts, evidence and Alfie dispute preparation.",[
    TAB("evidence","Evidence",[SEC("Dispute handling",{toggles:[T("Alfie gathers evidence automatically",1),T("Alert owners immediately",1),T("Require approval before submitting evidence",1)],rows:[R("Open dispute","$86.20 · evidence due Dec 24","Ready")],actions:[A("Review dispute","Opening Disputes",{goto:"disputes"})]})])
  ]),
  PAGE("reports","Product settings","▥","Reports and exports","Sales, payment methods, items, team, taxes, transactions and loss.",[
    TAB("reports","Reports",[SEC("Reporting defaults",{fields:[F("Week starts on","select","Monday",{options:["Monday","Sunday"]}),F("Scheduled summary","select","Weekly",{options:["Off","Daily","Weekly","Monthly"]}),F("Export format","select","CSV",{options:["CSV","PDF"]})],toggles:[T("Include loss and void flags",1),T("Alfie explains report changes",1)],actions:[A("Open Reports","Opening Reports",{goto:"reports"})]})])
  ]),
  PAGE("notifications","Product settings","♪","Notifications","Operational alerts for payments, payouts, stock, devices and disputes.",[
    TAB("alerts","Alerts",[SEC("Business alerts",{toggles:[T("Payment declined alerts",1),T("Payout sent alerts",1),T("Low stock alerts",1),T("Device battery and offline alerts",1),T("Dispute deadline alerts",1),T("Membership failed payment alerts",1)]})])
  ]),
  PAGE("developers","Product settings","⌘","Developers","API keys, webhooks, sandbox, logs and integration settings.",[
    TAB("api","API and webhooks",[SEC("Developer access",{rows:[R("Developer Console","Keys, webhooks, logs, sandbox and workbench","Private"),R("Documentation","Guides for accepting payments and billing","Public"),R("API reference","Endpoints, parameters and Try it","Public")],toggles:[T("Email owners about API errors",1),T("Require approval for live key changes",1)],actions:[A("Open Developer Console","Opening Developer Console",{href:"sample-6.html"}),A("Open Documentation","Opening Documentation",{href:"sample-7.html"}),A("Open API reference","Opening API reference",{href:"sample-9.html"})]})])
  ]),

  PAGE("alfie","Alfie settings","✧","Alfie","Reconciliation, tax reserve, prepared actions, insights and payroll summary.",[
    TAB("overview","Overview",[SEC("What Alfie does",{note:"Alfie reconciles payments, sets tax aside, prepares payouts and flags exceptions. Sensitive actions still need your approval.",toggles:[T("Reconcile payments automatically",1),T("Set HST aside from every sale",1),T("Prepare payout explanations",1),T("Flag unusual fees, voids and loss",1)]})]),
    TAB("actions","Prepared actions",[SEC("Approval level",{fields:[F("Auto-approve refunds up to ($)","number","0",{min:0}),F("Auto-order low stock up to ($)","number","0",{min:0})],toggles:[T("Prepare payment links for declined payments",1),T("Prepare supplier orders",1),T("Recover failed membership payments",1),T("Gather dispute evidence",1)]})]),
    TAB("insights","Insights",[SEC("Insights and summaries",{fields:[F("Morning summary time","time","08:00"),F("Weekly review day","select","Monday",{options:["Monday","Tuesday","Wednesday","Thursday","Friday"]})],toggles:[T("Daily cash flow summary",1),T("Weekly sales and labour insight",1),T("RenPay savings insight",1)]})]),
    TAB("payroll","Payroll summary",[SEC("Optional setup, export only",{payroll:1})])
  ])
  ];

  const byId = {};
  PAGES.forEach(p => byId[p.id] = p);
  let saved = {};
  try{ saved = JSON.parse(localStorage.getItem("omni-s2-settings-v1") || "{}"); }catch(e){ saved = {}; }
  function persist(){ try{ localStorage.setItem("omni-s2-settings-v1", JSON.stringify(saved)); }catch(e){} }
  function toast(msg){
    const t = $("#s2-toast"), m = $("#s2-toast-msg"), u = $("#s2-toast-undo");
    if(!t || !m){ return; }
    m.textContent = msg; if(u) u.hidden = true; t.hidden = false;
    clearTimeout(toast._timer); toast._timer = setTimeout(() => { t.hidden = true; }, 3200);
  }
  function fieldHtml(page,tab,sec,f,i){
    const name = page.id+"."+tab.id+"."+f.label;
    const val = Object.prototype.hasOwnProperty.call(saved,name) ? saved[name] : f.value;
    const id = "set-" + name.replace(/[^a-z0-9]+/gi,"-").toLowerCase() + "-" + i;
    let control = "";
    if(f.type === "select"){
      control = '<select id="'+id+'" name="'+esc(name)+'"'+(f.required?" required":"")+'>' + (f.options||[]).map(o => '<option'+(o===val?" selected":"")+'>'+esc(o)+'</option>').join("") + '</select>';
    } else {
      control = '<input id="'+id+'" name="'+esc(name)+'" type="'+esc(f.type)+'" value="'+esc(val)+'"' +
        (f.required?" required":"") + (f.readonly?" readonly":"") +
        (f.min!==undefined?' min="'+f.min+'"':"") + (f.max!==undefined?' max="'+f.max+'"':"") +
        (f.step?' step="'+f.step+'"':"") + (f.placeholder?' placeholder="'+esc(f.placeholder)+'"':"") + '>';
    }
    return '<div class="field"><label for="'+id+'">'+esc(f.label)+(f.required?" *":"")+'</label>'+control+'</div>';
  }
  function toggleHtml(page,tab,t,i){
    const name = page.id+"."+tab.id+"."+t.label;
    const on = Object.prototype.hasOwnProperty.call(saved,name) ? !!saved[name] : t.on;
    return '<div class="switch-row"><span>'+esc(t.label)+(t.note?'<small class="s2-set-note">'+esc(t.note)+'</small>':"")+'</span><span class="switch"><input type="checkbox" name="'+esc(name)+'" role="switch" aria-checked="'+on+'" aria-label="'+esc(t.label)+'"'+(on?" checked":"")+'><i></i></span></div>';
  }
  function payrollHtml(){
    return '<div class="switch-row"><span>Let Alfie prepare a payroll summary</span><span class="switch"><input type="checkbox" id="s2-payroll-enabled" role="switch" aria-checked="false" aria-label="Let Alfie prepare a payroll summary"><i></i></span></div>' +
    '<p class="panel-note">Alfie calculates hours and tips from Omni data into a summary you export to your payroll provider or tool. Omni does not run payroll: deductions, remittances and filing stay with your provider. Nothing is prepared unless you turn this on.</p>' +
    '<div id="s2-payroll-options" hidden><div class="s2-form-grid">' +
    '<div class="field"><label for="s2-payroll-period">Pay period</label><select id="s2-payroll-period"><option value="weekly" selected>Weekly</option><option value="biweekly">Biweekly</option></select></div>' +
    '<div class="field"><label for="s2-payroll-format">Export format</label><select id="s2-payroll-format"><option value="csv" selected>CSV</option></select></div></div>' +
    '<div class="switch-row"><span>Include recorded tips in the summary</span><span class="switch"><input type="checkbox" id="s2-payroll-tips" role="switch" aria-checked="true" aria-label="Include recorded tips in the summary" checked><i></i></span></div></div>' +
    '<p class="panel-note" id="s2-payroll-settings-status" role="status">Off. Alfie is not preparing a payroll summary.</p>';
  }
  function sectionHtml(page,tab,sec){
    let h = '<article class="panel span2 s2-set-panel"><div class="panel-head"><h3>'+esc(sec.title)+'</h3></div>';
    if(sec.note) h += '<p class="panel-note s2-set-lede">'+esc(sec.note)+'</p>';
    if(sec.payroll) h += payrollHtml();
    if(sec.rows) h += sec.rows.map(r => '<div class="dev-row"><div><strong>'+esc(r.title)+'</strong><small>'+esc(r.sub)+'</small></div><span class="status ok">'+esc(r.value)+'</span></div>').join("");
    if(sec.fields) h += '<div class="set-form s2-set-fields">' + sec.fields.map((f,i) => fieldHtml(page,tab,sec,f,i)).join("") + '</div>';
    if(sec.toggles) h += sec.toggles.map((t,i) => toggleHtml(page,tab,t,i)).join("");
    if(sec.actions) h += '<div class="s2-set-actions">' + sec.actions.map(a =>
      '<button type="button" class="btn '+(a.danger?"btn-ghost-dark s2-set-danger":"btn-ghost-dark")+' btn-sm" data-s2-set-action="'+esc(a.label)+'" data-msg="'+esc(a.msg)+'"' +
      (a.goto?' data-goto="'+esc(a.goto)+'"':"") + (a.href?' data-href="'+esc(a.href)+'"':"") +
      (a.confirmField?' data-confirm-field="'+esc(a.confirmField)+'" data-confirm-value="'+esc(a.confirmValue)+'"':"") + '>'+esc(a.label)+'</button>').join("") + '</div>';
    return h + '</article>';
  }
  function pageHtml(page){
    const tabs = page.tabs.map((tab,i) =>
      '<button type="button" role="tab" class="s2-set-tab'+(i===0?" active":"")+'" data-s2-set-tab="'+tab.id+'" aria-selected="'+(i===0)+'">'+esc(tab.title)+'</button>').join("");
    const panels = page.tabs.map((tab,i) =>
      '<form class="s2-set-tabpanel" data-s2-set-panel="'+tab.id+'" novalidate'+(i===0?"":" hidden")+'>' +
      '<div class="dash-grid">' + tab.sections.map(sec => sectionHtml(page,tab,sec)).join("") + '</div>' +
      '<p class="s2-form-error" role="alert" hidden></p>' +
      '<div class="s2-set-savebar"><button type="button" class="btn btn-ghost-dark" data-s2-set-back>All settings</button><span class="s2-set-saved" role="status" hidden>Saved ✓</span><button type="submit" class="btn btn-dark">Save changes</button></div></form>').join("");
    return '<div class="s2-set-page" data-s2-set-page="'+page.id+'" hidden>' +
      '<button type="button" class="s2-set-crumb" data-s2-set-back><span aria-hidden="true">←</span> All settings</button>' +
      '<h3 class="s2-set-title" tabindex="-1">'+esc(page.title)+'</h3><p class="s2-set-desc">'+esc(page.desc)+'</p>' +
      (page.tabs.length > 1 ? '<div class="s2-set-tabs" role="tablist" aria-label="'+esc(page.title)+' sections">'+tabs+'</div>' : '<div class="s2-set-tabs" role="tablist" aria-label="'+esc(page.title)+' sections">'+tabs+'</div>') +
      panels + '</div>';
  }
  const groups = ["Personal settings","Account settings","Product settings","Alfie settings"];
  root.innerHTML =
    '<div class="s2-set-home" data-s2-set-home>' +
      '<div class="s2-set-searchrow"><label class="s2-set-search"><span aria-hidden="true">⌕</span><input type="search" id="s2-set-search" placeholder="Search settings" aria-label="Search settings"></label><span class="s2-set-count" id="s2-set-count" role="status"></span></div>' +
      groups.map(g => '<section class="panel s2-set-group" data-s2-set-group="'+esc(g)+'"><div class="s2-set-group-head"><h3>'+esc(g)+'</h3><span class="s2-set-group-count">'+PAGES.filter(p => p.group === g).length+(PAGES.filter(p => p.group === g).length===1?' area':' areas')+'</span></div><div class="s2-set-grid">' +
        PAGES.filter(p => p.group === g).map(p =>
          '<button type="button" class="s2-set-entry" data-s2-set-open="'+p.id+'" data-search="'+esc((p.title+" "+p.desc+" "+g).toLowerCase())+'">' +
          '<span class="s2-set-ico" aria-hidden="true">'+esc(p.icon)+'</span><span><strong>'+esc(p.title)+'</strong><small>'+esc(p.desc)+'</small></span></button>').join("") +
        '</div></section>').join("") +
      '<p class="panel panel-note" id="s2-set-empty" hidden>No settings match that search.</p>' +
    '</div>' + PAGES.map(pageHtml).join("");

  const home = $("[data-s2-set-home]", root);
  function showPage(id, tabId, push){
    const page = byId[id];
    const interacted = !!push;
    home.hidden = !!page;
    $$("[data-s2-set-page]", root).forEach(el => { el.hidden = !page || el.dataset.s2SetPage !== id; });
    if(page){
      const tab = page.tabs.find(t => t.id === tabId) || page.tabs[0];
      const pageEl = $('[data-s2-set-page="'+id+'"]', root);
      $$("[data-s2-set-tab]", pageEl).forEach(b => {
        const on = b.dataset.s2SetTab === tab.id;
        b.classList.toggle("active", on); b.setAttribute("aria-selected", String(on));
      });
      $$("[data-s2-set-panel]", pageEl).forEach(p => { p.hidden = p.dataset.s2SetPanel !== tab.id; });
      if(push){
        const hash = "#settings/" + id + (tab.id !== page.tabs[0].id ? "/" + tab.id : "");
        if(location.hash !== hash) history.pushState(null,"",hash);
      }
    } else if(push && location.hash !== "#settings"){
      history.pushState(null,"","#settings");
    }
    if(interacted){
      const top = root.getBoundingClientRect().top + window.scrollY - 84;
      window.scrollTo({top:Math.max(0,top),behavior:"auto"});
      if(page){
        const title = $('[data-s2-set-page="'+id+'"] .s2-set-title', root);
        if(title) title.focus({preventScroll:true});
      }
    }
  }
  function fromHash(){
    const parts = location.hash.slice(1).split("/");
    if(parts[0] !== "settings") return;
    openDashScreen("settings");
    showPage(parts[1] || "", parts[2] || "", false);
  }
  root.addEventListener("click", e => {
    const open = e.target.closest("[data-s2-set-open]");
    if(open){ showPage(open.dataset.s2SetOpen, "", true); return; }
    if(e.target.closest("[data-s2-set-back]")){ showPage("", "", true); return; }
    const tabBtn = e.target.closest("[data-s2-set-tab]");
    if(tabBtn){
      const pageEl = tabBtn.closest("[data-s2-set-page]");
      showPage(pageEl.dataset.s2SetPage, tabBtn.dataset.s2SetTab, true);
      return;
    }
    const act = e.target.closest("[data-s2-set-action]");
    if(act){
      if(act.dataset.confirmField){
        const form = act.closest("form");
        const input = form ? $$("input", form).find(i => i.name.endsWith("." + act.dataset.confirmField)) : null;
        if(!input || input.value.trim() !== act.dataset.confirmValue){
          const err = form ? $(".s2-form-error", form) : null;
          if(err){ err.textContent = "Type " + act.dataset.confirmValue + " to confirm first."; err.hidden = false; }
          if(input) input.focus();
          return;
        }
      }
      toast(act.dataset.msg);
      if(act.dataset.href){ window.location.href = act.dataset.href; return; }
      if(act.dataset.goto){
        if(act.dataset.goto === "reports"){
          const r = document.querySelector('[data-s2-report-link="summary"]');
          if(r) r.click();
        } else {
          const link = document.querySelector('[data-dash-link="'+act.dataset.goto+'"]');
          if(link) link.click();
        }
      }
    }
  });
  root.addEventListener("change", e => {
    if(e.target.matches('.switch input[type="checkbox"]')) e.target.setAttribute("aria-checked", String(e.target.checked));
  });
  root.addEventListener("submit", e => {
    e.preventDefault();
    const form = e.target;
    const err = $(".s2-form-error", form);
    let firstBad = null, message = "";
    $$("input,select", form).forEach(input => {
      if(!input.name) return;
      const label = (form.querySelector('label[for="'+input.id+'"]') || {}).textContent || input.name;
      let bad = "";
      if(input.required && !String(input.value).trim()) bad = label.replace(" *","") + " is required.";
      else if(input.type === "email" && input.value && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(input.value)) bad = "Enter a valid email address.";
      else if(input.type === "url" && input.value && !/^https?:\/\//.test(input.value)) bad = "Enter a full URL starting with https://.";
      else if(input.type === "number" && input.value !== ""){
        const n = Number(input.value);
        if(isNaN(n)) bad = label + " must be a number.";
        else if(input.min !== "" && n < Number(input.min)) bad = label + " must be at least " + input.min + ".";
        else if(input.max !== "" && n > Number(input.max)) bad = label + " must be at most " + input.max + ".";
      }
      input.setAttribute("aria-invalid", bad ? "true" : "false");
      if(bad && !firstBad){ firstBad = input; message = bad; }
    });
    if(firstBad){
      if(err){ err.textContent = message; err.hidden = false; }
      firstBad.focus();
      return;
    }
    if(err) err.hidden = true;
    $$("input,select", form).forEach(input => {
      if(!input.name) return;
      saved[input.name] = input.type === "checkbox" ? input.checked : input.value;
    });
    persist();
    const savedEl = $(".s2-set-saved", form);
    if(savedEl){ savedEl.hidden = false; setTimeout(() => { savedEl.hidden = true; }, 2200); }
    const pageEl = form.closest("[data-s2-set-page]");
    toast((pageEl ? byId[pageEl.dataset.s2SetPage].title : "Settings") + " saved ✓");
  });
  const search = $("#s2-set-search", root);
  const count = $("#s2-set-count", root);
  function applySearch(){
    const q = search.value.trim().toLowerCase();
    let visible = 0;
    $$("[data-s2-set-open]", root).forEach(entry => {
      const show = !q || entry.dataset.search.includes(q);
      entry.hidden = !show;
      if(show) visible++;
    });
    $$("[data-s2-set-group]", root).forEach(g => {
      g.hidden = !$$("[data-s2-set-open]", g).some(e => !e.hidden);
    });
    $("#s2-set-empty", root).hidden = visible !== 0;
    count.textContent = q ? visible + (visible === 1 ? " setting" : " settings") : PAGES.length + " settings areas";
  }
  if(search) search.addEventListener("input", applySearch);
  applySearch();
  window.addEventListener("hashchange", fromHash);
  window.addEventListener("popstate", fromHash);
  fromHash();
})();

/* ---------- (l) Clip carousel below the hero ---------- */
(function(){
  const box = $("#clip-box");
  if(!box) return;
  const tracks = $$("[data-clip-track]", box);
  const pauseBtn = $("#clip-pause");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const SCENES = 3, STEP_MS = 4000;
  const state = tracks.map(track => ({track, tiles: $$(".clip-tile", track), index: 0, timer: null}));
  let paused = false, inView = true;

  function setActive(col){
    col.tiles.forEach((t, i) => t.classList.toggle("active", i === col.index));
  }
  function advance(col){
    col.index += 1;
    col.track.style.transition = "";
    col.track.style.transform = "translateY(-" + (col.index * 100) + "%)";
    setActive(col);
    if(col.index === SCENES){
      /* Landed on the clone of the first tile: snap back seamlessly */
      setTimeout(() => {
        col.index = 0;
        col.track.style.transition = "none";
        col.track.style.transform = "translateY(0)";
        setActive(col);
      }, 950);
    }
  }
  function shouldRun(){
    return !paused && !reduced && inView && !document.hidden;
  }
  function startTimers(){
    stopTimers();
    if(!shouldRun()) return;
    state.forEach((col, i) => {
      /* Right column offset by half a cycle so the two never change in sync */
      col.timer = setTimeout(function tick(){
        if(shouldRun()) advance(col);
        col.timer = setTimeout(tick, STEP_MS);
      }, i * (STEP_MS / 2) + STEP_MS);
    });
  }
  function stopTimers(){
    state.forEach(col => { if(col.timer) clearTimeout(col.timer); col.timer = null; });
  }
  state.forEach(setActive);
  if(reduced){
    box.classList.add("paused");
    if(pauseBtn){ pauseBtn.textContent = "Play"; pauseBtn.setAttribute("aria-pressed", "true"); }
    paused = true;
  }
  if("IntersectionObserver" in window){
    new IntersectionObserver(entries => {
      inView = entries[0].isIntersecting;
      if(inView) startTimers(); else stopTimers();
    }, {threshold: 0.15}).observe(box);
  }
  document.addEventListener("visibilitychange", () => {
    if(document.hidden) stopTimers(); else startTimers();
  });
  if(pauseBtn) pauseBtn.addEventListener("click", () => {
    paused = !paused;
    box.classList.toggle("paused", paused);
    pauseBtn.textContent = paused ? "Play" : "Pause";
    pauseBtn.setAttribute("aria-pressed", String(paused));
    if(paused) stopTimers(); else startTimers();
  });
  startTimers();
})();

/* ---------- Customer story clip cards (simulated playback) ---------- */
(function(){
  const cards = $$("[data-story]");
  if(!cards.length) return;
  const DURATION = 30; /* simulated clip length, seconds */
  const state = new Map();
  cards.forEach(card => state.set(card, {elapsed:0, timer:null, last:0}));

  function render(card){
    const s = state.get(card);
    const pct = Math.min(100, (s.elapsed / DURATION) * 100);
    const fill = $(".story-seek-fill", card), knob = $(".story-knob", card),
          strip = $(".story-progress span", card), seek = $(".story-seek", card);
    if(fill) fill.style.width = pct + "%";
    if(knob) knob.style.left = pct + "%";
    if(strip) strip.style.width = pct + "%";
    if(seek) seek.setAttribute("aria-valuenow", String(Math.round(s.elapsed)));
  }
  function stopTimer(card){
    const s = state.get(card);
    if(s.timer){ cancelAnimationFrame(s.timer); s.timer = null; }
  }
  function reset(card){
    const s = state.get(card);
    stopTimer(card);
    s.elapsed = 0;
    card.classList.remove("playing", "paused");
    render(card);
  }
  function toRest(card){ /* pause and restore the overlay, keeping position */
    stopTimer(card);
    card.classList.remove("playing", "paused");
    render(card);
  }
  function tick(card, now){
    const s = state.get(card);
    if(!card.classList.contains("playing")) return;
    if(s.last) s.elapsed += (now - s.last) / 1000;
    s.last = now;
    if(s.elapsed >= DURATION){ reset(card); return; }
    render(card);
    s.timer = requestAnimationFrame(t => tick(card, t));
  }
  function play(card){
    cards.forEach(other => { if(other !== card && other.classList.contains("playing")) toRest(other); });
    const s = state.get(card);
    if(s.elapsed >= DURATION) s.elapsed = 0;
    card.classList.remove("paused");
    card.classList.add("playing");
    s.last = 0;
    stopTimer(card);
    s.timer = requestAnimationFrame(t => tick(card, t));
  }
  function pause(card){
    stopTimer(card);
    card.classList.remove("playing");
    card.classList.add("paused");
    render(card);
  }
  cards.forEach(card => {
    const s = state.get(card);
    render(card);
    const playBtn = $(".story-play", card), pauseBtn = $(".story-pause", card),
          muteBtn = $(".story-mute", card), expandBtn = $(".story-expand", card),
          seek = $(".story-seek", card);
    if(playBtn) playBtn.addEventListener("click", () => play(card));
    if(pauseBtn) pauseBtn.addEventListener("click", () => pause(card));
    if(muteBtn) muteBtn.addEventListener("click", () => {
      const muted = card.classList.toggle("muted");
      muteBtn.setAttribute("aria-pressed", String(muted));
      muteBtn.setAttribute("aria-label", muteBtn.getAttribute("aria-label").replace(muted ? "Mute" : "Unmute", muted ? "Unmute" : "Mute"));
    });
    if(expandBtn) expandBtn.addEventListener("click", () => {
      if(document.fullscreenElement){ document.exitFullscreen().catch(() => {}); return; }
      if(card.requestFullscreen) card.requestFullscreen().catch(() => {});
    });
    if(seek){
      seek.addEventListener("click", e => {
        const r = seek.getBoundingClientRect();
        if(!r.width) return;
        s.elapsed = Math.max(0, Math.min(DURATION, ((e.clientX - r.left) / r.width) * DURATION));
        if(s.elapsed >= DURATION){ reset(card); return; }
        render(card);
      });
      seek.addEventListener("keydown", e => {
        if(e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        e.preventDefault();
        s.elapsed = Math.max(0, Math.min(DURATION, s.elapsed + (e.key === "ArrowRight" ? 5 : -5)));
        if(s.elapsed >= DURATION){ reset(card); return; }
        render(card);
      });
    }
  });
})();

/* ---------- Business types, alternative full-bleed panel (BDP Design pattern) ---------- */
(function(){
  const panel = $("[data-bt2-panel]");
  if(!panel) return;
  const slides = $$(".bt2-slide", panel);
  const writeups = $$(".bt2-writeup", panel);
  const items = $$(".bt2-item", panel);
  const list = $("#bt2-list", panel);
  const toggle = $("#bt2-toggle", panel);
  const ring = $("#bt2-ring-fg", panel);
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const DWELL = 5000, CIRC = 131.95;
  let index = 0, elapsed = 0, last = 0, raf = null;
  let userPaused = reduced, inView = true;

  function render(){
    slides.forEach((s, i) => s.classList.toggle("active", i === index));
    writeups.forEach((w, i) => w.classList.toggle("active", i === index));
    items.forEach((it, i) => {
      it.classList.toggle("active", i === index);
      it.setAttribute("aria-selected", String(i === index));
    });
    /* Keep the active kind visible inside the pill bar */
    const item = items[index];
    if(item && list){
      const left = item.offsetLeft, right = left + item.offsetWidth;
      if(left < list.scrollLeft) list.scrollTo({left: Math.max(0, left - 12), behavior: "smooth"});
      else if(right > list.scrollLeft + list.clientWidth) list.scrollTo({left: right - list.clientWidth + 12, behavior: "smooth"});
    }
    if(ring) ring.style.strokeDashoffset = String(CIRC * (1 - Math.min(1, elapsed / DWELL)));
  }
  function shouldRun(){
    return !userPaused && !reduced && inView && !document.hidden;
  }
  function tick(now){
    raf = requestAnimationFrame(tick);
    if(!shouldRun()){ last = now; return; }
    if(last) elapsed += now - last;
    last = now;
    if(elapsed >= DWELL){
      elapsed = 0;
      index = (index + 1) % slides.length;
    }
    render();
  }
  function goTo(i){
    index = i;
    elapsed = 0;
    last = 0;
    render();
  }
  items.forEach((item, i) => item.addEventListener("click", () => goTo(i)));
  function setPaused(paused){
    userPaused = paused;
    panel.classList.toggle("bt2-paused", paused);
    if(toggle) toggle.setAttribute("aria-label", paused ? "Play" : "Pause");
    last = 0;
  }
  if(toggle) toggle.addEventListener("click", () => setPaused(!userPaused));
  if(reduced) setPaused(true);
  if("IntersectionObserver" in window){
    new IntersectionObserver(entries => { inView = entries[0].isIntersecting; last = 0; }, {threshold: 0.15}).observe(panel);
  }
  document.addEventListener("visibilitychange", () => { last = 0; });
  render();
  raf = requestAnimationFrame(tick);
})();

/* ---------- Home only: audience toggle zone ----------
   Guarded: runs only where the toggle markup exists (index.html),
   so other pages are unchanged. */
(function(){
  const toggle = $(".home-aud-toggle");
  if(!toggle) return;
  const btns = $$(".home-aud-btn", toggle);
  const panels = { business: $("#home-panel-business"), developers: $("#home-panel-developers") };
  if(!panels.business || !panels.developers) return;
  function setAudience(name){
    if(!panels[name]) name = "business";
    btns.forEach(b => {
      const on = b.dataset.audience === name;
      b.classList.toggle("active", on);
      b.setAttribute("aria-selected", on ? "true" : "false");
      b.tabIndex = on ? 0 : -1;
    });
    Object.entries(panels).forEach(([key, panel]) => { panel.hidden = key !== name; });
  }
  btns.forEach(b => b.addEventListener("click", () => setAudience(b.dataset.audience)));
  toggle.addEventListener("keydown", e => {
    if(e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    const next = btns.find(b => !b.classList.contains("active"));
    if(next){ setAudience(next.dataset.audience); next.focus(); }
  });
  /* In-page anchors into the zone: flip to the right panel, then scroll. */
  function audienceFor(el){
    if(panels.business.contains(el)) return "business";
    if(panels.developers.contains(el)) return "developers";
    return null;
  }
  document.addEventListener("click", e => {
    const a = e.target.closest('a[href^="#"]');
    if(!a) return;
    const id = a.getAttribute("href").slice(1);
    const target = id && document.getElementById(id);
    if(!target) return;
    const aud = audienceFor(target);
    if(!aud) return;
    e.preventDefault();
    setAudience(aud);
    history.replaceState(null, "", "#" + id);
    requestAnimationFrame(() => target.scrollIntoView({behavior:"smooth"}));
  });
  /* Deep links (#developers, #alfie, ...): open the right panel on load/hash change. */
  function syncFromHash(){
    const id = location.hash.replace("#", "");
    const target = id && document.getElementById(id);
    if(!target) return;
    const aud = audienceFor(target);
    if(aud) setAudience(aud);
  }
  window.addEventListener("hashchange", syncFromHash);
  syncFromHash();
})();

/* ---------- One platform expanding photo accordion (main home only;
   guarded by markup presence) ---------- */
(() => {
  const acc = $(".platform-accordion");
  if(!acc) return;
  const panels = $$(".platform-panel", acc);
  if(!panels.length) return;
  function open(panel){
    panels.forEach(p => {
      const on = p === panel;
      p.classList.toggle("is-open", on);
      const head = $(".platform-panel-head", p);
      if(head) head.setAttribute("aria-expanded", on ? "true" : "false");
    });
  }
  const hoverable = window.matchMedia("(hover:hover) and (min-width:861px)");
  panels.forEach(panel => {
    panel.addEventListener("mouseenter", () => { if(hoverable.matches) open(panel); });
    panel.addEventListener("focusin", () => open(panel));
    const head = $(".platform-panel-head", panel);
    if(head) head.addEventListener("click", () => open(panel));
  });
})();


/* ---------- Alfie, inside Omni section (settled design C; guarded) ---------- */
(() => {
  const section = $(".alfie-home");
  if(!section) return;
  const schedule = $(".alfie-home-schedule", section);
  const scheduled = $(".alfie-home-scheduled", section);
  if(schedule && scheduled){
    schedule.addEventListener("click", () => {
      schedule.hidden = true;
      scheduled.hidden = false;
    });
  }
  const form = $(".alfie-home-ask", section);
  const input = $("#alfie-home-ask-input", section);
  const thread = $(".alfie-home-thread", section);
  if(form && input && thread){
    form.addEventListener("submit", e => {
      e.preventDefault();
      const q = input.value.trim();
      if(!q) return;
      const user = document.createElement("div");
      user.className = "alfie-home-msg alfie-home-msg-user";
      user.textContent = q;
      thread.appendChild(user);
      const reply = document.createElement("div");
      reply.className = "alfie-home-msg";
      reply.textContent = "I am watching today’s payments live. Sales, fees and payouts are matched, HST is set aside, and I will prepare the next move for your approval.";
      thread.appendChild(reply);
      input.value = "";
    });
  }
})();

/* ---------- Sample 2 pick 1: exceptions strip (guarded) ---------- */
$$(".s2-exc-btn").forEach(btn => btn.addEventListener("click", () => {
  const card = btn.closest(".s2-exc-card");
  const done = document.createElement("span");
  done.className = "s2-exc-done";
  done.textContent = btn.dataset.s2Done || "Done ✓";
  btn.replaceWith(done);
  if(card){
    card.classList.add("done");
    const tag = card.querySelector(".status");
    if(tag){ tag.className = "status ok"; tag.textContent = "Handled"; }
  }
  if(btn.dataset.s2Sync === "refund"){
    $$("[data-alfie-approve]").forEach(b => {
      if(b.textContent.trim() === "Approve refund" && !b.hidden) b.click();
    });
  }
}));

/* ---------- Sample 2 round 3+4: Reports dropdown + own pages, Loss,
   cash drawer under Devices, disputes (guarded) ---------- */
(function(){
  const toggle = $(".s2-reports-toggle");
  if(!toggle) return;
  const menu = $("#s2-reports-menu");
  const reportLinks = $$("[data-s2-report-link]");
  const REPORT_TITLES = {summary:"Sales summary", methods:"Payment methods", items:"Item sales", team:"Team sales", taxes:"Taxes", transactions:"Transaction status", loss:"Loss"};
  function setMenu(open){
    menu.hidden = !open;
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    toggle.classList.toggle("open", open);
  }
  function openReport(name, fromHash){
    $$("#view-dashboard .dash-screen").forEach(sc => { sc.hidden = sc.dataset.screen !== "report-" + name; });
    $$("#view-dashboard [data-dash-link]").forEach(l => l.classList.remove("active"));
    reportLinks.forEach(l => {
      const on = l.dataset.s2ReportLink === name;
      l.classList.toggle("active", on);
      if(on) l.setAttribute("aria-current", "page"); else l.removeAttribute("aria-current");
    });
    toggle.classList.add("active");
    setMenu(true);
    const h2 = $("#view-dashboard .dash-head h2");
    if(h2) h2.textContent = "Reports";
    if(!fromHash && location.hash !== "#report-" + name) history.pushState(null, "", "#report-" + name);
  }
  /* Deep links: sample-2.html#report-loss opens that report; leaving
     to a normal screen hash clears report state. */
  function reportFromHash(){
    const name = location.hash.slice(1);
    if(name.indexOf("report-") === 0 && REPORT_TITLES[name.slice(7)]) openReport(name.slice(7), true);
    else if(!name || DASH_TITLES[name]){
      reportLinks.forEach(r => { r.classList.remove("active"); r.removeAttribute("aria-current"); });
      toggle.classList.remove("active");
      setMenu(false);
    }
  }
  reportFromHash();
  window.addEventListener("hashchange", reportFromHash);
  window.addEventListener("popstate", reportFromHash);
  toggle.addEventListener("click", () => setMenu(menu.hidden));
  toggle.addEventListener("keydown", e => {
    if(e.key === "ArrowDown"){ e.preventDefault(); setMenu(true); if(reportLinks[0]) reportLinks[0].focus(); }
    if(e.key === "Escape" && !menu.hidden){ setMenu(false); }
  });
  reportLinks.forEach((link, i) => {
    link.addEventListener("click", e => { e.preventDefault(); openReport(link.dataset.s2ReportLink); });
    link.addEventListener("keydown", e => {
      if(e.key === "ArrowDown"){ e.preventDefault(); (reportLinks[i + 1] || reportLinks[0]).focus(); }
      if(e.key === "ArrowUp"){ e.preventDefault(); (reportLinks[i - 1] || toggle).focus(); }
      if(e.key === "Escape"){ e.preventDefault(); setMenu(false); toggle.focus(); }
    });
  });
  /* Leaving Reports for a normal screen clears report state + collapses */
  $$("#view-dashboard [data-dash-link]").forEach(l => l.addEventListener("click", () => {
    reportLinks.forEach(r => { r.classList.remove("active"); r.removeAttribute("aria-current"); });
    toggle.classList.remove("active");
    setMenu(false);
  }));
  /* Report properties: date range / filters update the showing note */
  $$(".s2-report-page").forEach(page => {
    const note = $(".s2-prop-note", page);
    $$(".s2-prop-select", page).forEach(sel => sel.addEventListener("change", () => {
      const chosen = $$(".s2-prop-select", page).map(x => x.value).join(" · ");
      if(note) note.textContent = "Showing " + chosen + " · Reconciled by Alfie";
    }));
  });
  /* CSV export generated from the panel table */
  $$("[data-s2-export]").forEach(btn => btn.addEventListener("click", () => {
    const panel = btn.closest(".s2-report-panel,.s2-export-panel,.dash-screen");
    const rows = $$("tr", panel).map(tr => $$("th,td", tr).map(c => '"' + c.textContent.trim().replace(/"/g, '""') + '"').join(","));
    const blob = new Blob([rows.join("\n")], {type:"text/csv"});
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = btn.dataset.s2Export;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    const original = btn.textContent;
    btn.textContent = "Exported ✓";
    setTimeout(() => { btn.textContent = original; }, 1600);
  }));
  /* Exception strip dispute card jumps to the Disputes screen */
  $$("[data-s2-goto]").forEach(btn => btn.addEventListener("click", () => {
    const link = document.querySelector('[data-dash-link="' + btn.dataset.s2Goto + '"]');
    if(link) link.click();
  }));
  /* Loss: turn on void approval */
  const lossBtn = $("#s2-loss-approve");
  if(lossBtn) lossBtn.addEventListener("click", () => {
    lossBtn.hidden = true;
    const done = $("#s2-loss-done"); if(done) done.hidden = false;
  });
  /* Cash drawer: live difference + shortage flag */
  const drawerInput = $("#s2-drawer-input");
  const drawerDiff = $("#s2-drawer-diff");
  const drawerFlag = $("#s2-drawer-flag");
  const EXPECTED = 357.90;
  function money(n){ return (n < 0 ? "−$" : "$") + Math.abs(n).toFixed(2); }
  if(drawerInput) drawerInput.addEventListener("input", () => {
    const val = parseFloat(drawerInput.value);
    const wrap = drawerDiff.closest(".s2-drawer-diff");
    if(isNaN(val)){
      drawerDiff.textContent = "Enter a count";
      wrap.classList.remove("short");
      return;
    }
    const diff = Math.round((val - EXPECTED) * 100) / 100;
    drawerDiff.textContent = diff === 0 ? "$0.00 · Balanced" : money(diff) + (diff < 0 ? " short" : " over");
    wrap.classList.toggle("short", diff < -5);
    if(drawerFlag){
      drawerFlag.innerHTML = '<span class="s2-alfie-dot"></span>' + (diff < -5
        ? "Alfie: that is " + money(diff) + " against the expected $357.90, over the $5 flag. I saved the shortage with Register 1 and today's sign-ins. Check the supplier payout receipt before closing."
        : diff === 0
        ? "Alfie: balanced to the cent. Close the drawer and I will file the record."
        : "Alfie: within the $5 tolerance. Close the drawer and I will file the record with the difference noted.");
    }
  });
  const drawerClose = $("#s2-drawer-close");
  if(drawerClose) drawerClose.addEventListener("click", () => {
    drawerClose.hidden = true;
    const done = $("#s2-drawer-done"); if(done) done.hidden = false;
  });
  /* Dispute: submit Alfie-gathered evidence */
  const disputeBtn = $("#s2-dispute-submit");
  if(disputeBtn) disputeBtn.addEventListener("click", () => {
    disputeBtn.hidden = true;
    const done = $("#s2-dispute-done"); if(done) done.hidden = false;
    const status = $("#s2-dispute-status");
    if(status){ status.className = "status pend"; status.textContent = "Evidence submitted · Awaiting bank"; }
    const tl = $("#s2-tl-submit"); if(tl) tl.classList.add("done");
    const note = $("#s2-tl-submit-note");
    if(note) note.textContent = "Submitted today, seven days ahead of the Dec 24 deadline. Receipt, pickup log, payment record, customer history and policy.";
    const card = $(".s2-exc-dispute");
    if(card){
      card.classList.add("done");
      const tag = card.querySelector(".status");
      if(tag){ tag.className = "status ok"; tag.textContent = "Handled"; }
      const go = card.querySelector("[data-s2-goto]");
      if(go) go.textContent = "View dispute";
    }
  });
})();

/* ---------- Sample 2 round 5: location selector (guarded) ---------- */
(function(){
  const btn = $(".s2-loc-btn");
  const menu = $("#s2-loc-menu");
  if(!btn || !menu) return;
  const items = $$("[data-s2-location]", menu);
  const label = $("#s2-loc-label");
  const context = $("#s2-loc-context");
  function setOpen(open){
    menu.hidden = !open;
    btn.setAttribute("aria-expanded", open ? "true" : "false");
  }
  btn.addEventListener("click", () => setOpen(menu.hidden));
  btn.addEventListener("keydown", e => {
    if(e.key === "ArrowDown"){ e.preventDefault(); setOpen(true); const cur = items.find(i => i.classList.contains("active")) || items[0]; if(cur) cur.focus(); }
    if(e.key === "Escape" && !menu.hidden){ setOpen(false); }
  });
  items.forEach((item, i) => {
    item.addEventListener("click", () => {
      const name = item.dataset.s2Location;
      items.forEach(x => {
        const on = x === item;
        x.classList.toggle("active", on);
        x.setAttribute("aria-checked", on ? "true" : "false");
      });
      if(label) label.textContent = name;
      if(context) context.textContent = name === "All locations" ? "Showing all locations" : "Showing " + name;
      btn.setAttribute("aria-label", "Switch location, currently " + name);
      setOpen(false);
      btn.focus();
    });
    item.addEventListener("keydown", e => {
      if(e.key === "ArrowDown"){ e.preventDefault(); (items[i + 1] || items[0]).focus(); }
      if(e.key === "ArrowUp"){ e.preventDefault(); (items[i - 1] || btn).focus(); }
      if(e.key === "Escape"){ e.preventDefault(); setOpen(false); btn.focus(); }
    });
  });
  document.addEventListener("click", e => {
    if(!menu.hidden && !e.target.closest(".s2-loc")) setOpen(false);
  });
})();

/* ---------- Sample 2 round 6: working setup flows (guarded) ---------- */
(function(){
  const modal = $("#s2-modal");
  if(!modal) return;
  const scrim = $("#s2-modal-scrim");
  const title = $("#s2-modal-title");
  const sub = $("#s2-modal-sub");
  const toast = $("#s2-toast");
  const forms = $$("[data-s2-form]", modal);
  let lastFocus = null, toastTimer = null;
  const META = {
    product:["Add product","It appears in Items and on every register right away."],
    team:["Add team member","They get an invite and set their own sign-in."],
    loyalty:["Loyalty program","Points, reward and enrolment for Maple & Main Rewards."],
    campaign:["Create campaign","Alfie tracks redemptions and revenue for you."],
    invoice:["Create invoice","Sent to the customer, payable by card, Interac or RenPay."],
    customer:["Add customer","For loyalty, receipts and order history."],
    device:["Add device","Enter the pairing code shown on the device."]
  };
  function showToast(msg, undoFn){
    if(!toast) return;
    const msgEl = $("#s2-toast-msg"), undoBtn = $("#s2-toast-undo");
    if(msgEl) msgEl.textContent = msg; else toast.textContent = msg;
    if(undoBtn){
      undoBtn.hidden = !undoFn;
      undoBtn.onclick = undoFn ? () => { undoFn(); toast.hidden = true; } : null;
    }
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toast.hidden = true; }, undoFn ? 9000 : 4200);
  }
  function open(kind){
    const form = forms.find(f => f.dataset.s2Form === kind);
    if(!form) return;
    forms.forEach(f => { f.hidden = f !== form; });
    if(kind === "product" && !editingRow){ form.reset(); clearProductImage(); $("#s2-p-submit").textContent = "Add product"; const tax=$("#s2-p-tax"); if(tax) tax.checked = true; }
    title.textContent = (kind === "product" && editingRow) ? "Edit product" : META[kind][0];
    sub.textContent = (kind === "product" && editingRow) ? "Update the details or image. Changes apply in Items right away." : META[kind][1];
    lastFocus = document.activeElement;
    scrim.hidden = false; modal.hidden = false;
    const first = form.querySelector("input,select");
    if(first) first.focus();
  }
  function close(){
    modal.hidden = true; scrim.hidden = true;
    if(lastFocus && lastFocus.focus) lastFocus.focus();
  }
  $$("[data-s2-open]").forEach(btn => btn.addEventListener("click", () => open(btn.dataset.s2Open)));
  $("#s2-modal-close").addEventListener("click", close);
  scrim.addEventListener("click", close);
  $$("[data-s2-cancel]", modal).forEach(btn => btn.addEventListener("click", close));
  document.addEventListener("keydown", e => { if(e.key === "Escape" && !modal.hidden) close(); });
  function esc(s){ const d = document.createElement("div"); d.textContent = s; return d.innerHTML; }
  function money(n){ return "$" + Number(n).toLocaleString("en-CA",{minimumFractionDigits:2,maximumFractionDigits:2}); }
  /* Product image, edit and delete (Sample 2 only) */
  let editingRow = null, productImage = "", productImageError = "";
  const imgInput = $("#s2-p-image"), imgUrl = $("#s2-p-image-url"), imgPreview = $("#s2-p-preview"),
        imgInitial = $("#s2-p-initial"), imgRemove = $("#s2-p-remove-image"), imgError = $("#s2-p-image-error"),
        dropZone = $("#s2-p-drop");
  const IMG_TYPES = ["image/png","image/jpeg","image/webp","image/gif"], IMG_MAX = 5 * 1024 * 1024;
  function setImageError(msg){
    productImageError = msg || "";
    if(imgError){ imgError.textContent = productImageError; imgError.hidden = !productImageError; }
    if(imgUrl) imgUrl.setAttribute("aria-invalid", productImageError ? "true" : "false");
  }
  function renderProductImage(){
    if(!imgPreview) return;
    if(productImage){ imgPreview.src = productImage; imgPreview.hidden = false; imgInitial.hidden = true; imgRemove.hidden = false; }
    else { imgPreview.removeAttribute("src"); imgPreview.hidden = true; imgInitial.hidden = false; imgRemove.hidden = true; }
  }
  function clearProductImage(){
    productImage = ""; setImageError("");
    if(imgInput) imgInput.value = "";
    if(imgUrl) imgUrl.value = "";
    renderProductImage();
  }
  function acceptImageFile(file){
    if(!file) return;
    if(!IMG_TYPES.includes(file.type)){ setImageError("That file is not a PNG, JPG, WEBP or GIF image."); return; }
    if(file.size > IMG_MAX){ setImageError("That image is over 5 MB. Choose a smaller file."); return; }
    const reader = new FileReader();
    reader.onload = () => { productImage = String(reader.result); if(imgUrl) imgUrl.value = ""; setImageError(""); renderProductImage(); };
    reader.onerror = () => setImageError("That image could not be read. Try another file.");
    reader.readAsDataURL(file);
  }
  if(imgInput){
    $("#s2-p-choose").addEventListener("click", () => imgInput.click());
    imgInput.addEventListener("change", () => acceptImageFile(imgInput.files[0]));
    imgRemove.addEventListener("click", () => { clearProductImage(); $("#s2-p-choose").focus(); });
    ["dragenter","dragover"].forEach(ev => dropZone.addEventListener(ev, e => { e.preventDefault(); dropZone.classList.add("dragging"); }));
    ["dragleave","drop"].forEach(ev => dropZone.addEventListener(ev, e => { e.preventDefault(); dropZone.classList.remove("dragging"); }));
    dropZone.addEventListener("drop", e => acceptImageFile(e.dataTransfer.files[0]));
    imgUrl.addEventListener("change", () => {
      const v = imgUrl.value.trim();
      if(!v){ if(productImage && !productImage.startsWith("data:")) { productImage = ""; renderProductImage(); } setImageError(""); return; }
      if(!/^https?:\/\/.+/i.test(v)){ setImageError("Paste a full image URL starting with http:// or https://."); return; }
      productImage = v; if(imgInput) imgInput.value = ""; setImageError(""); renderProductImage();
    });
    imgPreview.addEventListener("error", () => { if(productImage && !productImage.startsWith("data:")) setImageError("That image URL could not be loaded. Check the link or choose a file."); });
  }
  function thumbHTML(name, image){
    return image ? '<img class="s2-thumb" src="' + esc(image).replace(/"/g, "&quot;") + '" alt="">'
                 : '<span class="s2-thumb-initial" aria-hidden="true">' + esc((name || "?").trim().charAt(0).toUpperCase()) + "</span>";
  }
  function paintProductRow(tr, d){
    tr.dataset.name = d.name; tr.dataset.price = d.price; tr.dataset.category = d.category || "Other";
    tr.dataset.sku = d.sku || ""; tr.dataset.stock = d.stock; tr.dataset.tax = d.tax ? "1" : "";
    tr.dataset.image = d.image || "";
    const stockNum = Number(d.stock);
    tr.className = stockNum > 0 && stockNum <= 9 ? "low" : "";
    tr.innerHTML = '<td><div class="s2-item-cell">' + thumbHTML(d.name, d.image) +
      '<div><button type="button" class="s2-item-name" data-s2-edit aria-label="Edit ' + esc(d.name) + '">' + esc(d.name) + "</button>" +
      (d.sku ? "<small>" + esc(d.sku) + "</small>" : "") + "</div></div></td><td>" + money(d.price) + "</td><td>" +
      esc(String(d.stock)) + '</td><td><span class="status ' + (stockNum > 0 ? 'ok">In stock' : 'warn">Out of stock') + '</span></td>' +
      '<td><div class="s2-row-actions"><button type="button" class="s2-row-btn" data-s2-edit>Edit</button>' +
      '<button type="button" class="s2-row-btn danger" data-s2-delete aria-label="Delete ' + esc(d.name) + '">Delete</button></div></td>';
  }
  function openEditProduct(tr){
    editingRow = tr;
    open("product");
    $("#s2-p-name").value = tr.dataset.name || "";
    $("#s2-p-price").value = tr.dataset.price || "";
    $("#s2-p-cat").value = tr.dataset.category || "Other";
    $("#s2-p-sku").value = tr.dataset.sku || "";
    $("#s2-p-stock").value = tr.dataset.stock || "0";
    $("#s2-p-tax").checked = tr.dataset.tax === "1";
    productImage = tr.dataset.image || "";
    if(imgUrl) imgUrl.value = productImage && !productImage.startsWith("data:") ? productImage : "";
    if(imgInput) imgInput.value = "";
    setImageError(""); renderProductImage();
    $("#s2-p-submit").textContent = "Save changes";
    $("#s2-p-name").focus();
  }
  const itemsBody = $("#s2-items-body");
  if(itemsBody){
    $$("tr", itemsBody).forEach(tr => {
      const cells = $$("td", tr);
      if(cells.length < 4) return;
      const name = cells[0].textContent.trim();
      const price = cells[1].textContent.replace(/[^0-9.]/g, "");
      const stockText = cells[2].textContent.trim();
      paintProductRow(tr, { name, price, category:"Other", sku:"", stock: /^\d+$/.test(stockText) ? stockText : "0", tax:true, image:"" });
      if(!/^\d+$/.test(stockText)){ tr.children[2].textContent = stockText; tr.children[3].innerHTML = '<span class="status ok">In stock</span>'; tr.className = ""; }
    });
    itemsBody.addEventListener("click", e => {
      const tr = e.target.closest("tr"); if(!tr) return;
      if(e.target.closest("[data-s2-edit]")){ openEditProduct(tr); return; }
      if(e.target.closest("[data-s2-delete]")){
        const name = tr.dataset.name || "this product";
        if(!window.confirm("Delete " + name + "? It will be removed from Items and every register.")) return;
        const next = tr.nextElementSibling;
        tr.remove();
        showToast(name + " deleted", () => { if(next) itemsBody.insertBefore(tr, next); else itemsBody.appendChild(tr); });
      }
    });
  }
  function validate(form){
    const err = $(".s2-form-error", form);
    let bad = null, msg = "";
    $$("input,select", form).forEach(el => {
      el.removeAttribute("aria-invalid");
      const v = (el.value || "").trim();
      if(el.required && !v){ bad = bad || el; msg = msg || "Please fill in the marked fields."; }
      else if(el.type === "email" && v && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)){ bad = bad || el; msg = "That email does not look complete."; }
      else if(el.type === "number" && v && (isNaN(Number(v)) || Number(v) < Number(el.min || 0))){ bad = bad || el; msg = "Enter a number of " + (el.min || 0) + " or more."; }
    });
    if(form.dataset.s2Form === "product" && productImageError){ bad = imgUrl; msg = productImageError; }
    if(form.dataset.s2Form === "customer"){
      const em = $("#s2-cu-email"), ph = $("#s2-cu-phone");
      if(!em.value.trim() && !ph.value.trim()){ bad = em; msg = "Add an email or a phone so receipts and loyalty can reach them."; }
    }
    if(form.dataset.s2Form === "campaign"){
      const s = $("#s2-c-start").value, en = $("#s2-c-end").value;
      if(s && en && en < s){ bad = $("#s2-c-end"); msg = "The end date is before the start date."; }
    }
    if(form.dataset.s2Form === "device"){
      const code = $("#s2-d-code").value.trim();
      if(code && !/^\d{6}$/.test(code)){ bad = $("#s2-d-code"); msg = "The pairing code is the 6 digits shown on the device."; }
    }
    if(bad){ bad.setAttribute("aria-invalid","true"); err.textContent = msg; err.hidden = false; bad.focus(); return false; }
    err.hidden = true; return true;
  }
  let invoiceSeq = 222;
  forms.forEach(form => form.addEventListener("submit", e => {
    e.preventDefault();
    if(!validate(form)) return;
    const kind = form.dataset.s2Form;
    const val = id => { const el = document.getElementById(id); return el ? el.value.trim() : ""; };
    if(kind === "product"){
      const data = { name: val("s2-p-name"), price: val("s2-p-price"), category: val("s2-p-cat"),
        sku: val("s2-p-sku"), stock: val("s2-p-stock") || "0",
        tax: $("#s2-p-tax").checked, image: productImage };
      if(editingRow){ paintProductRow(editingRow, data); showToast(data.name + " updated ✓"); editingRow = null; }
      else {
        const tr = document.createElement("tr");
        paintProductRow(tr, data);
        $("#s2-items-body").appendChild(tr);
        showToast(data.name + " added to Items ✓");
      }
      clearProductImage();
    }
    if(kind === "team"){
      const name = val("s2-t-name");
      const initials = name.split(/\s+/).map(w => w[0]).slice(0,2).join("").toUpperCase();
      const row = document.createElement("div"); row.className = "team-row";
      row.innerHTML = "<span class=\"avatar\">" + esc(initials) + "</span><div><strong>" + esc(name) + "</strong><small>" + esc(val("s2-t-role")) + " · " + esc(val("s2-t-perm")) + "</small></div><span class=\"status pend\">Invite sent</span>";
      $("#s2-team-list").appendChild(row);
      const tips = $("#s2-tips-body");
      if(tips){
        const tr = document.createElement("tr");
        tr.innerHTML = "<td>" + esc(name) + "</td><td>$0.00</td><td>0</td><td>—</td><td class=\"r\">$0.00</td>";
        tips.insertBefore(tr, tips.lastElementChild);
      }
      showToast("Invite sent to " + val("s2-t-email") + " ✓");
    }
    if(kind === "loyalty"){
      $("#s2-loyalty-name").textContent = val("s2-l-name");
      $("#s2-loyalty-rate").textContent = val("s2-l-rate") + (Number(val("s2-l-rate")) === 1 ? " point per $1" : " points per $1");
      $("#s2-loyalty-reward").textContent = val("s2-l-reward") + " at " + val("s2-l-points") + " points";
      $("#s2-loyalty-enrol").textContent = val("s2-l-enrol");
      const active = $("#s2-l-active").checked;
      $("#s2-loyalty-status").textContent = active ? "Active" : "Paused";
      showToast(active ? "Loyalty program saved and active ✓" : "Loyalty program saved and paused ✓");
    }
    if(kind === "campaign"){
      const card = document.createElement("article"); card.className = "panel";
      const fmt = d => new Date(d + "T12:00:00").toLocaleDateString("en-CA",{month:"short",day:"numeric"});
      card.innerHTML = "<div class=\"panel-head\"><h3>" + esc(val("s2-c-name")) + "</h3><span class=\"status pend\">Scheduled</span></div><p class=\"panel-note\">" + esc(val("s2-c-offer")) + ". Channel: " + esc(val("s2-c-channel")) + " · Audience: " + esc(val("s2-c-audience")) + " · " + fmt(val("s2-c-start")) + " to " + fmt(val("s2-c-end")) + ".</p><div class=\"cash-row\"><span>Redemptions</span><strong>0 so far</strong></div>";
      $("#s2-campaign-grid").prepend(card);
      showToast("Campaign created ✓ Alfie will track redemptions.");
    }
    if(kind === "invoice"){
      const due = new Date(val("s2-i-due") + "T12:00:00").toLocaleDateString("en-CA",{month:"short",day:"numeric"});
      const tr = document.createElement("tr");
      tr.innerHTML = "<td>INV-" + (invoiceSeq++) + "</td><td>" + esc(val("s2-i-customer")) + "</td><td>" + due + "</td><td><span class=\"status pend\">Pending</span></td><td class=\"r\">" + money(val("s2-i-amount")) + "</td>";
      $("#s2-invoice-body").prepend(tr);
      showToast("Invoice sent to " + val("s2-i-customer") + " ✓");
    }
    if(kind === "customer"){
      const tr = document.createElement("tr");
      tr.innerHTML = "<td>" + esc(val("s2-cu-name")) + "</td><td>0</td><td>$0.00</td><td>Not yet</td><td><span class=\"pay-tag\">New</span></td>";
      $("#s2-customers-body").appendChild(tr);
      if($("#s2-cu-loyalty").checked){
        const m = $("#s2-loyalty-members");
        if(m) m.textContent = String(Number(m.textContent) + 1);
      }
      showToast(val("s2-cu-name") + " added ✓");
    }
    if(kind === "device"){
      const row = document.createElement("div"); row.className = "dev-row";
      row.innerHTML = "<div><strong>" + esc(val("s2-d-name")) + "</strong><small>" + esc(val("s2-d-type")) + " · Just paired</small></div><span class=\"status ok\">Connected</span>";
      $("#s2-device-list").appendChild(row);
      showToast(val("s2-d-name") + " paired and connected ✓");
    }
    if(kind !== "loyalty") form.reset();
    const cs = $("#s2-c-start"), ce = $("#s2-c-end"), idue = $("#s2-i-due");
    if(cs && !cs.value) cs.value = "2026-12-21";
    if(ce && !ce.value) ce.value = "2026-12-28";
    if(idue && !idue.value) idue.value = "2026-12-24";
    const tax = $("#s2-p-tax"); if(tax) tax.checked = true;
    const loy = $("#s2-cu-loyalty"); if(loy) loy.checked = true;
    close();
  }));
  /* Tipping settings + recorded tips sharing label */
  const tipForm = $("#s2-tip-form");
  if(tipForm){
    tipForm.addEventListener("submit", e => {
      e.preventDefault();
      const err = $("#s2-tip-error");
      const presets = [$("#s2-tip-1"), $("#s2-tip-2"), $("#s2-tip-3")];
      let bad = null;
      presets.forEach(el => { el.removeAttribute("aria-invalid"); const v = Number(el.value); if(el.value.trim() === "" || isNaN(v) || v < 0 || v > 100){ bad = bad || el; } });
      if(bad){ bad.setAttribute("aria-invalid","true"); err.textContent = "Tip presets are percents between 0 and 100."; err.hidden = false; bad.focus(); return; }
      err.hidden = true;
      const enabled = $("#s2-tip-enabled").checked;
      const custom = $("#s2-tip-custom").checked;
      const status = $("#s2-tip-status");
      status.textContent = enabled ? "On" : "Off";
      status.className = "status " + (enabled ? "ok" : "warn");
      $("#s2-tip-preview").textContent = enabled ? presets.map(el => el.value + "%").join(" · ") + (custom ? " · Custom" : "") : "no tip prompt";
      $("#s2-tip-saved").hidden = false;
      const pooled = $("#s2-tip-mode").value === "pool";
      $("#s2-tips-mode-note").textContent = pooled ? "Pooled across the shift, split by hours worked" : "Kept by each team member who earned them";
      showToast(enabled ? "Tipping settings saved ✓" : "Tipping turned off ✓");
    });
  }
})();

/* ---------- Sample 2: Alfie payroll summary opt-in (guarded) ----------
   Opt-in only, export only. Omni does not run payroll; Alfie summarises
   hours and tips from Omni data for the owner's payroll provider. */
(function(){
  const toggle = $("#s2-payroll-enabled");
  if(!toggle) return;
  const options = $("#s2-payroll-options");
  const period = $("#s2-payroll-period");
  const tipsToggle = $("#s2-payroll-tips");
  const card = $("#s2-payroll-card");
  const panelOff = $("#s2-payroll-off");
  const panelOn = $("#s2-payroll-on");
  const status = $("#s2-payroll-status");
  const settingsStatus = $("#s2-payroll-settings-status");
  const note = $("#s2-payroll-note");
  const teamNote = $("#s2-team-note");
  const KEY = "omni-s2-payroll-summary";
  const STAFF = [
    ["Amara S.", 34, 372.15, 720.00],
    ["Mateo T.", 29, 301.80, 610.00],
    ["Lena P.", 36, 284.60, 760.00],
    ["Nadia R.", 32, 0.00, 770.00]
  ];
  let dismissed = false;
  function save(){
    try{ localStorage.setItem(KEY, JSON.stringify({on: toggle.checked, period: period.value, tips: tipsToggle.checked})); }catch(e){}
  }
  function load(){
    try{
      const raw = localStorage.getItem(KEY);
      if(!raw) return;
      const saved = JSON.parse(raw);
      toggle.checked = !!saved.on;
      if(saved.period) period.value = saved.period;
      tipsToggle.checked = saved.tips !== false;
    }catch(e){}
  }
  function apply(){
    const on = toggle.checked;
    toggle.setAttribute("aria-checked", on ? "true" : "false");
    tipsToggle.setAttribute("aria-checked", tipsToggle.checked ? "true" : "false");
    options.hidden = !on;
    if(card) card.hidden = !on || dismissed;
    if(panelOff) panelOff.hidden = on;
    if(panelOn) panelOn.hidden = !on;
    if(status){ status.textContent = on ? "On" : "Off"; status.className = "status " + (on ? "ok" : "warn"); }
    const periodLabel = period.value === "biweekly" ? "Biweekly" : "Weekly";
    if(note) note.textContent = periodLabel + " summary, tips " + (tipsToggle.checked ? "included" : "excluded") + ". Estimates from Omni hours and recorded tips, for your payroll provider to process.";
    if(settingsStatus) settingsStatus.textContent = on
      ? "On. Alfie prepares a " + periodLabel.toLowerCase() + " payroll summary" + (tipsToggle.checked ? " with recorded tips" : " without tips") + " for export. Omni does not run payroll."
      : "Off. Alfie is not preparing a payroll summary.";
    if(teamNote) teamNote.textContent = on
      ? "Alfie prepares a " + periodLabel.toLowerCase() + " payroll summary of hours and tips below, ready to export to your payroll provider."
      : "Hours and tips are recorded in Omni as your team works.";
    save();
  }
  function exportCsv(btn){
    const includeTips = tipsToggle.checked;
    const rows = [["Team member","Hours","Tips this week","Estimated gross","Total"]];
    let hours = 0, tips = 0, gross = 0;
    STAFF.forEach(([name, h, t, g]) => {
      hours += h; tips += includeTips ? t : 0; gross += g;
      rows.push([name, h, (includeTips ? t : 0).toFixed(2), g.toFixed(2), (g + (includeTips ? t : 0)).toFixed(2)]);
    });
    rows.push(["Total, 4 staff", hours, tips.toFixed(2), gross.toFixed(2), (gross + tips).toFixed(2)]);
    rows.push([]);
    rows.push(["Pay period", period.value]);
    rows.push(["Note", "Summary prepared by Alfie from Omni hours and recorded tips for export to your payroll provider. Omni does not run payroll."]);
    const csv = rows.map(r => r.map(c => '"' + String(c).replace(/"/g, '""') + '"').join(",")).join("\n");
    const blob = new Blob([csv], {type:"text/csv"});
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "omni-payroll-summary.csv";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    if(btn){
      const original = btn.textContent;
      btn.textContent = "Exported ✓";
      setTimeout(() => { btn.textContent = original; }, 1600);
    }
  }
  toggle.addEventListener("change", () => { dismissed = false; apply(); });
  period.addEventListener("change", apply);
  tipsToggle.addEventListener("change", apply);
  $$("[data-s2-payroll-export]").forEach(btn => btn.addEventListener("click", () => exportCsv(btn)));
  const dismiss = $("#s2-payroll-dismiss");
  if(dismiss) dismiss.addEventListener("click", () => { dismissed = true; if(card) card.hidden = true; });
  load();
  apply();
})();

/* ---------- SAAS dashboard build-out (guarded: Sample 5 markup only) ---------- */
(function(){
  if(!document.body.classList.contains("sample-5")) return;
  const $5 = (s,c=document)=>c.querySelector(s);
  const $$5 = (s,c=document)=>[...c.querySelectorAll(s)];
  const esc = s=>String(s).replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
  const fmt = n=>"$"+Number(n).toLocaleString("en-CA",{minimumFractionDigits:Number.isInteger(n)?0:2,maximumFractionDigits:2});
  const fmt2 = n=>"$"+Number(n).toLocaleString("en-CA",{minimumFractionDigits:2,maximumFractionDigits:2});

  const state = {
    screen:"overview", mrrBase:48290, mrrDelta:0, subsBase:1284, subsDelta:0,
    usageTotal:18940, recovered:1940, atRisk:2314,
    plans:[
      {id:"enterprise",name:"Enterprise",price:4800,interval:"month",status:"Active",features:"Custom limits, priority support, dedicated success manager",subs:38},
      {id:"scale",name:"Scale",price:1450,interval:"month",status:"Active",features:"Metered API and tokens included, usage alerts",subs:214},
      {id:"pro",name:"Pro",price:290,interval:"month",status:"Active",features:"Core API, team seats, email support",subs:731},
      {id:"starter",name:"Starter",price:145,interval:"month",status:"Active",features:"For first teams shipping, community support",subs:301}
    ],
    customers:[
      {id:"copperline",name:"Copperline Systems",email:"billing@copperline.example",plan:"enterprise",mrr:4800,status:"Active",since:"Mar 2025",method:"Visa ···· 4242",seats:84},
      {id:"northwind",name:"Northwind Labs",email:"finance@northwind.example",plan:"scale",mrr:1450,status:"Active",since:"Jun 2025",method:"Mastercard ···· 8810",seats:32},
      {id:"atlas",name:"Atlas Robotics",email:"ap@atlasrobotics.example",plan:"scale",mrr:612,status:"Past due",since:"Jan 2026",method:"Visa ···· 1904 (newer card on file)",seats:18},
      {id:"helios",name:"Helios Health",email:"billing@helios.example",plan:"pro",mrr:290,status:"Active",since:"Sep 2025",method:"Amex ···· 1005",seats:12},
      {id:"fernway",name:"Fernway Studio",email:"hello@fernway.example",plan:"pro",mrr:0,status:"Trialing",since:"Nov 2026",method:"Visa ···· 7781",seats:6},
      {id:"beacon",name:"Beacon Legal",email:"accounts@beaconlegal.example",plan:"pro",mrr:290,status:"Past due",since:"Apr 2025",method:"Visa ···· 3319 (expired)",seats:9},
      {id:"kiln",name:"Kiln & Co",email:"studio@kiln.example",plan:"starter",mrr:145,status:"Past due",since:"Aug 2025",method:"Debit ···· 5520",seats:4},
      {id:"juniper",name:"Juniper Finance",email:"ops@juniper.example",plan:"scale",mrr:1450,status:"Active",since:"Feb 2026",method:"Visa ···· 6643",seats:27}
    ],
    subs:[
      {id:"sub_copper",customer:"copperline",plan:"enterprise",qty:1,status:"Active",next:"Dec 1",mrr:4800,started:"Mar 1, 2025"},
      {id:"sub_north",customer:"northwind",plan:"scale",qty:1,status:"Active",next:"Dec 1",mrr:1450,started:"Jun 1, 2025"},
      {id:"sub_atlas",customer:"atlas",plan:"scale",qty:1,status:"Past due",next:"Retrying",mrr:612,started:"Jan 1, 2026"},
      {id:"sub_helios",customer:"helios",plan:"pro",qty:1,status:"Active",next:"Dec 3",mrr:290,started:"Sep 3, 2025"},
      {id:"sub_fern",customer:"fernway",plan:"pro",qty:1,status:"Trialing",next:"Dec 9",mrr:0,started:"Nov 25, 2026"},
      {id:"sub_beacon",customer:"beacon",plan:"pro",qty:1,status:"Past due",next:"Retrying",mrr:290,started:"Apr 1, 2025"},
      {id:"sub_kiln",customer:"kiln",plan:"starter",qty:1,status:"Past due",next:"Nov 28",mrr:145,started:"Aug 1, 2025"},
      {id:"sub_juniper",customer:"juniper",plan:"scale",qty:1,status:"Active",next:"Dec 5",mrr:1450,started:"Feb 5, 2026"}
    ],
    invoices:[
      {id:"INV-2214",customer:"copperline",desc:"Enterprise · November usage included",amount:6214.40,status:"Paid",due:"Nov 1",issued:"Nov 1"},
      {id:"INV-2213",customer:"northwind",desc:"Scale plan · Prorated seat change",amount:1528.75,status:"Paid",due:"Nov 1",issued:"Nov 1"},
      {id:"INV-2212",customer:"atlas",desc:"Usage only · Payment failed",amount:612,status:"Past due",due:"Nov 24",issued:"Nov 24"},
      {id:"INV-2211",customer:"helios",desc:"Pro plan · Annual discount applied",amount:261,status:"Sent",due:"Dec 3",issued:"Nov 26"},
      {id:"INV-2210",customer:"beacon",desc:"Pro plan · Card expired",amount:290,status:"Past due",due:"Nov 22",issued:"Nov 22"},
      {id:"INV-2209",customer:"kiln",desc:"Starter plan · Insufficient funds",amount:145,status:"Past due",due:"Nov 21",issued:"Nov 21"},
      {id:"INV-2208",customer:"juniper",desc:"Scale plan + tokens",amount:1986.20,status:"Paid",due:"Nov 5",issued:"Nov 5"},
      {id:"INV-2215",customer:"copperline",desc:"Enterprise · December run",amount:4800,status:"Scheduled",due:"Dec 1",issued:"Dec 1"}
    ],
    cases:[
      {id:"case_atlas",customer:"atlas",invoice:"INV-2212",amount:612,reason:"Card declined, Nov 24",alfie:"Alfie found a newer card on file.",action:"Approve Alfie retry",status:"Ready",attempts:1,next:"Today"},
      {id:"case_beacon",customer:"beacon",invoice:"INV-2210",amount:290,reason:"Card expired, Nov 22",alfie:"Alfie emailed a one-tap update link.",action:"Approve reminder",status:"Ready",attempts:2,next:"Today"},
      {id:"case_kiln",customer:"kiln",invoice:"INV-2209",amount:145,reason:"Insufficient funds, Nov 21",alfie:"Best retry window: payday, Nov 28.",action:"Approve smart retry",status:"Scheduled",attempts:1,next:"Nov 28"}
    ],
    meters:[
      {id:"api",name:"API calls",qty:42.8,unit:"M events",amount:9412,rate:"$0.22 per 1,000 calls",pct:88},
      {id:"tokens",name:"AI tokens",qty:1.9,unit:"B tokens",amount:7605,rate:"$4.00 per 1M tokens",pct:70},
      {id:"seats",name:"Seats",qty:1284,unit:"active seats",amount:3923,rate:"Rated per plan",pct:36}
    ],
    events:[
      {id:"evt_9841",customer:"copperline",metric:"API calls",qty:"184,200",amount:40.52,time:"12 min ago"},
      {id:"evt_9840",customer:"northwind",metric:"AI tokens",qty:"8.4M",amount:33.60,time:"26 min ago"},
      {id:"evt_9839",customer:"juniper",metric:"API calls",qty:"96,750",amount:21.29,time:"41 min ago"},
      {id:"evt_9838",customer:"atlas",metric:"AI tokens",qty:"3.1M",amount:12.40,time:"1 hr ago"},
      {id:"evt_9837",customer:"helios",metric:"API calls",qty:"18,400",amount:4.05,time:"2 hrs ago"},
      {id:"evt_9836",customer:"copperline",metric:"Seats",qty:"84 seats",amount:0,time:"3 hrs ago"},
      {id:"evt_9835",customer:"fernway",metric:"API calls",qty:"6,120",amount:1.35,time:"4 hrs ago"},
      {id:"evt_9834",customer:"beacon",metric:"AI tokens",qty:"1.2M",amount:4.80,time:"5 hrs ago"}
    ],
    portal:{enabled:true,name:"Loopwork AI",logo:"L",accent:"silver",signin:"magic",
      actions:{card:true,plan:true,pause:true,cancel:true,invoices:true,usage:true},
      stats:{visits:842,cards:37,plans:58,saved:19,links:126},
      events:[
        {customer:"Northwind Labs",action:"Updated payment card",time:"18 min ago"},
        {customer:"Helios Health",action:"Downloaded invoice INV-2211",time:"1 hr ago"},
        {customer:"Juniper Finance",action:"Upgraded to Scale",time:"3 hrs ago"},
        {customer:"Fernway Studio",action:"Opened magic sign-in link",time:"Yesterday"}
      ]},
    seq:{sub:9000,inv:2216,cust:100,plan:100,evt:9842}
  };
  const cust = id=>state.customers.find(c=>c.id===id)||{name:id,email:"",method:"No card on file"};
  const plan = id=>state.plans.find(p=>p.id===id)||{name:id,price:0};
  try{
    const savedPortal=JSON.parse(localStorage.getItem("omni-s5-portal")||"null");
    if(savedPortal&&typeof savedPortal==="object"){
      state.portal={...state.portal,...savedPortal,
        actions:{...state.portal.actions,...(savedPortal.actions||{})},
        stats:{...state.portal.stats,...(savedPortal.stats||{})},
        events:Array.isArray(savedPortal.events)?savedPortal.events:state.portal.events};
    }
  }catch(e){}
  const statusCls = s=>s==="Active"||s==="Paid"||s==="Recovered"?"ok":(s==="Past due"||s==="Failed"?"warn":"pend");

  /* toast */
  let toastTimer;
  function toast(msg){
    const t=$5("#s5-toast"); if(!t) return;
    t.textContent=msg; t.hidden=false;
    clearTimeout(toastTimer); toastTimer=setTimeout(()=>{t.hidden=true;},3400);
  }

  /* modal */
  let lastFocus=null;
  function openModal(title,sub,bodyHtml,actions){
    lastFocus=document.activeElement;
    const root=$5("#s5-modal-root");
    root.innerHTML=`<div class="s5-modal-backdrop" data-s5-close></div>
      <div class="s5-modal" role="dialog" aria-modal="true" aria-label="${esc(title)}">
        <div class="s5-modal-head"><div><h3>${esc(title)}</h3>${sub?`<p>${esc(sub)}</p>`:""}</div>
        <button type="button" class="rail-btn" data-s5-close aria-label="Close">Close ×</button></div>
        <div class="s5-modal-body">${bodyHtml}</div>
        ${actions?`<div class="s5-modal-actions">${actions}</div>`:""}
      </div>`;
    root.hidden=false;
    $$5("[data-s5-close]",root).forEach(el=>el.addEventListener("click",closeModal));
    const first=$5("input,select,textarea,button:not([data-s5-close])",root);
    if(first) first.focus();
    return root;
  }
  function closeModal(){
    const root=$5("#s5-modal-root"); root.hidden=true; root.innerHTML="";
    if(lastFocus&&lastFocus.focus) lastFocus.focus();
  }
  document.addEventListener("keydown",e=>{
    if(e.key==="Escape"&&!$5("#s5-modal-root").hidden) closeModal();
  });
  function confirmModal(title,body,confirmLabel,onConfirm,danger){
    const root=openModal(title,"",`<p class="s5-modal-copy">${esc(body)}</p>`,
      `<button type="button" class="btn btn-ghost-dark" data-s5-close>Cancel</button>
       <button type="button" class="btn ${danger?"btn-dark":"btn-dark"}" id="s5-confirm">${esc(confirmLabel)}</button>`);
    $$5("[data-s5-close]",root).forEach(el=>el.addEventListener("click",closeModal));
    $5("#s5-confirm",root).addEventListener("click",()=>{closeModal();onConfirm();});
  }
  function field(label,inner,errId){
    return `<label class="s5-field"><span>${esc(label)}</span>${inner}${errId?`<small class="s5-error" id="${errId}" hidden></small>`:""}</label>`;
  }
  function setErr(id,msg){
    const e=$5("#"+id); if(!e) return;
    e.textContent=msg||""; e.hidden=!msg;
  }
  const custOptions=(sel)=>state.customers.map(c=>`<option value="${c.id}"${c.id===sel?" selected":""}>${esc(c.name)}</option>`).join("");
  const planOptions=(sel)=>state.plans.filter(p=>p.status==="Active"||p.id===sel).map(p=>`<option value="${p.id}"${p.id===sel?" selected":""}>${esc(p.name)} · ${fmt(p.price)}/mo</option>`).join("");

  /* navigation */
  const TITLES={overview:"Billing overview",subscriptions:"Subscriptions",usage:"Usage",invoices:"Invoices",customers:"Customers",dunning:"Dunning",plans:"Plans",portal:"Customer portal",settings:"Billing settings"};
  const CONTEXT={overview:"November · next run Dec 1",subscriptions:"1,284 active · 96 on trial",usage:"November · billed Dec 1",invoices:"Next run Dec 1",customers:"Largest accounts first",dunning:"Alfie revenue recovery",plans:"Usage rated per plan",portal:"Optional hosted portal",settings:"Loopwork AI"};
  function show(name){
    const enteringSettings=name==="settings"&&state.screen!=="settings";
    state.screen=name;
    if(enteringSettings){
      const bb=$5("#bill-body"); if(bb)bb.classList.add("alfie-homeollapsed");
      if(typeof closeAlfieDrawer==="function")closeAlfieDrawer();
    }
    if(name==="settings")document.dispatchEvent(new CustomEvent("omni-settings-home"));
    $$5("[data-s5-link]").forEach(l=>l.classList.toggle("active",l.dataset.s5Link===name));
    $$5("[data-s5-screen]").forEach(sc=>{sc.hidden=sc.dataset.s5Screen!==name;});
    const h2=$5("#view-billing .dash-head h2"); if(h2) h2.textContent=TITLES[name]||name;
    const ctx=$5("#s5-head-context"); if(ctx) ctx.textContent=name==="subscriptions"?(state.subsBase+state.subsDelta).toLocaleString()+" active · 96 on trial":CONTEXT[name]||"";
    const main=$5(".dash-main"); if(main&&window.innerWidth<=980) main.scrollIntoView({behavior:"smooth",block:"start"});
  }
  $$5("[data-s5-link]").forEach(l=>l.addEventListener("click",e=>{e.preventDefault();show(l.dataset.s5Link);}));
  document.addEventListener("click",e=>{
    const g=e.target.closest("[data-s5-goto]"); if(g){show(g.dataset.s5Goto);}
  });

  /* search helpers */
  function matches(q,...parts){ return !q || parts.join(" ").toLowerCase().includes(q.toLowerCase()); }
  function emptyRow(msg){ return `<div class="s5-empty"><strong>No matches</strong><p>${esc(msg)}</p></div>`; }
  const filters={};
  $$5("[data-s5-search]").forEach(inp=>{
    inp.addEventListener("input",()=>{filters[inp.dataset.s5Search]=inp.value.trim();renderAll();});
  });
  $$5("[data-s5-filter]").forEach(sel=>{
    sel.addEventListener("change",()=>{filters[sel.dataset.s5Filter]=sel.value;renderAll();});
  });

  /* ---------- renderers ---------- */
  function renderKpis(){
    const mrr=state.mrrBase+state.mrrDelta;
    const set=(id,v)=>{const e=$5("#"+id);if(e)e.textContent=v;};
    set("s5-kpi-mrr",fmt(mrr));
    set("s5-kpi-subs",(state.subsBase+state.subsDelta).toLocaleString());
    set("s5-kpi-usage",fmt(state.usageTotal));
    const open=state.cases.filter(c=>c.status!=="Recovered");
    set("s5-kpi-failed",String(20+open.length));
    set("s5-kpi-failed-sub",fmt(open.reduce((a,c)=>a+c.amount,0)+1267)+" at risk · Alfie is on it");
    const badge=$5("#s5-dunning-badge"); if(badge){badge.textContent=open.length;badge.hidden=!open.length;}
    const railBadge=$5("#bill-alfie-badge"); if(railBadge) railBadge.textContent=Math.min(open.length,2)||0;
    const railRec=$5("#s5-rail-recovered");
    if(railRec) railRec.innerHTML="<strong>Recovered "+fmt(state.recovered)+" of "+fmt(state.atRisk)+".</strong> Alfie has brought back "+Math.round(state.recovered/state.atRisk*100)+"% of this month's failed payments for Loopwork."+(open.length?" "+fmt(open.reduce((a,c)=>a+c.amount,0))+" is still in dunning across "+open.length+" invoice"+(open.length===1?"":"s")+".":" Dunning is clear.");
    const atlas=state.cases.find(c=>c.id==="case_atlas");
    const railAtlas=$5("#s5-rail-atlas");
    if(railAtlas&&atlas&&atlas.status==="Recovered"){
      railAtlas.innerHTML="<p><strong>Atlas Robotics recovered.</strong> The $612 retry cleared and INV-2212 is paid. Alfie reconciled it.</p>";
    }
  }
  function subRow(s,actions){
    const c=cust(s.customer),p=plan(s.plan);
    return `<tr>
      <td><button type="button" class="s5-link-btn" data-s5-sub="${s.id}">${esc(c.name)}</button><small class="s5-sub-note">${esc(s.id)}</small></td>
      <td>${esc(p.name)}${s.qty>1?" × "+s.qty:""}</td>
      <td><span class="status ${statusCls(s.status)}">${esc(s.status)}</span></td>
      <td>${esc(s.next)}</td><td class="r">${fmt(s.mrr)}</td>
      ${actions?`<td class="r"><button type="button" class="s5-row-btn" data-s5-sub="${s.id}">Manage</button></td>`:""}
    </tr>`;
  }
  function renderOverview(){
    const tb=$5("#s5-overview-subs");
    if(tb) tb.innerHTML=[...state.subs].sort((a,b)=>b.mrr-a.mrr).slice(0,5).map(s=>subRow(s,false)).join("");
    const dun=$5("#s5-overview-dunning");
    if(dun){
      const open=state.cases.filter(c=>c.status!=="Recovered");
      dun.innerHTML=(open.length?open.map(caseRow).join(""):`<p class="panel-note">All caught up. Alfie recovered every failed payment in dunning.</p>`)
        +`<p class="panel-note">This month Alfie recovered <strong>${fmt(state.recovered)} of ${fmt(state.atRisk)}</strong> in failed payments (${Math.round(state.recovered/state.atRisk*100)}%) without Loopwork lifting a finger.</p>`;
    }
    const inv=$5("#s5-overview-invoices");
    if(inv) inv.innerHTML=state.invoices.slice(0,4).map(i=>`
      <div class="payout-row"><div><button type="button" class="s5-link-btn" data-s5-invoice="${i.id}">${i.id} · ${esc(cust(i.customer).name)}</button><small>${esc(i.desc)}</small></div>
      <span class="status ${statusCls(i.status)}">${i.status==="Past due"?"In dunning":esc(i.status)}</span></div>`).join("");
    const um=$5("#s5-overview-meters");
    if(um) um.innerHTML=state.meters.map(m=>`
      <div class="top-row"><div class="top-main"><div><strong>${esc(m.name)}</strong><span>${m.qty.toLocaleString()} ${esc(m.unit)}</span></div>
      <div class="prog"><i style="width:${m.pct}%"></i></div></div><strong class="top-amt">${fmt(m.amount)}</strong></div>`).join("")
      +`<p class="panel-note">Every event arrives through <span class="mono">omni.usage.record</span> and is rated against each customer’s plan automatically.</p>`;
  }
  function caseRow(cs){
    const c=cust(cs.customer);
    const done=cs.status==="Recovered";
    return `<div class="dun-row"><p><button type="button" class="s5-link-btn" data-s5-case="${cs.id}">${esc(c.name)} · ${fmt(cs.amount)}</button>
      <small>${esc(cs.reason)}. ${esc(cs.alfie)}</small></p>
      <div class="fc-actions">${done?`<span class="fc-done">Recovered ✓</span>`:
        cs.status==="Scheduled"?`<span class="fc-done">Retry set for ${esc(cs.next)} ✓</span>
        <button type="button" class="s5-row-btn" data-s5-case="${cs.id}">Details</button>`:
        `<button type="button" class="chip-btn grad" data-s5-approve="${cs.id}">${esc(cs.action)}</button>`}
      </div></div>`;
  }
  function renderSubs(){
    const q=filters.subs||"",st=filters.subsStatus||"All";
    const rows=state.subs.filter(s=>matches(q,cust(s.customer).name,plan(s.plan).name,s.status,s.id)&&(st==="All"||s.status===st));
    const tb=$5("#s5-subs-body");
    if(tb) tb.innerHTML=rows.length?rows.map(s=>subRow(s,true)).join(""):`<tr><td colspan="6">${emptyRow("Try another customer, plan or status.")}</td></tr>`;
    const note=$5("#s5-subs-note"); if(note) note.textContent=rows.length+" shown · "+(state.subsBase+state.subsDelta).toLocaleString()+" active in total";
  }
  function renderUsage(){
    const mg=$5("#s5-meters");
    if(mg) mg.innerHTML=state.meters.map(m=>`
      <article class="s5-meter"><span>${esc(m.name)}</span><strong>${m.qty.toLocaleString()} <small>${esc(m.unit)}</small></strong>
      <div class="prog"><i style="width:${m.pct}%"></i></div>
      <p>${fmt(m.amount)} rated · ${esc(m.rate)}</p></article>`).join("");
    const q=filters.events||"",metric=filters.eventsMetric||"All";
    const rows=state.events.filter(ev=>matches(q,cust(ev.customer).name,ev.metric,ev.id)&&(metric==="All"||ev.metric===metric));
    const tb=$5("#s5-events-body");
    if(tb) tb.innerHTML=rows.length?rows.map(ev=>`<tr><td class="mono">${ev.id}</td><td>${esc(cust(ev.customer).name)}</td><td>${esc(ev.metric)}</td><td class="r">${esc(ev.qty)}</td><td class="r">${fmt2(ev.amount)}</td><td>${esc(ev.time)}</td></tr>`).join("")
      :`<tr><td colspan="6">${emptyRow("No usage events match that search.")}</td></tr>`;
    const total=$5("#s5-usage-total"); if(total) total.textContent=fmt(state.usageTotal)+" metered";
  }
  function renderInvoices(){
    const q=filters.invoices||"",st=filters.invoicesStatus||"All";
    const rows=state.invoices.filter(i=>matches(q,i.id,cust(i.customer).name,i.desc,i.status)&&(st==="All"||i.status===st));
    const tb=$5("#s5-invoices-body");
    if(tb) tb.innerHTML=rows.length?rows.map(i=>`<tr>
      <td><button type="button" class="s5-link-btn" data-s5-invoice="${i.id}">${i.id}</button><small class="s5-sub-note">${esc(i.desc)}</small></td>
      <td>${esc(cust(i.customer).name)}</td><td><span class="status ${statusCls(i.status)}">${esc(i.status)}</span></td>
      <td>${esc(i.due)}</td><td class="r">${fmt2(i.amount)}</td>
      <td class="r"><button type="button" class="s5-row-btn" data-s5-invoice="${i.id}">Open</button></td></tr>`).join("")
      :`<tr><td colspan="6">${emptyRow("No invoices match that search.")}</td></tr>`;
  }
  function renderCustomers(){
    const q=filters.customers||"",st=filters.customersStatus||"All";
    const rows=state.customers.filter(c=>matches(q,c.name,c.email,plan(c.plan).name,c.status)&&(st==="All"||c.status===st));
    const el=$5("#s5-customers-list");
    if(el) el.innerHTML=rows.length?rows.map(c=>`
      <div class="payout-row s5-cust-row"><p class="s5-cust-main"><button type="button" class="s5-link-btn" data-s5-customer="${c.id}">${esc(c.name)}</button>
      <small>${esc(plan(c.plan).name)} · ${fmt(c.mrr)} MRR · ${esc(c.email)}</small></p>
      <span class="s5-cust-status"><span class="status ${statusCls(c.status)}">${esc(c.status)}</span></span>
      <span class="s5-cust-actions"><button type="button" class="s5-row-btn" data-s5-send-portal="${c.id}">Send portal link</button><button type="button" class="s5-row-btn" data-s5-customer="${c.id}">Open</button></span></div>`).join("")
      :emptyRow("No customers match that search.");
  }
  function renderDunning(){
    const q=filters.dunning||"";
    const rows=state.cases.filter(cs=>matches(q,cust(cs.customer).name,cs.invoice,cs.reason,cs.status));
    const el=$5("#s5-cases-list");
    if(el) el.innerHTML=rows.length?rows.map(cs=>`
      <div class="s5-case-card"><div><button type="button" class="s5-link-btn" data-s5-case="${cs.id}">${esc(cust(cs.customer).name)} · ${fmt(cs.amount)}</button>
      <small>${esc(cs.invoice)} · ${esc(cs.reason)} · ${cs.attempts} attempt${cs.attempts===1?"":"s"} · next ${esc(cs.next)}</small>
      <p>${esc(cs.alfie)}</p></div>
      <span class="status ${statusCls(cs.status)}">${esc(cs.status)}</span>
      <div class="fc-actions">${cs.status==="Recovered"?`<span class="fc-done">Recovered ✓</span>`:
        `<button type="button" class="chip-btn grad" data-s5-retry="${cs.id}">Retry now</button>
         <button type="button" class="s5-row-btn" data-s5-case="${cs.id}">Details</button>`}</div></div>`).join("")
      :emptyRow("No dunning cases match that search.");
    const open=state.cases.filter(c=>c.status!=="Recovered");
    const set=(id,v)=>{const e=$5("#"+id);if(e)e.textContent=v;};
    set("s5-dun-recovered",fmt(state.recovered));
    set("s5-dun-rate",Math.round(state.recovered/state.atRisk*100)+"% of "+fmt(state.atRisk)+" recovered");
    set("s5-dun-open",fmt(open.reduce((a,c)=>a+c.amount,0)));
    set("s5-dun-open-sub",open.length+" case"+(open.length===1?"":"s")+" still recovering");
  }
  function renderPlans(){
    const q=filters.plans||"";
    const rows=state.plans.filter(p=>matches(q,p.name,p.features,p.status));
    const el=$5("#s5-plans-grid");
    if(el) el.innerHTML=rows.length?rows.map(p=>`
      <article class="s5-plan-card${p.status==="Archived"?" archived":""}">
        <div class="s5-plan-head"><h4>${esc(p.name)}</h4><span class="status ${p.status==="Active"?"ok":"pend"}">${esc(p.status)}</span></div>
        <p class="s5-plan-price">${fmt(p.price)}<small>/${esc(p.interval)}</small></p>
        <p>${esc(p.features)}</p><small>${p.subs.toLocaleString()} subscribers</small>
        <div class="s5-card-actions">
          <button type="button" class="s5-row-btn" data-s5-edit-plan="${p.id}">Edit plan</button>
          ${p.status==="Active"?`<button type="button" class="s5-row-btn" data-s5-archive-plan="${p.id}">Archive</button>`
            :`<button type="button" class="s5-row-btn" data-s5-restore-plan="${p.id}">Restore</button>`}
        </div></article>`).join("")
      :emptyRow("No plans match that search.");
  }

  const PORTAL_ACTION_LABELS={card:"Update card",plan:"Change plan",pause:"Pause",cancel:"Cancel",invoices:"Invoices",usage:"Usage"};
  function portalDraft(){
    const actions={};
    $$5("[data-s5-portal-action]").forEach(input=>{actions[input.dataset.s5PortalAction]=input.checked;});
    return {
      enabled:!!($5("#s5-portal-enabled")||{}).checked,
      name:($5("#s5-portal-name")||{}).value||state.portal.name,
      logo:($5("#s5-portal-logo")||{}).value||state.portal.logo,
      accent:($5("#s5-portal-accent")||{}).value||state.portal.accent,
      signin:($5("#s5-portal-signin")||{}).value||state.portal.signin,
      actions
    };
  }
  function renderPortalPreview(draft){
    const d=draft||state.portal;
    const card=$5("#s5-portal-preview-card"); if(!card) return;
    card.dataset.accent=d.accent;
    card.classList.toggle("disabled",!d.enabled);
    const name=$5("#s5-portal-preview-name"); if(name) name.textContent=d.name.trim()||"Your business";
    const logo=$5("#s5-portal-preview-logo"); if(logo) logo.textContent=(d.logo.trim()||"O").slice(0,3);
    const acts=$5("#s5-portal-preview-actions");
    if(acts){
      const enabled=Object.keys(PORTAL_ACTION_LABELS).filter(k=>d.actions[k]);
      acts.innerHTML=enabled.length?enabled.map(k=>`<span>${PORTAL_ACTION_LABELS[k]}</span>`).join(""):`<span>No self-serve actions enabled</span>`;
    }
    const note=$5("#s5-portal-disabled-note"); if(note) note.hidden=d.enabled;
    const stateEl=$5("#s5-portal-state");
    if(stateEl){stateEl.textContent=d.enabled?"Live":"Off";stateEl.className="status "+(d.enabled?"ok":"pend");}
  }
  function renderPortal(){
    const p=state.portal,set=(id,v)=>{const e=$5("#"+id);if(e)e.textContent=v;};
    set("s5-portal-visits",p.stats.visits.toLocaleString());
    set("s5-portal-cards",p.stats.cards.toLocaleString());
    set("s5-portal-plans",p.stats.plans.toLocaleString());
    set("s5-portal-saved",p.stats.saved.toLocaleString());
    set("s5-portal-links-sent",p.stats.links.toLocaleString()+" portal links sent");
    const slug=(p.name||"loopwork").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")||"loopwork";
    const link=$5("#s5-portal-link"); if(link) link.value="https://portal.omni.example/"+slug;
    const events=$5("#s5-portal-events");
    if(events) events.innerHTML=p.events.slice(0,6).map(ev=>`<div class="payout-row s5-portal-event"><p><strong>${esc(ev.customer)}</strong><small>${esc(ev.action)}</small></p><small>${esc(ev.time)}</small></div>`).join("");
    renderPortalPreview(portalDraft());
  }
  function applyPortalControls(){
    const p=state.portal;
    const setVal=(id,v)=>{const e=$5("#"+id);if(e)e.value=v;};
    const enabled=$5("#s5-portal-enabled"); if(enabled) enabled.checked=p.enabled;
    setVal("s5-portal-name",p.name); setVal("s5-portal-logo",p.logo);
    setVal("s5-portal-accent",p.accent); setVal("s5-portal-signin",p.signin);
    $$5("[data-s5-portal-action]").forEach(input=>{input.checked=!!p.actions[input.dataset.s5PortalAction];});
  }
  function persistPortal(){
    try{localStorage.setItem("omni-s5-portal",JSON.stringify(state.portal));}catch(e){}
  }
  function sendPortalLink(id){
    const c=cust(id);
    if(!state.portal.enabled){
      toast("Customer portal is off. Turn it on in Customer portal before sending a link.");
      show("portal"); return;
    }
    state.portal.stats.links+=1;
    state.portal.events.unshift({customer:c.name,action:"Portal magic link sent to "+c.email,time:"Just now"});
    persistPortal(); renderPortal();
    toast("Portal magic link sent to "+c.name+" at "+c.email+".");
  }
  function initPortal(){
    applyPortalControls();
    const form=$5("#s5-portal-form");
    if(form) form.addEventListener("input",()=>renderPortalPreview(portalDraft()));
    const enabled=$5("#s5-portal-enabled");
    if(enabled) enabled.addEventListener("change",()=>renderPortalPreview(portalDraft()));
    $$5("[data-s5-portal-action]").forEach(input=>input.addEventListener("change",()=>renderPortalPreview(portalDraft())));
    const save=$5("#s5-portal-save");
    if(save) save.addEventListener("click",()=>{
      const d=portalDraft();
      let ok=true;
      setErr("s5-portal-name-err",d.name.trim()?"":"Enter the business name customers will see."); if(!d.name.trim())ok=false;
      setErr("s5-portal-logo-err",d.logo.trim()?"":"Enter logo text, up to 3 characters."); if(!d.logo.trim())ok=false;
      if(!ok) return;
      Object.assign(state.portal,d);
      persistPortal(); renderPortal();
      toast(state.portal.enabled?"Customer portal settings saved. Portal is live for "+state.portal.name+".":"Customer portal saved and turned off.");
    });
    const copy=$5("#s5-portal-copy");
    if(copy) copy.addEventListener("click",async()=>{
      const link=$5("#s5-portal-link"); if(!link) return;
      try{await navigator.clipboard.writeText(link.value);}
      catch(e){link.select();document.execCommand("copy");}
      toast("Portal link copied: "+link.value);
    });
    document.addEventListener("click",e=>{
      const send=e.target.closest("[data-s5-send-portal]");
      if(send) sendPortalLink(send.dataset.s5SendPortal);
    });
  }
  function renderAll(){renderKpis();renderOverview();renderSubs();renderUsage();renderInvoices();renderCustomers();renderDunning();renderPlans();renderPortal();}

  /* ---------- actions ---------- */
  function approveCase(id,viaRetry){
    const cs=state.cases.find(c=>c.id===id); if(!cs||cs.status==="Recovered") return;
    cs.attempts+=1;
    if(cs.id==="case_kiln"&&!viaRetry){
      cs.status="Scheduled"; cs.next="Nov 28";
      toast("Smart retry set for payday, Nov 28, for Kiln & Co.");
    }else{
      cs.status="Recovered"; cs.next="Recovered";
      state.recovered+=cs.amount;
      const inv=state.invoices.find(i=>i.id===cs.invoice); if(inv) inv.status="Paid";
      const sub=state.subs.find(s=>s.customer===cs.customer);
      if(sub&&sub.status==="Past due"){sub.status="Active";sub.next="Dec 1";}
      const c=cust(cs.customer); if(c.status==="Past due") c.status="Active";
      toast("Recovered "+fmt(cs.amount)+" from "+c.name+". Invoice "+cs.invoice+" is paid.");
    }
    renderAll();
  }
  document.addEventListener("click",e=>{
    const ap=e.target.closest("[data-s5-approve]"); if(ap){approveCase(ap.dataset.s5Approve,false);return;}
    const rt=e.target.closest("[data-s5-retry]"); if(rt){approveCase(rt.dataset.s5Retry,true);return;}
    const legacy=e.target.closest("[data-alfie-approve]");
    if(legacy&&legacy.dataset.s5CaseLink){approveCase(legacy.dataset.s5CaseLink,false);}
  });

  /* plan create/edit */
  function planForm(p){
    const isNew=!p;
    const root=openModal(isNew?"New plan":"Edit plan",isNew?"Existing subscribers keep current pricing until you move them.":"Changes apply to new subscriptions. Existing subscribers keep their price.",
      `<form id="s5-plan-form" class="s5-form" novalidate>
        ${field("Plan name",`<input name="name" type="text" value="${p?esc(p.name):""}" placeholder="Growth" autocomplete="off">`,"s5-plan-name-err")}
        <div class="s5-form-2">
        ${field("Price (CAD)",`<input name="price" type="number" min="1" step="1" value="${p?p.price:""}" placeholder="490">`,"s5-plan-price-err")}
        ${field("Billing interval",`<select name="interval"><option value="month"${p&&p.interval==="month"?" selected":""}>Monthly</option><option value="year"${p&&p.interval==="year"?" selected":""}>Yearly</option></select>`)}
        </div>
        ${field("Features",`<textarea name="features" rows="3" placeholder="Metered API included, usage alerts, email support">${p?esc(p.features):""}</textarea>`,"s5-plan-feat-err")}
      </form>`,
      `<button type="button" class="btn btn-ghost-dark" data-s5-close>Cancel</button>
       <button type="button" class="btn btn-dark" id="s5-plan-save">${isNew?"Create plan":"Save plan"}</button>`);
    $$5("[data-s5-close]",root).forEach(el=>el.addEventListener("click",closeModal));
    $5("#s5-plan-save",root).addEventListener("click",()=>{
      const f=$5("#s5-plan-form",root);
      const name=f.name.value.trim(),price=Number(f.price.value),features=f.features.value.trim();
      let ok=true;
      setErr("s5-plan-name-err",name?"":"Give the plan a name."); if(!name)ok=false;
      setErr("s5-plan-price-err",price>0?"":"Enter a price above $0."); if(!(price>0))ok=false;
      setErr("s5-plan-feat-err",features?"":"List at least one feature."); if(!features)ok=false;
      if(!ok) return;
      if(isNew){
        state.plans.push({id:"plan_"+(++state.seq.plan),name,price,interval:f.interval.value,status:"Active",features,subs:0});
        toast("Plan "+name+" created at "+fmt(price)+"/"+f.interval.value+".");
      }else{
        Object.assign(p,{name,price,interval:f.interval.value,features});
        toast("Plan "+name+" updated.");
      }
      closeModal(); show("plans"); renderAll();
    });
  }
  $$5("[data-s5-new-plan]").forEach(b=>b.addEventListener("click",()=>planForm(null)));
  document.addEventListener("click",e=>{
    const ed=e.target.closest("[data-s5-edit-plan]"); if(ed){planForm(plan(ed.dataset.s5EditPlan));return;}
    const ar=e.target.closest("[data-s5-archive-plan]");
    if(ar){const p=plan(ar.dataset.s5ArchivePlan);
      confirmModal("Archive "+p.name+"?","New subscriptions can no longer pick "+p.name+". "+p.subs.toLocaleString()+" existing subscribers keep it.","Archive plan",()=>{
        p.status="Archived";renderAll();toast(p.name+" archived. Existing subscribers are unaffected.");},true);return;}
    const re=e.target.closest("[data-s5-restore-plan]");
    if(re){const p=plan(re.dataset.s5RestorePlan);p.status="Active";renderAll();toast(p.name+" is active again.");}
  });

  /* subscription create + detail */
  function subForm(){
    const root=openModal("New subscription","Starts today. Usage rates against the plan from the first event.",
      `<form id="s5-sub-form" class="s5-form" novalidate>
        ${field("Customer",`<select name="customer">${custOptions()}</select>`)}
        ${field("Plan",`<select name="plan">${planOptions("pro")}</select>`)}
        <div class="s5-form-2">
        ${field("Quantity",`<input name="qty" type="number" min="1" max="999" value="1">`,"s5-sub-qty-err")}
        ${field("Trial days",`<input name="trial" type="number" min="0" max="90" value="0">`,"s5-sub-trial-err")}
        </div></form>`,
      `<button type="button" class="btn btn-ghost-dark" data-s5-close>Cancel</button>
       <button type="button" class="btn btn-dark" id="s5-sub-save">Create subscription</button>`);
    $$5("[data-s5-close]",root).forEach(el=>el.addEventListener("click",closeModal));
    $5("#s5-sub-save",root).addEventListener("click",()=>{
      const f=$5("#s5-sub-form",root);
      const qty=Number(f.qty.value),trial=Number(f.trial.value);
      let ok=true;
      setErr("s5-sub-qty-err",qty>=1?"":"Quantity must be at least 1."); if(!(qty>=1))ok=false;
      setErr("s5-sub-trial-err",trial>=0&&trial<=90?"":"Trial must be 0 to 90 days."); if(!(trial>=0&&trial<=90))ok=false;
      if(!ok) return;
      const p=plan(f.plan.value),c=cust(f.customer.value);
      const mrr=trial>0?0:p.price*qty;
      state.subs.unshift({id:"sub_"+(++state.seq.sub),customer:c.id,plan:p.id,qty,status:trial>0?"Trialing":"Active",next:trial>0?"Trial ends in "+trial+" days":"Dec 1",mrr,started:"Today"});
      state.subsDelta+=1; state.mrrDelta+=mrr; p.subs+=1;
      closeModal(); show("subscriptions"); renderAll();
      toast("Subscription created for "+c.name+" on "+p.name+(trial>0?", "+trial+" day trial.":", "+fmt(mrr)+"/mo."));
    });
  }
  function subDetail(id){
    const s=state.subs.find(x=>x.id===id); if(!s) return;
    const c=cust(s.customer),p=plan(s.plan);
    const root=openModal(c.name,s.id+" · started "+s.started,
      `<div class="s5-detail-grid">
        <div><span>Plan</span><strong>${esc(p.name)}</strong></div>
        <div><span>Status</span><strong>${esc(s.status)}</strong></div>
        <div><span>Next billing</span><strong>${esc(s.next)}</strong></div>
        <div><span>MRR</span><strong>${fmt(s.mrr)}</strong></div>
        <div><span>Payment method</span><strong>${esc(c.method)}</strong></div>
        <div><span>Seats</span><strong>${c.seats}</strong></div>
      </div>
      <form id="s5-sub-edit" class="s5-form">
        ${field("Change plan",`<select name="plan">${planOptions(s.plan)}</select>`)}
        ${field("Quantity",`<input name="qty" type="number" min="1" max="999" value="${s.qty}">`,"s5-subedit-qty-err")}
      </form>`,
      `<button type="button" class="btn btn-ghost-dark" id="s5-sub-cancel">Cancel subscription</button>
       ${s.status==="Paused"?`<button type="button" class="btn btn-ghost-dark" id="s5-sub-resume">Resume</button>`
         :s.status!=="Cancelled"?`<button type="button" class="btn btn-ghost-dark" id="s5-sub-pause">Pause</button>`:""}
       <button type="button" class="btn btn-dark" id="s5-sub-apply">Save changes</button>`);
    const applyBtn=$5("#s5-sub-apply",root);
    if(applyBtn) applyBtn.addEventListener("click",()=>{
      const f=$5("#s5-sub-edit",root),qty=Number(f.qty.value);
      if(!(qty>=1)){setErr("s5-subedit-qty-err","Quantity must be at least 1.");return;}
      const newPlan=plan(f.plan.value);
      const newMrr=s.status==="Trialing"||s.status==="Paused"||s.status==="Cancelled"?s.mrr:newPlan.price*qty;
      state.mrrDelta+=newMrr-s.mrr;
      if(newPlan.id!==s.plan){plan(s.plan).subs=Math.max(0,plan(s.plan).subs-1);newPlan.subs+=1;}
      s.plan=newPlan.id;s.qty=qty;s.mrr=newMrr;
      closeModal();renderAll();toast(c.name+" is now on "+newPlan.name+" × "+qty+", "+fmt(newMrr)+"/mo.");
    });
    const pause=$5("#s5-sub-pause",root);
    if(pause) pause.addEventListener("click",()=>{
      state.mrrDelta-=s.mrr; s.pausedMrr=s.mrr; s.mrr=0; s.status="Paused"; s.next="Paused";
      closeModal();renderAll();toast("Subscription paused for "+c.name+". Billing stops until you resume it.");
    });
    const resume=$5("#s5-sub-resume",root);
    if(resume) resume.addEventListener("click",()=>{
      s.mrr=s.pausedMrr||plan(s.plan).price*s.qty; state.mrrDelta+=s.mrr;
      s.status="Active"; s.next="Dec 1";
      closeModal();renderAll();toast("Subscription resumed for "+c.name+" at "+fmt(s.mrr)+"/mo.");
    });
    const cancel=$5("#s5-sub-cancel",root);
    if(cancel) cancel.addEventListener("click",()=>{
      closeModal();
      confirmModal("Cancel "+c.name+"?","Billing stops at the end of the current period. Usage already metered still invoices on Dec 1.","Cancel subscription",()=>{
        state.mrrDelta-=s.mrr; s.mrr=0; s.status="Cancelled"; s.next="Ends Dec 1"; state.subsDelta-=1;
        plan(s.plan).subs=Math.max(0,plan(s.plan).subs-1);
        renderAll();toast("Subscription cancelled for "+c.name+".");
      },true);
    });
  }
  document.addEventListener("click",e=>{
    const b=e.target.closest("[data-s5-sub]"); if(b) subDetail(b.dataset.s5Sub);
    if(e.target.closest("[data-s5-new-sub]")) subForm();
  });

  /* customers */
  function customerForm(c){
    const isNew=!c;
    const root=openModal(isNew?"Add customer":"Edit customer",isNew?"They can be subscribed to a plan right away.":"",
      `<form id="s5-cust-form" class="s5-form" novalidate>
        ${field("Business name",`<input name="name" type="text" value="${c?esc(c.name):""}" placeholder="Acme Inc" autocomplete="off">`,"s5-cust-name-err")}
        ${field("Billing email",`<input name="email" type="email" value="${c?esc(c.email):""}" placeholder="billing@acme.example" autocomplete="off">`,"s5-cust-email-err")}
        ${field("Plan",`<select name="plan">${planOptions(c?c.plan:"pro")}</select>`)}
      </form>`,
      `<button type="button" class="btn btn-ghost-dark" data-s5-close>Cancel</button>
       <button type="button" class="btn btn-dark" id="s5-cust-save">${isNew?"Add customer":"Save customer"}</button>`);
    $$5("[data-s5-close]",root).forEach(el=>el.addEventListener("click",closeModal));
    $5("#s5-cust-save",root).addEventListener("click",()=>{
      const f=$5("#s5-cust-form",root);
      const name=f.name.value.trim(),email=f.email.value.trim();
      let ok=true;
      setErr("s5-cust-name-err",name?"":"Enter the business name."); if(!name)ok=false;
      const emailOk=/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email);
      setErr("s5-cust-email-err",emailOk?"":"Enter a valid billing email."); if(!emailOk)ok=false;
      if(!ok) return;
      if(isNew){
        state.customers.unshift({id:"cust_"+(++state.seq.cust),name,email,plan:f.plan.value,mrr:0,status:"Active",since:"Today",method:"No card on file",seats:1});
        toast(name+" added. Create a subscription when they are ready.");
      }else{Object.assign(c,{name,email,plan:f.plan.value});toast(name+" updated.");}
      closeModal();show("customers");renderAll();
    });
  }
  function customerDetail(id){
    const c=cust(id); if(!c.name) return;
    const subs=state.subs.filter(s=>s.customer===id);
    const invs=state.invoices.filter(i=>i.customer===id);
    const root=openModal(c.name,"Customer since "+c.since+" · "+c.email,
      `<div class="s5-detail-grid">
        <div><span>Status</span><strong>${esc(c.status)}</strong></div>
        <div><span>MRR</span><strong>${fmt(c.mrr)}</strong></div>
        <div><span>Plan</span><strong>${esc(plan(c.plan).name)}</strong></div>
        <div><span>Seats</span><strong>${c.seats}</strong></div>
      </div>
      <h4 class="s5-modal-h">Payment method</h4>
      <p class="s5-modal-copy">${esc(c.method)}</p>
      <form id="s5-pm-form" class="s5-form" novalidate>
        <div class="s5-form-2">
        ${field("New card last 4",`<input name="last4" inputmode="numeric" maxlength="4" placeholder="4242" autocomplete="off">`,"s5-pm-err")}
        ${field("Brand",`<select name="brand"><option>Visa</option><option>Mastercard</option><option>Amex</option><option>Debit</option></select>`)}
        </div></form>
      <h4 class="s5-modal-h">Subscriptions</h4>
      ${subs.length?subs.map(s=>`<div class="payout-row"><p><strong>${esc(plan(s.plan).name)}</strong><small>${esc(s.status)} · next ${esc(s.next)}</small></p><strong>${fmt(s.mrr)}/mo</strong></div>`).join(""):`<p class="s5-modal-copy">No subscriptions yet.</p>`}
      <h4 class="s5-modal-h">Invoices</h4>
      ${invs.length?invs.map(i=>`<div class="payout-row"><p><strong>${i.id}</strong><small>${esc(i.desc)}</small></p><span class="status ${statusCls(i.status)}">${esc(i.status)}</span></div>`).join(""):`<p class="s5-modal-copy">No invoices yet.</p>`}`,
      `<button type="button" class="btn btn-ghost-dark" id="s5-cust-edit">Edit customer</button>
       <button type="button" class="btn btn-ghost-dark btn-sm" data-s5-send-portal="${c.id}">Send portal link</button>
       <button type="button" class="btn btn-dark" id="s5-pm-save">Update payment method</button>`);
    $5("#s5-cust-edit",root).addEventListener("click",()=>customerForm(c));
    $5("#s5-pm-save",root).addEventListener("click",()=>{
      const f=$5("#s5-pm-form",root),last4=f.last4.value.trim();
      if(!/^\d{4}$/.test(last4)){setErr("s5-pm-err","Enter the last 4 digits.");return;}
      c.method=f.brand.value+" ···· "+last4;
      closeModal();renderAll();toast("Payment method updated for "+c.name+": "+c.method+".");
    });
  }
  document.addEventListener("click",e=>{
    const b=e.target.closest("[data-s5-customer]"); if(b) customerDetail(b.dataset.s5Customer);
    if(e.target.closest("[data-s5-new-customer]")) customerForm(null);
  });

  /* invoices */
  function invoiceForm(){
    const root=openModal("Create invoice","Sent by email with a pay link. RenPay and card accepted.",
      `<form id="s5-inv-form" class="s5-form" novalidate>
        ${field("Customer",`<select name="customer">${custOptions()}</select>`)}
        ${field("Description",`<input name="desc" type="text" placeholder="Implementation fee" autocomplete="off">`,"s5-inv-desc-err")}
        <div class="s5-form-2">
        ${field("Amount (CAD)",`<input name="amount" type="number" min="1" step="0.01" placeholder="500">`,"s5-inv-amt-err")}
        ${field("Due",`<select name="due"><option>On receipt</option><option>Net 14</option><option>Net 30</option></select>`)}
        </div></form>`,
      `<button type="button" class="btn btn-ghost-dark" data-s5-close>Cancel</button>
       <button type="button" class="btn btn-dark" id="s5-inv-save">Create and send</button>`);
    $$5("[data-s5-close]",root).forEach(el=>el.addEventListener("click",closeModal));
    $5("#s5-inv-save",root).addEventListener("click",()=>{
      const f=$5("#s5-inv-form",root);
      const desc=f.desc.value.trim(),amount=Number(f.amount.value);
      let ok=true;
      setErr("s5-inv-desc-err",desc?"":"Describe what this invoice is for."); if(!desc)ok=false;
      setErr("s5-inv-amt-err",amount>0?"":"Enter an amount above $0."); if(!(amount>0))ok=false;
      if(!ok) return;
      const inv={id:"INV-"+(++state.seq.inv),customer:f.customer.value,desc,amount,status:"Sent",due:f.due.value,issued:"Today"};
      state.invoices.unshift(inv);
      closeModal();show("invoices");renderAll();
      toast(inv.id+" sent to "+cust(inv.customer).name+" for "+fmt2(amount)+".");
    });
  }
  function download(name,text,type){
    const blob=new Blob([text],{type:type||"text/plain"});
    const a=document.createElement("a");
    a.href=URL.createObjectURL(blob);a.download=name;
    document.body.appendChild(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(a.href),2000);
  }
  function invoiceDetail(id){
    const i=state.invoices.find(x=>x.id===id); if(!i) return;
    const c=cust(i.customer);
    const tax=i.amount*0.13,total=i.amount+tax;
    const root=openModal(i.id,c.name+" · issued "+i.issued+" · due "+i.due,
      `<div class="s5-detail-grid">
        <div><span>Status</span><strong>${esc(i.status)}</strong></div>
        <div><span>Customer</span><strong>${esc(c.name)}</strong></div>
      </div>
      <div class="s5-inv-lines">
        <div><span>${esc(i.desc)}</span><strong>${fmt2(i.amount)}</strong></div>
        <div><span>HST 13%</span><strong>${fmt2(tax)}</strong></div>
        <div class="total"><span>Total due</span><strong>${fmt2(total)}</strong></div>
      </div>
      <p class="s5-modal-copy">Payment method on file: ${esc(c.method)}. Alfie watches this invoice and starts recovery automatically if a payment fails.</p>`,
      `<button type="button" class="btn btn-ghost-dark" id="s5-inv-download">Download</button>
       ${i.status==="Scheduled"||i.status==="Sent"?`<button type="button" class="btn btn-ghost-dark" id="s5-inv-send">Send now</button>`:""}
       ${i.status!=="Paid"&&i.status!=="Void"?`<button type="button" class="btn btn-ghost-dark" id="s5-inv-void">Void</button>
       <button type="button" class="btn btn-dark" id="s5-inv-paid">Mark paid</button>`:""}`);
    $5("#s5-inv-download",root).addEventListener("click",()=>{
      download(i.id+".txt","Loopwork AI invoice "+i.id+"\nCustomer: "+c.name+"\n"+i.desc+"\nSubtotal: "+fmt2(i.amount)+"\nHST 13%: "+fmt2(tax)+"\nTotal: "+fmt2(total)+"\nStatus: "+i.status+"\nDue: "+i.due+"\n");
      toast(i.id+" downloaded.");
    });
    const send=$5("#s5-inv-send",root);
    if(send) send.addEventListener("click",()=>{i.status="Sent";closeModal();renderAll();toast(i.id+" sent to "+c.email+".");});
    const paid=$5("#s5-inv-paid",root);
    if(paid) paid.addEventListener("click",()=>{
      i.status="Paid";
      const cs=state.cases.find(x=>x.invoice===i.id);
      if(cs&&cs.status!=="Recovered"){cs.status="Recovered";state.recovered+=cs.amount;}
      closeModal();renderAll();toast(i.id+" marked paid. Alfie reconciled it.");
    });
    const vd=$5("#s5-inv-void",root);
    if(vd) vd.addEventListener("click",()=>{
      closeModal();
      confirmModal("Void "+i.id+"?","The customer can no longer pay this invoice. This cannot be undone.","Void invoice",()=>{
        i.status="Void";renderAll();toast(i.id+" voided.");
      },true);
    });
  }
  document.addEventListener("click",e=>{
    const b=e.target.closest("[data-s5-invoice]"); if(b) invoiceDetail(b.dataset.s5Invoice);
    if(e.target.closest("[data-s5-new-invoice]")) invoiceForm();
    if(e.target.closest("[data-s5-export-invoices]")){
      const csv="Invoice,Customer,Description,Status,Due,Amount\n"+state.invoices.map(i=>[i.id,'"'+cust(i.customer).name+'"','"'+i.desc+'"',i.status,i.due,i.amount.toFixed(2)].join(",")).join("\n");
      download("loopwork-invoices.csv",csv,"text/csv");
      toast("Invoices exported as CSV.");
    }
  });

  /* usage record */
  function usageForm(){
    const root=openModal("Record usage","Same path as omni.usage.record. Rated against the customer plan immediately.",
      `<form id="s5-usage-form" class="s5-form" novalidate>
        ${field("Customer",`<select name="customer">${custOptions()}</select>`)}
        ${field("Metric",`<select name="metric"><option>API calls</option><option>AI tokens</option><option>Seats</option></select>`)}
        ${field("Quantity",`<input name="qty" type="number" min="1" step="1" placeholder="50000">`,"s5-usage-qty-err")}
      </form>`,
      `<button type="button" class="btn btn-ghost-dark" data-s5-close>Cancel</button>
       <button type="button" class="btn btn-dark" id="s5-usage-save">Record event</button>`);
    $$5("[data-s5-close]",root).forEach(el=>el.addEventListener("click",closeModal));
    $5("#s5-usage-save",root).addEventListener("click",()=>{
      const f=$5("#s5-usage-form",root),qty=Number(f.qty.value);
      if(!(qty>0)){setErr("s5-usage-qty-err","Enter a quantity above 0.");return;}
      const metric=f.metric.value;
      const rate=metric==="API calls"?0.00022:metric==="AI tokens"?0.000004:0;
      const amount=Math.round(qty*rate*100)/100;
      state.events.unshift({id:"evt_"+(++state.seq.evt),customer:f.customer.value,metric,qty:qty.toLocaleString(),amount,time:"Just now"});
      state.usageTotal+=amount;
      const meter=state.meters.find(m=>m.name===metric);
      if(meter){meter.amount+=amount; if(metric==="API calls")meter.qty=Math.round((meter.qty+qty/1e6)*10)/10;
        if(metric==="AI tokens")meter.qty=Math.round((meter.qty+qty/1e9)*10)/10;
        if(metric==="Seats")meter.qty+=qty;}
      closeModal();show("usage");renderAll();
      toast("Usage recorded for "+cust(f.customer.value).name+": "+qty.toLocaleString()+" "+metric.toLowerCase()+", rated "+fmt2(amount)+".");
    });
  }
  document.addEventListener("click",e=>{if(e.target.closest("[data-s5-record-usage]")) usageForm();});

  /* dunning detail */
  function caseDetail(id){
    const cs=state.cases.find(x=>x.id===id); if(!cs) return;
    const c=cust(cs.customer);
    const root=openModal(c.name+" · "+fmt(cs.amount),cs.invoice+" · "+cs.reason,
      `<div class="s5-detail-grid">
        <div><span>Status</span><strong>${esc(cs.status)}</strong></div>
        <div><span>Attempts</span><strong>${cs.attempts}</strong></div>
        <div><span>Next retry</span><strong>${esc(cs.next)}</strong></div>
        <div><span>Payment method</span><strong>${esc(c.method)}</strong></div>
      </div>
      <p class="s5-modal-copy"><strong>Alfie:</strong> ${esc(cs.alfie)} Retries use the newest card on file and avoid weekends, when declines spike.</p>
      <form id="s5-case-form" class="s5-form">
        ${field("Schedule retry",`<select name="when"><option>Tomorrow morning</option><option>Payday, Nov 28</option><option>Dec 1, with the invoice run</option></select>`)}
      </form>`,
      `${cs.status!=="Recovered"?`<button type="button" class="btn btn-ghost-dark" id="s5-case-schedule">Schedule retry</button>
       <button type="button" class="btn btn-dark" id="s5-case-retry">Retry now</button>`
       :`<span class="fc-done">Recovered ✓</span>`}`);
    const retry=$5("#s5-case-retry",root);
    if(retry) retry.addEventListener("click",()=>{closeModal();approveCase(cs.id,true);});
    const sched=$5("#s5-case-schedule",root);
    if(sched) sched.addEventListener("click",()=>{
      const when=$5("#s5-case-form",root).when.value;
      cs.status="Scheduled";cs.next=when.replace("Payday, ","").replace(", with the invoice run","");
      closeModal();renderAll();toast("Retry scheduled for "+c.name+": "+when+".");
    });
  }
  document.addEventListener("click",e=>{
    const b=e.target.closest("[data-s5-case]"); if(b) caseDetail(b.dataset.s5Case);
  });

  /* settings + dunning settings saves */
  $$5("[data-s5-save-settings]").forEach(btn=>btn.addEventListener("click",()=>{
    toast("Billing settings saved. Alfie applies them from the next invoice run.");
  }));
  $$5("[data-s5-save-dunning]").forEach(btn=>btn.addEventListener("click",()=>{
    toast("Recovery settings saved. Alfie follows them on every retry.");
  }));

  /* SAAS business profile dropdown: same flow as the business
     dashboard location selector; SAAS kind replaces location. */
  const bizBtn=$5(".s5-biz-btn"),bizMenu=$5("#s5-biz-menu");
  if(bizBtn&&bizMenu){
    const bizItems=$$5("[data-s5-business]",bizMenu);
    const bizName=$5("#s5-biz-name"),bizKind=$5("#s5-biz-kind");
    const bizEyebrow=$5("#s5-biz-eyebrow"),bizContext=$5("#s5-biz-context");
    function setBizOpen(open){
      bizMenu.hidden=!open;
      bizBtn.setAttribute("aria-expanded",open?"true":"false");
    }
    bizBtn.addEventListener("click",()=>setBizOpen(bizMenu.hidden));
    bizBtn.addEventListener("keydown",e=>{
      if(e.key==="ArrowDown"){e.preventDefault();setBizOpen(true);const cur=bizItems.find(i=>i.classList.contains("active"))||bizItems[0];if(cur)cur.focus();}
      if(e.key==="Escape"&&!bizMenu.hidden){setBizOpen(false);}
    });
    bizItems.forEach((item,i)=>{
      item.addEventListener("click",()=>{
        const name=item.dataset.s5Business,kind=item.dataset.s5Kind;
        bizItems.forEach(x=>{
          const on=x===item;
          x.classList.toggle("active",on);
          x.setAttribute("aria-checked",on?"true":"false");
        });
        if(bizName)bizName.textContent=name;
        if(bizKind)bizKind.textContent=kind;
        if(bizEyebrow)bizEyebrow.textContent=name+" · November";
        if(bizContext)bizContext.textContent="Showing "+name;
        CONTEXT.settings=name;
        if(state.screen==="settings")show("settings");
        bizBtn.setAttribute("aria-label","Switch business, currently "+name);
        setBizOpen(false);
        bizBtn.focus();
        toast(name==="Loopwork AI"?"Showing Loopwork AI.":"Showing "+name+". Demo billing data stays Loopwork AI's.");
      });
      item.addEventListener("keydown",e=>{
        if(e.key==="ArrowDown"){e.preventDefault();(bizItems[i+1]||bizItems[0]).focus();}
        if(e.key==="ArrowUp"){e.preventDefault();(bizItems[i-1]||bizBtn).focus();}
        if(e.key==="Escape"){e.preventDefault();setBizOpen(false);bizBtn.focus();}
      });
    });
    document.addEventListener("click",e=>{
      if(!bizMenu.hidden&&!e.target.closest(".s5-biz"))setBizOpen(false);
    });
  }
  const sideUser=$5("#s5-side-user");
  if(sideUser) sideUser.addEventListener("click",()=>show("settings"));

  /* global header search */
  const gSearch=$5("#s5-global-search"),gResults=$5("#s5-global-results");
  if(gSearch&&gResults){
    function runGlobal(){
      const q=gSearch.value.trim();
      if(q.length<2){gResults.hidden=true;gResults.innerHTML="";return;}
      const hits=[];
      state.customers.filter(c=>matches(q,c.name,c.email)).forEach(c=>hits.push({label:c.name,sub:"Customer · "+plan(c.plan).name,act:()=>{show("customers");customerDetail(c.id);}}));
      state.invoices.filter(i=>matches(q,i.id,cust(i.customer).name)).forEach(i=>hits.push({label:i.id+" · "+cust(i.customer).name,sub:"Invoice · "+i.status+" · "+fmt2(i.amount),act:()=>{show("invoices");invoiceDetail(i.id);}}));
      state.plans.filter(p=>matches(q,p.name)).forEach(p=>hits.push({label:p.name,sub:"Plan · "+fmt(p.price)+"/mo",act:()=>show("plans")}));
      if(matches(q,"customer portal","portal settings")) hits.push({label:"Customer portal",sub:"Portal settings · branding and allowed actions",act:()=>show("portal")});
      state.subs.filter(s=>matches(q,cust(s.customer).name,s.id)).forEach(s=>hits.push({label:cust(s.customer).name,sub:"Subscription · "+plan(s.plan).name+" · "+s.status,act:()=>{show("subscriptions");subDetail(s.id);}}));
      gResults.innerHTML=hits.length?hits.slice(0,8).map((h,i)=>`<button type="button" class="s5-global-hit" data-hit="${i}"><strong>${esc(h.label)}</strong><small>${esc(h.sub)}</small></button>`).join("")
        :`<div class="s5-global-hit"><strong>No matches</strong><small>Try a customer, invoice or plan.</small></div>`;
      gResults.hidden=false;
      $$5("[data-hit]",gResults).forEach(btn=>btn.addEventListener("click",()=>{
        const h=hits[Number(btn.dataset.hit)];
        gResults.hidden=true;gSearch.value="";if(h)h.act();
      }));
    }
    gSearch.addEventListener("input",runGlobal);
    gSearch.addEventListener("keydown",e=>{
      if(e.key==="Enter"){const first=$5("[data-hit]",gResults);if(first)first.click();}
      if(e.key==="Escape"){gResults.hidden=true;gSearch.blur();}
    });
    document.addEventListener("click",e=>{
      if(!e.target.closest(".s5-global-search")) gResults.hidden=true;
    });
  }

  /* Alfie rail legacy approve buttons map to cases */
  const railBtns=$$5("#bill-alfie-rail [data-alfie-approve]");
  railBtns.forEach((b,i)=>{b.dataset.s5CaseLink=i===0?"case_atlas":"case_beacon";});

  initPortal();
  renderAll();
  show("overview");
})();

/* ---------- Sample 7 documentation (guarded: Sample 7 markup only) ---------- */
(function(){
  const navItems = $$("[data-s7-nav]");
  if(!navItems.length) return;
  const panels = $$("[data-s7-panel]");
  const side = $("#s7-nav");
  const toggle = $("#s7-nav-toggle");
  const search = $("#s7-search");
  const note = $("#s7-search-note");
  function show(id, push){
    let found = false;
    navItems.forEach(item => {
      const on = item.dataset.s7Nav === id;
      item.classList.toggle("active", on);
      if(on) found = true;
    });
    panels.forEach(panel => { panel.hidden = panel.dataset.s7Panel !== id; });
    if(found && push !== false){
      try{ history.replaceState(null, "", "#" + id); }catch(e){}
    }
    if(side && window.innerWidth <= 960){
      side.classList.remove("open");
      if(toggle) toggle.setAttribute("aria-expanded", "false");
    }
    return found;
  }
  navItems.forEach(item => item.addEventListener("click", () => show(item.dataset.s7Nav)));
  if(toggle && side){
    toggle.addEventListener("click", () => {
      const open = side.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }
  if(search){
    search.addEventListener("input", () => {
      const q = search.value.trim().toLowerCase();
      let visible = 0;
      navItems.forEach(item => {
        const match = !q || item.dataset.s7Search.includes(q) || item.textContent.toLowerCase().includes(q);
        item.hidden = !match;
        if(match) visible += 1;
      });
      $$(".s7-nav-group").forEach(group => { group.hidden = !!q; });
      if(note) note.textContent = q ? (visible ? visible + (visible === 1 ? " section matches" : " sections match") : "No sections match. Try payments, webhooks, or errors.") : "";
    });
    search.addEventListener("keydown", e => {
      if(e.key !== "Enter") return;
      const first = navItems.find(item => !item.hidden);
      if(first) show(first.dataset.s7Nav);
    });
  }
  $$(".s7-code-card").forEach(card => {
    const tabs = $$("[data-s7-tab]", card);
    tabs.forEach(tab => tab.addEventListener("click", () => {
      tabs.forEach(t => t.classList.toggle("active", t === tab));
      $$("[data-s7-code]", card).forEach(code => {
        if(code.dataset.s7Code !== "json") code.hidden = code.dataset.s7Code !== tab.dataset.s7Tab;
      });
    }));
  });
  $$("[data-s7-copy]").forEach(btn => btn.addEventListener("click", async () => {
    const card = btn.closest(".s7-code-card");
    const code = card ? $$("[data-s7-code]", card).find(el => !el.hidden) : null;
    if(!code) return;
    const text = code.innerText.trim();
    try{ await navigator.clipboard.writeText(text); }
    catch(e){
      const area = document.createElement("textarea");
      area.value = text;
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      area.remove();
    }
    const original = btn.textContent;
    btn.textContent = "Copied";
    setTimeout(() => { btn.textContent = original; }, 1500);
  }));
  const start = (location.hash || "").replace("#", "");
  if(start) show(start, false);
})();

/* ---------- Sample 6 developer console build-out (2026-12-22) ---------- */
(function(){
  const root = document.querySelector("[data-s6-nav]");
  if(!root || !document.body.classList.contains("sample-6")) return;
  const $6 = (s, el) => (el || document).querySelector(s);
  const $$6 = (s, el) => Array.from((el || document).querySelectorAll(s));
  let env = "test";
  let simCount = 0;
  let lastFocus = null;

  const toastEl = $6("#s6-toast");
  let toastTimer = null;
  function toast(msg){
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toastEl.hidden = true; }, 3200);
  }
  async function copyText(text, btn){
    try{ await navigator.clipboard.writeText(text); }
    catch(e){
      const area = document.createElement("textarea");
      area.value = text; document.body.appendChild(area); area.select();
      document.execCommand("copy"); area.remove();
    }
    if(btn){ const o = btn.textContent; btn.textContent = "Copied"; setTimeout(() => { btn.textContent = o; }, 1500); }
    toast("Copied to clipboard");
  }
  function esc(s){ return String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
  function nowTime(){ return new Date().toTimeString().slice(0,8); }
  function randId(prefix){ return prefix + Math.random().toString(36).slice(2,8); }

  /* Navigation */
  function show(name){
    $$6("[data-s6-screen]").forEach(s => {
      const on = s.dataset.s6Screen === name;
      s.hidden = !on;
      s.classList.toggle("active", on);
    });
    $$6("[data-s6-nav]").forEach(b => b.classList.toggle("active", b.dataset.s6Nav === name));
    if(name==="settings")document.dispatchEvent(new CustomEvent("omni-settings-home"));
    const side = $6("#s6-side");
    if(window.innerWidth <= 960){ side.classList.remove("open"); $6("#s6-nav-toggle").setAttribute("aria-expanded","false"); }
    window.scrollTo({top:0, behavior:"smooth"});
  }
  $$6("[data-s6-nav]").forEach(b => b.addEventListener("click", () => show(b.dataset.s6Nav)));
  document.addEventListener("click", e => {
    const go = e.target.closest("[data-s6-goto]");
    if(go) show(go.dataset.s6Goto);
  });
  $6("#s6-nav-toggle").addEventListener("click", e => {
    const side = $6("#s6-side");
    const open = side.classList.toggle("open");
    e.currentTarget.setAttribute("aria-expanded", String(open));
  });

  /* Logs data + rendering */
  const logs = [
    {id:"log_1", time:"10:42:08", method:"POST", path:"/v1/usage", status:200, latency:96, req:{customer:"cus_loopwork", meter:"api_calls", quantity:1200}, resp:{id:"usage_51aa", recorded:true}},
    {id:"log_2", time:"10:41:52", method:"POST", path:"/v1/payments", status:200, latency:182, req:{amount:4850,currency:"cad",customer:"cus_loopwork"}, resp:{id:"pay_8f42c1",status:"succeeded",amount:4850,currency:"cad"}},
    {id:"log_3", time:"10:40:31", method:"POST", path:"/v1/subscriptions", status:201, latency:240, req:{customer:"cus_loopwork",price:"price_pro_monthly"}, resp:{id:"sub_4c91aa",status:"active"}},
    {id:"log_402", time:"10:39:17", method:"POST", path:"/v1/payments", status:402, latency:151, req:{amount:9900,currency:"cad",customer:"cus_loopwork"}, resp:{error:{code:"card_declined",message:"The card was declined."}}},
    {id:"log_429", time:"09:58:02", method:"POST", path:"/v1/usage", status:429, latency:41, req:{customer:"cus_loopwork",quantity:5000}, resp:{error:{code:"rate_limited",message:"Test limit is 100 requests/second."}}},
    {id:"log_6", time:"10:38:03", method:"GET", path:"/v1/invoices/inv_2214", status:200, latency:74, req:{}, resp:{id:"inv_2214",status:"paid",amount_due:0}},
    {id:"log_7", time:"10:36:40", method:"GET", path:"/v1/balance", status:200, latency:63, req:{}, resp:{available:361158,pending:41266,currency:"cad"}}
  ];
  function statusClass(s){ return s < 300 ? "ok" : (s < 500 ? "warn" : "bad"); }
  function renderLogs(){
    const method = $6("#s6-log-method").value;
    const status = $6("#s6-log-status").value;
    const q = $6("#s6-log-search").value.trim().toLowerCase();
    const rows = logs.filter(l =>
      (!method || l.method === method) &&
      (!status || statusClass(l.status) === status) &&
      (!q || l.path.toLowerCase().includes(q)));
    $6("#s6-log-body").innerHTML = rows.map(l =>
      `<tr><td>${l.time}</td><td><span class="s6-status">${l.method}</span></td><td class="mono">${esc(l.path)}</td><td><span class="s6-status ${statusClass(l.status)}">${l.status}</span></td><td class="r">${l.latency} ms</td><td class="r"><button type="button" class="s6-small-btn" data-s6-log-detail="${l.id}">Detail</button></td></tr>`
    ).join("") || `<tr><td colspan="6">No requests match these filters.</td></tr>`;
    $6("#s6-log-count").textContent = rows.length + (rows.length === 1 ? " request" : " requests") + " · " + (env === "live" ? "Live mode" : "Test mode");
  }
  ["s6-log-method","s6-log-status","s6-log-search"].forEach(id => {
    $6("#" + id).addEventListener("input", renderLogs);
    $6("#" + id).addEventListener("change", renderLogs);
  });
  $6("#s6-log-clear").addEventListener("click", () => {
    $6("#s6-log-method").value = ""; $6("#s6-log-status").value = ""; $6("#s6-log-search").value = "";
    renderLogs(); toast("Log filters cleared");
  });
  function addLog(method, path, status, latency, req, resp){
    const entry = {id:randId("log_"), time:nowTime(), method, path, status, latency, req:req||{}, resp:resp||{}};
    logs.unshift(entry);
    renderLogs();
    return entry;
  }

  /* Drawer */
  const drawer = $6("#s6-drawer");
  function openDrawer(title, html){
    lastFocus = document.activeElement;
    $6("#s6-drawer-title").textContent = title;
    $6("#s6-drawer-body").innerHTML = html;
    drawer.hidden = false;
    $6("#s6-drawer-close").focus();
  }
  function closeDrawer(){ drawer.hidden = true; if(lastFocus) lastFocus.focus(); }
  $6("#s6-drawer-close").addEventListener("click", closeDrawer);

  function logDetail(id){
    const l = logs.find(x => x.id === id);
    if(!l) return;
    openDrawer(l.method + " " + l.path,
      `<p class="s6-muted">${l.time} · ${l.status} · ${l.latency} ms · ${env === "live" ? "Live" : "Test"} mode</p>
       <h4 style="margin:18px 0 8px">Request</h4><pre class="s6-json">${esc(JSON.stringify(l.req,null,2))}</pre>
       <h4 style="margin:18px 0 8px">Response</h4><pre class="s6-json">${esc(JSON.stringify(l.resp,null,2))}</pre>`);
  }
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-s6-log-detail]");
    if(b) logDetail(b.dataset.s6LogDetail);
  });

  /* Modal */
  const backdrop = $6("#s6-modal-backdrop");
  function openModal(title, html){
    lastFocus = document.activeElement;
    $6("#s6-modal-title").textContent = title;
    $6("#s6-modal-body").innerHTML = html;
    backdrop.hidden = false;
    const first = $6("#s6-modal-body input, #s6-modal-body select, #s6-modal-body button");
    if(first) first.focus();
  }
  function closeModal(){ backdrop.hidden = true; if(lastFocus) lastFocus.focus(); }
  $6("#s6-modal-close").addEventListener("click", closeModal);
  backdrop.addEventListener("click", e => { if(e.target === backdrop) closeModal(); });
  document.addEventListener("keydown", e => {
    if(e.key !== "Escape") return;
    if(!backdrop.hidden) closeModal();
    else if(!drawer.hidden) closeDrawer();
  });
  function confirmModal(title, copy, confirmLabel, onConfirm){
    openModal(title, `<p class="s6-confirm-copy">${copy}</p>
      <div class="s6-modal-actions" style="margin-top:20px">
        <button type="button" class="s6-small-btn" id="s6-confirm-cancel">Cancel</button>
        <button type="button" class="btn btn-dark btn-sm" id="s6-confirm-yes">${confirmLabel}</button>
      </div>`);
    $6("#s6-confirm-cancel").addEventListener("click", closeModal);
    $6("#s6-confirm-yes").addEventListener("click", () => { closeModal(); onConfirm(); });
  }

  /* Environment */
  const keyData = {
    test:{pubFull:"omni_pk_test_8Kd2xQ9pLm4e51aa", pubMask:"omni_pk_test_8Kd2••••••••••••51aa", secFull:"omni_test_4f8c2Kd2xQ9pLm9d21", secMask:"omni_test_4f8c••••••••••••9d21"},
    live:{pubFull:"omni_pk_live_7Kd2xQ9pLm4e77aa", pubMask:"omni_pk_live_7Kd2••••••••••••77aa", secFull:"omni_live_7Kd2xQ9pLm4e774e77", secMask:"omni_live_7Kd2••••••••••••4e77"}
  };
  function setKey(el, masked){
    el.textContent = masked;
    el.dataset.s6Full = masked.includes("pk_") ? keyData[env].pubFull : keyData[env].secFull;
    el.dataset.s6Masked = masked;
    el.dataset.s6Shown = "false";
  }
  function applyEnv(next){
    env = next;
    $$6("[data-s6-env]").forEach(b => {
      const on = b.dataset.s6Env === env;
      b.classList.toggle("active", on);
      b.setAttribute("aria-pressed", String(on));
    });
    $6("#s6-env-note").textContent = env === "live" ? "Live mode · Real payments, payouts to your linked bank" : "Test mode · Sandbox keys, no real money moves";
    $$6("[data-s6-env-label]").forEach(el => { el.textContent = env === "live" ? "Live mode" : "Test mode"; });
    setKey($6("#s6-pub-key"), keyData[env].pubMask);
    setKey($6("#s6-secret-key"), keyData[env].secMask);
    $$6("[data-s6-reveal]").forEach(b => { b.textContent = "Reveal"; });
    const stats = env === "live"
      ? {requests:"42,918", success:"99.6%", latency:"141 ms", p95:"356 ms", note:"Live traffic today"}
      : {requests:"18,442", success:"99.2%", latency:"164 ms", p95:"412 ms", note:"Test mode traffic"};
    $$6("[data-s6-stat]").forEach(el => { el.textContent = stats[el.dataset.s6Stat]; });
    $6("[data-s6-stat-note]").textContent = stats.note;
    renderLogs();
    toast(env === "live" ? "Live mode. Real payments and payouts." : "Test mode. No real money moves.");
  }
  $$6("[data-s6-env]").forEach(b => b.addEventListener("click", () => applyEnv(b.dataset.s6Env)));

  /* Copy and reveal */
  document.addEventListener("click", e => {
    const copyBtn = e.target.closest("[data-s6-copy]");
    if(copyBtn){
      const el = document.getElementById(copyBtn.dataset.s6Copy);
      if(el) copyText(el.dataset.s6Full || el.textContent.trim(), copyBtn);
      return;
    }
    const copyTextBtn = e.target.closest("[data-s6-copy-text]");
    if(copyTextBtn){ copyText(copyTextBtn.dataset.s6CopyText, copyTextBtn); return; }
    const revealBtn = e.target.closest("[data-s6-reveal]");
    if(revealBtn){
      const el = document.getElementById(revealBtn.dataset.s6Reveal);
      if(!el) return;
      if(!el.dataset.s6Full){
        el.dataset.s6Full = "whsec_9Kd2xQ9pLm4e773f8a";
        el.dataset.s6Masked = el.textContent.trim();
      }
      const shown = el.dataset.s6Shown === "true";
      el.textContent = shown ? el.dataset.s6Masked : el.dataset.s6Full;
      el.dataset.s6Shown = String(!shown);
      revealBtn.textContent = shown ? "Reveal" : "Hide";
    }
  });

  /* Keys: roll, restricted create/revoke */
  function rollSecret(){
    const suffix = Math.random().toString(36).slice(2,6);
    if(env === "live"){
      keyData.live.secFull = "omni_live_" + randId("") + suffix + "4e77";
      keyData.live.secMask = "omni_live_••••••••••••" + suffix;
    } else {
      keyData.test.secFull = "omni_test_" + randId("") + suffix + "9d21";
      keyData.test.secMask = "omni_test_••••••••••••" + suffix;
    }
    setKey($6("#s6-secret-key"), keyData[env].secMask);
  }
  $6("#s6-roll-key").addEventListener("click", () => {
    confirmModal("Roll secret key",
      "A new " + env + " secret key is created now. The old key keeps working for 24 hours so you can deploy the new one safely.",
      "Roll key",
      () => { rollSecret(); toast("Secret key rolled. Old key valid for 24 hours."); });
  });
  $6("#s6-new-restricted").addEventListener("click", () => {
    openModal("Create restricted key", `
      <form class="s6-modal-form" id="s6-restricted-form" novalidate>
        <label>Key name<input id="s6-rk-name" type="text" placeholder="Usage reporter" required></label>
        <div><strong style="font-size:13px">Permissions</strong>
          <div class="s6-check-list" style="margin-top:10px">
            <label><input type="checkbox" name="s6-rk-perm" value="payments:read"> payments:read</label>
            <label><input type="checkbox" name="s6-rk-perm" value="payments:write"> payments:write</label>
            <label><input type="checkbox" name="s6-rk-perm" value="customers:read"> customers:read</label>
            <label><input type="checkbox" name="s6-rk-perm" value="usage:write"> usage:write</label>
            <label><input type="checkbox" name="s6-rk-perm" value="disputes:read"> disputes:read</label>
          </div></div>
        <p class="s6-form-error" id="s6-rk-error" role="alert" hidden></p>
        <div class="s6-modal-actions"><button type="button" class="s6-small-btn" id="s6-rk-cancel">Cancel</button><button type="submit" class="btn btn-dark btn-sm">Create key</button></div>
      </form>`);
    $6("#s6-rk-cancel").addEventListener("click", closeModal);
    $6("#s6-restricted-form").addEventListener("submit", e => {
      e.preventDefault();
      const name = $6("#s6-rk-name");
      const perms = $$6('input[name="s6-rk-perm"]:checked').map(i => i.value);
      const err = $6("#s6-rk-error");
      if(!name.value.trim() || !perms.length){
        err.textContent = !name.value.trim() ? "Give the key a name." : "Choose at least one permission.";
        err.hidden = false;
        name.setAttribute("aria-invalid", String(!name.value.trim()));
        return;
      }
      const suffix = Math.random().toString(36).slice(2,6);
      const tr = document.createElement("tr");
      tr.innerHTML = `<td><strong>${esc(name.value.trim())}</strong></td><td class="mono">omni_rk_${env}_••••${suffix}</td><td>${esc(perms.join(", "))}</td><td>Never</td><td class="r"><button type="button" class="s6-small-btn danger" data-s6-revoke>Revoke</button></td>`;
      $6("#s6-restricted-body").prepend(tr);
      closeModal();
      toast("Restricted key created: " + name.value.trim());
    });
  });
  document.addEventListener("click", e => {
    const revoke = e.target.closest("[data-s6-revoke]");
    if(revoke){
      const row = revoke.closest("tr");
      const name = row.querySelector("strong").textContent;
      confirmModal("Revoke restricted key", "Revoke <strong>" + esc(name) + "</strong>? Requests using it fail immediately with 401 authentication.", "Revoke key", () => {
        row.remove(); toast("Revoked " + name);
      });
    }
  });

  /* Webhooks */
  const eventTypes = ["payment.completed","payment.failed","subscription.updated","invoice.finalized","usage.recorded","dispute.created","payout.paid"];
  $6("#s6-add-endpoint").addEventListener("click", () => {
    openModal("Add webhook endpoint", `
      <form class="s6-modal-form" id="s6-hook-form" novalidate>
        <label>Endpoint URL<input id="s6-hook-url" type="url" placeholder="https://api.example.com/webhooks/omni" required></label>
        <div><strong style="font-size:13px">Events</strong>
          <div class="s6-check-list" style="margin-top:10px">
            ${eventTypes.map(t => `<label><input type="checkbox" name="s6-hook-event" value="${t}"${t === "payment.completed" ? " checked" : ""}> ${t}</label>`).join("")}
          </div></div>
        <p class="s6-form-error" id="s6-hook-error" role="alert" hidden></p>
        <div class="s6-modal-actions"><button type="button" class="s6-small-btn" id="s6-hook-cancel">Cancel</button><button type="submit" class="btn btn-dark btn-sm">Add endpoint</button></div>
      </form>`);
    $6("#s6-hook-cancel").addEventListener("click", closeModal);
    $6("#s6-hook-form").addEventListener("submit", e => {
      e.preventDefault();
      const urlInput = $6("#s6-hook-url");
      const events = $$6('input[name="s6-hook-event"]:checked').map(i => i.value);
      const err = $6("#s6-hook-error");
      let valid = false;
      try{ const u = new URL(urlInput.value.trim()); valid = u.protocol === "https:"; }catch(_){ valid = false; }
      if(!valid || !events.length){
        err.textContent = !valid ? "Enter a valid https endpoint URL." : "Choose at least one event.";
        err.hidden = false;
        urlInput.setAttribute("aria-invalid", String(!valid));
        return;
      }
      const div = document.createElement("div");
      div.className = "s6-endpoint";
      div.dataset.s6Endpoint = "";
      div.innerHTML = `<div class="s6-endpoint-main"><strong class="mono">${esc(urlInput.value.trim())}</strong><small>${esc(events.join(" · "))}</small></div>
        <span class="s6-status ok" data-s6-endpoint-status>Listening</span>
        <span class="s6-key-actions"><button type="button" class="s6-small-btn" data-s6-secret>Signing secret</button><button type="button" class="s6-small-btn" data-s6-disable>Disable</button></span>`;
      $6("#s6-endpoints").appendChild(div);
      closeModal();
      toast("Webhook endpoint added");
    });
  });
  document.addEventListener("click", e => {
    const secretBtn = e.target.closest("[data-s6-secret]");
    if(secretBtn){
      const box = $6("#s6-secret-box");
      box.hidden = !box.hidden;
      if(!box.hidden) box.scrollIntoView({behavior:"smooth", block:"nearest"});
      return;
    }
    const disableBtn = e.target.closest("[data-s6-disable]");
    if(disableBtn){
      const wrap = disableBtn.closest("[data-s6-endpoint]");
      const status = wrap.querySelector("[data-s6-endpoint-status]");
      const disabled = status.textContent.trim() === "Disabled";
      if(disabled){
        status.textContent = "Listening"; status.className = "s6-status ok"; disableBtn.textContent = "Disable";
        toast("Endpoint enabled");
      } else {
        confirmModal("Disable endpoint", "Stop deliveries to this endpoint? Events keep recording and can be replayed later.", "Disable endpoint", () => {
          status.textContent = "Disabled"; status.className = "s6-status bad"; disableBtn.textContent = "Enable";
          toast("Endpoint disabled");
        });
      }
      return;
    }
    const detailBtn = e.target.closest("[data-s6-delivery-detail]");
    if(detailBtn){
      const row = detailBtn.closest("tr");
      const cells = $$6("td", row);
      openDrawer("Delivery detail",
        `<p class="s6-muted">${esc(cells[0].textContent)} to ${esc(cells[1].textContent)} · attempts ${esc(cells[3].textContent)} · ${esc(cells[4].textContent)}</p>
         <h4 style="margin:18px 0 8px">Payload</h4>
         <pre class="s6-json">${esc(JSON.stringify({id:randId("evt_"),type:cells[0].textContent.trim(),created:Math.floor(Date.now()/1000),data:{object:{id:"pay_8f42c1",status:"succeeded",amount:4850,currency:"cad"}}},null,2))}</pre>
         <p class="s6-note">Signature header: Omni-Signature. Verify it with the endpoint signing secret before fulfilling.</p>`);
      return;
    }
    const resendBtn = e.target.closest("[data-s6-resend]");
    if(resendBtn){
      const row = resendBtn.closest("tr");
      const attempts = row.querySelector("[data-s6-attempts]");
      attempts.textContent = String(parseInt(attempts.textContent,10) + 1);
      const status = row.querySelector(".s6-status");
      status.textContent = "200"; status.className = "s6-status ok";
      toast("Delivery resent and accepted with 200");
    }
  });

  /* Events */
  const eventPayloads = {
    evt_1:{id:"evt_1",type:"payment.completed",data:{object:{id:"pay_8f42c1",amount:4850,currency:"cad",status:"succeeded",customer:"cus_loopwork"}}},
    evt_2:{id:"evt_2",type:"payment.failed",data:{object:{id:"pay_91bd07",amount:9900,currency:"cad",status:"failed",failure_code:"card_declined"}}},
    evt_3:{id:"evt_3",type:"subscription.updated",data:{object:{id:"sub_4c91aa",status:"active",plan:"price_pro_monthly"}}},
    evt_4:{id:"evt_4",type:"dispute.created",data:{object:{id:"dp_77e201",amount:8620,currency:"cad",reason:"not_received",evidence_due:"2026-12-24"}}}
  };
  document.addEventListener("click", e => {
    const detail = e.target.closest("[data-s6-event-detail]");
    if(detail){
      const row = detail.closest("tr");
      const payload = eventPayloads[row.dataset.s6Event] || {id:row.dataset.s6Event};
      openDrawer(payload.type || "Event payload", `<pre class="s6-json">${esc(JSON.stringify(payload,null,2))}</pre>`);
      return;
    }
    const replay = e.target.closest("[data-s6-replay]");
    if(replay){
      const row = replay.closest("tr");
      const type = row.querySelector("td").textContent.trim();
      const tr = document.createElement("tr");
      tr.innerHTML = `<td class="mono">${esc(type)}</td><td class="mono">api.loopwork.ai</td><td><span class="s6-status ok">200</span></td><td data-s6-attempts>1</td><td>${nowTime()}</td><td class="r"><button type="button" class="s6-small-btn" data-s6-delivery-detail>Detail</button> <button type="button" class="s6-small-btn" data-s6-resend>Resend</button></td>`;
      $6("#s6-deliveries").prepend(tr);
      const delivery = row.querySelector(".s6-status");
      delivery.textContent = "Delivered"; delivery.className = "s6-status ok";
      toast("Event replayed to enabled endpoints");
    }
  });

  /* Sandbox simulations */
  const simDefs = {
    payment:{label:"Payment simulated", method:"POST", path:"/v1/payments", status:200, event:"payment.completed",
      resp:() => ({id:randId("pay_"),amount:4850,currency:"cad",status:"succeeded",customer:"cus_loopwork",payout:"linked bank account, next day"})},
    refund:{label:"Refund simulated", method:"POST", path:"/v1/payments/pay_8f42c1/refunds", status:201, event:"refund.created",
      resp:() => ({id:randId("re_"),payment:"pay_8f42c1",amount:4850,currency:"cad",status:"succeeded"})},
    dispute:{label:"Dispute simulated", method:"POST", path:"/v1/disputes", status:201, event:"dispute.created",
      resp:() => ({id:randId("dp_"),payment:"pay_8f42c1",amount:8620,currency:"cad",reason:"not_received",evidence_due:"2026-12-24"})},
    webhook:{label:"Webhook simulated", method:"POST", path:"/v1/webhook_endpoints", status:200, event:"payment.completed",
      resp:() => ({delivered:true,endpoint:"https://api.loopwork.ai/webhooks/omni",status:200,attempts:1})}
  };
  function addEventRow(type, objectId){
    const id = randId("evt_");
    eventPayloads[id] = {id, type, data:{object:{id:objectId, simulated:true}}};
    const tr = document.createElement("tr");
    tr.dataset.s6Event = id;
    tr.innerHTML = `<td class="mono">${esc(type)}</td><td class="mono">${esc(objectId)}</td><td>${nowTime()}</td><td><span class="s6-status ok">Delivered</span></td><td class="r"><button type="button" class="s6-small-btn" data-s6-event-detail>Payload</button> <button type="button" class="s6-small-btn" data-s6-replay>Replay</button></td>`;
    $6("#s6-event-body").prepend(tr);
  }
  $$6("[data-s6-simulate]").forEach(btn => btn.addEventListener("click", () => {
    const def = simDefs[btn.dataset.s6Simulate];
    const resp = def.resp();
    const result = $6("#s6-sim-result");
    result.hidden = false;
    result.textContent = def.status + " · " + def.method + " " + def.path + "\n" + JSON.stringify(resp,null,2);
    addLog(def.method, def.path, def.status, 90 + Math.floor(Math.random()*160), {simulated:true}, resp);
    addEventRow(def.event, resp.id || "pay_8f42c1");
    simCount += 1;
    $6("#s6-sim-count").textContent = simCount + (simCount === 1 ? " simulation this session" : " simulations this session");
    toast(def.label + ". Added to Logs and Events.");
  }));
  function resetSandbox(){
    confirmModal("Reset test data", "Delete test payments, customers and events for Loopwork AI? Live data is untouched.", "Reset sandbox", () => {
      simCount = 0;
      $6("#s6-sim-count").textContent = "0 simulations this session";
      $6("#s6-sim-result").hidden = true;
      addLog("POST","/v1/sandbox/reset",200,58,{},{reset:true});
      toast("Sandbox test data reset");
    });
  }
  $6("#s6-reset-sandbox").addEventListener("click", resetSandbox);
  $6("#s6-reset-settings").addEventListener("click", resetSandbox);

  /* Workbench */
  const workDefs = {
    payments:{method:"POST", path:"/v1/payments", needsAmount:true},
    payment_links:{method:"POST", path:"/v1/payment_links", needsAmount:true},
    checkout:{method:"POST", path:"/v1/checkout/sessions", needsAmount:true},
    customers:{method:"POST", path:"/v1/customers", needsAmount:false},
    usage:{method:"POST", path:"/v1/usage", needsAmount:false},
    balance:{method:"GET", path:"/v1/balance", needsAmount:false}
  };
  function workPathNote(){
    const def = workDefs[$6("#s6-work-endpoint").value];
    $6("#s6-work-path").textContent = def.method + " " + def.path + " · " + (env === "live" ? "live" : "sandbox");
    $6("#s6-work-amount").disabled = !def.needsAmount;
  }
  $6("#s6-work-endpoint").addEventListener("change", workPathNote);
  $6("#s6-work-form").addEventListener("submit", e => {
    e.preventDefault();
    const key = $6("#s6-work-endpoint").value;
    const def = workDefs[key];
    const amountInput = $6("#s6-work-amount");
    const amount = parseInt(amountInput.value,10);
    const customer = $6("#s6-work-customer").value.trim();
    const idem = $6("#s6-work-idem").value.trim();
    const err = $6("#s6-work-error");
    let message = "";
    if(def.needsAmount && (!amount || amount < 50)) message = "Amount must be at least 50 cents.";
    else if(!customer) message = "Customer is required for this request.";
    else if(def.method === "POST" && !idem) message = "Add an idempotency key. Omni honours it for 24 hours.";
    if(message){
      err.textContent = message; err.hidden = false;
      amountInput.setAttribute("aria-invalid", String(!!(def.needsAmount && (!amount || amount < 50))));
      return;
    }
    err.hidden = true;
    amountInput.removeAttribute("aria-invalid");
    const currency = $6("#s6-work-currency").value;
    const req = def.needsAmount ? {amount,currency,customer,idempotency_key:idem} : {customer,idempotency_key:idem};
    const resp = key === "balance"
      ? {available:361158,pending:41266,currency:"cad",payout_account:"linked bank account"}
      : key === "customers"
        ? {id:customer,email:"billing@loopwork.ai",created:Math.floor(Date.now()/1000)}
        : key === "usage"
          ? {id:randId("usage_"),customer,meter:"api_calls",quantity:1200,recorded:true}
          : {id:randId(key === "payments" ? "pay_" : key === "payment_links" ? "plink_" : "cs_"),amount,currency,status:key === "payments" ? "succeeded" : "open",customer};
    const status = def.method === "GET" ? 200 : 201;
    const out = $6("#s6-work-response");
    out.hidden = false;
    out.textContent = status + " · " + def.method + " " + def.path + "\n" + JSON.stringify(resp,null,2);
    addLog(def.method, def.path, status, 80 + Math.floor(Math.random()*180), req, resp);
    if(key === "payments") addEventRow("payment.completed", resp.id);
    toast("Request ran. Written to Logs.");
  });

  /* Team */
  $6("#s6-invite").addEventListener("click", () => {
    openModal("Invite developer", `
      <form class="s6-modal-form" id="s6-invite-form" novalidate>
        <label>Name<input id="s6-invite-name" type="text" placeholder="Alex Rivera" required></label>
        <label>Email<input id="s6-invite-email" type="email" placeholder="alex@loopwork.ai" required></label>
        <label>Role<select id="s6-invite-role"><option>Developer</option><option>Admin</option><option>Viewer</option></select></label>
        <p class="s6-form-error" id="s6-invite-error" role="alert" hidden></p>
        <div class="s6-modal-actions"><button type="button" class="s6-small-btn" id="s6-invite-cancel">Cancel</button><button type="submit" class="btn btn-dark btn-sm">Send invite</button></div>
      </form>`);
    $6("#s6-invite-cancel").addEventListener("click", closeModal);
    $6("#s6-invite-form").addEventListener("submit", e => {
      e.preventDefault();
      const name = $6("#s6-invite-name");
      const email = $6("#s6-invite-email");
      const role = $6("#s6-invite-role").value;
      const err = $6("#s6-invite-error");
      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim());
      if(!name.value.trim() || !emailOk){
        err.textContent = !name.value.trim() ? "Enter their name." : "Enter a valid email address.";
        err.hidden = false;
        name.setAttribute("aria-invalid", String(!name.value.trim()));
        email.setAttribute("aria-invalid", String(!emailOk));
        return;
      }
      const tr = document.createElement("tr");
      tr.innerHTML = `<td><strong>${esc(name.value.trim())}</strong><small class="s6-cell-sub">${esc(email.value.trim())}</small></td>
        <td><select class="s6-role" aria-label="Role for ${esc(name.value.trim())}"><option${role==="Admin"?" selected":""}>Admin</option><option${role==="Developer"?" selected":""}>Developer</option><option${role==="Viewer"?" selected":""}>Viewer</option></select></td>
        <td><span class="s6-status warn">Invite sent</span></td><td>Never</td>
        <td class="r"><button type="button" class="s6-small-btn danger" data-s6-remove-member>Remove</button></td>`;
      $6("#s6-team-body").appendChild(tr);
      closeModal();
      toast("Invite sent to " + email.value.trim());
    });
  });
  document.addEventListener("change", e => {
    if(e.target.classList && e.target.classList.contains("s6-role")){
      const name = e.target.closest("tr").querySelector("strong").textContent;
      toast(name + " is now " + e.target.value);
    }
  });
  document.addEventListener("click", e => {
    const remove = e.target.closest("[data-s6-remove-member]");
    if(remove){
      const row = remove.closest("tr");
      const name = row.querySelector("strong").textContent;
      confirmModal("Remove member", "Remove <strong>" + esc(name) + "</strong> from Loopwork AI? Their console access ends immediately.", "Remove member", () => {
        row.remove(); toast(name + " removed");
      });
    }
  });

  /* Settings */
  $6("#s6-settings-form").addEventListener("submit", e => {
    e.preventDefault();
    const name = $6("#s6-account-name").value.trim();
    if(!name){ toast("Account name cannot be empty"); return; }
    $6(".s6-account strong").textContent = name;
    $6("#s6-settings-note").textContent = "Saved · API " + $6("#s6-api-version").value + " · retries " + $6("#s6-retry-window").value;
    toast("Console settings saved");
  });
  $6("#s6-rotate-all").addEventListener("click", () => {
    confirmModal("Rotate all secret keys", "New test and live secret keys are created now. Old keys keep working for 24 hours. Restricted keys are unchanged.", "Rotate all keys", () => {
      const keep = env;
      env = "test"; rollSecret();
      env = "live"; rollSecret();
      env = keep;
      setKey($6("#s6-secret-key"), keyData[env].secMask);
      toast("All secret keys rotated. Old keys valid for 24 hours.");
    });
  });

  /* Overview checklist */
  function updateChecks(){
    const boxes = $$6(".s6-check");
    const done = boxes.filter(b => b.checked).length;
    $6("#s6-check-count").textContent = done + " of " + boxes.length + " complete";
  }
  $$6(".s6-check").forEach(b => b.addEventListener("change", updateChecks));

  /* Init */
  setKey($6("#s6-pub-key"), keyData.test.pubMask);
  setKey($6("#s6-secret-key"), keyData.test.secMask);
  renderLogs();
  workPathNote();
  updateChecks();
})();

/* Bright/dark switcher (Dashboard, Billing, Console, Documentation).
   Guarded by toggle presence; choice shared via localStorage. */
(function(){
  var btn=document.querySelector("[data-theme-toggle]");
  if(!btn) return;
  function sync(){
    var dark=document.documentElement.dataset.theme==="dark";
    btn.setAttribute("aria-pressed",dark?"true":"false");
    btn.setAttribute("aria-label",dark?"Switch to bright theme":"Switch to dark theme");
  }
  sync();
  btn.addEventListener("click",function(){
    var dark=document.documentElement.dataset.theme!=="dark";
    if(dark){document.documentElement.dataset.theme="dark";document.documentElement.style.colorScheme="dark";}
    else{delete document.documentElement.dataset.theme;document.documentElement.style.colorScheme="";}
    try{localStorage.setItem("omni-theme",dark?"dark":"bright");}catch(e){}
    sync();
  });
  window.addEventListener("storage",function(e){
    if(e.key!=="omni-theme") return;
    if(e.newValue==="dark"){document.documentElement.dataset.theme="dark";document.documentElement.style.colorScheme="dark";}
    else{delete document.documentElement.dataset.theme;document.documentElement.style.colorScheme="";}
    sync();
  });
})();

/* Customer portal sample (sample-8). Guarded by portal markup.
   Loopwork-branded hosted portal demo: magic-link sign-in, plan,
   card, pause, cancel, invoices and billing details. */
(function(){
  var root=document.querySelector("[data-s8-portal]");
  if(!root) return;
  function $(s){return root.querySelector(s)||document.querySelector(s);}
  function $$(s){return Array.prototype.slice.call(document.querySelectorAll(s));}
  var plans={
    starter:{name:"Starter",price:49,features:["Core API for first teams","Community support","Monthly invoicing"]},
    growth:{name:"Growth",price:149,features:["Core API and team seats","Usage alerts and monthly invoicing","Email support"]},
    scale:{name:"Scale",price:449,features:["Metered API and tokens included","Usage alerts and priority support","Dedicated success manager"]}
  };
  var state={plan:"growth",status:"active",cardBrand:"Visa",cardLast4:"4242",cardExpiry:"08/2028",
    email:"sana@fernway.example",billName:"Sana Rao, Fernway Studio",
    billAddress:"214 Queen Street West, Toronto, ON M5V 1Z2",billTax:""};
  var invoices=[
    {id:"INV-1042",date:"Dec 15, 2026",desc:"Growth plan",amount:168.37},
    {id:"INV-1017",date:"Nov 15, 2026",desc:"Growth plan + usage",amount:181.20},
    {id:"INV-0991",date:"Oct 15, 2026",desc:"Growth plan",amount:168.37},
    {id:"INV-0964",date:"Sep 15, 2026",desc:"Starter plan",amount:55.37}
  ];
  function money(n){return "$"+n.toFixed(2);}
  var toastTimer=null;
  function toast(msg){
    var t=$("#s8-toast"); t.textContent=msg; t.hidden=false;
    clearTimeout(toastTimer); toastTimer=setTimeout(function(){t.hidden=true;},4200);
  }
  function validEmail(v){return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());}
  function showError(id,show){var e=document.getElementById(id); if(e) e.hidden=!show; return !show;}

  /* Sign in */
  $("#s8-signin-form").addEventListener("submit",function(e){
    e.preventDefault();
    var email=$("#s8-email").value;
    if(!showError("s8-email-error",!validEmail(email))){$("#s8-email").focus();return;}
    state.email=email.trim();
    $("#s8-sent-email").textContent=state.email;
    $("#s8-signin-form").hidden=true;
    $("#s8-sent").hidden=false;
    $("#s8-open-link").focus();
  });
  $("#s8-resend").addEventListener("click",function(){
    $("#s8-sent").hidden=true; $("#s8-signin-form").hidden=false; $("#s8-email").focus();
  });
  $("#s8-open-link").addEventListener("click",function(){
    $("#s8-signin").hidden=true;
    $("#s8-portal").hidden=false;
    $("#s8-user-email").textContent=state.email;
    render();
    toast("Signed in as Sana Rao. No password needed.");
    window.scrollTo({top:0,behavior:"smooth"});
  });
  $("#s8-signout").addEventListener("click",function(){
    $("#s8-portal").hidden=true;
    $("#s8-signin").hidden=false;
    $("#s8-sent").hidden=true;
    $("#s8-signin-form").hidden=false;
    toast("Signed out. Your sign-in link has expired.");
    window.scrollTo({top:0,behavior:"smooth"});
  });

  /* Render */
  function render(){
    var p=plans[state.plan];
    $("#s8-plan-name").textContent=p.name;
    $("#s8-plan-price").innerHTML="$"+p.price+"<span>/month</span>";
    $("#s8-plan-features").innerHTML=p.features.map(function(f){return "<li>"+f+"</li>";}).join("");
    var badge=$("#s8-status-badge"), banner=$("#s8-banner");
    var pauseBtn=$("#s8-pause-btn"), cancelBtn=$("#s8-cancel-btn");
    badge.className="s8-badge"; banner.hidden=true; banner.innerHTML="";
    pauseBtn.hidden=false; cancelBtn.hidden=false;
    if(state.status==="active"){
      badge.textContent="Active";
      $("#s8-renew-line").textContent="Renews Jan 15, 2027. Next invoice "+money(p.price*1.13)+" with HST.";
      pauseBtn.textContent="Pause subscription";
    }else if(state.status==="paused"){
      badge.textContent="Paused"; badge.className="s8-badge s8-badge-warn";
      $("#s8-renew-line").textContent="Paused from Jan 15, 2027. Billing resumes Feb 15, 2027.";
      pauseBtn.textContent="Resume subscription";
      banner.hidden=false;
      banner.innerHTML="<span><strong>Subscription paused.</strong> You keep read access, and nothing is charged until Feb 15, 2027.</span>";
    }else{
      badge.textContent="Cancels Jan 15"; badge.className="s8-badge s8-badge-warn";
      $("#s8-renew-line").textContent="Active until Jan 15, 2027. You will not be charged again.";
      pauseBtn.hidden=true; cancelBtn.hidden=true;
      banner.hidden=false;
      banner.innerHTML="<span><strong>Cancellation scheduled.</strong> Changed your mind? You can reactivate before Jan 15, 2027.</span><button type=\"button\" class=\"btn btn-dark btn-sm\" id=\"s8-reactivate\">Reactivate subscription</button>";
      $("#s8-reactivate").addEventListener("click",function(){
        state.status="active"; render(); toast("Subscription reactivated. Welcome back.");
      });
    }
    $("#s8-card-brand").textContent=state.cardBrand;
    $("#s8-card-last4").textContent="···· "+state.cardLast4;
    $("#s8-card-expiry").textContent="Expires "+state.cardExpiry;
    $("#s8-next-plan-line").textContent=p.name+" plan";
    $("#s8-next-plan-amt").textContent=money(p.price);
    $("#s8-next-tax").textContent=money(p.price*0.13);
    $("#s8-next-total").textContent=money(p.price*1.13);
    $("#s8-next-note").textContent=state.status==="active"
      ?"Charged to your "+state.cardBrand+" ending "+state.cardLast4+". We email the receipt when it goes through."
      :"No charge while your subscription is "+(state.status==="paused"?"paused":"cancelling")+".";
    $("#s8-bill-email").textContent=state.email;
    $("#s8-bill-name").textContent=state.billName;
    $("#s8-bill-address").textContent=state.billAddress;
    $("#s8-bill-tax").textContent=state.billTax||"Not provided";
    $("#s8-invoices").innerHTML=invoices.map(function(inv,i){
      return "<tr><td>"+inv.id+"</td><td>"+inv.date+"</td><td>"+inv.desc+"</td>"+
        "<td><span class=\"s8-paid\">Paid</span></td><td class=\"r\">"+money(inv.amount)+"</td>"+
        "<td class=\"r\"><button type=\"button\" class=\"s8-download\" data-s8-download=\""+i+"\">Download</button></td></tr>";
    }).join("");
    $$("[data-s8-download]").forEach(function(btn){
      btn.addEventListener("click",function(){downloadInvoice(invoices[Number(btn.getAttribute("data-s8-download"))]);});
    });
  }
  function downloadInvoice(inv){
    var text="Loopwork AI invoice "+inv.id+"\nDate: "+inv.date+"\nBilled to: "+state.billName+" ("+state.email+")\n"+
      state.billAddress+"\n\n"+inv.desc+": "+money(inv.amount)+" CAD (HST included)\nStatus: Paid\n\nBilling powered by Omni Payment Solution.";
    var blob=new Blob([text],{type:"text/plain"});
    var a=document.createElement("a");
    a.href=URL.createObjectURL(blob); a.download=inv.id+".txt";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function(){URL.revokeObjectURL(a.href);},2000);
    toast(inv.id+" downloaded.");
  }

  /* Modals */
  var lastFocus=null;
  function openModal(id){
    lastFocus=document.activeElement;
    var m=document.getElementById(id); m.hidden=false;
    var first=m.querySelector("input,button:not(.modal-close)"); if(first) first.focus();
  }
  function closeModal(m){
    m.hidden=true;
    if(lastFocus&&lastFocus.focus) lastFocus.focus();
  }
  $$("[data-s8-open]").forEach(function(btn){
    btn.addEventListener("click",function(){
      var kind=btn.getAttribute("data-s8-open");
      if(kind==="plan") buildPlanOptions();
      if(kind==="billing"){
        $("#s8-b-email").value=state.email;
        $("#s8-b-name").value=state.billName;
        $("#s8-b-address").value=state.billAddress;
        $("#s8-b-tax").value=state.billTax;
      }
      openModal("s8-modal-"+kind);
    });
  });
  $$(".modal-backdrop").forEach(function(m){
    m.addEventListener("click",function(e){if(e.target===m) closeModal(m);});
    m.querySelectorAll("[data-s8-close]").forEach(function(btn){
      btn.addEventListener("click",function(){closeModal(m);});
    });
  });
  document.addEventListener("keydown",function(e){
    if(e.key!=="Escape") return;
    $$(".modal-backdrop").forEach(function(m){if(!m.hidden) closeModal(m);});
  });

  /* Update card */
  var ccNumber=$("#s8-cc-number"), ccExpiry=$("#s8-cc-expiry");
  ccNumber.addEventListener("input",function(){
    var digits=ccNumber.value.replace(/\D/g,"").slice(0,16);
    ccNumber.value=digits.replace(/(\d{4})(?=\d)/g,"$1 ");
  });
  ccExpiry.addEventListener("input",function(){
    var digits=ccExpiry.value.replace(/\D/g,"").slice(0,4);
    ccExpiry.value=digits.length>2?digits.slice(0,2)+"/"+digits.slice(2):digits;
  });
  function luhn(digits){
    var sum=0,alt=false;
    for(var i=digits.length-1;i>=0;i--){
      var d=Number(digits[i]);
      if(alt){d*=2; if(d>9)d-=9;}
      sum+=d; alt=!alt;
    }
    return digits.length>=15&&sum%10===0;
  }
  $("#s8-card-form").addEventListener("submit",function(e){
    e.preventDefault();
    var digits=ccNumber.value.replace(/\D/g,"");
    var exp=ccExpiry.value.match(/^(\d{2})\/(\d{2})$/);
    var expOk=false;
    if(exp){
      var month=Number(exp[1]),year=2000+Number(exp[2]),now=new Date();
      expOk=month>=1&&month<=12&&(year>now.getFullYear()||(year===now.getFullYear()&&month>=now.getMonth()+1));
    }
    var ok=true;
    ok=showError("s8-cc-name-error",!$("#s8-cc-name").value.trim())&&ok;
    ok=showError("s8-cc-number-error",!luhn(digits))&&ok;
    ok=showError("s8-cc-expiry-error",!expOk)&&ok;
    ok=showError("s8-cc-cvc-error",!/^\d{3,4}$/.test($("#s8-cc-cvc").value.trim()))&&ok;
    if(!ok) return;
    state.cardBrand=digits[0]==="4"?"Visa":digits[0]==="5"?"Mastercard":digits[0]==="3"?"Amex":"Card";
    state.cardLast4=digits.slice(-4);
    state.cardExpiry=exp[1]+"/20"+exp[2];
    closeModal(document.getElementById("s8-modal-card"));
    render();
    toast("Card updated. "+state.cardBrand+" ending "+state.cardLast4+" will be charged next cycle.");
  });

  /* Change plan */
  var selectedPlan=null;
  function buildPlanOptions(){
    selectedPlan=null;
    $("#s8-proration").textContent="";
    $("#s8-plan-confirm").disabled=true;
    $("#s8-plan-options").innerHTML=Object.keys(plans).map(function(id){
      var p=plans[id],current=id===state.plan;
      return "<button type=\"button\" class=\"s8-plan-option\" role=\"radio\" aria-checked=\"false\" data-s8-plan=\""+id+"\""+(current?" disabled":"")+">"+
        "<span><strong>"+p.name+(current?" (current)":"")+"</strong><small>"+p.features[0]+"</small></span>"+
        "<span class=\"s8-plan-amt\">$"+p.price+"<span>/month</span></span></button>";
    }).join("");
    $$("[data-s8-plan]").forEach(function(btn){
      btn.addEventListener("click",function(){
        selectedPlan=btn.getAttribute("data-s8-plan");
        $$("[data-s8-plan]").forEach(function(b){
          b.classList.toggle("selected",b===btn);
          b.setAttribute("aria-checked",b===btn?"true":"false");
        });
        var diff=plans[selectedPlan].price-plans[state.plan].price;
        var prorated=diff*17/31;
        $("#s8-proration").textContent=diff>0
          ?"Upgrade today: "+money(prorated)+" prorated for the 17 days left this cycle, charged to your card on file. Then $"+plans[selectedPlan].price+" a month from Jan 15, 2027."
          :"Downgrade today: "+money(Math.abs(prorated))+" credit applied to your next invoice. Then $"+plans[selectedPlan].price+" a month from Jan 15, 2027.";
        $("#s8-plan-confirm").disabled=false;
      });
    });
  }
  $("#s8-plan-confirm").addEventListener("click",function(){
    if(!selectedPlan) return;
    var diff=plans[selectedPlan].price-plans[state.plan].price;
    state.plan=selectedPlan;
    if(state.status==="cancelled") state.status="active";
    closeModal(document.getElementById("s8-modal-plan"));
    render();
    toast("You are now on the "+plans[state.plan].name+" plan."+(diff>0?" Prorated charge "+money(diff*17/31)+".":" Credit on your next invoice."));
  });

  /* Pause and cancel */
  $("#s8-pause-btn").addEventListener("click",function(){
    if(state.status==="paused"){
      state.status="active"; render();
      toast("Subscription resumed. Billing continues Jan 15, 2027.");
    }else openModal("s8-modal-pause");
  });
  $("#s8-pause-confirm").addEventListener("click",function(){
    state.status="paused";
    closeModal(document.getElementById("s8-modal-pause"));
    render(); toast("Paused for one month from Jan 15, 2027.");
  });
  $("#s8-cancel-btn").addEventListener("click",function(){
    $("#s8-cancel-save").hidden=false;
    $("#s8-cancel-reason").hidden=true;
    openModal("s8-modal-cancel");
  });
  $("#s8-cancel-downgrade").addEventListener("click",function(){
    state.plan="starter"; state.status="active";
    closeModal(document.getElementById("s8-modal-cancel"));
    render(); toast("Downgraded to Starter at $49 a month. Credit applied to your next invoice.");
  });
  $("#s8-cancel-pause").addEventListener("click",function(){
    state.status="paused";
    closeModal(document.getElementById("s8-modal-cancel"));
    render(); toast("Paused for one month from Jan 15, 2027.");
  });
  $("#s8-cancel-continue").addEventListener("click",function(){
    $("#s8-cancel-save").hidden=true;
    $("#s8-cancel-reason").hidden=false;
  });
  $("#s8-cancel-form").addEventListener("submit",function(e){
    e.preventDefault();
    state.status="cancelled";
    closeModal(document.getElementById("s8-modal-cancel"));
    render();
    toast("Subscription cancelled. Active until Jan 15, 2027, no further charges.");
  });

  /* Billing details */
  $("#s8-billing-form").addEventListener("submit",function(e){
    e.preventDefault();
    var ok=true;
    ok=showError("s8-b-email-error",!validEmail($("#s8-b-email").value))&&ok;
    ok=showError("s8-b-name-error",!$("#s8-b-name").value.trim())&&ok;
    ok=showError("s8-b-address-error",!$("#s8-b-address").value.trim())&&ok;
    if(!ok) return;
    state.email=$("#s8-b-email").value.trim();
    state.billName=$("#s8-b-name").value.trim();
    state.billAddress=$("#s8-b-address").value.trim();
    state.billTax=$("#s8-b-tax").value.trim();
    $("#s8-user-email").textContent=state.email;
    closeModal(document.getElementById("s8-modal-billing"));
    render(); toast("Billing details saved.");
  });

  render();
})();

/* ---------- Memberships: business dashboard (2026-12-29) ---------- */
(function(){
  var screen = document.querySelector('[data-screen="memberships"]');
  if(!screen) return;
  function q(s,r){ return (r||document).querySelector(s); }
  function qa(s,r){ return Array.prototype.slice.call((r||document).querySelectorAll(s)); }
  function esc(s){ var d=document.createElement("div"); d.textContent=String(s==null?"":s); return d.innerHTML; }
  function money(n){ return "$"+Number(n).toLocaleString("en-CA",{minimumFractionDigits:2,maximumFractionDigits:2}); }
  var toastTimer=null;
  function toast(msg){
    var t=q("#s2-toast"), m=q("#s2-toast-msg"), u=q("#s2-toast-undo");
    if(!t) return; if(m) m.textContent=msg; if(u) u.hidden=true;
    t.hidden=false; clearTimeout(toastTimer);
    toastTimer=setTimeout(function(){ t.hidden=true; },4200);
  }
  var plans=[
    {id:"coffee",name:"Coffee Club",price:29,cycle:"Monthly",desc:"One drink a day, any size, plus 10% off beans.",pause:true,archived:false},
    {id:"beans",name:"Beans at Home",price:39,cycle:"Monthly",desc:"Two 1 kg bags delivered monthly, roast of the month included.",pause:true,archived:false},
    {id:"allaccess",name:"All-Access Café",price:79,cycle:"Monthly",desc:"Unlimited drinks, a pastry a day and guest passes.",pause:true,archived:false}
  ];
  var members=[
    {id:1,name:"Amara Osei",email:"amara@example.com",plan:"coffee",status:"active",since:"Mar 2026",next:"Jan 3, 2027",pay:"RenPay",history:[["Dec 3, 2026","$29.00","Paid"],["Nov 3, 2026","$29.00","Paid"]]},
    {id:2,name:"Priya Nair",email:"priya@example.com",plan:"beans",status:"active",since:"Jun 2026",next:"Jan 8, 2027",pay:"RenPay",history:[["Dec 8, 2026","$39.00","Paid"]]},
    {id:3,name:"Devon Park",email:"devon@example.com",plan:"coffee",status:"failed",since:"Sep 2026",next:"Retry Dec 30",pay:"Mastercard •• 8810",history:[["Dec 29, 2026","$29.00","Failed, card declined"],["Nov 29, 2026","$29.00","Paid"]]},
    {id:4,name:"Lena Park",email:"lena@example.com",plan:"allaccess",status:"active",since:"Jan 2026",next:"Jan 12, 2027",pay:"Visa •• 4242",history:[["Dec 12, 2026","$79.00","Paid"]]},
    {id:5,name:"Sofia Reyes",email:"sofia@example.com",plan:"beans",status:"paused",since:"Apr 2026",next:"Paused until Feb 1",pay:"Visa •• 9014",history:[["Nov 15, 2026","$39.00","Paid"]]},
    {id:6,name:"Marcus Lee",email:"marcus@example.com",plan:"coffee",status:"active",since:"Oct 2026",next:"Jan 5, 2027",pay:"Interac",history:[["Dec 5, 2026","$29.00","Paid"]]},
    {id:7,name:"Nadia Rahman",email:"nadia@example.com",plan:"allaccess",status:"failed",since:"Feb 2026",next:"Retry Dec 30",pay:"Visa •• 3177",history:[["Dec 28, 2026","$79.00","Failed, card expired"],["Nov 28, 2026","$79.00","Paid"]]},
    {id:8,name:"Tom Becker",email:"tom@example.com",plan:"beans",status:"cancelled",since:"May 2026",next:"Ended Dec 1",pay:"RenPay",history:[["Nov 1, 2026","$39.00","Paid"]]},
    {id:9,name:"June Cho",email:"june@example.com",plan:"coffee",status:"active",since:"Nov 2026",next:"Jan 9, 2027",pay:"RenPay",history:[["Dec 9, 2026","$29.00","Paid"]]},
    {id:10,name:"Omar Haddad",email:"omar@example.com",plan:"allaccess",status:"active",since:"Aug 2026",next:"Jan 15, 2027",pay:"RenPay",history:[["Dec 15, 2026","$79.00","Paid"]]}
  ];
  var nextMember=11, nextPlan=1, editingPlan=null, changingMember=null, drawerMember=null, lastFocus=null;
  function planById(id){ return plans.filter(function(p){return p.id===id;})[0]; }
  function memberById(id){ return members.filter(function(m){return m.id===Number(id);})[0]; }
  function statusLabel(s){ return {active:"Active",paused:"Paused",failed:"Payment failed",cancelled:"Cancelled"}[s]||s; }
  function statusClass(s){ return s==="active"?"ok":(s==="paused"?"pend":"warn"); }
  function renderKPIs(){
    var active=members.filter(function(m){return m.status==="active"||m.status==="failed";});
    var mrr=active.reduce(function(sum,m){ var p=planById(m.plan); return sum+(p?p.price:0); },0);
    var churn=members.filter(function(m){return m.status==="paused"||m.status==="cancelled";}).length;
    var failed=members.filter(function(m){return m.status==="failed";});
    q("#s2-mem-kpi-active").textContent=active.length;
    q("#s2-mem-kpi-active-sub").textContent="Across "+plans.filter(function(p){return !p.archived;}).length+" live plans";
    q("#s2-mem-kpi-mrr").textContent=money(mrr);
    q("#s2-mem-kpi-churn").textContent=churn;
    q("#s2-mem-kpi-failed").textContent=failed.length;
    q("#s2-mem-kpi-failed-sub").textContent=failed.length?money(failed.reduce(function(s,m){return s+planById(m.plan).price;},0))+" to recover":"All payments collected";
    var badge=q("#s2-mem-badge"); if(badge){ badge.textContent=failed.length; badge.hidden=!failed.length; }
    q("#s2-mem-members-sub").textContent=members.length+" members · Search, filter and manage every membership";
    renderRecovery(failed);
  }
  function renderRecovery(failed){
    var box=q("#s2-mem-recovery");
    if(!failed.length){
      box.innerHTML='<div class="s2-mem-recovery-head"><div><h3>Failed payment recovery</h3><small>Alfie watches every recurring charge</small></div><span class="status ok">All collected</span></div><p class="s2-alfie-line"><span class="s2-alfie-dot"></span>Alfie: no failed membership payments right now. If a card declines, I retry it and send the member a portal link to update their card.</p>';
      return;
    }
    var total=failed.reduce(function(s,m){return s+planById(m.plan).price;},0);
    box.innerHTML='<div class="s2-mem-recovery-head"><div><h3>Failed payment recovery</h3><small>Alfie prepared the retries and member messages</small></div><button class="chip-btn grad" type="button" data-s2-mem-retry-all>Retry all '+failed.length+'</button></div>'+
      '<p class="s2-alfie-line"><span class="s2-alfie-dot"></span>Alfie: '+money(total)+' did not collect. I will retry at the time each card is most likely to succeed and email a portal link so members can update their card themselves.</p>'+
      failed.map(function(m){ var p=planById(m.plan); return '<div class="dev-row"><div><strong>'+esc(m.name)+' · '+money(p.price)+'</strong><small>'+esc(p.name)+' · '+esc(m.pay)+' · '+esc(m.history[0][2])+'</small></div><div class="s2-mem-row-actions"><button class="chip-btn" type="button" data-s2-mem-portal-send="'+m.id+'">Send portal link</button><button class="chip-btn grad" type="button" data-s2-mem-retry="'+m.id+'">Retry now</button></div></div>'; }).join("");
  }
  function renderPlans(){
    q("#s2-mem-plans").innerHTML=plans.map(function(p){
      var count=members.filter(function(m){return m.plan===p.id&&(m.status==="active"||m.status==="failed");}).length;
      return '<article class="s2-mem-plan'+(p.archived?" archived":"")+'"><div class="s2-mem-plan-head"><h4>'+esc(p.name)+'</h4><span class="status '+(p.archived?"pend":"ok")+'">'+(p.archived?"Archived":"Live")+'</span></div>'+
      '<p class="s2-mem-price">'+money(p.price)+'<small> / month</small></p><p class="panel-note">'+esc(p.desc)+'</p>'+
      '<div class="cash-row"><span>Active members</span><strong>'+count+'</strong></div><div class="cash-row"><span>Recurring</span><strong>'+money(count*p.price)+' / mo</strong></div>'+
      '<div class="cash-row"><span>Pause or freeze</span><strong>'+(p.pause?"Allowed":"Not allowed")+'</strong></div>'+
      '<div class="s2-mem-row-actions"><button class="chip-btn" type="button" data-s2-mem-edit-plan="'+p.id+'">Edit</button>'+
      (p.archived?'<button class="chip-btn" type="button" data-s2-mem-restore-plan="'+p.id+'">Restore</button>':'<button class="chip-btn" type="button" data-s2-mem-archive-plan="'+p.id+'">Archive</button>')+'</div></article>';
    }).join("");
    var opts=plans.filter(function(p){return !p.archived;}).map(function(p){return '<option value="'+p.id+'">'+esc(p.name)+' · '+money(p.price)+'/mo</option>';}).join("");
    q("#s2-mem-m-plan").innerHTML=opts; q("#s2-mem-c-plan").innerHTML=opts;
    var filter=q("#s2-mem-filter-plan"), current=filter.value;
    filter.innerHTML='<option value="all">All plans</option>'+plans.map(function(p){return '<option value="'+p.id+'">'+esc(p.name)+'</option>';}).join("");
    filter.value=plans.some(function(p){return p.id===current;})?current:"all";
  }
  function renderMembers(){
    var term=q("#s2-mem-search").value.trim().toLowerCase();
    var status=q("#s2-mem-filter-status").value, plan=q("#s2-mem-filter-plan").value;
    var rows=members.filter(function(m){
      return (!term||m.name.toLowerCase().indexOf(term)>-1||m.email.toLowerCase().indexOf(term)>-1)&&
        (status==="all"||m.status===status)&&(plan==="all"||m.plan===plan);
    });
    q("#s2-mem-members").innerHTML=rows.map(function(m){ var p=planById(m.plan);
      return '<tr><td><button type="button" class="s2-item-name" data-s2-mem-detail="'+m.id+'">'+esc(m.name)+'</button><small class="s2-mem-email">'+esc(m.email)+'</small></td>'+
      '<td>'+esc(p?p.name:"Plan removed")+'</td><td><span class="status '+statusClass(m.status)+'">'+statusLabel(m.status)+'</span></td>'+
      '<td>'+esc(m.next)+'</td><td>'+esc(m.pay)+'</td><td class="r">'+money(p?p.price:0)+'</td>'+
      '<td><div class="s2-mem-row-actions"><button class="s2-row-btn" type="button" data-s2-mem-detail="'+m.id+'">Manage</button>'+
      (m.status==="failed"?'<button class="s2-row-btn" type="button" data-s2-mem-retry="'+m.id+'">Retry</button>':"")+'</div></td></tr>';
    }).join("");
    q("#s2-mem-empty").hidden=rows.length>0;
  }
  function render(){ renderKPIs(); renderPlans(); renderMembers(); if(drawerMember&&!q("#s2-mem-drawer").hidden) renderDrawer(drawerMember); }
  function openModal(kind,title,sub){
    lastFocus=document.activeElement;
    qa("[data-s2-mem-form]").forEach(function(f){ f.hidden=f.dataset.s2MemForm!==kind; var e=q(".s2-form-error",f); if(e)e.hidden=true; });
    q("#s2-mem-modal-title").textContent=title; q("#s2-mem-modal-sub").textContent=sub;
    q("#s2-mem-scrim").hidden=false; q("#s2-mem-modal").hidden=false;
    var first=q("[data-s2-mem-form=\""+kind+"\"] input,[data-s2-mem-form=\""+kind+"\"] select");
    if(first) first.focus();
  }
  function closeModal(){ q("#s2-mem-modal").hidden=true; q("#s2-mem-scrim").hidden=true; if(lastFocus&&lastFocus.focus)lastFocus.focus(); }
  function validate(form){
    var err=q(".s2-form-error",form), bad=null,msg="";
    qa("input,select",form).forEach(function(el){
      el.removeAttribute("aria-invalid"); var v=(el.value||"").trim();
      if(el.required&&!v){ bad=bad||el; msg=msg||"Please fill in the marked fields."; }
      else if(el.type==="email"&&v&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)){ bad=bad||el; msg="That email does not look complete."; }
      else if(el.type==="number"&&v&&(isNaN(Number(v))||Number(v)<Number(el.min||0))){ bad=bad||el; msg="Enter a price of $1 or more."; }
    });
    if(form.dataset.s2MemForm==="member"){
      var email=q("#s2-mem-m-email").value.trim().toLowerCase();
      if(email&&members.some(function(m){return m.email.toLowerCase()===email&&m.status!=="cancelled";})){ bad=q("#s2-mem-m-email"); msg="That email already has a membership."; }
    }
    if(bad){ bad.setAttribute("aria-invalid","true"); err.textContent=msg; err.hidden=false; bad.focus(); return false; }
    err.hidden=true; return true;
  }
  function fmtDate(v){ return new Date(v+"T12:00:00").toLocaleDateString("en-CA",{month:"short",day:"numeric",year:"numeric"}); }
  qa("[data-s2-mem-open-member]").forEach(function(b){ b.addEventListener("click",function(){ q('[data-s2-mem-form="member"]').reset(); q("#s2-mem-m-start").value="2026-12-18"; openModal("member","Add member","They are billed automatically and emailed a portal link."); }); });
  qa("[data-s2-mem-open-plan]").forEach(function(b){ b.addEventListener("click",function(){ editingPlan=null; q('[data-s2-mem-form="plan"]').reset(); q("#s2-mem-p-pause").checked=true; q("#s2-mem-p-submit").textContent="Create plan"; openModal("plan","Create plan","Live in store and in the customer portal right away."); }); });
  q("#s2-mem-modal-close").addEventListener("click",closeModal);
  q("#s2-mem-scrim").addEventListener("click",closeModal);
  qa("[data-s2-mem-cancel]").forEach(function(b){ b.addEventListener("click",closeModal); });
  qa("[data-s2-mem-form]").forEach(function(form){ form.addEventListener("submit",function(e){
    e.preventDefault(); if(!validate(form)) return;
    var kind=form.dataset.s2MemForm;
    if(kind==="member"){
      var m={id:nextMember++,name:q("#s2-mem-m-name").value.trim(),email:q("#s2-mem-m-email").value.trim(),plan:q("#s2-mem-m-plan").value,status:"active",since:"Dec 2026",next:fmtDate(q("#s2-mem-m-start").value),pay:q("#s2-mem-m-pay").value,history:[["Joined Dec 2026","No charge yet","Portal link sent"]]};
      members.unshift(m); render(); toast(m.name+" added to "+planById(m.plan).name+" ✓ Portal link sent.");
    }
    if(kind==="plan"){
      var data={name:q("#s2-mem-p-name").value.trim(),price:Number(q("#s2-mem-p-price").value),cycle:q("#s2-mem-p-cycle").value,desc:q("#s2-mem-p-desc").value.trim(),pause:q("#s2-mem-p-pause").checked};
      if(editingPlan){ Object.assign(editingPlan,data); toast(data.name+" updated ✓"); editingPlan=null; }
      else { data.id="plan"+(nextPlan++); data.archived=false; plans.push(data); toast(data.name+" created and live ✓"); }
      render();
    }
    if(kind==="change"&&changingMember){
      var old=planById(changingMember.plan), neu=planById(q("#s2-mem-c-plan").value);
      changingMember.plan=neu.id; changingMember.history.unshift(["Dec 2026","Plan change","Moved from "+old.name+" to "+neu.name]);
      render(); toast(changingMember.name+" moved to "+neu.name+" ✓"); changingMember=null;
    }
    closeModal();
  }); });
  function renderDrawer(m){
    drawerMember=m; var p=planById(m.plan);
    q("#s2-mem-d-name").textContent=m.name;
    q("#s2-mem-d-sub").textContent=m.email+" · Member since "+m.since;
    var actions="";
    if(m.status==="failed") actions+='<button class="chip-btn grad" type="button" data-s2-mem-retry="'+m.id+'">Retry payment</button><button class="chip-btn" type="button" data-s2-mem-portal-send="'+m.id+'">Send portal link</button>';
    if(m.status==="active"||m.status==="failed") actions+='<button class="chip-btn" type="button" data-s2-mem-change="'+m.id+'">Change plan</button>';
    if(m.status==="active"&&p&&p.pause) actions+='<button class="chip-btn" type="button" data-s2-mem-pause="'+m.id+'">Freeze membership</button>';
    if(m.status==="paused") actions+='<button class="chip-btn grad" type="button" data-s2-mem-resume="'+m.id+'">Resume membership</button>';
    if(m.status!=="cancelled") actions+='<button class="chip-btn" type="button" data-s2-mem-cancel-member="'+m.id+'">Cancel membership</button>';
    if(m.status==="cancelled") actions+='<button class="chip-btn grad" type="button" data-s2-mem-reactivate="'+m.id+'">Reactivate</button>';
    q("#s2-mem-d-body").innerHTML=
      '<div class="cash-row"><span>Plan</span><strong>'+esc(p?p.name:"")+' · '+money(p?p.price:0)+'/mo</strong></div>'+
      '<div class="cash-row"><span>Status</span><strong>'+statusLabel(m.status)+'</strong></div>'+
      '<div class="cash-row"><span>Next charge</span><strong>'+esc(m.next)+'</strong></div>'+
      '<div class="cash-row"><span>Payment method</span><strong>'+esc(m.pay)+'</strong></div>'+
      '<h4 class="s2-subhead">Actions</h4><div class="s2-mem-drawer-actions">'+actions+'</div>'+
      '<h4 class="s2-subhead">Billing history</h4>'+m.history.map(function(h){return '<div class="dev-row"><div><strong>'+esc(h[0])+'</strong><small>'+esc(h[2])+'</small></div><strong>'+esc(h[1])+'</strong></div>';}).join("")+
      '<p class="s2-alfie-line"><span class="s2-alfie-dot"></span>Alfie reconciles every membership charge and reserves the HST as it lands.</p>';
  }
  function openDrawer(m){ lastFocus=document.activeElement; renderDrawer(m); q("#s2-mem-drawer").hidden=false; q("#s2-mem-drawer").setAttribute("aria-hidden","false"); q("#s2-mem-drawer-close").focus(); }
  function closeDrawer(){ q("#s2-mem-drawer").hidden=true; q("#s2-mem-drawer").setAttribute("aria-hidden","true"); drawerMember=null; if(lastFocus&&lastFocus.focus)lastFocus.focus(); }
  q("#s2-mem-drawer-close").addEventListener("click",closeDrawer);
  document.addEventListener("keydown",function(e){ if(e.key!=="Escape")return; if(!q("#s2-mem-modal").hidden)closeModal(); else if(!q("#s2-mem-drawer").hidden)closeDrawer(); });
  function retryMember(m){
    if(!m||m.status!=="failed")return;
    m.status="active"; m.next="Jan 29, 2027";
    m.history.unshift(["Dec 29, 2026",money(planById(m.plan).price),"Recovered by Alfie retry"]);
    render(); toast(m.name+" payment recovered ✓ "+money(planById(m.plan).price)+" collected.");
  }
  screen.addEventListener("click",function(e){
    var t=e.target, btn;
    if(btn=t.closest("[data-s2-mem-detail]")){ openDrawer(memberById(btn.dataset.s2MemDetail)); return; }
    if(btn=t.closest("[data-s2-mem-retry]")){ retryMember(memberById(btn.dataset.s2MemRetry)); return; }
    if(t.closest("[data-s2-mem-retry-all]")){ members.filter(function(m){return m.status==="failed";}).slice().forEach(retryMember); return; }
    if(btn=t.closest("[data-s2-mem-portal-send]")){ var mm=memberById(btn.dataset.s2MemPortalSend); toast("Portal link sent to "+mm.email+" ✓"); return; }
    if(btn=t.closest("[data-s2-mem-edit-plan]")){ editingPlan=planById(btn.dataset.s2MemEditPlan); q("#s2-mem-p-name").value=editingPlan.name; q("#s2-mem-p-price").value=editingPlan.price; q("#s2-mem-p-cycle").value=editingPlan.cycle; q("#s2-mem-p-desc").value=editingPlan.desc; q("#s2-mem-p-pause").checked=editingPlan.pause; q("#s2-mem-p-submit").textContent="Save plan"; openModal("plan","Edit plan","Price changes apply from the next charge."); return; }
    if(btn=t.closest("[data-s2-mem-archive-plan]")){ var ap=planById(btn.dataset.s2MemArchivePlan); if(window.confirm("Archive "+ap.name+"? Current members keep it, new members cannot join.")){ ap.archived=true; render(); toast(ap.name+" archived ✓"); } return; }
    if(btn=t.closest("[data-s2-mem-restore-plan]")){ var rp=planById(btn.dataset.s2MemRestorePlan); rp.archived=false; render(); toast(rp.name+" is live again ✓"); return; }
  });
  q("#s2-mem-drawer").addEventListener("click",function(e){
    var t=e.target,btn,m;
    if(btn=t.closest("[data-s2-mem-retry]")){ retryMember(memberById(btn.dataset.s2MemRetry)); return; }
    if(btn=t.closest("[data-s2-mem-portal-send]")){ m=memberById(btn.dataset.s2MemPortalSend); toast("Portal link sent to "+m.email+" ✓"); return; }
    if(btn=t.closest("[data-s2-mem-change]")){ changingMember=memberById(btn.dataset.s2MemChange); q("#s2-mem-c-plan").value=changingMember.plan; q("#s2-mem-c-note").textContent="Currently on "+planById(changingMember.plan).name+" at "+money(planById(changingMember.plan).price)+" a month. The new price applies from the next charge, "+changingMember.next+"."; openModal("change","Change plan for "+changingMember.name,"No charge today."); return; }
    if(btn=t.closest("[data-s2-mem-pause]")){ m=memberById(btn.dataset.s2MemPause); m.status="paused"; m.next="Paused until Feb 1"; m.history.unshift(["Dec 2026","Frozen","No charges while paused"]); render(); toast(m.name+" membership frozen ✓"); return; }
    if(btn=t.closest("[data-s2-mem-resume]")){ m=memberById(btn.dataset.s2MemResume); m.status="active"; m.next="Jan 29, 2027"; m.history.unshift(["Dec 2026","Resumed","Billing restarted"]); render(); toast(m.name+" membership resumed ✓"); return; }
    if(btn=t.closest("[data-s2-mem-cancel-member]")){ m=memberById(btn.dataset.s2MemCancelMember); if(window.confirm("Cancel "+m.name+" membership? They keep access until the end of the paid period.")){ m.status="cancelled"; m.next="Ends Jan 29, 2027"; m.history.unshift(["Dec 2026","Cancelled","Access until Jan 29, 2027"]); render(); toast(m.name+" membership cancelled ✓"); } return; }
    if(btn=t.closest("[data-s2-mem-reactivate]")){ m=memberById(btn.dataset.s2MemReactivate); m.status="active"; m.next="Jan 29, 2027"; m.history.unshift(["Dec 2026","Reactivated","Billing restarted"]); render(); toast(m.name+" membership reactivated ✓"); return; }
  });
  ["s2-mem-search","s2-mem-filter-status","s2-mem-filter-plan"].forEach(function(id){
    q("#"+id).addEventListener("input",renderMembers);
    q("#"+id).addEventListener("change",renderMembers);
  });
  var portalOn=q("#s2-mem-portal-on");
  function renderPortal(){
    var on=portalOn.checked;
    portalOn.setAttribute("aria-checked",String(on));
    q("#s2-mem-portal-status").textContent=on?"On":"Off";
    q("#s2-mem-portal-status").className="status "+(on?"ok":"warn");
    q("#s2-mem-portal-options").hidden=!on;
    q("#s2-mem-portal-url").disabled=!on; q("#s2-mem-copy-link").disabled=!on;
    if(!on){ q("#s2-mem-portal-note").textContent="Portal is off. Members use your own account pages, Omni still powers the recurring payment."; return; }
    var labels={card:"update card",plan:"change plan",pause:"pause",cancel:"cancel",invoices:"download invoices"};
    var allowed=qa("[data-s2-mem-allow]").filter(function(c){return c.checked;}).map(function(c){return labels[c.dataset.s2MemAllow];});
    q("#s2-mem-portal-note").textContent=allowed.length?"Portal is on. Members can "+allowed.join(", ")+".":"Portal is on, but every member action is off. Turn at least one on.";
  }
  portalOn.addEventListener("change",function(){ renderPortal(); toast(portalOn.checked?"Customer portal turned on ✓":"Customer portal turned off ✓"); });
  qa("[data-s2-mem-allow]").forEach(function(c){ c.addEventListener("change",function(){ c.setAttribute("aria-checked",String(c.checked)); renderPortal(); toast("Portal settings saved ✓"); }); });
  q("#s2-mem-copy-link").addEventListener("click",function(){
    var input=q("#s2-mem-portal-url"); input.select();
    function done(){ toast("Portal link copied ✓"); }
    if(navigator.clipboard&&navigator.clipboard.writeText){ navigator.clipboard.writeText(input.value).then(done,function(){ document.execCommand("copy"); done(); }); }
    else { document.execCommand("copy"); done(); }
  });
  render(); renderPortal();
})();

/* Copyright year rolls over automatically */
(function(){ var y=String(new Date().getFullYear()); document.querySelectorAll(".copyright-year").forEach(function(el){ el.textContent=y; }); })();

/* API reference sample (sample-9). Guarded by nav markup.
   Dark by default; bright choice stored page-specifically in
   localStorage "omni-api-theme" so other pages keep their default. */
(function(){
  var navItems=Array.prototype.slice.call(document.querySelectorAll("[data-s9-nav]"));
  if(!navItems.length) return;
  var panels=Array.prototype.slice.call(document.querySelectorAll("[data-s9-panel]"));
  var toggle=document.querySelector("[data-s9-theme-toggle]");
  function syncTheme(){
    var dark=document.documentElement.dataset.theme==="dark";
    if(toggle){toggle.setAttribute("aria-pressed",dark?"true":"false");toggle.setAttribute("aria-label",dark?"Switch to bright theme":"Switch to dark theme");}
  }
  syncTheme();
  if(toggle) toggle.addEventListener("click",function(){
    var dark=document.documentElement.dataset.theme!=="dark";
    if(dark){document.documentElement.dataset.theme="dark";document.documentElement.style.colorScheme="dark";}
    else{delete document.documentElement.dataset.theme;document.documentElement.style.colorScheme="";}
    try{localStorage.setItem("omni-api-theme",dark?"dark":"bright");}catch(e){}
    syncTheme();
  });
  /* On-this-page rail (Shopify style): topics of the open section,
     built from its headings. Topic clicks scroll in place and never
     touch the section hash. */
  var railList=document.getElementById("s9-rail-list");
  var railHeadings=[];
  panels.forEach(function(p){
    Array.prototype.forEach.call(p.querySelectorAll("h2,h3"),function(h){
      if(!h.id) h.id="s9-"+p.dataset.s9Panel+"-"+h.textContent.trim().toLowerCase().replace(/[^a-z0-9]+/g,"-");
    });
  });
  function setRailActive(btn){
    if(!railList) return;
    Array.prototype.forEach.call(railList.children,function(b){
      var on=b===btn; b.classList.toggle("active",on);
      if(on) b.setAttribute("aria-current","true"); else b.removeAttribute("aria-current");
    });
  }
  function buildRail(panel){
    if(!railList||!panel) return;
    railList.innerHTML=""; railHeadings=[];
    Array.prototype.forEach.call(panel.querySelectorAll("h2,h3"),function(h,i){
      var b=document.createElement("button");
      b.type="button"; b.className="s9-rail-item";
      b.textContent=i===0?"Overview":h.textContent.trim();
      b.dataset.s9Topic=h.id;
      b.addEventListener("click",function(){
        setRailActive(b);
        h.scrollIntoView({behavior:"smooth",block:"start"});
      });
      railList.appendChild(b); railHeadings.push(h);
    });
    setRailActive(railList.firstChild);
  }
  var railTick=false;
  window.addEventListener("scroll",function(){
    if(railTick||!railHeadings.length) return; railTick=true;
    setTimeout(function(){
      railTick=false;
      var current=railHeadings[0];
      railHeadings.forEach(function(h){ if(h.getBoundingClientRect().top<=140) current=h; });
      if(window.innerHeight+window.scrollY>=document.documentElement.scrollHeight-4)
        current=railHeadings[railHeadings.length-1];
      var btn=railList.querySelector('[data-s9-topic="'+current.id+'"]');
      if(btn) setRailActive(btn);
    },60);
  },{passive:true});
  function show(id,push){
    var found=panels.some(function(p){return p.dataset.s9Panel===id;});
    if(!found) id=panels[0].dataset.s9Panel;
    panels.forEach(function(p){p.hidden=p.dataset.s9Panel!==id;});
    navItems.forEach(function(n){n.classList.toggle("active",n.dataset.s9Nav===id);});
    buildRail(panels.filter(function(p){return p.dataset.s9Panel===id;})[0]);
    if(push && location.hash!=="#"+id) history.pushState(null,"","#"+id);
    var side=document.getElementById("s9-nav"); if(side) side.classList.remove("open");
    var nt=document.getElementById("s9-nav-toggle"); if(nt) nt.setAttribute("aria-expanded","false");
  }
  navItems.forEach(function(n){n.addEventListener("click",function(){show(n.dataset.s9Nav,true);window.scrollTo({top:0,behavior:"smooth"});});});
  window.addEventListener("hashchange",function(){show(location.hash.slice(1),false);});
  if(location.hash) show(location.hash.slice(1),false); else buildRail(panels[0]);
  var navToggle=document.getElementById("s9-nav-toggle");
  if(navToggle) navToggle.addEventListener("click",function(){
    var side=document.getElementById("s9-nav"); var open=side.classList.toggle("open");
    navToggle.setAttribute("aria-expanded",open?"true":"false");
  });
  var search=document.getElementById("s9-search"),note=document.getElementById("s9-search-note");
  if(search) search.addEventListener("input",function(){
    var q=search.value.trim().toLowerCase(),hits=0,first=null;
    navItems.forEach(function(n){
      var hit=!q||n.dataset.s9Search.indexOf(q)>-1;
      n.style.display=hit?"":"none"; if(hit){hits++; if(!first)first=n;}
    });
    document.querySelectorAll(".s9-nav-group").forEach(function(g){
      var el=g.nextElementSibling,any=false;
      while(el&&!el.classList.contains("s9-nav-group")){if(el.style.display!=="none")any=true;el=el.nextElementSibling;}
      g.style.display=any?"":"none";
    });
    note.textContent=q?(hits?hits+" section"+(hits===1?"":"s")+" match. Press Enter to open the first.":"No sections match."):"";
    search.onkeydown=function(e){if(e.key==="Enter"&&first){show(first.dataset.s9Nav,true);}};
  });
  document.querySelectorAll("[data-s9-tab]").forEach(function(tab){
    tab.addEventListener("click",function(){
      var card=tab.closest(".s9-code-card");
      card.querySelectorAll("[data-s9-tab]").forEach(function(t){t.classList.toggle("active",t===tab);});
      card.querySelectorAll("[data-s9-code]").forEach(function(c){c.hidden=c.dataset.s9Code!==tab.dataset.s9Tab;});
    });
  });
  document.querySelectorAll("[data-s9-copy]").forEach(function(btn){
    btn.addEventListener("click",function(){
      var card=btn.closest(".s9-code-card")||btn.closest(".s9-try-out");
      var code=card.querySelector(".s9-code:not([hidden]) code")||card.querySelector("code");
      var text=code?code.textContent:"";
      function done(){var old=btn.textContent;btn.textContent="Copied";setTimeout(function(){btn.textContent=old;},1600);}
      if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(text).then(done,done);}
      else{var ta=document.createElement("textarea");ta.value=text;document.body.appendChild(ta);ta.select();try{document.execCommand("copy");}catch(e){}ta.remove();done();}
    });
  });
  document.querySelectorAll("[data-s9-try]").forEach(function(box){
    var send=box.querySelector("[data-s9-send]"),out=box.querySelector("[data-s9-out]"),
        label=box.querySelector("[data-s9-out-label]"),code=box.querySelector("[data-s9-out-code]"),
        bodyEl=box.querySelector(".s9-try-body");
    var panel=box.closest(".s9-panel");
    var example=panel.querySelector('[data-s9-code="json"] code').textContent;
    send.addEventListener("click",function(){
      var started=performance.now();
      send.disabled=true;send.textContent="Sending";
      setTimeout(function(){
        var ms=Math.max(38,Math.round(performance.now()-started));
        var payload,ok=true;
        if(bodyEl&&bodyEl.value.trim()){
          try{JSON.parse(bodyEl.value);}catch(e){ok=false;}
        }
        if(ok){payload=example;}
        else{payload=JSON.stringify({error:{code:"invalid_json",message:"Request body is not valid JSON.",request_id:"req_simulated"}},null,2);}
        label.textContent=(ok?"200 OK":"400 Bad Request")+" · "+ms+" ms · simulated";
        code.textContent=payload;out.hidden=false;
        send.disabled=false;send.textContent="Send test request";
      },420);
    });
  });
})();


/* ---------- Settings pages (SAAS + Console): grouped landing,
   tabbed subpages, root card tokens shared with business Settings ---------- */
(function(){
  document.querySelectorAll("[data-set-root]").forEach(function(root){
    var home=root.querySelector("[data-set-home]");
    var search=root.querySelector("[data-set-search]");
    var count=root.querySelector("[data-set-count]");
    var empty=root.querySelector("[data-set-empty]");
    var entries=[].slice.call(root.querySelectorAll(".s2-set-entry"));
    function toast(msg){
      var t=document.querySelector(".s5-toast,.s6-toast");
      if(!t)return;
      t.textContent=msg;t.hidden=false;
      clearTimeout(t._setTimer);t._setTimer=setTimeout(function(){t.hidden=true;},2600);
    }
    function showPage(id){
      home.hidden=!!id;
      root.querySelectorAll("[data-set-page]").forEach(function(p){p.hidden=p.dataset.setPage!==id;});
      if(id){
        var title=root.querySelector('[data-set-page="'+id+'"] .s2-set-title');
        if(title)title.focus({preventScroll:true});
        root.scrollIntoView({block:"start"});
      }
    }
    root.addEventListener("click",function(e){
      var open=e.target.closest("[data-set-open]");
      if(open){showPage(open.dataset.setOpen);return;}
      if(e.target.closest("[data-set-back]")){showPage("");return;}
      var tab=e.target.closest("[data-set-tab]");
      if(tab){
        var pageEl=tab.closest("[data-set-page]");
        pageEl.querySelectorAll("[data-set-tab]").forEach(function(b){
          var on=b===tab;b.classList.toggle("active",on);b.setAttribute("aria-selected",String(on));
        });
        pageEl.querySelectorAll("[data-set-panel]").forEach(function(p){p.hidden=p.dataset.setPanel!==tab.dataset.setTab;});
        return;
      }
      var save=e.target.closest("[data-set-save]");
      if(save){
        var bar=save.closest(".s2-set-savebar");
        var saved=bar?bar.querySelector(".s2-set-saved"):null;
        if(saved&&!saved.id){saved.textContent="Saved ✓";saved.hidden=false;}
        toast(save.dataset.setSave||"Settings saved");
      }
    });
    function runSearch(){
      var q=(search.value||"").trim().toLowerCase(),visible=0;
      entries.forEach(function(en){
        var show=!q||en.dataset.search.indexOf(q)>-1;
        en.hidden=!show;if(show)visible++;
      });
      root.querySelectorAll("[data-set-group]").forEach(function(g){
        g.hidden=![].slice.call(g.querySelectorAll(".s2-set-entry")).some(function(en){return !en.hidden;});
      });
      if(empty)empty.hidden=visible!==0;
      if(count)count.textContent=q?visible+(visible===1?" setting":" settings"):entries.length+" settings areas";
    }
    if(search)search.addEventListener("input",runSearch);
    runSearch();
    document.addEventListener("omni-settings-home",function(){showPage("");});
  });
})();
