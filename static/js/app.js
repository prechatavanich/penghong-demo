// ค้นหาสินค้าแบบพิมพ์แล้วขึ้นผลทันที
(function () {
  const input = document.getElementById("q");
  const results = document.getElementById("results");
  if (!input || !results || window.STATIC_DEMO) return;
  let timer = null;
  let cat = new URLSearchParams(location.search).get("cat") || "";

  function run() {
    const params = new URLSearchParams();
    if (input.value.trim()) params.set("q", input.value.trim());
    if (cat) params.set("cat", cat);
    const qs = params.toString();
    const base = location.pathname;
    fetch(base + "?" + qs, { headers: { "X-Partial": "1" } })
      .then((r) => r.text())
      .then((html) => {
        results.innerHTML = html;
        history.replaceState(null, "", qs ? base + "?" + qs : base);
      });
  }

  input.addEventListener("input", () => {
    clearTimeout(timer);
    timer = setTimeout(run, 200);
  });

  document.querySelectorAll(".chip[data-cat]").forEach((chip) => {
    chip.addEventListener("click", (e) => {
      e.preventDefault();
      cat = chip.dataset.cat;
      document.querySelectorAll(".chip[data-cat]").forEach((c) => c.classList.toggle("on", c === chip));
      run();
    });
  });

  // กด / เพื่อไปช่องค้นหา
  document.addEventListener("keydown", (e) => {
    if (e.key === "/" && document.activeElement !== input) {
      e.preventDefault();
      input.focus();
      input.select();
    }
  });
})();

// ใบเสนอราคา: เลือกสินค้าแล้วโชว์ราคาที่จะใช้และยอดคงเหลือ
(function () {
  const select = document.getElementById("id_product");
  const price = document.getElementById("id_unit_price");
  const hint = document.getElementById("pick-hint");
  if (!select || !price || !hint) return;
  const tier = select.form.dataset.tier;
  const fmt = (n) => Number(n).toLocaleString("th-TH", { minimumFractionDigits: 2 });

  function update() {
    const opt = document.querySelector('#product-data option[value="' + select.value + '"]');
    if (!opt) { hint.textContent = ""; price.placeholder = ""; return; }
    const p = opt.dataset;
    const use = tier === "contractor" ? p.contractor : p.retail;
    price.placeholder = fmt(use);
    hint.textContent =
      "ปลีก " + fmt(p.retail) + " · ช่าง " + fmt(p.contractor) + " · คงเหลือ " + p.stock + " " + p.unit;
  }
  select.addEventListener("change", update);
  update();
})();
