// Hearth & Ledger — hand-rolled canvas charts. No chart library, no
// network: two small painters, one for the spending donut and one for the
// six-month income-against-spending bars.

// Draws a donut of {label, value, color} slices. The middle carries the
// total in small type, kept clear of the ring itself.
export function drawDonut(canvas, slices) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  const cx = w / 2;
  const cy = h / 2;
  const outer = Math.min(w, h) / 2 - 12;
  const inner = outer * 0.62;
  ctx.clearRect(0, 0, w, h);
  const total = slices.reduce((sum, s) => sum + s.value, 0);
  if (total <= 0) {
    ctx.fillStyle = '#8a8378';
    ctx.font = '15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Nothing spent yet', cx, cy);
    return;
  }
  let angle = -Math.PI / 2;
  for (const slice of slices) {
    const sweep = (slice.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, outer, angle, angle + sweep);
    ctx.closePath();
    ctx.fillStyle = slice.color;
    ctx.fill();
    angle += sweep;
  }
  // Punch the hole, then write the total inside it.
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath();
  ctx.arc(cx, cy, inner, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#143527';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Spent in Nov', cx, cy - 8);
  ctx.font = 'bold 19px Georgia, serif';
  ctx.fillText('$' + total.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }), cx, cy + 16);
}

// Grouped bars: green for income, terracotta for spending, one pair per
// month. Each spending bar carries its value above it, right-aligned to the
// bar's right edge, so the label never hides behind the income bar.
export function drawMonthBars(canvas, months) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  const padLeft = 56;
  const padBottom = 30;
  const padTop = 26;
  const plotW = w - padLeft - 16;
  const plotH = h - padTop - padBottom;
  ctx.clearRect(0, 0, w, h);
  const maxVal = Math.max(...months.flatMap((m) => [m.income, m.spending])) * 1.08;
  const scale = plotH / maxVal;
  const groupW = plotW / months.length;
  const barW = Math.min(30, groupW * 0.28);

  // Baseline and faint gridlines with dollar ticks.
  ctx.strokeStyle = '#d8cfba';
  ctx.fillStyle = '#8a8378';
  ctx.font = '11px system-ui, sans-serif';
  ctx.textAlign = 'right';
  for (let step = 0; step <= 4; step++) {
    const value = (maxVal / 1.08 / 4) * step;
    const y = padTop + plotH - value * scale;
    ctx.beginPath();
    ctx.moveTo(padLeft, y);
    ctx.lineTo(w - 16, y);
    ctx.stroke();
    ctx.fillText('$' + Math.round(value).toLocaleString('en-US'), padLeft - 8, y + 4);
  }

  months.forEach((m, i) => {
    const groupX = padLeft + i * groupW;
    const centre = groupX + groupW / 2;
    const incomeH = m.income * scale;
    const spendH = m.spending * scale;
    // Income bar, left of the pair.
    ctx.fillStyle = '#1e4d3b';
    ctx.fillRect(centre - barW - 3, padTop + plotH - incomeH, barW, incomeH);
    // Spending bar, right of the pair.
    ctx.fillStyle = '#c05f3c';
    ctx.fillRect(centre + 3, padTop + plotH - spendH, barW, spendH);
    // Value above the spending bar, right-aligned to its right edge.
    ctx.fillStyle = '#143527';
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('$' + m.spending.toLocaleString('en-US'), centre + 3 + barW, padTop + plotH - spendH - 6);
    // Month label under the pair.
    ctx.fillStyle = '#5c5546';
    ctx.font = '12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(m.month, centre, h - 10);
  });

  // Legend, top left, clear of the bars and the month labels.
  ctx.textAlign = 'left';
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillStyle = '#1e4d3b';
  ctx.fillRect(padLeft, 6, 10, 10);
  ctx.fillStyle = '#143527';
  ctx.fillText('Income', padLeft + 14, 15);
  ctx.fillStyle = '#c05f3c';
  ctx.fillRect(padLeft + 78, 6, 10, 10);
  ctx.fillStyle = '#143527';
  ctx.fillText('Spending', padLeft + 92, 15);
}
