/* DompetKeluarga — data contoh Keluarga Santoso (Jakarta), November 2026.
   Semua angka dihitung dari daftar transaksi ini, jadi dasbor, anggaran,
   dan laporan selalu konsisten. Disimpan di localStorage bila tersedia. */

var DK = DK || {};

DK.CATEGORIES = [
  { name: "Belanja Harian", color: "#0e4f47" },
  { name: "Makan & Jajan", color: "#e8a33d" },
  { name: "Transportasi", color: "#4a7fb5" },
  { name: "Tagihan & Utilitas", color: "#7a5ea3" },
  { name: "Pendidikan", color: "#2e8b6a" },
  { name: "Kesehatan", color: "#c25e7a" },
  { name: "Hiburan", color: "#8a6d3b" }
];

DK.STORAGE_KEY = "dompetkeluarga-v1";

DK.seedState = function () {
  return {
    transactions: [
      { id: "t01", date: "2026-11-01", desc: "SPP sekolah anak", category: "Pendidikan", kind: "expense", amount: 1200000 },
      { id: "t02", date: "2026-11-01", desc: "Belanja sayur dan buah di pasar", category: "Belanja Harian", kind: "expense", amount: 185000 },
      { id: "t03", date: "2026-11-02", desc: "Makan siang keluarga di warteg", category: "Makan & Jajan", kind: "expense", amount: 96000 },
      { id: "t04", date: "2026-11-02", desc: "Bensin motor", category: "Transportasi", kind: "expense", amount: 52000 },
      { id: "t05", date: "2026-11-03", desc: "Belanja bulanan di supermarket", category: "Belanja Harian", kind: "expense", amount: 742000 },
      { id: "t06", date: "2026-11-03", desc: "Listrik PLN", category: "Tagihan & Utilitas", kind: "expense", amount: 685000 },
      { id: "t07", date: "2026-11-04", desc: "Air PAM", category: "Tagihan & Utilitas", kind: "expense", amount: 212000 },
      { id: "t08", date: "2026-11-05", desc: "Gaji Budi Santoso", category: "Pemasukan", kind: "income", amount: 12500000 },
      { id: "t09", date: "2026-11-05", desc: "Tol dan parkir", category: "Transportasi", kind: "expense", amount: 85000 },
      { id: "t10", date: "2026-11-06", desc: "Internet rumah", category: "Tagihan & Utilitas", kind: "expense", amount: 350000 },
      { id: "t11", date: "2026-11-06", desc: "Jajan anak sekolah", category: "Makan & Jajan", kind: "expense", amount: 45000 },
      { id: "t12", date: "2026-11-07", desc: "Belanja sayur dan lauk", category: "Belanja Harian", kind: "expense", amount: 168000 },
      { id: "t13", date: "2026-11-07", desc: "Obat dan vitamin di apotek", category: "Kesehatan", kind: "expense", amount: 185000 },
      { id: "t14", date: "2026-11-08", desc: "Buku dan alat tulis", category: "Pendidikan", kind: "expense", amount: 348000 },
      { id: "t15", date: "2026-11-08", desc: "Bensin mobil", category: "Transportasi", kind: "expense", amount: 320000 },
      { id: "t16", date: "2026-11-09", desc: "Makan malam di restoran", category: "Makan & Jajan", kind: "expense", amount: 328000 },
      { id: "t17", date: "2026-11-10", desc: "Belanja bulanan di supermarket", category: "Belanja Harian", kind: "expense", amount: 685000 },
      { id: "t18", date: "2026-11-10", desc: "Iuran RT dan kebersihan", category: "Tagihan & Utilitas", kind: "expense", amount: 50000 },
      { id: "t19", date: "2026-11-12", desc: "Usaha katering Sari", category: "Pemasukan", kind: "income", amount: 4200000 },
      { id: "t20", date: "2026-11-12", desc: "BPJS Kesehatan keluarga", category: "Tagihan & Utilitas", kind: "expense", amount: 420000 },
      { id: "t21", date: "2026-11-12", desc: "Ojek online", category: "Transportasi", kind: "expense", amount: 36000 },
      { id: "t22", date: "2026-11-13", desc: "Kopi dan camilan", category: "Makan & Jajan", kind: "expense", amount: 78000 },
      { id: "t23", date: "2026-11-14", desc: "Belanja sayur dan buah di pasar", category: "Belanja Harian", kind: "expense", amount: 192000 },
      { id: "t24", date: "2026-11-14", desc: "Nonton bioskop keluarga", category: "Hiburan", kind: "expense", amount: 240000 },
      { id: "t25", date: "2026-11-15", desc: "Les matematika anak", category: "Pendidikan", kind: "expense", amount: 600000 },
      { id: "t26", date: "2026-11-15", desc: "Bensin motor", category: "Transportasi", kind: "expense", amount: 54000 },
      { id: "t27", date: "2026-11-16", desc: "Jajan anak sekolah", category: "Makan & Jajan", kind: "expense", amount: 52000 },
      { id: "t28", date: "2026-11-16", desc: "Langganan streaming", category: "Hiburan", kind: "expense", amount: 54000 },
      { id: "t29", date: "2026-11-17", desc: "Belanja bulanan di supermarket", category: "Belanja Harian", kind: "expense", amount: 598000 },
      { id: "t30", date: "2026-11-18", desc: "Bonus proyek Budi", category: "Pemasukan", kind: "income", amount: 1750000 },
      { id: "t31", date: "2026-11-18", desc: "Periksa gigi anak", category: "Kesehatan", kind: "expense", amount: 275000 },
      { id: "t32", date: "2026-11-19", desc: "Tol dan parkir", category: "Transportasi", kind: "expense", amount: 92000 },
      { id: "t33", date: "2026-11-20", desc: "Makan siang keluarga", category: "Makan & Jajan", kind: "expense", amount: 214000 },
      { id: "t34", date: "2026-11-21", desc: "Belanja sayur dan lauk", category: "Belanja Harian", kind: "expense", amount: 176000 },
      { id: "t35", date: "2026-11-21", desc: "Main di taman hiburan", category: "Hiburan", kind: "expense", amount: 180000 },
      { id: "t36", date: "2026-11-22", desc: "Bensin mobil", category: "Transportasi", kind: "expense", amount: 315000 },
      { id: "t37", date: "2026-11-23", desc: "Pesan antar makan malam", category: "Makan & Jajan", kind: "expense", amount: 187000 },
      { id: "t38", date: "2026-11-24", desc: "Belanja bulanan di supermarket", category: "Belanja Harian", kind: "expense", amount: 612000 },
      { id: "t39", date: "2026-11-25", desc: "Jajan anak sekolah", category: "Makan & Jajan", kind: "expense", amount: 48000 },
      { id: "t40", date: "2026-11-25", desc: "KRL dan ojek online", category: "Transportasi", kind: "expense", amount: 68000 }
    ],
    budgets: {
      "Belanja Harian": 3500000,
      "Makan & Jajan": 1800000,
      "Transportasi": 1200000,
      "Tagihan & Utilitas": 1800000,
      "Pendidikan": 2300000,
      "Kesehatan": 600000,
      "Hiburan": 500000
    },
    goals: [
      { id: "g1", name: "Dana darurat", target: 30000000, saved: 18400000 },
      { id: "g2", name: "Liburan keluarga ke Yogyakarta", target: 8000000, saved: 5250000 },
      { id: "g3", name: "Laptop baru untuk anak", target: 9500000, saved: 3800000 },
      { id: "g4", name: "Renovasi dapur", target: 15000000, saved: 6200000 }
    ],
    history: [
      { month: "Juni 2026", income: 17900000, spending: 11480000 },
      { month: "Juli 2026", income: 18100000, spending: 10940000 },
      { month: "Agustus 2026", income: 17650000, spending: 11205000 },
      { month: "September 2026", income: 18300000, spending: 10680000 },
      { month: "Oktober 2026", income: 18050000, spending: 11020000 }
    ],
    bills: [
      { name: "Tagihan kartu kredit", due: "28 Nov 2026", amount: 1240000 },
      { name: "Langganan air galon", due: "29 Nov 2026", amount: 120000 },
      { name: "Iuran sekolah tambahan", due: "30 Nov 2026", amount: 350000 }
    ]
  };
};

/* Muat state dari penyimpanan lokal bila ada, kalau tidak pakai data contoh. */
DK.loadState = function () {
  try {
    var raw = window.localStorage.getItem(DK.STORAGE_KEY);
    if (raw) {
      var parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.transactions) && parsed.budgets && Array.isArray(parsed.goals)) {
        return parsed;
      }
    }
  } catch (e) { /* penyimpanan tidak tersedia: tetap jalan dengan data contoh */ }
  return DK.seedState();
};

/* Simpan state; diam-diam gagal bila penyimpanan diblokir. */
DK.saveState = function (state) {
  try {
    window.localStorage.setItem(DK.STORAGE_KEY, JSON.stringify(state));
  } catch (e) { /* abaikan: situs tetap bekerja untuk sesi ini */ }
};

/* Hapus simpanan dan kembali ke data contoh. */
DK.resetState = function () {
  try { window.localStorage.removeItem(DK.STORAGE_KEY); } catch (e) { /* abaikan */ }
  return DK.seedState();
};

/* Jumlah pemasukan dan pengeluaran dari daftar transaksi. */
DK.totals = function (transactions) {
  var income = 0, spending = 0;
  transactions.forEach(function (t) {
    if (t.kind === "income") income += t.amount; else spending += t.amount;
  });
  return { income: income, spending: spending, balance: income - spending };
};

/* Pengeluaran per kategori, diurutkan dari yang terbesar. */
DK.spendingByCategory = function (transactions) {
  var map = {};
  DK.CATEGORIES.forEach(function (c) { map[c.name] = 0; });
  transactions.forEach(function (t) {
    if (t.kind === "expense" && Object.prototype.hasOwnProperty.call(map, t.category)) {
      map[t.category] += t.amount;
    }
  });
  return DK.CATEGORIES.map(function (c) {
    return { name: c.name, color: c.color, amount: map[c.name] };
  }).sort(function (a, b) { return b.amount - a.amount; });
};

/* Bulan berjalan untuk laporan: lima bulan riwayat ditambah November dari transaksi. */
DK.monthlySeries = function (state) {
  var t = DK.totals(state.transactions);
  var series = state.history.map(function (h) {
    return { month: h.month, income: h.income, spending: h.spending };
  });
  series.push({ month: "November 2026", income: t.income, spending: t.spending });
  return series;
};
