/* DompetKeluarga — format angka rupiah dan tanggal, satu tempat saja. */

var DK = DK || {};

/* Rp 12.500.000 — tanpa desimal, pemisah ribuan titik, gaya Indonesia. */
DK.formatRupiah = function (amount) {
  var n = Math.round(amount);
  var negative = n < 0;
  var digits = String(Math.abs(n)).split("");
  var out = [];
  while (digits.length > 3) {
    out.unshift(digits.splice(digits.length - 3, 3).join(""));
  }
  out.unshift(digits.join(""));
  return (negative ? "-Rp " : "Rp ") + out.join(".");
};

/* Rp 12,5 jt — bentuk singkat untuk label grafik. */
DK.formatShort = function (amount) {
  if (amount >= 1000000) {
    var jt = amount / 1000000;
    var text = (Math.round(jt * 10) / 10).toString().replace(".", ",");
    return "Rp " + text + " jt";
  }
  if (amount >= 1000) return "Rp " + Math.round(amount / 1000) + " rb";
  return "Rp " + Math.round(amount);
};

/* "2026-11-05" -> "5 Nov 2026". */
DK.formatDate = function (iso) {
  var months = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
  var parts = iso.split("-");
  var day = parseInt(parts[2], 10);
  var month = months[parseInt(parts[1], 10) - 1];
  return day + " " + month + " " + parts[0];
};

/* Persen dengan satu desimal, koma sebagai pemisah: 44,6%. */
DK.formatPercent = function (ratio) {
  return (Math.round(ratio * 1000) / 10).toString().replace(".", ",") + "%";
};
