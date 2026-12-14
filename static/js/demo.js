// ใช้เฉพาะเว็บเดโมแบบไฟล์นิ่ง (export_demo): ค้นหาในหน้าเว็บเอง และบอกว่าปุ่มบันทึกใช้ได้ในเวอร์ชันจริง
(function () {
  const ROOT = window.DEMO_ROOT || "";
  const params = new URLSearchParams(location.search);
  const norm = (s) => (s || "").toLowerCase().replace(/\s+/g, " ").trim();

  let toastTimer = null;
  function toast(msg) {
    let t = document.getElementById("demo-toast");
    if (!t) {
      t = document.createElement("div");
      t.id = "demo-toast";
      t.setAttribute("role", "status");
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 3200);
  }

  // ค้นหา + เลือกหมวด (ใช้ทั้งหน้าลูกค้าและหน้าพนักงาน)
  function setupFilter(input, items, chips, emptyAfter, emptyTag) {
    if (!input || !items.length) return;
    let cat = params.get("cat") || "";
    if (params.get("q")) input.value = params.get("q");
    let empty = null;

    function apply() {
      const q = norm(input.value);
      let shown = 0;
      items.forEach((el) => {
        const ok = (!cat || el.dataset.cat === cat) && (!q || norm(el.dataset.text).includes(q));
        el.hidden = !ok;
        if (ok) shown++;
      });
      if (!empty) {
        empty = document.createElement(emptyTag);
        empty.className = "demo-empty";
        emptyAfter.after(empty);
      }
      empty.textContent = q ? `ไม่พบสินค้าที่ตรงกับ “${input.value.trim()}” ลองพิมพ์รหัสหรือชื่อแบรนด์แทน` : "ไม่มีสินค้าในหมวดนี้";
      empty.hidden = shown > 0;
    }
    input.addEventListener("input", apply);
    chips.forEach((chip) => {
      chip.classList.toggle("on", (chip.dataset.cat || "") === cat);
      chip.addEventListener("click", (e) => {
        e.preventDefault();
        cat = chip.dataset.cat || "";
        chips.forEach((c) => c.classList.toggle("on", c === chip));
        apply();
      });
    });
    apply();
  }

  const shopInput = document.getElementById("shop-q");
  const tiles = document.querySelectorAll(".tiles .tile");
  if (shopInput && tiles.length) {
    setupFilter(shopInput, tiles, document.querySelectorAll(".cats a[data-cat]"), tiles[0].parentElement, "div");
  }
  const staffInput = document.getElementById("q");
  const rows = document.querySelectorAll("#results tbody tr[data-text]");
  if (staffInput && rows.length) {
    setupFilter(staffInput, rows, document.querySelectorAll(".chip[data-cat]"), rows[0].closest(".table-wrap"), "p");
  }

  // หน้ารายการใบเสนอราคา: กรองตามสถานะ
  const status = params.get("status");
  if (status) document.querySelectorAll("tr[data-status]").forEach((tr) => { tr.hidden = tr.dataset.status !== status; });

  // ปุ่มที่ต้องบันทึกข้อมูล
  document.querySelectorAll('form[method="post"]').forEach((f) => { f.noValidate = true; });
  document.addEventListener("submit", (e) => {
    const f = e.target;
    e.preventDefault();
    if ((f.getAttribute("method") || "get").toLowerCase() === "get") return; // ช่องค้นหา: กรองไปแล้วตอนพิมพ์
    if (f.querySelector("#id_username")) { location.href = ROOT + "staff/index.html"; return; }
    if ((f.getAttribute("action") || "").includes("logout")) { location.href = ROOT + "staff/login/index.html"; return; }
    toast("นี่คือเว็บตัวอย่าง ปุ่มนี้จะบันทึกข้อมูลได้จริงในระบบที่ติดตั้งที่ร้าน");
  }, true);

  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href="#admin"]');
    if (!a) return;
    e.preventDefault();
    toast("หน้าจัดการข้อมูล (เพิ่มสินค้า ใส่รูป แก้ราคา) ใช้ได้ในระบบที่ติดตั้งที่ร้าน");
  });

  const login = document.getElementById("id_username");
  if (login) {
    login.value = "owner";
    const pw = document.getElementById("id_password");
    if (pw) { pw.placeholder = "เดโม: กดเข้าสู่ระบบได้เลย"; pw.required = false; }
    login.required = false;
  }
})();
