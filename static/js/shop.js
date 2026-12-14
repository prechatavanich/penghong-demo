// หน้าลูกค้า: พิมพ์ค้นหาแล้วผลขึ้นทันที และกดหมวดได้โดยไม่โหลดหน้าใหม่
(function () {
  const input = document.getElementById("shop-q");
  const grid = document.getElementById("grid");
  if (!input || !grid || window.STATIC_DEMO) return;
  let cat = new URLSearchParams(location.search).get("cat") || "";
  let timer = null;

  function run() {
    const params = new URLSearchParams();
    if (input.value.trim()) params.set("q", input.value.trim());
    if (cat) params.set("cat", cat);
    const qs = params.toString();
    fetch(location.pathname + "?" + qs, { headers: { "X-Partial": "1" } })
      .then((r) => r.text())
      .then((html) => {
        grid.innerHTML = html;
        history.replaceState(null, "", qs ? "?" + qs : location.pathname);
      });
  }

  input.addEventListener("input", () => { clearTimeout(timer); timer = setTimeout(run, 250); });
  input.form.addEventListener("submit", (e) => { e.preventDefault(); run(); });
  document.querySelectorAll(".cats a[data-cat]").forEach((a) => {
    a.addEventListener("click", (e) => {
      e.preventDefault();
      cat = a.dataset.cat;
      document.querySelectorAll(".cats a[data-cat]").forEach((x) => x.classList.toggle("on", x === a));
      run();
    });
  });
})();
