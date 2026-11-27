/* DompetKeluarga — grafik di atas <canvas>, digambar sendiri tanpa library.
   Semua fungsi menerima kanvas dan data, lalu menggambar dengan skala
   devicePixelRatio supaya tajam di layar ponsel. */

var DK = DK || {};

/* Siapkan kanvas: samakan ukuran piksel dengan ukuran tampilannya. */
DK.prepareCanvas = function (canvas) {
  var dpr = window.devicePixelRatio || 1;
  var width = canvas.clientWidth || canvas.width;
  var height = Math.round(width * (canvas.height / canvas.width));
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  var ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, width, height);
  return { ctx: ctx, width: width, height: height };
};

/* Diagram lingkaran: [{name, color, amount}]. Iris kosong diabaikan. */
DK.drawDonut = function (canvas, slices) {
  var box = DK.prepareCanvas(canvas);
  var ctx = box.ctx;
  var total = 0;
  slices.forEach(function (s) { total += s.amount; });
  if (total <= 0) {
    ctx.fillStyle = "#5f6f6a";
    ctx.font = "15px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Belum ada pengeluaran bulan ini.", box.width / 2, box.height / 2);
    return;
  }
  var cx = box.width / 2;
  var cy = box.height / 2;
  var outer = Math.min(box.width, box.height) / 2 - 12;
  var inner = outer * 0.58;
  var angle = -Math.PI / 2;
  slices.forEach(function (s) {
    if (s.amount <= 0) return;
    var sweep = (s.amount / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, outer, angle, angle + sweep);
    ctx.closePath();
    ctx.fillStyle = s.color;
    ctx.fill();
    angle += sweep;
  });
  ctx.globalCompositeOperation = "destination-out";
  ctx.beginPath();
  ctx.arc(cx, cy, inner, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = "source-over";
  ctx.fillStyle = "#0a3a34";
  ctx.font = "bold 19px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(DK.formatShort(total), cx, cy - 2);
  ctx.fillStyle = "#5f6f6a";
  ctx.font = "13px system-ui, sans-serif";
  ctx.fillText("total belanja", cx, cy + 18);
};

/* Diagram batang tegak: pemasukan vs pengeluaran per bulan.
   items: [{month, income, spending}]. */
DK.drawMonthBars = function (canvas, items) {
  var box = DK.prepareCanvas(canvas);
  var ctx = box.ctx;
  var padLeft = 52, padBottom = 26, padTop = 14, padRight = 8;
  var plotW = box.width - padLeft - padRight;
  var plotH = box.height - padTop - padBottom;
  var max = 0;
  items.forEach(function (it) {
    max = Math.max(max, it.income, it.spending);
  });
  max = Math.ceil(max / 5000000) * 5000000;
  ctx.font = "12px system-ui, sans-serif";
  ctx.fillStyle = "#5f6f6a";
  ctx.textAlign = "right";
  var steps = 4;
  for (var i = 0; i <= steps; i++) {
    var value = (max / steps) * i;
    var y = padTop + plotH - (plotH * i) / steps;
    ctx.fillText(DK.formatShort(value), padLeft - 8, y + 4);
    ctx.strokeStyle = "#e3ddd0";
    ctx.beginPath();
    ctx.moveTo(padLeft, y);
    ctx.lineTo(box.width - padRight, y);
    ctx.stroke();
  }
  var slot = plotW / items.length;
  var barW = Math.min(22, (slot - 18) / 2);
  items.forEach(function (it, idx) {
    var x0 = padLeft + slot * idx + (slot - barW * 2 - 6) / 2;
    var hIn = (it.income / max) * plotH;
    var hOut = (it.spending / max) * plotH;
    ctx.fillStyle = "#0e4f47";
    ctx.fillRect(x0, padTop + plotH - hIn, barW, hIn);
    ctx.fillStyle = "#e8a33d";
    ctx.fillRect(x0 + barW + 6, padTop + plotH - hOut, barW, hOut);
    ctx.fillStyle = "#22312e";
    ctx.textAlign = "center";
    var short = it.month.split(" ")[0].slice(0, 3);
    ctx.fillText(short, padLeft + slot * idx + slot / 2, box.height - 8);
  });
  ctx.textAlign = "left";
  ctx.fillStyle = "#0e4f47";
  ctx.fillRect(padLeft, 2, 12, 12);
  ctx.fillStyle = "#22312e";
  ctx.fillText("Pemasukan", padLeft + 17, 12);
  ctx.fillStyle = "#e8a33d";
  ctx.fillRect(padLeft + 108, 2, 12, 12);
  ctx.fillStyle = "#22312e";
  ctx.fillText("Pengeluaran", padLeft + 125, 12);
};

/* Diagram batang mendatar: pengeluaran per kategori, terbesar di atas.
   items: [{name, color, amount}] (sudah terurut). */
DK.drawCategoryBars = function (canvas, items) {
  var box = DK.prepareCanvas(canvas);
  var ctx = box.ctx;
  var padLeft = 132, padRight = 70, rowH = 34, padTop = 8;
  var max = 0;
  items.forEach(function (it) { max = Math.max(max, it.amount); });
  if (max <= 0) max = 1;
  ctx.font = "13px system-ui, sans-serif";
  items.forEach(function (it, idx) {
    var y = padTop + idx * rowH;
    ctx.fillStyle = "#22312e";
    ctx.textAlign = "right";
    ctx.fillText(it.name, padLeft - 10, y + 15);
    var barW = ((box.width - padLeft - padRight) * it.amount) / max;
    ctx.fillStyle = it.color;
    ctx.fillRect(padLeft, y, Math.max(barW, 2), 18);
    ctx.fillStyle = "#5f6f6a";
    ctx.textAlign = "left";
    ctx.fillText(DK.formatShort(it.amount), padLeft + Math.max(barW, 2) + 8, y + 15);
  });
};
