"use strict";
/* ================= Omni app ================= */
const $  = (s, c=document) => c.querySelector(s);
const $$ = (s, c=document) => [...c.querySelectorAll(s)];
const money = n => "$" + n.toFixed(2);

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
  $("#dm-name").textContent = d.name;
  $("#dm-price").textContent = d.price;
  $("#dm-monthly").textContent = d.monthly;
  $("#dm-best").textContent = d.best;
  $("#dm-desc").textContent = d.desc;
  const img = $("#dm-img"); img.src = d.img; img.alt = d.name;
  $("#dm-specs").innerHTML = d.specs.map(s => `<li>${s}</li>`).join("");
  $("#dm-box").textContent = d.box;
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

/* ---------- (n) Dashboard Alfie: insight dismiss, collapsible rail, Ask Alfie ---------- */
$$(".insight-dismiss").forEach(btn => btn.addEventListener("click", () => {
  const card = btn.closest(".insight-card"); if(card) card.hidden = true;
}));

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
    return "Alfie has set aside $412.66 of HST so far, moved into " + (s2 ? "your Omni tax reserve" : "Sense Save") + " as each sale landed today. It comes out of today's $3,842.16 in sales and is on track for the quarter. There is nothing for you to do, and the reserve keeps growing with every card and RenPay sale.";
  if(/fee|fees|charge|charges/.test(t))
    return "Card fees were higher this week because the mix changed, not the rates. Online card orders were a bigger share than usual, and those carry the 2.7 percent online rate instead of the in-person rate. The offset: 31 percent of today's sales came through RenPay QR, and those carry no card fees at all. Keeping the RenPay sign at the counter is the cheapest fix.";
  if(/cash|payout|friday|position|bank|money/.test(t))
    return "Your next payout is $3,611.58 and it lands tomorrow in " + (s2 ? "your linked bank account" : "Renda Smart Spend") + ". After the $1,240 Northwind Roasters invoice, that payout alone leaves about $2,180 of headroom. Over the next 7 days, expected payouts total $18,420, with $3,180 in supplier bills and $4,200 of rent going out, leaving roughly $11,000 free. No shortfall expected.";
  if(/goal|week|sales|today|doing/.test(t))
    return "Today is a strong day: $3,842.16 in sales across 96 payments, up 18 percent on last Thursday, with the peak between 8 and 10 am. For the week you are at $16,240 of the $20,000 goal, 81 percent, with " + (s2 ? "three" : "two") + " days left. Based on your usual Saturday, Alfie expects the weekend to close the gap.";
  return "Here is where Maple & Main stands: $3,842.16 in sales today across 96 payments, $412.66 of HST set aside in " + (s2 ? "your Omni tax reserve" : "Sense Save") + ", and a payout of $3,611.58 landing tomorrow. You are at 81 percent of the $20,000 weekly goal. Ask me about cash position, fees, tax, or whether you can afford something, and I will run it against these numbers.";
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
const DASH_TITLES = {overview:"Good evening, Jordan", payments:"Payments", orders:"Orders", invoices:"Invoices", items:"Items & inventory", customers:"Customers", team:"Team", devices:"Devices", payouts:"Payouts", loyalty:"Loyalty", campaigns:"Campaigns", reports:"Reports", disputes:"Disputes", settings:"Settings"};
$$("#view-dashboard [data-dash-link]").forEach(link => link.addEventListener("click", e => {
  e.preventDefault();
  const name = link.dataset.dashLink;
  $$("#view-dashboard [data-dash-link]").forEach(l => l.classList.toggle("active", l === link));
  $$("#view-dashboard .dash-screen").forEach(sc => { sc.hidden = sc.dataset.screen !== name; });
  const h2 = $("#view-dashboard .dash-head h2");
  if(h2 && DASH_TITLES[name]) h2.textContent = DASH_TITLES[name];
}));
const settingsSave = $("#settings-save");
if(settingsSave) settingsSave.addEventListener("click", () => {
  const original = "Save changes";
  settingsSave.textContent = "Saved ✓";
  settingsSave.disabled = true;
  setTimeout(() => { settingsSave.textContent = original; settingsSave.disabled = false; }, 1600);
});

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
  function openReport(name){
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
  }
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

/* ---------- Sample 5 billing sub-screens (guarded: Sample 5 markup only) ---------- */
(function(){
  const links = $$("[data-s5-link]");
  if(!links.length) return;
  const TITLES = {overview:"Billing overview", subscriptions:"Subscriptions", usage:"Usage", invoices:"Invoices", customers:"Customers", dunning:"Dunning", plans:"Plans", settings:"Billing settings"};
  function show(name){
    links.forEach(l => l.classList.toggle("active", l.dataset.s5Link === name));
    $$("[data-s5-screen]").forEach(sc => { sc.hidden = sc.dataset.s5Screen !== name; });
    const h2 = $("#view-billing .dash-head h2");
    if(h2 && TITLES[name]) h2.textContent = TITLES[name];
  }
  links.forEach(l => l.addEventListener("click", e => { e.preventDefault(); show(l.dataset.s5Link); }));
  $$("[data-s5-goto]").forEach(b => b.addEventListener("click", () => show(b.dataset.s5Goto)));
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
