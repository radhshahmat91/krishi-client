'use client';

/** Optional feature: printable invoice (browser "Save as PDF"). */
export function downloadInvoice(order) {
  const rows = [
    ['Batch', order.batchTitle],
    ['Crop', order.cropName],
    ['Farm', order.farmName || '—'],
    ['Buyer', `${order.buyerName} (${order.buyerEmail})`],
    ['Delivery', `${order.deliveryAddress}, ${order.deliveryDistrict}`],
    ['Quantity', `${order.quantityKg} kg`],
    ['Price per kg', `BDT ${Number(order.pricePerKg).toLocaleString('en-IN')}`],
    ['Delivery charge', `BDT ${Number(order.deliveryCharge).toLocaleString('en-IN')}`],
    ['Total paid', `BDT ${Number(order.totalAmount).toLocaleString('en-IN')}`],
    ['Transaction ID', order.tranId],
    ['Order status', order.status],
    ['Payment status', order.paymentStatus],
    ['Harvest date', order.harvestDate ? new Date(order.harvestDate).toDateString() : '—'],
  ];
  const html = `<!doctype html><html><head><title>KrishiHaat Invoice ${order.tranId}</title>
    <style>body{font-family:Georgia,serif;color:#1b4332;max-width:640px;margin:40px auto;padding:0 20px}
    h1{margin:0} .sub{color:#52796f;margin:4px 0 24px} table{width:100%;border-collapse:collapse}
    td{padding:10px 8px;border-bottom:1px solid #d8e8d0} td:first-child{font-weight:bold;width:40%}
    .foot{margin-top:28px;color:#52796f;font-size:14px}</style></head><body>
    <h1>🌿 KrishiHaat</h1><p class="sub">Farm-to-Home Harvest Pre-Order — Invoice</p>
    <table>${rows.map(([k, v]) => `<tr><td>${k}</td><td>${v}</td></tr>`).join('')}</table>
    <p class="foot">Thank you for buying directly from the farmer. This invoice was generated on ${new Date().toLocaleString()}.</p>
    <script>window.onload=()=>window.print()</script></body></html>`;
  const win = window.open('', '_blank');
  if (!win) return false;
  win.document.write(html);
  win.document.close();
  return true;
}
