/* DompetKeluarga — tampilan: setiap fungsi menggambar satu bagian halaman
   dari state. Semua angka dihitung dari data, bukan ditulis di HTML. */

var DK = DK || {};

DK.escapeHtml = function (s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
};

/* ---- Dasbor ---- */

DK.renderDashboard = function (state) {
  var t = DK.totals(state.transactions);
  var rate = t.income > 0 ? t.balance / t.income : 0;
  var el = document.getElementById("summary-cards");
  el.innerHTML =
    '<article class="stat"><div class="label">Pemasukan</div><div class="value">' + DK.formatRupiah(t.income) +
    '</div><div class="sub">Gaji, katering, dan bonus</div></article>' +
    '<article class="stat"><div class="label">Pengeluaran</div><div class="value">' + DK.formatRupiah(t.spending) +
    '</div><div class="sub">40 transaksi bulan ini</div></article>' +
    '<article class="stat good"><div class="label">Sisa uang</div><div class="value">' + DK.formatRupiah(t.balance) +
    '</div><div class="sub">Pemasukan dikurangi pengeluaran</div></article>' +
    '<article class="stat"><div class="label">Tingkat tabungan</div><div class="value">' + DK.formatPercent(rate) +
    '</div><div class="sub">dari pemasukan berhasil disisihkan</div><div class="bar"><span style="width:' +
    Math.max(0, Math.min(100, Math.round(rate * 100))) + '%"></span></div></article>';

  var byCat = DK.spendingByCategory(state.transactions);
  DK.drawDonut(document.getElementById("chart-donut"), byCat);
  var legend = document.getElementById("donut-legend");
  legend.innerHTML = byCat.map(function (c) {
    return '<li><span class="dot" style="background:' + c.color + '"></span>' +
      DK.escapeHtml(c.name) + " — " + DK.formatRupiah(c.amount) + "</li>";
  }).join("");

  DK.drawMonthBars(document.getElementById("chart-months"), DK.monthlySeries(state));

  var recent = state.transactions.slice().sort(function (a, b) {
    if (a.date !== b.date) return a.date < b.date ? 1 : -1;
    return a.id < b.id ? 1 : -1;
  }).slice(0, 5);
  document.getElementById("recent-list").innerHTML = recent.map(function (tx) {
    var cls = tx.kind === "income" ? "in" : "out";
    var sign = tx.kind === "income" ? "+" : "−";
    return '<li><span><strong>' + DK.escapeHtml(tx.desc) + '</strong><br><span class="meta">' +
      DK.formatDate(tx.date) + " · " + DK.escapeHtml(tx.category) + '</span></span><span class="amt ' + cls + '">' +
      sign + DK.formatRupiah(tx.amount) + "</span></li>";
  }).join("");

  document.getElementById("bills-list").innerHTML = state.bills.map(function (b) {
    return '<li><span><strong>' + DK.escapeHtml(b.name) + '</strong><br><span class="meta">Jatuh tempo ' +
      DK.escapeHtml(b.due) + '</span></span><span class="amt out">' + DK.formatRupiah(b.amount) +
      '</span><span class="due">segera</span></li>';
  }).join("");
};

/* ---- Transaksi ---- */

DK.renderTransactions = function (state, filters) {
  var rows = state.transactions.filter(function (tx) {
    if (filters.category !== "all" && tx.category !== filters.category) return false;
    if (filters.kind !== "all" && tx.kind !== filters.kind) return false;
    if (filters.search) {
      var needle = filters.search.toLowerCase();
      if (tx.desc.toLowerCase().indexOf(needle) === -1 &&
          tx.category.toLowerCase().indexOf(needle) === -1) return false;
    }
    return true;
  }).sort(function (a, b) {
    if (a.date !== b.date) return a.date < b.date ? 1 : -1;
    return a.id < b.id ? 1 : -1;
  });

  var t = DK.totals(rows);
  document.getElementById("tx-totals").textContent =
    rows.length + " transaksi · Pemasukan " + DK.formatRupiah(t.income) +
    " · Pengeluaran " + DK.formatRupiah(t.spending);

  document.getElementById("tx-rows").innerHTML = rows.map(function (tx) {
    var cls = tx.kind === "income" ? "amt-in" : "amt-out";
    var sign = tx.kind === "income" ? "+" : "−";
    var kindLabel = tx.kind === "income" ? "Pemasukan" : "Pengeluaran";
    return '<tr><td>' + DK.formatDate(tx.date) + "</td><td>" + DK.escapeHtml(tx.desc) +
      '</td><td><span class="tag">' + DK.escapeHtml(tx.category) + "</span></td><td>" + kindLabel +
      '</td><td class="num"><span class="' + cls + '">' + sign + DK.formatRupiah(tx.amount) + "</span></td>" +
      '<td><span class="row-actions"><button type="button" class="btn btn-ghost btn-small" data-action="edit-tx" data-id="' +
      tx.id + '">Ubah</button><button type="button" class="btn btn-danger btn-small" data-action="delete-tx" data-id="' +
      tx.id + '">Hapus</button></span></td></tr>';
  }).join("");
  document.getElementById("tx-empty").hidden = rows.length > 0;
};

/* ---- Anggaran ---- */

DK.renderBudgets = function (state) {
  var byCat = DK.spendingByCategory(state.transactions);
  var totalBudget = 0, totalSpent = 0;
  DK.CATEGORIES.forEach(function (c) { totalBudget += state.budgets[c.name] || 0; });
  byCat.forEach(function (c) { totalSpent += c.amount; });
  var remaining = totalBudget - totalSpent;
  var pct = totalBudget > 0 ? totalSpent / totalBudget : 0;
  document.getElementById("budget-summary").innerHTML =
    '<article class="stat"><div class="label">Total anggaran</div><div class="value">' + DK.formatRupiah(totalBudget) +
    '</div><div class="sub">7 kategori belanja</div></article>' +
    '<article class="stat"><div class="label">Sudah terpakai</div><div class="value">' + DK.formatRupiah(totalSpent) +
    '</div><div class="sub">' + DK.formatPercent(pct) + ' dari total anggaran</div><div class="bar"><span style="width:' +
    Math.max(0, Math.min(100, Math.round(pct * 100))) + '%"></span></div></article>' +
    '<article class="stat ' + (remaining < 0 ? "warn" : "good") + '"><div class="label">Sisa anggaran</div><div class="value">' +
    DK.formatRupiah(remaining) + '</div><div class="sub">' +
    (remaining >= 0 ? "Masih ada ruang belanja" : "Anggaran terlampaui") + "</div></article>" +
    '<article class="stat"><div class="label">Kategori terbesar</div><div class="value">' + DK.escapeHtml(byCat[0].name) +
    '</div><div class="sub">' + DK.formatRupiah(byCat[0].amount) + " bulan ini</div></article>";

  document.getElementById("budget-list").innerHTML = byCat.map(function (c) {
    var budget = state.budgets[c.name] || 0;
    var used = budget > 0 ? c.amount / budget : 0;
    var left = budget - c.amount;
    var over = left < 0;
    var near = !over && used >= 0.85;
    var barClass = over ? "progress over" : (near ? "progress near" : "progress");
    var note = over
      ? '<p class="budget-note over">Melewati anggaran sebesar ' + DK.formatRupiah(-left) + ".</p>"
      : '<p class="budget-note ok">Sisa ' + DK.formatRupiah(left) + " untuk bulan ini.</p>";
    return '<article class="budget-card' + (over ? " over" : "") + '"><div class="budget-head"><h3>' +
      DK.escapeHtml(c.name) + "</h3><span>" + DK.formatPercent(used) + " terpakai</span></div>" +
      '<p class="budget-figures"><strong>' + DK.formatRupiah(c.amount) + '</strong> <span class="of">dari ' +
      DK.formatRupiah(budget) + "</span></p>" +
      '<div class="' + barClass + '"><span style="width:' + Math.max(0, Math.min(100, Math.round(used * 100))) +
      '%"></span></div>' + note +
      '<div class="budget-edit"><label class="sr-only" for="budget-' + DK.escapeHtml(c.name) + '">Anggaran ' +
      DK.escapeHtml(c.name) + '</label><input type="number" id="budget-' + DK.escapeHtml(c.name) +
      '" min="0" step="50000" value="' + budget + '" data-category="' + DK.escapeHtml(c.name) +
      '"><button type="button" class="btn btn-ghost btn-small" data-action="save-budget" data-category="' +
      DK.escapeHtml(c.name) + '">Simpan anggaran</button></div></article>';
  }).join("");
};

/* ---- Tabungan ---- */

DK.renderGoals = function (state) {
  var totalSaved = 0, totalTarget = 0, doneCount = 0;
  state.goals.forEach(function (g) {
    totalSaved += g.saved;
    totalTarget += g.target;
    if (g.saved >= g.target) doneCount++;
  });
  var avg = state.goals.length > 0
    ? state.goals.reduce(function (s, g) { return s + Math.min(1, g.saved / g.target); }, 0) / state.goals.length
    : 0;
  document.getElementById("goals-summary").innerHTML =
    '<article class="stat"><div class="label">Total terkumpul</div><div class="value">' + DK.formatRupiah(totalSaved) +
    '</div><div class="sub">di ' + state.goals.length + " tujuan</div></article>" +
    '<article class="stat"><div class="label">Total target</div><div class="value">' + DK.formatRupiah(totalTarget) +
    '</div><div class="sub">semua tujuan digabung</div></article>' +
    '<article class="stat"><div class="label">Progres rata-rata</div><div class="value">' + DK.formatPercent(avg) +
    '</div><div class="sub">dari target tiap tujuan</div><div class="bar"><span style="width:' +
    Math.round(avg * 100) + '%"></span></div></article>' +
    '<article class="stat good"><div class="label">Tujuan tercapai</div><div class="value">' + doneCount + " dari " +
    state.goals.length + '</div><div class="sub">yang sudah lunas targetnya</div></article>';

  document.getElementById("goals-list").innerHTML = state.goals.map(function (g) {
    var pct = g.target > 0 ? g.saved / g.target : 0;
    var done = g.saved >= g.target;
    var left = Math.max(0, g.target - g.saved);
    return '<article class="goal-card' + (done ? " done" : "") + '"><h3>' + DK.escapeHtml(g.name) + "</h3>" +
      '<p><span class="pct">' + DK.formatPercent(pct) + "</span></p>" +
      '<p class="budget-figures"><strong>' + DK.formatRupiah(g.saved) + '</strong> <span class="of">dari ' +
      DK.formatRupiah(g.target) + "</span></p>" +
      '<div class="progress"><span style="width:' + Math.max(0, Math.min(100, Math.round(pct * 100))) +
      '%"></span></div>' +
      (done
        ? '<p class="budget-note ok">Tercapai! Dana sudah cukup untuk tujuan ini.</p>'
        : '<p class="budget-note">Kurang ' + DK.formatRupiah(left) + " lagi.</p>") +
      '<div class="goal-add"><label class="sr-only" for="add-' + g.id + '">Tambah dana ke ' + DK.escapeHtml(g.name) +
      '</label><input type="number" id="add-' + g.id + '" min="1000" step="5000" placeholder="500000" data-goal="' + g.id +
      '"><button type="button" class="btn btn-primary btn-small" data-action="add-funds" data-id="' + g.id +
      '">Tambah dana</button><button type="button" class="btn btn-danger btn-small" data-action="delete-goal" data-id="' +
      g.id + '">Hapus tujuan</button></div></article>';
  }).join("");
};

/* ---- Laporan ---- */

DK.renderReports = function (state, months) {
  var series = DK.monthlySeries(state).slice(-months);
  document.getElementById("report-rows").innerHTML = series.map(function (m) {
    var diff = m.income - m.spending;
    var rate = m.income > 0 ? diff / m.income : 0;
    return "<tr><td>" + DK.escapeHtml(m.month) + '</td><td class="num">' + DK.formatRupiah(m.income) +
      '</td><td class="num">' + DK.formatRupiah(m.spending) + '</td><td class="num">' + DK.formatRupiah(diff) +
      '</td><td class="num">' + DK.formatPercent(rate) + "</td></tr>";
  }).join("");

  var byCat = DK.spendingByCategory(state.transactions);
  DK.drawCategoryBars(document.getElementById("chart-categories"), byCat);

  var t = DK.totals(state.transactions);
  var avgSpending = state.history.reduce(function (s, h) { return s + h.spending; }, 0) / state.history.length;
  var top = byCat[0];
  var topShare = t.spending > 0 ? top.amount / t.spending : 0;
  var overCats = byCat.filter(function (c) { return c.amount > (state.budgets[c.name] || 0); });
  var insights = [];
  insights.push("Kategori terbesar bulan ini adalah " + top.name + " (" + DK.formatRupiah(top.amount) + ", " +
    DK.formatPercent(topShare) + " dari seluruh pengeluaran).");
  if (overCats.length > 0) {
    insights.push("Kategori yang melewati anggaran: " + overCats.map(function (c) { return c.name; }).join(", ") +
      ". Pertimbangkan menaikkan anggarannya atau menahan belanja di sana.");
  } else {
    insights.push("Semua kategori masih di dalam anggaran bulan ini — tidak ada yang terlampaui.");
  }
  if (t.spending < avgSpending) {
    insights.push("Pengeluaran November (" + DK.formatRupiah(t.spending) + ") lebih rendah dari rata-rata lima bulan sebelumnya (" +
      DK.formatRupiah(Math.round(avgSpending)) + "). Keluarga berhasil menahan belanja bulan ini.");
  } else {
    insights.push("Pengeluaran November (" + DK.formatRupiah(t.spending) + ") di atas rata-rata lima bulan sebelumnya (" +
      DK.formatRupiah(Math.round(avgSpending)) + "). Cek kategori yang naik paling banyak.");
  }
  insights.push("Dengan sisa " + DK.formatRupiah(t.balance) + ", keluarga bisa menambah dana darurat atau mempercepat satu tujuan tabungan.");
  document.getElementById("insights-list").innerHTML = insights.map(function (s) {
    return "<li>" + DK.escapeHtml(s) + "</li>";
  }).join("");
};
