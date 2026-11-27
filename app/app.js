/* DompetKeluarga — pengendali: router hash, formulir, dan semua aksi pengguna.
   Semua perubahan disimpan lewat DK.saveState lalu tampilan digambar ulang. */

var DK = DK || {};

(function () {
  var state = DK.loadState();
  var editingId = null;
  var filters = { category: "all", kind: "all", search: "" };
  var reportMonths = 6;

  var ROUTES = ["dashboard", "transaksi", "anggaran", "tabungan", "laporan"];

  function $(id) { return document.getElementById(id); }

  /* Isi pilihan kategori pada formulir transaksi dan filter. */
  function fillCategorySelects() {
    var options = DK.CATEGORIES.map(function (c) {
      return '<option value="' + DK.escapeHtml(c.name) + '">' + DK.escapeHtml(c.name) + "</option>";
    }).join("");
    $("tx-category").innerHTML = options + '<option value="Pemasukan">Pemasukan</option>';
    $("filter-category").innerHTML = '<option value="all">Semua kategori</option>' + options +
      '<option value="Pemasukan">Pemasukan</option>';
  }

  function renderCurrent() {
    var route = currentRoute();
    if (route === "transaksi") DK.renderTransactions(state, filters);
    else if (route === "anggaran") DK.renderBudgets(state);
    else if (route === "tabungan") DK.renderGoals(state);
    else if (route === "laporan") DK.renderReports(state, reportMonths);
    else DK.renderDashboard(state);
  }

  function currentRoute() {
    var hash = window.location.hash.replace(/^#\/?/, "");
    return ROUTES.indexOf(hash) === -1 ? "dashboard" : hash;
  }

  function showRoute() {
    var route = currentRoute();
    ROUTES.forEach(function (r) {
      $("view-" + r).hidden = r !== route;
    });
    var links = document.querySelectorAll(".mainnav a");
    links.forEach(function (a) {
      if (a.getAttribute("data-route") === route) a.classList.add("active");
      else a.classList.remove("active");
    });
    renderCurrent();
    window.scrollTo(0, 0);
  }

  /* ---- formulir transaksi ---- */

  function resetTxForm() {
    editingId = null;
    $("form-title").textContent = "Tambah transaksi";
    $("tx-submit").textContent = "Simpan transaksi";
    $("tx-cancel").hidden = true;
    $("tx-form").reset();
    $("tx-date").value = "2026-11-26";
    $("tx-category").value = "Belanja Harian";
  }

  function submitTx(event) {
    event.preventDefault();
    var date = $("tx-date").value;
    var desc = $("tx-desc").value.trim();
    var kind = $("tx-kind").value;
    var category = kind === "income" ? "Pemasukan" : $("tx-category").value;
    var amount = Math.round(parseFloat($("tx-amount").value));
    if (!date || !desc || !amount || amount <= 0) return;
    if (editingId) {
      state.transactions.forEach(function (tx) {
        if (tx.id === editingId) {
          tx.date = date; tx.desc = desc; tx.category = category;
          tx.kind = kind; tx.amount = amount;
        }
      });
    } else {
      state.transactions.push({
        id: "u" + Date.now(), date: date, desc: desc,
        category: category, kind: kind, amount: amount
      });
    }
    DK.saveState(state);
    resetTxForm();
    renderCurrent();
  }

  function startEditTx(id) {
    var tx = null;
    state.transactions.forEach(function (t) { if (t.id === id) tx = t; });
    if (!tx) return;
    editingId = id;
    $("form-title").textContent = "Ubah transaksi";
    $("tx-submit").textContent = "Simpan perubahan";
    $("tx-cancel").hidden = false;
    $("tx-date").value = tx.date;
    $("tx-desc").value = tx.desc;
    $("tx-kind").value = tx.kind;
    $("tx-category").value = tx.category;
    $("tx-amount").value = tx.amount;
    $("tx-form").scrollIntoView();
    $("tx-desc").focus();
  }

  /* ---- aksi lewat klik (delegasi) ---- */

  function onMainClick(event) {
    var btn = event.target.closest("[data-action]");
    if (!btn) return;
    var action = btn.getAttribute("data-action");
    var id = btn.getAttribute("data-id");

    if (action === "edit-tx") {
      startEditTx(id);
    } else if (action === "delete-tx") {
      if (!window.confirm("Hapus transaksi ini?")) return;
      state.transactions = state.transactions.filter(function (t) { return t.id !== id; });
      DK.saveState(state);
      renderCurrent();
    } else if (action === "save-budget") {
      var category = btn.getAttribute("data-category");
      var input = document.querySelector('input[data-category="' + category + '"]');
      var value = Math.round(parseFloat(input.value));
      if (isNaN(value) || value < 0) return;
      state.budgets[category] = value;
      DK.saveState(state);
      renderCurrent();
    } else if (action === "add-funds") {
      var goalInput = document.getElementById("add-" + id);
      var funds = Math.round(parseFloat(goalInput.value));
      if (isNaN(funds) || funds <= 0) return;
      state.goals.forEach(function (g) {
        if (g.id === id) g.saved += funds;
      });
      DK.saveState(state);
      renderCurrent();
    } else if (action === "delete-goal") {
      if (!window.confirm("Hapus tujuan tabungan ini?")) return;
      state.goals = state.goals.filter(function (g) { return g.id !== id; });
      DK.saveState(state);
      renderCurrent();
    }
  }

  /* ---- formulir tujuan tabungan ---- */

  function submitGoal(event) {
    event.preventDefault();
    var name = $("goal-name").value.trim();
    var target = Math.round(parseFloat($("goal-target").value));
    var saved = Math.round(parseFloat($("goal-saved").value)) || 0;
    if (!name || !target || target <= 0 || saved < 0) return;
    state.goals.push({ id: "g" + Date.now(), name: name, target: target, saved: saved });
    DK.saveState(state);
    $("goal-form").reset();
    $("goal-saved").value = "0";
    renderCurrent();
  }

  /* ---- ikat semua kejadian ---- */

  function bind() {
    window.addEventListener("hashchange", showRoute);
    $("tx-form").addEventListener("submit", submitTx);
    $("tx-cancel").addEventListener("click", resetTxForm);
    $("tx-kind").addEventListener("change", function () {
      if ($("tx-kind").value === "income") $("tx-category").value = "Pemasukan";
      else if ($("tx-category").value === "Pemasukan") $("tx-category").value = "Belanja Harian";
    });
    $("filter-category").addEventListener("change", function () {
      filters.category = $("filter-category").value;
      renderCurrent();
    });
    $("filter-kind").addEventListener("change", function () {
      filters.kind = $("filter-kind").value;
      renderCurrent();
    });
    $("filter-search").addEventListener("input", function () {
      filters.search = $("filter-search").value.trim();
      renderCurrent();
    });
    $("goal-form").addEventListener("submit", submitGoal);
    $("report-range").addEventListener("change", function () {
      reportMonths = parseInt($("report-range").value, 10);
      renderCurrent();
    });
    $("reset-data").addEventListener("click", function () {
      if (!window.confirm("Kembalikan semua data ke contoh awal? Perubahan Anda akan hilang.")) return;
      state = DK.resetState();
      resetTxForm();
      renderCurrent();
    });
    document.querySelector("main").addEventListener("click", onMainClick);
    var resizeTimer = null;
    window.addEventListener("resize", function () {
      if (resizeTimer) window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(renderCurrent, 200);
    });
  }

  fillCategorySelects();
  resetTxForm();
  bind();
  showRoute();
})();
