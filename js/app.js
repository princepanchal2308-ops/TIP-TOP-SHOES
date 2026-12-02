/* ============================================================
   TIP TOP SHOES — app.js
   Everything (shoes, orders, stock, login) works in the browser.
   ============================================================ */

/* ---------- 1. EDIT YOUR DETAILS HERE ---------- */
const CONFIG = {
  shopName: "Tip Top Shoes",
  ownerUser: "tip top", // owner username
  ownerPass: "tiptop5538", // owner password
  currency: "₹",
  phone: "+91 7698103273", // <-- put your phone number
  whatsapp: "+91 7698103273", // <-- country code + number, no + or spaces
  address: "Lasundra Bazar, Lasundra, Gujarat",
  hours: "Mon – Sun, 8:00 AM – 12:00 PM",
  upi: "tiptop@upi", // <-- your UPI ID for online payment
  instagram: "https://www.instagram.com/", // <-- your Instagram link
  facebook: "https://www.facebook.com/", // <-- your Facebook link
  lowStockAt: 5, // "Only few left" warning at or below this number
};
const SIZES = [5, 6, 7, 8, 9, 10, 11, 12]; // UK sizes
const CATEGORIES = [
  "Running",
  "Basketball",
  "Training",
  "Lifestyle",
  "Sandals",
];

/* ---------- 2. Helpers ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const money = (n) => CONFIG.currency + Number(n).toLocaleString("en-IN");
const param = (k) => new URLSearchParams(location.search).get(k);

function toast(msg) {
  let t = $("#toast");
  if (!t) {
    t = document.createElement("div");
    t.id = "toast";
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(t._h);
  t._h = setTimeout(() => t.classList.remove("show"), 2600);
}

const Store = {
  read(k, d) {
    try {
      const v = localStorage.getItem("tt_" + k);
      return v ? JSON.parse(v) : d;
    } catch (e) {
      return d;
    }
  },
  write(k, v) {
    try {
      localStorage.setItem("tt_" + k, JSON.stringify(v));
      return true;
    } catch (e) {
      alert(
        "Browser storage is full. Delete some old shoes or use smaller photos.",
      );
      return false;
    }
  },
};

function shoeArt(a, b) {
  // simple demo shoe picture
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 320"><rect width="480" height="320" fill="#f4f6fa"/><ellipse cx="240" cy="266" rx="190" ry="14" fill="#0a2351" opacity=".12"/><path d="M60 214c-4-34 14-52 48-60l50-14 34-56c8-12 26-14 38-4l24 22c18 18 60 26 96 40 30 12 48 32 48 62v22H60z" fill="${a}"/><path d="M60 214h360v28c0 10-8 18-18 18H80c-12 0-20-8-20-20z" fill="#fff" stroke="#0a2351" stroke-opacity=".2"/><path d="M196 112l40 22M178 132l44 20M160 150l46 18" stroke="#fff" stroke-width="7" stroke-linecap="round"/><path d="M250 192c40-10 90-30 130-8-40 6-84 24-130 8z" fill="${b}"/></svg>`;
  return "data:image/svg+xml;utf8," + encodeURIComponent(svg);
}

function fileToDataURL(file, max = 900, q = 0.82) {
  // resize photo so storage stays small
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onerror = rej;
    r.onload = () => {
      const im = new Image();
      im.onerror = rej;
      im.onload = () => {
        const s = Math.min(1, max / Math.max(im.width, im.height));
        const c = document.createElement("canvas");
        c.width = Math.round(im.width * s);
        c.height = Math.round(im.height * s);
        const x = c.getContext("2d");
        x.fillStyle = "#fff";
        x.fillRect(0, 0, c.width, c.height);
        x.drawImage(im, 0, 0, c.width, c.height);
        res(c.toDataURL("image/jpeg", q));
      };
      im.src = r.result;
    };
    r.readAsDataURL(file);
  });
}

/* ---------- 3. Data: products, orders, auth ---------- */
const Products = {
  all() {
    return Store.read("products", []);
  },
  save(l) {
    return Store.write("products", l);
  },
  find(id) {
    return this.all().find((p) => p.id === id);
  },
  total(p) {
    return Object.values(p.stock || {}).reduce((a, b) => a + Number(b || 0), 0);
  },
  status(p) {
    const t = this.total(p);
    if (t <= 0) return { cls: "out", text: "Sold out" };
    if (t <= CONFIG.lowStockAt)
      return { cls: "low", text: "Only " + t + " left" };
    return { cls: "in", text: "In stock · " + t + " pairs" };
  },
  remove(id) {
    this.save(this.all().filter((p) => p.id !== id));
  },
};
const Orders = {
  all() {
    return Store.read("orders", []);
  },
  save(l) {
    return Store.write("orders", l);
  },
};
const Auth = {
  isOwner() {
    return sessionStorage.getItem("tt_owner") === "1";
  },
  login(u, p) {
    if (u.trim().toLowerCase() === CONFIG.ownerUser && p === CONFIG.ownerPass) {
      sessionStorage.setItem("tt_owner", "1");
      return true;
    }
    return false;
  },
  logout() {
    sessionStorage.removeItem("tt_owner");
  },
};

(function seed() {
  // demo shoes the first time (owner can delete them)
  if (Store.read("seeded", false)) return;
  Store.write("products", [
    {
      id: "demo1",
      name: "Velocity Run",
      brand: "Tip Top",
      category: "Running",
      price: 2499,
      img: shoeArt("#0a2351", "#14e0e6"),
      angles: [],
      desc: "Light, springy running shoe for daily miles. (Demo shoe — delete it from the owner dashboard.)",
      stock: { 6: 4, 7: 6, 8: 5, 9: 3, 10: 2 },
      added: 3,
    },
    {
      id: "demo2",
      name: "Court King",
      brand: "Tip Top",
      category: "Basketball",
      price: 3299,
      img: shoeArt("#c62f3e", "#0a2351"),
      angles: [],
      desc: "High-grip court shoe with strong ankle support. (Demo shoe.)",
      stock: { 7: 2, 8: 2, 9: 1 },
      added: 2,
    },
    {
      id: "demo3",
      name: "City Walk",
      brand: "Tip Top",
      category: "Lifestyle",
      price: 1899,
      img: shoeArt("#7b8aa6", "#ffffff"),
      angles: [],
      desc: "Clean everyday sneaker that goes with everything. (Demo shoe.)",
      stock: { 6: 8, 7: 8, 8: 8, 9: 8, 10: 8 },
      added: 1,
    },
  ]);
  Store.write("orders", []);
  Store.write("seeded", true);
})();

/* ---------- 4. Header and footer ---------- */
const ICON = {
  ig: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>',
  fb: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M14 8V6.5c0-.8.2-1.2 1.3-1.2H17V2h-2.6C11.4 2 10 3.700 10 6.200V8H7.500v3.500H10V22h4V11.500h2.800L17.300 8z"/></svg>',
};
const socialLinks = (round) => `<div class="social ${round ? "round" : ""}">
  <a href="${CONFIG.instagram}" target="_blank" rel="noopener" aria-label="Instagram">${ICON.ig}${round ? "" : "Instagram"}</a>
  <a href="${CONFIG.facebook}" target="_blank" rel="noopener" aria-label="Facebook">${ICON.fb}${round ? "" : "Facebook"}</a></div>`;

function renderHeader(active) {
  const links = [
    ["home", "index.html", "Home"],
    ["shop", "shop.html", "Shop"],
    ["order", "order.html", "Order"],
    ["contact", "contact.html", "Contact"],
  ];
  let html = links
    .map(
      (l) =>
        `<li><a href="${l[1]}" class="${active === l[0] ? "active" : ""}">${l[2]}</a></li>`,
    )
    .join("");
  if (Auth.isOwner())
    html += `<li><a href="admin.html" class="owner">Dashboard</a></li><li><a href="#" id="logout">Logout</a></li>`;
  $("#site-header").innerHTML = `<div class="wrap nav">
    <a class="brand" href="index.html" aria-label="Tip Top Shoes home"><img src="../images/logo-neon.jpg" alt="Tip Top Shoes"></a>
    <button class="nav-toggle" aria-label="Menu" aria-expanded="false"><span></span><span></span><span></span></button>
    <ul class="nav-links">${html}</ul></div>`;
  const t = $(".nav-toggle"),
    ul = $(".nav-links");
  t.onclick = () => {
    const o = ul.classList.toggle("open");
    t.setAttribute("aria-expanded", o);
  };
  const lo = $("#logout");
  if (lo)
    lo.onclick = (e) => {
      e.preventDefault();
      Auth.logout();
      location.href = "index.html";
    };
}

function renderFooter(isLast) {
  $("#site-footer").innerHTML = `<div class="wrap">
    <div class="foot">
      <div><img src="images/logo-navy.png" alt="Tip Top Shoes"><p>Step of trust. Pick your pair, choose your size and order in a minute.</p></div>
      <div><h4>Pages</h4><a href="index.html">Home</a><a href="shop.html">Shop</a><a href="order.html">Order</a><a href="contact.html">Contact</a></div>
      <div><h4>Follow us</h4>${socialLinks(false)}</div>
    </div>
    <div class="foot-bottom"><span>© ${new Date().getFullYear()} Tip Top Shoes</span><a href="login.html">Owner login</a></div>
    ${isLast ? '<div class="thanks">THANKS FOR VISIT 🤗</div>' : ""}
  </div>`;
}

/* ---------- 5. Product card ---------- */
function productCard(p) {
  const st = Products.status(p);
  return `<article class="card" data-id="${p.id}">
    ${Auth.isOwner() ? `<button class="btn btn-danger btn-sm del" data-del="${p.id}">Delete</button>` : ""}
    <a class="card-link" href="product.html?id=${encodeURIComponent(p.id)}">
      <div class="card-img"><img src="${p.img}" alt="${esc(p.name)}" loading="lazy"></div>
      <div class="card-body">
        <span class="card-cat">${esc(p.brand)} · ${esc(p.category)}</span>
        <span class="card-name">${esc(p.name)}</span>
        <div class="card-row"><span class="price">${money(p.price)}</span><span class="badge ${st.cls}">${st.text}</span></div>
      </div></a></article>`;
}
function bindDelete(root, after) {
  root.addEventListener("click", (e) => {
    const b = e.target.closest("[data-del]");
    if (!b || !Auth.isOwner()) return;
    if (confirm("Delete this shoe permanently?")) {
      Products.remove(b.dataset.del);
      toast("Shoe deleted");
      after();
    }
  });
}

/* ---------- 6. Pages ---------- */
const Pages = {
  home() {
    const list = Products.all()
      .sort((a, b) => (b.added || 0) - (a.added || 0))
      .slice(0, 4);
    $("#featured").innerHTML = list.length
      ? list.map(productCard).join("")
      : `<div class="empty"><h3>New shoes are coming</h3><p>Check back soon.</p></div>`;
    bindDelete($("#featured"), Pages.home);
  },

  shop() {
    let cat = "All",
      q = "";
    const cats = ["All", ...CATEGORIES];
    $("#chips").innerHTML = cats
      .map(
        (c) =>
          `<button class="chip ${c === "All" ? "on" : ""}" data-c="${c}">${c}</button>`,
      )
      .join("");
    const draw = () => {
      const l = Products.all().filter(
        (p) =>
          (cat === "All" || p.category === cat) &&
          (p.name + p.brand).toLowerCase().includes(q),
      );
      $("#grid").innerHTML = l.length
        ? l.map(productCard).join("")
        : `<div class="empty" style="grid-column:1/-1"><h3>No shoes found</h3><p>${Auth.isOwner() ? 'Add shoes from your <a href="admin.html">dashboard</a>.' : "Try another category or search."}</p></div>`;
    };
    $("#chips").onclick = (e) => {
      const b = e.target.closest(".chip");
      if (!b) return;
      cat = b.dataset.c;
      $$(".chip").forEach((x) => x.classList.toggle("on", x === b));
      draw();
    };
    $("#search").oninput = (e) => {
      q = e.target.value.toLowerCase().trim();
      draw();
    };
    bindDelete($("#grid"), draw);
    if (Auth.isOwner()) $("#owner-add").hidden = false;
    draw();
  },

  product() {
    const p = Products.find(param("id"));
    const box = $("#detail");
    if (!p) {
      box.innerHTML = `<div class="empty"><h3>Shoe not found</h3><p><a href="shop.html">Back to shop</a></p></div>`;
      return;
    }
    document.title = p.name + " — Tip Top Shoes";
    const st = Products.status(p);
    const frames = [p.img, ...(p.angles || [])];
    let chosen = null;

    box.innerHTML = `<div class="detail">
      <div class="viewer">
        <div class="viewer-main" id="main"><img id="mainimg" src="${p.img}" alt="${esc(p.name)}"></div>
        <div class="viewer-bar">
          <div class="tabs-mini"><button class="on" data-m="photo">Photo</button><button data-m="360">360° view</button></div>
          <button class="btn btn-ghost btn-sm" id="spin" hidden>Auto-rotate</button>
          <span class="hint" id="hint"></span>
        </div>
        ${frames.length > 1 ? `<div class="thumbs" id="thumbs">${frames.map((f, i) => `<img src="${f}" data-i="${i}" class="${i === 0 ? "on" : ""}" alt="View ${i + 1}">`).join("")}</div>` : ""}
      </div>
      <div class="info">
        <span class="card-cat">${esc(p.brand)} · ${esc(p.category)}</span>
        <h1>${esc(p.name)}</h1>
        <span class="badge ${st.cls}">${st.text}</span>
        <span class="price">${money(p.price)}</span>
        <p class="desc">${esc(p.desc || "")}</p>
        <label class="lbl">Choose size (UK)</label>
        <div class="sizes" id="sizes">${SIZES.filter(
          (s) => p.stock && s in p.stock,
        )
          .map((s) => {
            const n = Number(p.stock[s] || 0);
            return `<button class="size ${n <= 0 ? "off" : ""}" data-s="${s}" ${n <= 0 ? "disabled" : ""}>${s}<small>${n <= 0 ? "sold out" : n <= CONFIG.lowStockAt ? n + " left" : "in stock"}</small></button>`;
          })
          .join("")}</div>
        <div id="msg"></div>
        <a class="btn btn-primary" id="buy" href="#" ${Products.total(p) <= 0 ? 'aria-disabled="true"' : ""}>${Products.total(p) <= 0 ? "Sold out" : "Order this shoe"}</a>
        ${Auth.isOwner() ? `<button class="btn btn-danger" id="owner-del" style="margin-left:8px">Delete shoe</button>` : ""}
      </div></div>`;

    $("#sizes").onclick = (e) => {
      const b = e.target.closest(".size");
      if (!b || b.disabled) return;
      chosen = b.dataset.s;
      $$(".size").forEach((x) => x.classList.toggle("on", x === b));
      $("#msg").innerHTML = "";
    };
    $("#buy").onclick = (e) => {
      e.preventDefault();
      if (Products.total(p) <= 0) return;
      if (!chosen) {
        $("#msg").innerHTML =
          '<div class="notice err" style="margin-bottom:12px">Please choose a size first.</div>';
        return;
      }
      location.href = `order.html?id=${encodeURIComponent(p.id)}&size=${chosen}`;
    };
    const od = $("#owner-del");
    if (od)
      od.onclick = () => {
        if (Auth.isOwner() && confirm("Delete this shoe permanently?")) {
          Products.remove(p.id);
          location.href = "shop.html";
        }
      };

    // ----- photo / 360 viewer -----
    const main = $("#main"),
      img = $("#mainimg"),
      hint = $("#hint"),
      spin = $("#spin");
    const multi = frames.length >= 4;
    let mode = "photo",
      angle = 0,
      drag = false,
      lastX = 0,
      auto = null;
    const apply = () => {
      if (multi) {
        const step = 360 / frames.length;
        const i =
          ((Math.round(angle / step) % frames.length) + frames.length) %
          frames.length;
        img.src = frames[i];
      } else img.style.transform = `rotateY(${angle}deg)`;
    };
    const stopAuto = () => {
      clearInterval(auto);
      auto = null;
      spin.textContent = "Auto-rotate";
    };
    const startAuto = () => {
      auto = setInterval(() => {
        angle += 2.5;
        apply();
      }, 40);
      spin.textContent = "Stop";
    };
    const setMode = (m) => {
      mode = m;
      stopAuto();
      $$(".tabs-mini button").forEach((b) =>
        b.classList.toggle("on", b.dataset.m === m),
      );
      main.classList.toggle("v360", m === "360");
      spin.hidden = m !== "360";
      img.style.transform = "";
      angle = 0;
      img.src = p.img;
      hint.textContent =
        m === "360"
          ? multi
            ? "Drag left or right to turn the shoe"
            : "Drag to spin. Add 4+ angle photos for a full 360° view."
          : "";
      if (
        m === "360" &&
        !matchMedia("(prefers-reduced-motion: reduce)").matches
      )
        startAuto();
    };
    $$(".tabs-mini button").forEach(
      (b) => (b.onclick = () => setMode(b.dataset.m)),
    );
    spin.onclick = () => (auto ? stopAuto() : startAuto());
    main.addEventListener("pointerdown", (e) => {
      if (mode !== "360") return;
      drag = true;
      lastX = e.clientX;
      stopAuto();
      main.classList.add("grabbing");
      main.setPointerCapture(e.pointerId);
    });
    main.addEventListener("pointermove", (e) => {
      if (!drag) return;
      angle += (e.clientX - lastX) * 1.2;
      lastX = e.clientX;
      apply();
    });
    const end = () => {
      drag = false;
      main.classList.remove("grabbing");
    };
    main.addEventListener("pointerup", end);
    main.addEventListener("pointercancel", end);
    const th = $("#thumbs");
    if (th)
      th.onclick = (e) => {
        const t = e.target.closest("img");
        if (!t) return;
        setMode("photo");
        img.src = frames[t.dataset.i];
        $$("#thumbs img").forEach((x) => x.classList.toggle("on", x === t));
      };

    // related
    const rel = Products.all()
      .filter((x) => x.id !== p.id)
      .slice(0, 4);
    if (rel.length) {
      $("#related-wrap").hidden = false;
      $("#related").innerHTML = rel.map(productCard).join("");
      bindDelete($("#related"), () => Pages.product());
    }
  },

  order() {
    const prods = Products.all();
    const sel = $("#o-product"),
      sz = $("#o-size"),
      qty = $("#o-qty");
    if (!prods.length) {
      $("#order-area").innerHTML =
        `<div class="empty"><h3>No shoes to order yet</h3><p>Please check back soon.</p></div>`;
      return;
    }
    sel.innerHTML = prods
      .map(
        (p) =>
          `<option value="${p.id}" ${Products.total(p) <= 0 ? "disabled" : ""}>${esc(p.name)} — ${money(p.price)}${Products.total(p) <= 0 ? " (sold out)" : ""}</option>`,
      )
      .join("");
    const wantId = param("id");
    if (wantId && prods.some((p) => p.id === wantId && Products.total(p) > 0))
      sel.value = wantId;
    else {
      const f = prods.find((p) => Products.total(p) > 0);
      if (f) sel.value = f.id;
    }

    const cur = () => Products.find(sel.value);
    const fillSizes = (keep) => {
      const p = cur();
      if (!p) return;
      const av = SIZES.filter((s) => Number(p.stock?.[s] || 0) > 0);
      sz.innerHTML = av
        .map(
          (s) =>
            `<option value="${s}">UK ${s} (${p.stock[s]} available)</option>`,
        )
        .join("");
      if (keep && av.includes(Number(keep))) sz.value = keep;
      fillQty();
      summary();
    };
    const fillQty = () => {
      const p = cur();
      const max = Math.min(5, Number(p?.stock?.[sz.value] || 1));
      const old = Number(qty.value) || 1;
      qty.innerHTML = Array.from(
        { length: max },
        (_, i) => `<option>${i + 1}</option>`,
      ).join("");
      qty.value = Math.min(old, max);
    };
    const summary = () => {
      const p = cur();
      if (!p) return;
      const total = p.price * Number(qty.value || 1);
      $("#sum").innerHTML =
        `<img src="${p.img}" alt=""><div><strong>${esc(p.name)}</strong><br><span class="hint">UK ${sz.value} × ${qty.value}</span><br><span class="price">${money(total)}</span></div>`;
      const pay = document.querySelector('input[name="pay"]:checked').value;
      $("#upi-box").hidden = pay !== "online";
      $("#upi-amt").textContent = money(total);
    };
    sel.onchange = () => fillSizes();
    sz.onchange = () => {
      fillQty();
      summary();
    };
    qty.onchange = summary;
    $$('input[name="pay"]').forEach((r) => (r.onchange = summary));
    $("#upi-id").textContent = CONFIG.upi;
    fillSizes(param("size"));

    const city = $("#o-city"),
      state = $("#o-state"),
      pincode = $("#o-pincode");

    $("#order-form").onsubmit = (e) => {
      e.preventDefault();
      const err = $("#o-err");
      err.innerHTML = "";
      const name = $("#o-name").value.trim(),
        phone = $("#o-phone").value.trim(),
        addr = $("#o-addr").value.trim(),
        deliveryCity = city.value.trim(),
        deliveryState = state.value.trim(),
        deliveryPincode = pincode.value.trim();
      if (name.length < 2)
        return (err.innerHTML =
          '<div class="notice err">Please enter your full name.</div>');
      if (!/^[0-9+\s-]{10,15}$/.test(phone))
        return (err.innerHTML =
          '<div class="notice err">Please enter a valid phone number (10 digits).</div>');
      if (addr.length < 8)
        return (err.innerHTML =
          '<div class="notice err">Please enter your full delivery address.</div>');
      if (deliveryCity.length < 2)
        return (err.innerHTML =
          '<div class="notice err">Please enter your city.</div>');
      if (deliveryState.length < 2)
        return (err.innerHTML =
          '<div class="notice err">Please enter your state.</div>');
      if (!/^[0-9]{6}$/.test(deliveryPincode))
        return (err.innerHTML =
          '<div class="notice err">Please enter a valid 6-digit pincode.</div>');

      const list = Products.all();
      const p = list.find((x) => x.id === sel.value);
      const size = sz.value,
        q = Number(qty.value);
      const have = Number(p?.stock?.[size] || 0);
      if (!p || have < q) {
        err.innerHTML =
          '<div class="notice err">Sorry, this size just went out of stock. Please choose another.</div>';
        fillSizes();
        return;
      }
      p.stock[size] = have - q; // auto stock update
      if (!Products.save(list)) return;
      const pay = document.querySelector('input[name="pay"]:checked').value;
      const fullDeliveryAddress =
        `${addr}, ${deliveryCity}, ${deliveryState} - ${deliveryPincode}`;
      const o = {
        id: "TT" + Date.now().toString().slice(-6),
        date: new Date().toLocaleString("en-IN"),
        productId: p.id,
        productName: p.name,
        img: p.img,
        size,
        qty: q,
        price: p.price,
        total: p.price * q,
        customer: name,
        phone,
        address: fullDeliveryAddress,
        city: deliveryCity,
        state: deliveryState,
        pincode: deliveryPincode,
        payment: pay,
        status: "Pending",
      };
      const all = Orders.all();
      all.push(o);
      if (!Orders.save(all)) return;
      const form = $("#order-form");
      form.reset();
      $("#o-name").value = "";
      $("#o-phone").value = "";
      $("#o-addr").value = "";
      $("#o-city").value = "";
      $("#o-state").value = "";
      $("#o-pincode").value = "";
      const onlinePay = $('input[name="pay"][value="online"]');
      if (onlinePay) onlinePay.checked = true;
      form.querySelectorAll("input, textarea, select").forEach((field) => {
        if (field.tagName === "INPUT" && field.type === "radio") return;
        if (
          field.id === "o-name" ||
          field.id === "o-phone" ||
          field.id === "o-addr"
        ) {
          field.value = "";
        }
      });
      $("#order-area").innerHTML =
        `<div class="panel success"><div class="tick">✓</div><h2>Order placed</h2>
        <p class="lead" style="margin:6px auto 14px">Thank you, ${esc(name)}. We will call you on ${esc(phone)} to confirm.</p>
        <div class="oid">${o.id}</div><p class="hint">Save this order number</p>
        <p style="margin:16px 0"><strong>${esc(p.name)}</strong> · UK ${size} × ${q} · <strong>${money(o.total)}</strong><br>
        ${pay === "cod" ? "Pay cash when the shoes are delivered." : `Pay ${money(o.total)} online to UPI <strong>${esc(CONFIG.upi)}</strong> and send the screenshot with your order number.`}</p>
        <a class="btn btn-primary" href="shop.html">Keep shopping</a></div>`;
      window.scrollTo({ top: 0, behavior: "smooth" });
    };
  },

  contact() {
    $("#c-phone").textContent = CONFIG.phone;
    $("#c-phone").href = "tel:" + CONFIG.phone.replace(/\s/g, "");
    $("#c-wa").href = "https://wa.me/" + CONFIG.whatsapp;
    $("#c-addr").textContent = CONFIG.address;
    $("#c-hours").textContent = CONFIG.hours;
    $("#c-social").innerHTML = socialLinks(false);
  },

  login() {
    if (Auth.isOwner()) {
      location.href = "admin.html";
      return;
    }
    $("#pw-toggle").onclick = () => {
      const i = $("#l-pass");
      const s = i.type === "password";
      i.type = s ? "text" : "password";
      $("#pw-toggle").textContent = s ? "Hide" : "Show";
    };
    $("#login-form").onsubmit = (e) => {
      e.preventDefault();
      if (Auth.login($("#l-user").value, $("#l-pass").value))
        location.href = "admin.html";
      else
        $("#l-err").innerHTML =
          '<div class="notice err">Wrong username or password. Please try again.</div>';
    };
  },

  admin() {
    if (!Auth.isOwner()) {
      location.href = "login.html";
      return;
    }
    let filter = "all",
      extraImgs = [],
      mainImg = "";

    /* tabs */
    $("#tabs").onclick = (e) => {
      const b = e.target.closest(".tab");
      if (!b) return;
      $$(".tab").forEach((x) => x.classList.toggle("on", x === b));
      $$(".pane").forEach((x) =>
        x.classList.toggle("on", x.id === b.dataset.p),
      );
    };

    /* stats + orders */
    const drawOrders = () => {
      const all = Orders.all().slice().reverse();
      const pend = all.filter((o) => o.status === "Pending").length;
      $("#st-total").textContent = all.length;
      $("#st-pend").textContent = pend;
      $("#st-done").textContent = all.length - pend;
      $("#st-sales").textContent = money(all.reduce((s, o) => s + o.total, 0));
      $("#dot").textContent = pend;
      $("#dot").hidden = !pend;
      const l = all.filter(
        (o) =>
          filter === "all" ||
          (filter === "cod"
            ? o.payment === "cod"
            : filter === "online"
              ? o.payment === "online"
              : o.status.toLowerCase() === filter),
      );
      $("#orders").innerHTML = l.length
        ? l
            .map(
              (o) => `<div class="order" data-oid="${o.id}">
        <img src="${o.img}" alt="">
        <div><h3>${esc(o.productName)} <span class="hint">UK ${o.size} × ${o.qty}</span></h3>
          <div><span class="tag ${o.payment}">${o.payment === "cod" ? "Cash on delivery" : "Online payment"}</span><span class="tag ${o.status === "Pending" ? "pending" : "done"}">${o.status}</span><strong>${money(o.total)}</strong></div>
          <div class="meta">Order ${o.id} · ${esc(o.date)}</div>
          <div class="meta"><strong>${esc(o.customer)}</strong> · <a href="tel:${esc(o.phone)}">${esc(o.phone)}</a></div>
          <div class="meta">${esc(o.address)}</div></div>
        <div class="acts">
          <button class="btn btn-primary btn-sm" data-act="toggle">${o.status === "Pending" ? "Mark delivered" : "Mark pending"}</button>
          <button class="btn btn-danger btn-sm" data-act="del">Delete order</button></div></div>`,
            )
            .join("")
        : `<div class="empty"><h3>No orders here</h3><p>New orders from customers will appear in this list.</p></div>`;
    };
    $("#ofilter").onchange = (e) => {
      filter = e.target.value;
      drawOrders();
    };
    $("#orders").onclick = (e) => {
      const b = e.target.closest("[data-act]");
      if (!b) return;
      const id = b.closest(".order").dataset.oid;
      let all = Orders.all();
      if (b.dataset.act === "del") {
        if (!confirm("Delete this order?")) return;
        all = all.filter((o) => o.id !== id);
        toast("Order deleted");
      } else {
        const o = all.find((o) => o.id === id);
        o.status = o.status === "Pending" ? "Delivered" : "Pending";
        toast("Order " + o.status.toLowerCase());
      }
      Orders.save(all);
      drawOrders();
    };

    /* stock + shoes */
    const drawStock = () => {
      const l = Products.all().sort((a, b) => (b.added || 0) - (a.added || 0));
      const warn = l.filter((p) => Products.total(p) <= CONFIG.lowStockAt);
      $("#alerts").innerHTML = warn
        .map(
          (p) =>
            `<div class="notice ${Products.total(p) ? "info" : "err"}">${Products.total(p) ? "Low stock" : "Sold out"}: <strong>${esc(p.name)}</strong> — ${Products.total(p)} pairs left</div>`,
        )
        .join("");
      $("#stock").innerHTML = l.length
        ? l
            .map(
              (p) => `<div class="stock-item" data-id="${p.id}">
        <img src="${p.img}" alt="">
        <div><h3>${esc(p.name)} <span class="badge ${Products.status(p).cls}">${Products.status(p).text}</span></h3>
          <p class="hint" style="margin-bottom:10px">${esc(p.brand)} · ${esc(p.category)}</p>
          <div class="size-grid">${SIZES.map((s) => `<div><label>UK ${s}</label><input type="number" min="0" data-size="${s}" value="${p.stock?.[s] ?? 0}"></div>`).join("")}</div>
          <div class="acts"><label>Price ${CONFIG.currency}</label><input class="pr" type="number" min="1" value="${p.price}">
            <button class="btn btn-primary btn-sm" data-act="save">Save stock &amp; price</button>
            <button class="btn btn-danger btn-sm" data-act="del">Delete shoe</button></div></div></div>`,
            )
            .join("")
        : `<div class="empty"><h3>No shoes yet</h3><p>Open “Add new shoe” to upload your first pair.</p></div>`;
    };
    $("#stock").onclick = (e) => {
      const b = e.target.closest("[data-act]");
      if (!b) return;
      const row = b.closest(".stock-item"),
        list = Products.all(),
        p = list.find((x) => x.id === row.dataset.id);
      if (b.dataset.act === "del") {
        if (confirm("Delete this shoe permanently?")) {
          Products.save(list.filter((x) => x !== p && x.id !== p.id));
          toast("Shoe deleted");
          drawStock();
        }
        return;
      }
      p.stock = {};
      $$("[data-size]", row).forEach((i) => {
        p.stock[i.dataset.size] = Math.max(0, parseInt(i.value) || 0);
      });
      p.price = Math.max(1, parseInt($(".pr", row).value) || p.price);
      if (Products.save(list)) {
        toast("Saved");
        drawStock();
      }
    };

    /* add shoe form */
    $("#size-inputs").innerHTML = SIZES.map(
      (s) =>
        `<div><label>UK ${s}</label><input type="number" min="0" value="0" data-size="${s}"></div>`,
    ).join("");
    $("#cat").innerHTML = CATEGORIES.map((c) => `<option>${c}</option>`).join(
      "",
    );
    $("#f-main").onchange = async (e) => {
      const f = e.target.files[0];
      if (!f) return;
      try {
        mainImg = await fileToDataURL(f, 900);
        $("#prev-main").innerHTML = `<img src="${mainImg}" alt="Preview">`;
      } catch (x) {
        toast("Could not read this image");
      }
    };
    $("#f-angles").onchange = async (e) => {
      extraImgs = [];
      try {
        for (const f of [...e.target.files].slice(0, 8))
          extraImgs.push(await fileToDataURL(f, 700, 0.78));
      } catch (x) {
        toast("Could not read an image");
      }
      $("#prev-angles").innerHTML = extraImgs
        .map((s) => `<img src="${s}" alt="">`)
        .join("");
    };
    $("#add-form").onsubmit = (e) => {
      e.preventDefault();
      const err = $("#add-err");
      err.innerHTML = "";
      if (!mainImg)
        return (err.innerHTML =
          '<div class="notice err">Please choose the main photo of the shoe.</div>');
      const stock = {};
      $$("#size-inputs input").forEach((i) => {
        const n = Math.max(0, parseInt(i.value) || 0);
        if (n > 0) stock[i.dataset.size] = n;
      });
      if (!Object.keys(stock).length)
        return (err.innerHTML =
          '<div class="notice err">Enter stock for at least one size.</div>');
      const list = Products.all();
      list.push({
        id: "p" + Date.now(),
        name: $("#f-name").value.trim(),
        brand: $("#f-brand").value.trim() || "Tip Top",
        category: $("#cat").value,
        price: Math.max(1, parseInt($("#f-price").value) || 0),
        img: mainImg,
        angles: extraImgs,
        desc: $("#f-desc").value.trim(),
        stock,
        added: Date.now(),
      });
      if (!Products.save(list)) return;
      e.target.reset();
      mainImg = "";
      extraImgs = [];
      $("#prev-main").innerHTML = "";
      $("#prev-angles").innerHTML = "";
      toast("Shoe added to your shop");
      drawStock();
      $$(".tab")[2].click();
    };

    drawOrders();
    drawStock();
  },
};

/* ---------- 7. Start ---------- */
document.addEventListener("DOMContentLoaded", () => {
  const page = document.body.dataset.page;
  renderHeader(page);
  renderFooter(page === "contact"); // "THANKS FOR VISIT" shows on the last page
  if (Pages[page]) Pages[page]();
});
