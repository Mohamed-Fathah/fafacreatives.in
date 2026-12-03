/* FAFA Billing — offline invoice app. All data stays on this device (localStorage). */
'use strict';

const KEY = 'fafa-billing-v1';
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = v => { const n = parseFloat(String(v).replace(/,/g, '')); return isFinite(n) ? n : 0; };
const r2 = n => Math.round((n + Number.EPSILON) * 100) / 100;
const money = (n, sym) => {
  sym = sym ?? DB.settings.currency ?? '₹';
  const neg = n < 0; n = Math.abs(r2(n));
  const s = n.toLocaleString('en-IN', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
  return (neg ? '-' : '') + sym + s;
};
const pad = n => String(n).padStart(2, '0');
const isoToday = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const fmtDate = iso => { if (!iso) return ''; const [y, m, d] = iso.split('-'); return `${+d} ${MONTHS[+m - 1]} ${y}`; };
const addDays = (iso, n) => { const d = new Date(iso + 'T00:00:00'); d.setDate(d.getDate() + n); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };

/* ---------------- data ---------------- */
const DEFAULT_SETTINGS = {
  bizName: 'FAFA CREATIVES',
  tagline: 'Creative Media & Branding Studio',
  owner: 'Mohammed Fathah',
  phone: '+91 93448 22012',
  email: 'fafacreatives.in@gmail.com',
  address: '',
  gstin: '',
  upi: '',
  payPhone: '+91 93448 22012',
  signature: '',
  bankName: '', accName: '', accNo: '', ifsc: '',
  prefix: 'FAFA',
  nextSeq: 10,
  currency: '₹',
  taxLabel: 'GST',
  defaultTax: 0,
  showQR: true,
  showWords: true,
  defaultDue: 'receipt',
  notes: '',
  thanks: 'Thank you for choosing FAFA CREATIVES.',
  thanksSub: 'We look forward to creating more together.',
  logo: ''
};

function seed() {
  // Public build: starts empty. Client data is never baked into the app files.
  return { settings: { ...DEFAULT_SETTINGS }, clients: [], services: [{ id: uid(), name: '2MIN REELS EDIT', rate: 1000 }], invoices: [] };
}

let DB;
function load() {
  try { DB = JSON.parse(localStorage.getItem(KEY)); } catch { DB = null; }
  if (!DB || !DB.settings) { DB = seed(); save(); }
  DB.settings = { ...DEFAULT_SETTINGS, ...DB.settings };
  DB.clients ||= []; DB.services ||= []; DB.invoices ||= [];
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(DB)); }
  catch (e) { alert('Could not save — storage may be full. Export a backup from Settings.'); }
}

/* ---------------- calculations ---------------- */
function calc(inv) {
  const sub = r2(inv.items.reduce((s, it) => s + num(it.qty) * num(it.rate), 0));
  const disc = r2(inv.discountType === 'pct' ? sub * num(inv.discount) / 100 : num(inv.discount));
  const taxable = r2(sub - disc);
  const tax = r2(taxable * num(inv.taxPct) / 100);
  const total = r2(taxable + tax);
  const paid = r2(num(inv.paid));
  const balance = r2(total - paid);
  return { sub, disc, taxable, tax, total, paid, balance };
}
function status(inv) {
  const t = calc(inv);
  if (t.total > 0 && t.balance <= 0) return 'paid';
  if (t.paid > 0) return 'partial';
  if (inv.dueType !== 'receipt' && inv.dueDate && inv.dueDate < isoToday()) return 'overdue';
  return 'unpaid';
}
const STATUS_LABEL = { paid: 'Paid', partial: 'Partly paid', unpaid: 'Unpaid', overdue: 'Overdue' };
const chip = st => `<span class="chip st-${st}">${STATUS_LABEL[st]}</span>`;

function dueText(inv) {
  if (inv.dueType === 'receipt') return 'Upon Receipt';
  return fmtDate(inv.dueDate);
}
function nextNumber(dateIso) {
  const s = DB.settings; const [y, m, d] = (dateIso || isoToday()).split('-');
  let seq = Math.max(1, Math.floor(num(s.nextSeq)) || 1), n;
  do { n = `${s.prefix}-${d}-${m}-${y}-${pad(seq)}`; seq++; } while (DB.invoices.some(i => i.number === n));
  return n;
}
function bumpSeq(number) {
  const m = /-(\d+)$/.exec(number || '');
  if (m) DB.settings.nextSeq = Math.max(num(DB.settings.nextSeq), +m[1] + 1);
}

/* Indian-system amount in words */
function words(n) {
  const a = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  const b = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
  const two = x => x < 20 ? a[x] : b[Math.floor(x / 10)] + (x % 10 ? ' ' + a[x % 10] : '');
  const three = x => (x >= 100 ? a[Math.floor(x / 100)] + ' Hundred' + (x % 100 ? ' ' : '') : '') + (x % 100 ? two(x % 100) : '');
  n = Math.abs(r2(n)); let r = Math.floor(n); const p = Math.round((n - r) * 100);
  if (r === 0 && p === 0) return 'Zero Rupees Only';
  const parts = []; const cr = Math.floor(r / 1e7); r %= 1e7;
  const l = Math.floor(r / 1e5); r %= 1e5; const th = Math.floor(r / 1000); r %= 1000;
  if (cr) parts.push((cr > 999 ? words(cr).replace(/ Rupees.*$/, '') : three(cr)) + ' Crore');
  if (l) parts.push(two(l) + ' Lakh');
  if (th) parts.push(two(th) + ' Thousand');
  if (r) parts.push(three(r));
  let out = parts.length ? parts.join(' ') + ' Rupees' : '';
  if (p) out += (out ? ' and ' : '') + two(p) + ' Paise';
  return out + ' Only';
}

function upiLink(inv) {
  const s = DB.settings; const t = calc(inv);
  if (!s.upi) return '';
  const amt = t.balance > 0 ? t.balance.toFixed(2) : '';
  return `upi://pay?pa=${encodeURIComponent(s.upi)}&pn=${encodeURIComponent(s.bizName)}${amt ? '&am=' + amt : ''}&cu=INR&tn=${encodeURIComponent('Invoice ' + inv.number)}`;
}
function qrDataUrl(text) {
  try { const q = qrcode(0, 'M'); q.addData(text); q.make(); return q.createDataURL(6, 2); } catch { return ''; }
}
const logoSrc = () => DB.settings.logo || 'icons/logo.png';

/* ---------------- invoice document ---------------- */
function invoiceHTML(inv) {
  const s = DB.settings, t = calc(inv), st = status(inv), c = inv.client || {};
  const sp = s.bizName.trim().split(/\s+/); const bn1 = sp.shift() || '', bn2 = sp.join(' ');
  const items = inv.items.filter(it => it.desc || num(it.rate));
  const rows = items.map((it, i) => `<tr>
    <td class="n">${pad(i + 1)}</td>
    <td class="d"><b>${esc(it.desc)}</b>${it.detail ? `<small>${esc(it.detail)}</small>` : ''}</td>
    <td class="c">${esc(num(it.qty))}</td>
    <td class="r rate">${money(num(it.rate))}</td>
    <td class="r amt">${money(num(it.qty) * num(it.rate))}</td></tr>`).join('');
  const showQR = s.showQR && s.upi && t.balance > 0;
  const bank = s.accNo ? `<br><b>Bank:</b> ${esc(s.bankName)}<br><b>A/c:</b> ${esc(s.accNo)}${s.accName ? ' (' + esc(s.accName) + ')' : ''}<br><b>IFSC:</b> ${esc(s.ifsc)}` : '';
  return `<div class="inv">
  <div class="inv-hd">
    <div class="inv-brand"><img src="${esc(logoSrc())}" alt=""><div>
      <div class="inv-bn">${esc(bn1)} <span>${esc(bn2)}</span></div>
      <div class="inv-tg">${esc(s.tagline)}</div></div></div>
    <div class="inv-ttl"><div class="w">INVOICE</div>${s.gstin ? `<div class="no">GSTIN: ${esc(s.gstin)}</div>` : ''}</div>
  </div>
  <div class="inv-bar"></div>
  <div class="inv-meta">
    <div><div class="k">Invoice No.</div><div class="v o">${esc(inv.number)}</div></div>
    <div><div class="k">Invoice Date</div><div class="v">${fmtDate(inv.date)}</div></div>
    <div><div class="k">Payment Due</div><div class="v">${dueText(inv)}</div></div>
    <div><div class="k">${t.paid > 0 ? 'Balance Due' : 'Amount Due'}</div><div class="v o">${money(Math.max(0, t.balance))}</div></div>
  </div>
  <div class="inv-parties">
    <div><div class="inv-lbl">From</div><div class="nm">${esc(s.owner)}</div><div class="sub">${esc(s.bizName)}</div>
      ${s.phone ? esc(s.phone) + '<br>' : ''}${s.email ? esc(s.email) + '<br>' : ''}${s.address ? `<span class="addr">${esc(s.address)}</span>` : ''}</div>
    <div class="to"><div class="inv-lbl">Billed To</div><div class="nm">${esc(c.name || '—')}</div>
      ${c.phone ? esc(c.phone) + '<br>' : ''}${c.email ? esc(c.email) + '<br>' : ''}${c.address ? `<span class="addr">${esc(c.address)}</span>` : ''}${c.gstin ? `<br>GSTIN: ${esc(c.gstin)}` : ''}</div>
  </div>
  <table class="inv-tbl"><thead><tr><th>#</th><th>Service Description</th><th class="c">Qty</th><th class="r">Rate</th><th class="r amt">Amount</th></tr></thead>
    <tbody>${rows || '<tr><td colspan="5" style="color:#aaa;text-align:center">No items yet</td></tr>'}</tbody></table>
  <div class="inv-low">
    <div>${st === 'paid' ? '<div class="inv-stamp paid">PAID</div>' : st === 'partial' ? '<div class="inv-stamp partial">PART PAID</div>' : ''}${s.showWords ? `<div class="inv-words"><div class="inv-lbl">Amount in words</div><div class="w">${words(t.total)}</div></div>` : ''}
      ${inv.notes ? `<div class="inv-notes"><div class="inv-lbl" style="margin-bottom:4px">Notes / Terms</div>${esc(inv.notes)}</div>` : ''}</div>
    <div class="inv-tot">
      ${t.disc || t.tax ? `<div><span>Subtotal</span><span>${money(t.sub)}</span></div>` : ''}
      ${t.disc ? `<div class="neg"><span>Discount${inv.discountType === 'pct' ? ` (${num(inv.discount)}%)` : ''}</span><span>-${money(t.disc)}</span></div>` : ''}
      ${t.tax ? `<div><span>${esc(s.taxLabel)} (${num(inv.taxPct)}%)</span><span>${money(t.tax)}</span></div>` : ''}
      <div class="gt"><span>TOTAL AMOUNT</span><span>${money(t.total)}</span></div>
      ${t.paid ? `<div><span>Amount Received</span><span>-${money(t.paid)}</span></div><div class="bal"><span>BALANCE DUE</span><span>${money(Math.max(0, t.balance))}</span></div>` : ''}
    </div>
  </div>
  <div class="inv-pay" style="${showQR ? '' : 'grid-template-columns:1fr 1fr'}">
    ${showQR ? `<div class="qr"><img src="${qrDataUrl(upiLink(inv))}" alt="UPI QR"><small>SCAN &amp; PAY ${money(t.balance)}</small></div>` : ''}
    <div><div class="inv-lbl">Payment Details</div><div class="pd">
      ${s.payPhone ? `<b>GPay / PhonePe:</b> ${esc(s.payPhone)}<br>` : ''}${s.upi ? `<b>UPI ID:</b> ${esc(s.upi)}<br>` : ''}${bank ? bank.replace(/^<br>/, '') + '<br>' : ''}<span class="pd-note">Please share the payment screenshot on WhatsApp.</span></div></div>
    <div class="ty"><b>${esc(s.thanks)}</b><span>${esc(s.thanksSub)}</span></div>
  </div>
  <div class="inv-sign">
    <div class="q"><div class="inv-lbl">Questions?</div>WhatsApp or call ${esc(s.phone)}${s.email ? `<br>${esc(s.email)}` : ''}</div>
    <div class="sg">${s.signature ? `<img src="${esc(s.signature)}" alt="">` : '<div class="blank"></div>'}<div class="ln"></div><b>For ${esc(s.bizName)}</b><span>Authorised Signatory</span></div>
  </div>
  <div class="inv-sp"></div>
  <div class="inv-ft"><b>${esc(s.bizName)}</b> &nbsp;|&nbsp; ${esc(s.phone)} &nbsp;|&nbsp; ${esc(s.email)}</div>
</div>`;
}

/* fit the 794px page into its container */
function fitPreview(wrap) {
  const sc = $('.pv-scale', wrap); if (!sc) return;
  const w = wrap.clientWidth - 24; if (w <= 0) return; const k = Math.min(1, w / 794);
  sc.style.transform = `scale(${k})`;
  const inv = $('.inv', sc);
  sc.style.width = '794px';
  wrap.style.height = (inv.offsetHeight * k + 24) + 'px';
}
window.addEventListener('resize', () => $$('.pv-wrap').forEach(fitPreview));

/* ---------------- PDF / print / share ---------------- */
function pdfName(inv) { return `${inv.number}${inv.client?.name ? ' - ' + inv.client.name.replace(/[\\/:*?"<>|]/g, '') : ''}.pdf`; }
async function makePdfBlob(inv) {
  if (!window.html2canvas || !window.jspdf) { await new Promise(r => setTimeout(r, 800)); if (!window.html2canvas || !window.jspdf) throw new Error('PDF engine not loaded'); }
  const area = $('#exportArea'); area.innerHTML = invoiceHTML(inv);
  const el = $('.inv', area);
  await Promise.all($$('img', el).map(img => img.complete ? 0 : new Promise(r => { img.onload = img.onerror = r; })));
  const sx = window.scrollX, sy = window.scrollY; window.scrollTo(0, 0);
  try {
    const canvas = await html2canvas(el, { scale: 2.5, backgroundColor: '#ffffff', windowWidth: 1200, scrollX: 0, scrollY: 0, logging: false });
    const W = 210, pageH = 297, H = canvas.height * W / canvas.width; // mm
    const pdf = new jspdf.jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait', compress: true });
    const img = canvas.toDataURL('image/jpeg', 0.95);
    // one A4 page normally; longer invoices continue on extra pages
    for (let y = 0, first = true; y < H - 0.5; y += pageH, first = false) { if (!first) pdf.addPage(); pdf.addImage(img, 'JPEG', 0, -y, W, H); }
    pdf.setProperties({ title: `Invoice ${inv.number}`, author: DB.settings.bizName });
    return pdf.output('blob');
  } finally { area.innerHTML = ''; window.scrollTo(sx, sy); }
}
async function downloadPdf(inv) {
  toast('Creating PDF…');
  try {
    const blob = await makePdfBlob(inv);
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = pdfName(inv);
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    toast('PDF downloaded');
  } catch (e) { toast('PDF failed: ' + e.message); }
}
async function sharePdf(inv) {
  toast('Preparing to share…');
  try {
    const blob = await makePdfBlob(inv);
    const file = new File([blob], pdfName(inv), { type: 'application/pdf' });
    const t = calc(inv);
    const text = `Invoice ${inv.number} from ${DB.settings.bizName}\nAmount due: ${money(Math.max(0, t.balance))}${DB.settings.upi ? `\nUPI: ${DB.settings.upi}` : ''}`;
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({ files: [file], title: `Invoice ${inv.number}`, text });
    } else { await downloadPdf(inv); toast('Sharing not supported here — PDF downloaded instead'); }
  } catch (e) { if (e.name !== 'AbortError') toast('Share failed: ' + e.message); }
}
function printInv(inv) {
  $('#printArea').innerHTML = invoiceHTML(inv);
  const imgs = $$('#printArea img');
  Promise.all(imgs.map(img => img.complete ? 0 : new Promise(r => { img.onload = img.onerror = r; }))).then(() => window.print());
}
function whatsapp(inv) {
  const t = calc(inv), s = DB.settings;
  const lines = [`Hi ${inv.client?.name || ''},`, ``, `Here is your invoice *${inv.number}* from *${s.bizName}*.`,
    ...inv.items.filter(i => i.desc).map(i => `• ${i.desc} — ${money(num(i.qty) * num(i.rate))}`),
    t.disc ? `Discount: -${money(t.disc)}` : '', `*Total: ${money(t.total)}*`, t.paid ? `Received: ${money(t.paid)}\n*Balance due: ${money(t.balance)}*` : '',
    s.upi ? `\nPay by UPI: ${s.upi}` : '', ``, s.thanks].filter(x => x !== '');
  const phone = (inv.client?.phone || '').replace(/\D/g, '');
  const to = phone.length === 10 ? '91' + phone : phone;
  window.open(`https://wa.me/${to}?text=${encodeURIComponent(lines.join('\n'))}`, '_blank');
}

/* ---------------- UI helpers ---------------- */
let toastT;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2600); }
function modal(html, onSubmit) {
  const d = $('#modal'), f = $('#modalForm'); f.innerHTML = html;
  f.onsubmit = e => { if (e.submitter?.value === 'cancel') return; e.preventDefault(); if (onSubmit(new FormData(f), f) !== false) d.close(); };
  d.showModal(); const first = $('input,select,textarea', f); first && first.focus();
}
const field = (label, name, val = '', type = 'text', extra = '') =>
  `<label class="f"><span>${label}</span>${type === 'textarea' ? `<textarea name="${name}" ${extra}>${esc(val)}</textarea>` : `<input type="${type}" name="${name}" value="${esc(val)}" ${extra}>`}</label>`;
const ICON = {
  pdf: '<svg viewBox="0 0 24 24"><path d="M12 3v12M7 10l5 5 5-5M5 21h14"/></svg>',
  share: '<svg viewBox="0 0 24 24"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg>',
  print: '<svg viewBox="0 0 24 24"><path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M6 14h12v8H6z"/></svg>',
  edit: '<svg viewBox="0 0 24 24"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>',
  copy: '<svg viewBox="0 0 24 24"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
  trash: '<svg viewBox="0 0 24 24"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/></svg>',
  wa: '<svg viewBox="0 0 24 24"><path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 21l2.1-5.4A8.4 8.4 0 1 1 21 11.5z"/></svg>',
  cash: '<svg viewBox="0 0 24 24"><rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/></svg>',
  plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>'
};

/* ---------------- router ---------------- */
const routes = { home: viewHome, invoices: viewInvoices, new: viewEditor, edit: viewEditor, invoice: viewInvoice, clients: viewClients, settings: viewSettings };
function route() {
  const [, name = 'home', arg] = location.hash.split('/');
  const fn = routes[name] || viewHome;
  $$('#nav a').forEach(a => a.classList.toggle('on', a.dataset.r === (name === 'edit' || name === 'invoice' ? 'invoices' : name)));
  const old = $('#view'); const v = old.cloneNode(false); old.replaceWith(v); window.scrollTo(0, 0);
  fn(v, arg ? decodeURIComponent(arg) : undefined);
}
window.addEventListener('hashchange', route);
const go = h => { location.hash = h; };

/* ---------------- Home ---------------- */
function viewHome(v) {
  const all = DB.invoices.map(i => ({ i, t: calc(i), st: status(i) }));
  const billed = all.reduce((s, x) => s + x.t.total, 0);
  const recv = all.reduce((s, x) => s + Math.min(x.t.paid, x.t.total), 0);
  const ym = isoToday().slice(0, 7);
  const month = all.filter(x => x.i.date.startsWith(ym)).reduce((s, x) => s + x.t.total, 0);
  const pending = all.filter(x => x.st !== 'paid');
  const recent = [...DB.invoices].sort((a, b) => (b.date + b.number).localeCompare(a.date + a.number)).slice(0, 6);
  v.innerHTML = `
  <div class="hero-new"><div><b style="font-size:17px">Create a new invoice</b><p>Next number: ${esc(nextNumber())}</p></div>
    <a class="btn btn-orange" href="#/new">${ICON.plus} New invoice</a></div>
  <div class="stats">
    <div class="stat hl"><div class="k">Pending</div><div class="v">${money(billed - recv)}</div><div class="small" style="color:#999">${pending.length} invoice${pending.length === 1 ? '' : 's'}</div></div>
    <div class="stat"><div class="k">This month</div><div class="v">${money(month)}</div></div>
    <div class="stat"><div class="k">Received</div><div class="v" style="color:var(--green)">${money(recv)}</div></div>
    <div class="stat"><div class="k">Total billed</div><div class="v">${money(billed)}</div><div class="small muted">${DB.invoices.length} invoices · ${DB.clients.length} clients</div></div>
  </div>
  <div class="page-head"><h2 style="margin:0">Recent invoices</h2><a href="#/invoices" class="btn btn-sm">View all</a></div>
  ${invList(recent)}`;
}
function invList(list) {
  if (!list.length) return `<div class="list"><div class="empty">No invoices yet.<br><br><a class="btn btn-orange" href="#/new">Create your first invoice</a></div></div>`;
  return `<div class="list">${list.map(i => {
    const t = calc(i), st = status(i);
    return `<a class="li" href="#/invoice/${i.id}"><div class="avatar">${esc((i.client?.name || '?')[0].toUpperCase())}</div>
      <div class="main"><div class="t">${esc(i.client?.name || 'No client')}</div><div class="s">${esc(i.number)} · ${fmtDate(i.date)}</div></div>
      <div class="amt">${money(t.total)}<br>${chip(st)}</div></a>`;
  }).join('')}</div>`;
}

/* ---------------- Invoices list ---------------- */
let invFilter = 'all', invQuery = '';
function viewInvoices(v) {
  v.innerHTML = `<div class="page-head"><h1>Invoices</h1><a class="btn btn-orange" href="#/new">${ICON.plus} New</a></div>
  <div class="filters"><input type="search" id="q" placeholder="Search client, number or service…" value="${esc(invQuery)}">
    <div class="seg" id="seg">${['all', 'unpaid', 'partial', 'overdue', 'paid'].map(k => `<button data-k="${k}" class="${invFilter === k ? 'on' : ''}">${k === 'all' ? 'All' : STATUS_LABEL[k]}</button>`).join('')}</div></div>
  <div id="ilist"></div><p class="small muted" id="isum"></p>`;
  const draw = () => {
    const q = invQuery.toLowerCase();
    const list = DB.invoices.filter(i => (invFilter === 'all' || status(i) === invFilter) &&
      (!q || [i.number, i.client?.name, i.client?.phone, ...i.items.map(x => x.desc)].join(' ').toLowerCase().includes(q)))
      .sort((a, b) => (b.date + b.number).localeCompare(a.date + a.number));
    $('#ilist').innerHTML = invList(list);
    const tot = list.reduce((s, i) => s + calc(i).total, 0), bal = list.reduce((s, i) => s + Math.max(0, calc(i).balance), 0);
    $('#isum').textContent = `${list.length} invoice(s) · Total ${money(tot)} · Outstanding ${money(bal)}`;
  };
  $('#q').oninput = e => { invQuery = e.target.value; draw(); };
  $('#seg').onclick = e => { const k = e.target.dataset.k; if (!k) return; invFilter = k; $$('#seg button').forEach(b => b.classList.toggle('on', b.dataset.k === k)); draw(); };
  draw();
}

/* ---------------- Editor ---------------- */
function blankInvoice() {
  const s = DB.settings, d = isoToday();
  return { id: uid(), number: nextNumber(d), date: d, dueType: s.defaultDue, dueDate: d, clientId: '', client: { name: '', phone: '', email: '', address: '', gstin: '' },
    items: [{ desc: '', detail: '', qty: 1, rate: '' }], discountType: 'flat', discount: '', taxPct: s.defaultTax || '', paid: '', payments: [], notes: s.notes, createdAt: Date.now() };
}
function viewEditor(v, arg) {
  const editing = location.hash.startsWith('#/edit');
  let inv;
  if (editing) { const src = DB.invoices.find(i => i.id === arg); if (!src) return go('#/invoices'); inv = structuredClone(src); }
  else {
    inv = blankInvoice();
    if (arg && arg.startsWith('dup:')) { const src = DB.invoices.find(i => i.id === arg.slice(4)); if (src) Object.assign(inv, { clientId: src.clientId, client: { ...src.client }, items: structuredClone(src.items), discountType: src.discountType, discount: src.discount, taxPct: src.taxPct, notes: src.notes }); }
    if (arg && arg.startsWith('client:')) { const c = DB.clients.find(c => c.id === arg.slice(7)); if (c) { inv.clientId = c.id; inv.client = { ...c }; } }
  }
  const s = DB.settings;
  const dueOpts = [['receipt', 'Upon receipt'], ['7', 'In 7 days'], ['15', 'In 15 days'], ['30', 'In 30 days'], ['custom', 'Pick a date']];
  v.innerHTML = `
  <div class="page-head"><h1>${editing ? 'Edit invoice' : 'New invoice'}</h1>
    <div class="btns"><a class="btn btn-ghost" href="${editing ? '#/invoice/' + inv.id : '#/home'}">Cancel</a></div></div>
  <div class="ed-tabs seg"><button class="on" data-t="form" style="flex:1">Edit</button><button data-t="preview" style="flex:1">Preview</button></div>
  <div class="editor">
   <div class="ed-form">
    <div class="card"><h2><span class="tag">Step 1</span>Invoice details</h2>
      <div class="grid2">
        <label class="f"><span>Invoice number</span><input type="text" id="e-number" value="${esc(inv.number)}"></label>
        <label class="f"><span>Invoice date</span><input type="date" id="e-date" value="${inv.date}"></label>
        <label class="f"><span>Payment due</span><select id="e-due">${dueOpts.map(([k, l]) => `<option value="${k}">${l}</option>`).join('')}</select></label>
        <label class="f" id="e-duedate-w"><span>Due date</span><input type="date" id="e-duedate" value="${inv.dueDate || inv.date}"></label>
      </div></div>

    <div class="card"><h2><span class="tag">Step 2</span>Bill to</h2>
      <label class="f"><span>Choose saved client</span><select id="e-client"><option value="">+ New client (type below)</option>
        ${DB.clients.map(c => `<option value="${c.id}">${esc(c.name)}${c.phone ? ' · ' + esc(c.phone) : ''}</option>`).join('')}</select></label>
      <div class="grid2" style="margin-top:10px">
        <label class="f"><span>Client / company name *</span><input type="text" id="c-name" value="${esc(inv.client.name)}"></label>
        <label class="f"><span>Phone</span><input type="tel" id="c-phone" value="${esc(inv.client.phone)}"></label>
        <label class="f"><span>Email</span><input type="email" id="c-email" value="${esc(inv.client.email)}"></label>
        <label class="f"><span>GSTIN (optional)</span><input type="text" id="c-gstin" value="${esc(inv.client.gstin)}"></label>
      </div>
      <label class="f" style="margin-top:10px"><span>Address</span><textarea id="c-address" rows="3">${esc(inv.client.address)}</textarea></label>
      <label class="chk" id="c-save-w"><input type="checkbox" id="c-save" checked> Save this client for next time</label>
    </div>

    <div class="card"><h2><span class="tag">Step 3</span>Services</h2>
      <div class="items" id="items"></div>
      <div class="btns" style="margin-top:10px"><button type="button" class="btn btn-sm" id="addItem">${ICON.plus} Add item</button></div>
      ${DB.services.length ? `<div class="quick" id="quick"><span class="small muted" style="align-self:center">Quick add:</span>${DB.services.map(x => `<button type="button" data-id="${x.id}">${esc(x.name)} · ${money(x.rate)}</button>`).join('')}</div>` : ''}
      <datalist id="svcList">${DB.services.map(x => `<option value="${esc(x.name)}">`).join('')}</datalist>
    </div>

    <div class="card"><h2><span class="tag">Step 4</span>Discount, tax &amp; payment</h2>
      <div class="grid2">
        <label class="f"><span>Discount</span><div class="disc"><input type="number" inputmode="decimal" id="e-disc" value="${esc(inv.discount)}" placeholder="0"><select id="e-disctype"><option value="flat">${esc(s.currency)}</option><option value="pct">%</option></select></div></label>
        <label class="f"><span>${esc(s.taxLabel)} %</span><input type="number" inputmode="decimal" id="e-tax" value="${esc(inv.taxPct)}" placeholder="0"></label>
        <label class="f"><span>Advance / amount already received</span><input type="number" inputmode="decimal" id="e-paid" value="${esc(inv.paid)}" placeholder="0"></label>
      </div>
      <label class="f" style="margin-top:10px"><span>Notes / terms (shown on invoice)</span><textarea id="e-notes" rows="3" placeholder="e.g. 2 free revisions included. Raw files not included.">${esc(inv.notes)}</textarea></label>
      <div class="sumbox" id="sumbox"></div>
    </div>
   </div>
   <div class="ed-preview"><div class="pv-wrap" id="pv"><div class="pv-scale"></div></div></div>
  </div>
  <div class="savebar"><div class="tot">Total<b id="sb-total"></b></div>
    <div class="btns"><button class="btn" id="saveOnly">Save</button><button class="btn btn-orange" id="savePdf">${ICON.pdf} Save &amp; PDF</button></div></div>`;

  $('#e-due').value = inv.dueType; $('#e-disctype').value = inv.discountType; $('#e-client').value = inv.clientId || '';
  let lastDateForNumber = inv.date;

  const drawItems = () => {
    $('#items').innerHTML = inv.items.map((it, i) => `<div class="item" data-i="${i}">
      <div class="desc"><input type="text" list="svcList" data-k="desc" placeholder="Service (e.g. Reel edit)" value="${esc(it.desc)}">
        <input type="text" data-k="detail" placeholder="Details (optional)" value="${esc(it.detail)}"></div>
      <button type="button" class="btn btn-icon btn-ghost btn-danger del" title="Remove">${ICON.trash}</button>
      <label class="f"><span>Qty</span><input type="number" inputmode="decimal" data-k="qty" value="${esc(it.qty)}"></label>
      <label class="f"><span>Rate</span><input type="number" inputmode="decimal" data-k="rate" value="${esc(it.rate)}" placeholder="0"></label>
      <div class="amt">${money(num(it.qty) * num(it.rate))}</div></div>`).join('');
  };
  const readForm = () => {
    inv.number = $('#e-number').value.trim(); inv.date = $('#e-date').value || isoToday();
    inv.dueType = $('#e-due').value;
    if (inv.dueType === 'receipt') inv.dueDate = inv.date;
    else if (inv.dueType === 'custom') inv.dueDate = $('#e-duedate').value || inv.date;
    else { inv.dueDate = addDays(inv.date, +inv.dueType); $('#e-duedate').value = inv.dueDate; }
    $('#e-duedate-w').style.display = inv.dueType === 'receipt' ? 'none' : '';
    $('#e-duedate').disabled = inv.dueType !== 'custom';
    inv.client = { name: $('#c-name').value.trim(), phone: $('#c-phone').value.trim(), email: $('#c-email').value.trim(), gstin: $('#c-gstin').value.trim(), address: $('#c-address').value.trim() };
    inv.discount = $('#e-disc').value; inv.discountType = $('#e-disctype').value; inv.taxPct = $('#e-tax').value; inv.paid = $('#e-paid').value; inv.notes = $('#e-notes').value;
    $('#c-save-w').style.display = inv.clientId ? 'none' : '';
  };
  let raf;
  const refresh = () => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      const t = calc(inv);
      $('#sumbox').innerHTML = `<div><span>Subtotal</span><span>${money(t.sub)}</span></div>
        ${t.disc ? `<div><span>Discount</span><span>-${money(t.disc)}</span></div>` : ''}
        ${t.tax ? `<div><span>${esc(s.taxLabel)}</span><span>${money(t.tax)}</span></div>` : ''}
        <div class="gt"><span>Total</span><span>${money(t.total)}</span></div>
        ${t.paid ? `<div><span>Received</span><span>-${money(t.paid)}</span></div><div><b>Balance due</b><b>${money(t.balance)}</b></div>` : ''}`;
      $('#sb-total').textContent = money(t.total);
      $$('#items .item').forEach((el, i) => { const it = inv.items[i]; if (it) $('.amt', el).textContent = money(num(it.qty) * num(it.rate)); });
      const pv = $('#pv'); $('.pv-scale', pv).innerHTML = invoiceHTML(inv); fitPreview(pv);
    });
  };
  drawItems(); readForm(); refresh();

  v.addEventListener('input', e => {
    const itEl = e.target.closest('.item');
    if (itEl && e.target.dataset.k) {
      const it = inv.items[+itEl.dataset.i]; it[e.target.dataset.k] = e.target.value;
      if (e.target.dataset.k === 'desc') { const svc = DB.services.find(x => x.name.toLowerCase() === e.target.value.trim().toLowerCase()); if (svc && !num(it.rate)) { it.rate = svc.rate; $('[data-k=rate]', itEl).value = svc.rate; } }
    } else readForm();
    refresh();
  });
  v.addEventListener('change', e => {
    if (e.target.id === 'e-date' && $('#e-number').value === nextNumberFor(lastDateForNumber, inv)) {
      $('#e-number').value = nextNumberFor(e.target.value, inv); lastDateForNumber = e.target.value;
    }
    if (e.target.id === 'e-client') {
      const c = DB.clients.find(c => c.id === e.target.value); inv.clientId = c ? c.id : '';
      const cc = c || { name: '', phone: '', email: '', address: '', gstin: '' };
      $('#c-name').value = cc.name; $('#c-phone').value = cc.phone || ''; $('#c-email').value = cc.email || ''; $('#c-gstin').value = cc.gstin || ''; $('#c-address').value = cc.address || '';
    }
    readForm(); refresh();
  });
  $('#items').onclick = e => {
    const del = e.target.closest('.del'); if (!del) return;
    inv.items.splice(+del.closest('.item').dataset.i, 1); if (!inv.items.length) inv.items.push({ desc: '', detail: '', qty: 1, rate: '' });
    drawItems(); refresh();
  };
  $('#addItem').onclick = () => { inv.items.push({ desc: '', detail: '', qty: 1, rate: '' }); drawItems(); refresh(); $$('#items [data-k=desc]').pop().focus(); };
  $('#quick') && ($('#quick').onclick = e => {
    const svc = DB.services.find(x => x.id === e.target.dataset.id); if (!svc) return;
    const empty = inv.items.find(it => !it.desc && !num(it.rate));
    const row = { desc: svc.name, detail: '', qty: 1, rate: svc.rate };
    empty ? Object.assign(empty, row) : inv.items.push(row);
    drawItems(); refresh(); toast(`Added ${svc.name}`);
  });
  $('.ed-tabs').onclick = e => {
    const t = e.target.dataset.t; if (!t) return;
    $$('.ed-tabs button').forEach(b => b.classList.toggle('on', b.dataset.t === t));
    $('.ed-form').style.display = t === 'form' ? '' : 'none'; $('.ed-preview').style.display = t === 'preview' ? '' : 'none';
    if (t === 'preview') fitPreview($('#pv'));
  };
  if (window.innerWidth < 1100) $('.ed-preview').style.display = 'none';

  const doSave = () => {
    readForm();
    if (!inv.client.name) { toast('Please enter the client name'); $('#c-name').focus(); return null; }
    if (!inv.number) { toast('Please enter an invoice number'); return null; }
    if (DB.invoices.some(i => i.number === inv.number && i.id !== inv.id)) { toast('That invoice number already exists'); $('#e-number').focus(); return null; }
    inv.items = inv.items.filter(it => it.desc.trim() || num(it.rate));
    if (!inv.items.length) { toast('Add at least one service'); inv.items.push({ desc: '', detail: '', qty: 1, rate: '' }); drawItems(); return null; }
    inv.items.forEach(it => { it.qty = num(it.qty) || 1; it.rate = num(it.rate); });
    inv.discount = num(inv.discount); inv.taxPct = num(inv.taxPct); inv.paid = num(inv.paid);
    // client book
    if (inv.clientId) { const c = DB.clients.find(c => c.id === inv.clientId); if (c) Object.assign(c, inv.client); }
    else if ($('#c-save').checked) {
      const ex = DB.clients.find(c => c.name.toLowerCase() === inv.client.name.toLowerCase());
      if (ex) { Object.assign(ex, inv.client); inv.clientId = ex.id; } else { const c = { id: uid(), ...inv.client }; DB.clients.push(c); inv.clientId = c.id; }
    }
    // service catalogue: remember new services
    inv.items.forEach(it => { if (it.desc && !DB.services.some(x => x.name.toLowerCase() === it.desc.toLowerCase())) DB.services.push({ id: uid(), name: it.desc, rate: it.rate }); });
    inv.updatedAt = Date.now();
    const idx = DB.invoices.findIndex(i => i.id === inv.id);
    if (idx >= 0) DB.invoices[idx] = inv; else DB.invoices.push(inv);
    bumpSeq(inv.number); save(); return inv;
  };
  $('#saveOnly').onclick = () => { const r = doSave(); if (r) { toast('Invoice saved'); go('#/invoice/' + r.id); } };
  $('#savePdf').onclick = async () => { const r = doSave(); if (r) { go('#/invoice/' + r.id); await downloadPdf(r); } };
}
function nextNumberFor(dateIso, inv) {
  const others = DB.invoices.filter(i => i.id !== inv.id);
  const s = DB.settings; const [y, m, d] = dateIso.split('-'); let seq = Math.max(1, Math.floor(num(s.nextSeq)) || 1), n;
  do { n = `${s.prefix}-${d}-${m}-${y}-${pad(seq)}`; seq++; } while (others.some(i => i.number === n));
  return n;
}

/* ---------------- Invoice view ---------------- */
function viewInvoice(v, id) {
  const inv = DB.invoices.find(i => i.id === id); if (!inv) return go('#/invoices');
  const t = calc(inv), st = status(inv);
  v.innerHTML = `<div class="page-head"><div><h1 style="margin-bottom:4px">${esc(inv.number)}</h1><div>${chip(st)} <span class="muted small">· ${esc(inv.client?.name || '')}</span></div></div>
    <a class="btn btn-ghost" href="#/invoices">← All invoices</a></div>
  <div class="vi-actions">
    <button class="btn btn-orange" id="a-pdf">${ICON.pdf} Download PDF</button>
    <button class="btn btn-dark" id="a-share">${ICON.share} Share PDF</button>
    <button class="btn" id="a-wa">${ICON.wa} WhatsApp</button>
    <button class="btn" id="a-print">${ICON.print} Print</button>
    <a class="btn" href="#/edit/${inv.id}">${ICON.edit} Edit</a>
    <a class="btn" href="#/new/dup:${inv.id}">${ICON.copy} Duplicate</a>
  </div>
  <div class="vi-layout">
    <div class="pv-wrap" id="pv"><div class="pv-scale">${invoiceHTML(inv)}</div></div>
    <div>
      <div class="card"><h2>Payment</h2>
        <div class="sumbox" style="margin:0 0 12px"><div><span>Total</span><span>${money(t.total)}</span></div><div><span>Received</span><span>${money(t.paid)}</span></div><div class="gt"><span>Balance</span><span>${money(Math.max(0, t.balance))}</span></div></div>
        ${st !== 'paid' ? `<div class="btns"><button class="btn btn-green" id="a-paid" style="flex:1">Mark fully paid</button><button class="btn" id="a-part" style="flex:1">${ICON.cash} Record payment</button></div>` :
          `<button class="btn" id="a-unpaid" style="width:100%">Mark as unpaid</button>`}
        ${(inv.payments || []).length ? `<div class="list pay-log" style="margin-top:12px">${inv.payments.map(p => `<div class="li"><div class="main"><div class="t">${money(p.amount)}</div><div class="s">${fmtDate(p.date)}${p.mode ? ' · ' + esc(p.mode) : ''}</div></div></div>`).join('')}</div>` : ''}
      </div>
      <div class="card"><h2>Client</h2><b>${esc(inv.client?.name)}</b><div class="small muted" style="white-space:pre-line;margin-top:4px">${esc([inv.client?.phone, inv.client?.email, inv.client?.address].filter(Boolean).join('\n'))}</div>
        ${inv.clientId ? `<a class="btn btn-sm" style="margin-top:10px" href="#/new/client:${inv.clientId}">${ICON.plus} New invoice for this client</a>` : ''}</div>
      <button class="btn btn-ghost btn-danger" id="a-del">${ICON.trash} Delete invoice</button>
    </div>
  </div>`;
  fitPreview($('#pv'));
  $('#a-pdf').onclick = () => downloadPdf(inv);
  $('#a-share').onclick = () => sharePdf(inv);
  $('#a-wa').onclick = () => whatsapp(inv);
  $('#a-print').onclick = () => printInv(inv);
  const pay = (amount, date, mode) => { inv.payments = inv.payments || []; inv.payments.push({ amount: r2(amount), date, mode }); inv.paid = r2(num(inv.paid) + amount); inv.updatedAt = Date.now(); save(); route(); };
  $('#a-paid') && ($('#a-paid').onclick = () => { pay(t.balance, isoToday(), 'UPI'); toast('Marked as paid'); });
  $('#a-part') && ($('#a-part').onclick = () => modal(`<h2>Record payment</h2>
      ${field('Amount received', 'amount', t.balance, 'number', 'inputmode="decimal" step="any" required')}
      ${field('Date', 'date', isoToday(), 'date')}
      <label class="f"><span>Mode</span><select name="mode"><option>UPI</option><option>Cash</option><option>Bank transfer</option><option>Cheque</option><option>Other</option></select></label>
      <div class="mf-btns"><button class="btn" value="cancel" formnovalidate>Cancel</button><button class="btn btn-orange">Save payment</button></div>`,
    fd => { const a = num(fd.get('amount')); if (a <= 0) return false; pay(a, fd.get('date') || isoToday(), fd.get('mode')); toast('Payment recorded'); }));
  $('#a-unpaid') && ($('#a-unpaid').onclick = () => { if (!confirm('Clear all recorded payments for this invoice?')) return; inv.paid = 0; inv.payments = []; save(); route(); });
  $('#a-del').onclick = () => { if (!confirm(`Delete invoice ${inv.number}? This cannot be undone.`)) return; DB.invoices = DB.invoices.filter(i => i.id !== inv.id); save(); toast('Invoice deleted'); go('#/invoices'); };
}

/* ---------------- Clients ---------------- */
function clientForm(c = {}) {
  return `<h2>${c.id ? 'Edit client' : 'Add client'}</h2>
    ${field('Name / company *', 'name', c.name, 'text', 'required')}
    <div class="grid2">${field('Phone', 'phone', c.phone, 'tel')}${field('Email', 'email', c.email, 'email')}</div>
    ${field('Address', 'address', c.address, 'textarea', 'rows="3"')}
    ${field('GSTIN (optional)', 'gstin', c.gstin)}
    <div class="mf-btns"><button class="btn" value="cancel" formnovalidate>Cancel</button><button class="btn btn-orange">Save client</button></div>`;
}
function viewClients(v) {
  const draw = (q = '') => {
    const list = DB.clients.filter(c => !q || [c.name, c.phone, c.email].join(' ').toLowerCase().includes(q.toLowerCase())).sort((a, b) => a.name.localeCompare(b.name));
    $('#clist').innerHTML = list.length ? `<div class="list">${list.map(c => {
      const invs = DB.invoices.filter(i => i.clientId === c.id);
      const tot = invs.reduce((s, i) => s + calc(i).total, 0), due = invs.reduce((s, i) => s + Math.max(0, calc(i).balance), 0);
      return `<div class="li" data-id="${c.id}"><div class="avatar">${esc(c.name[0]?.toUpperCase() || '?')}</div>
        <div class="main"><div class="t">${esc(c.name)}</div><div class="s">${esc(c.phone || c.email || '')} · ${invs.length} invoice${invs.length === 1 ? '' : 's'} · ${money(tot)}${due > 0 ? ` · <span style="color:var(--red)">${money(due)} due</span>` : ''}</div></div>
        <div class="btns"><a class="btn btn-sm btn-orange" href="#/new/client:${c.id}" title="New invoice">${ICON.plus}<span class="hide-sm">Invoice</span></a>
        <button class="btn btn-sm btn-icon" data-act="edit" title="Edit">${ICON.edit}</button><button class="btn btn-sm btn-icon btn-danger" data-act="del" title="Delete">${ICON.trash}</button></div></div>`;
    }).join('')}</div>` : `<div class="list"><div class="empty">No clients yet.</div></div>`;
  };
  v.innerHTML = `<div class="page-head"><h1>Clients</h1><button class="btn btn-orange" id="addC">${ICON.plus} Add client</button></div>
    <div class="filters"><input type="search" id="cq" placeholder="Search clients…"></div><div id="clist"></div>`;
  draw();
  $('#cq').oninput = e => draw(e.target.value);
  const saveClient = (c) => fd => { const d = Object.fromEntries(fd); d.name = d.name.trim(); if (!d.name) return false;
    if (c.id) Object.assign(c, d); else DB.clients.push({ id: uid(), ...d }); save(); draw($('#cq').value); toast('Client saved'); };
  $('#addC').onclick = () => modal(clientForm(), saveClient({}));
  $('#clist').onclick = e => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const c = DB.clients.find(x => x.id === b.closest('.li').dataset.id);
    if (b.dataset.act === 'edit') modal(clientForm(c), saveClient(c));
    if (b.dataset.act === 'del' && confirm(`Delete client ${c.name}? Their past invoices are kept.`)) { DB.clients = DB.clients.filter(x => x !== c); save(); draw($('#cq').value); }
  };
}

/* ---------------- Settings ---------------- */
function viewSettings(v) {
  const s = DB.settings;
  const sf = (label, k, type = 'text', extra = '') => field(label, k, s[k], type, `data-s="${k}" ${extra}`);
  v.innerHTML = `<h1>Settings</h1>
  <div class="card"><h2><span class="tag">Business</span>Your details</h2>
    <div class="row" style="align-items:center;margin-bottom:12px"><div class="logo-prev" style="flex:none"><img id="logoImg" src="${esc(logoSrc())}" alt=""></div>
      <div class="btns" style="flex:1"><label class="btn btn-sm">Upload logo<input type="file" id="logoFile" accept="image/*" hidden></label>${s.logo ? '<button class="btn btn-sm btn-ghost" id="logoReset">Use default</button>' : ''}<span class="small muted" style="width:100%">Best: a white / light logo with transparent background (PNG).</span></div></div>
    <div class="row" style="align-items:center;margin-bottom:12px"><div class="logo-prev" style="flex:none;background:#fff;border:1px solid var(--line)">${s.signature ? `<img src="${esc(s.signature)}" alt="">` : '<span class="small muted">Sign</span>'}</div>
      <div class="btns" style="flex:1"><label class="btn btn-sm">Upload signature<input type="file" id="signFile" accept="image/*" hidden></label>${s.signature ? '<button class="btn btn-sm btn-ghost" id="signReset">Remove</button>' : ''}<span class="small muted" style="width:100%">Optional. Sign on white paper, take a photo and upload it. It appears above “Authorised Signatory”.</span></div></div>
    <div class="grid2">${sf('Business name', 'bizName')}${sf('Tagline', 'tagline')}${sf('Your name', 'owner')}${sf('Phone', 'phone', 'tel')}${sf('Email', 'email', 'email')}${sf('GSTIN (leave blank if none)', 'gstin')}</div>
    <div style="margin-top:10px">${sf('Business address (optional)', 'address', 'textarea', 'rows="2"')}</div>
  </div>
  <div class="card"><h2><span class="tag">Payments</span>How clients pay you</h2>
    <div class="grid2">${sf('GPay / PhonePe number (shown on invoice)', 'payPhone', 'tel')}${sf('UPI ID (optional)', 'upi')}${sf('Bank name (optional)', 'bankName')}${sf('Account holder (optional)', 'accName')}${sf('Account number (optional)', 'accNo')}${sf('IFSC (optional)', 'ifsc')}</div>
    <label class="chk"><input type="checkbox" data-s="showQR" ${s.showQR ? 'checked' : ''}> Show “Scan &amp; Pay” UPI QR code on invoices</label>
  </div>
  <div class="card"><h2><span class="tag">Invoice</span>Numbering &amp; defaults</h2>
    <div class="grid2">${sf('Number prefix', 'prefix')}${sf('Next running number', 'nextSeq', 'number', 'inputmode="numeric"')}
      ${sf('Currency symbol', 'currency')}${sf('Tax name', 'taxLabel')}${sf('Default tax %', 'defaultTax', 'number', 'inputmode="decimal"')}
      <label class="f"><span>Default payment due</span><select data-s="defaultDue"><option value="receipt">Upon receipt</option><option value="7">7 days</option><option value="15">15 days</option><option value="30">30 days</option></select></label></div>
    <p class="small muted">Format: ${esc(s.prefix)}-DD-MM-YYYY-NN → next is <b id="nxt">${esc(nextNumber())}</b></p>
    ${sf('Default notes / terms for new invoices', 'notes', 'textarea', 'rows="2"')}
    <div class="grid2" style="margin-top:10px">${sf('Thank-you line', 'thanks')}${sf('Thank-you sub line', 'thanksSub')}</div>
    <label class="chk"><input type="checkbox" data-s="showWords" ${s.showWords ? 'checked' : ''}> Show amount in words</label>
  </div>
  <div class="card"><h2><span class="tag">Catalogue</span>Saved services &amp; rates</h2>
    <p class="small muted" style="margin-top:-6px">These appear as one-tap “Quick add” buttons. New services you type in an invoice are saved here automatically.</p>
    <div id="svcs"></div><button class="btn btn-sm" id="addSvc">${ICON.plus} Add service</button>
  </div>
  <div class="card"><h2><span class="tag">Data</span>Backup &amp; restore</h2>
    <p class="small muted" style="margin-top:-6px">Your invoices are stored only on this device. Download a backup regularly, and use it to move data between phone and computer.</p>
    <div class="btns"><button class="btn btn-dark" id="exp">${ICON.pdf} Download backup</button><label class="btn">Restore from backup<input type="file" id="imp" accept=".json,application/json" hidden></label>
      <button class="btn btn-ghost btn-danger" id="wipe">Erase all data</button></div>
  </div>
  <p class="small muted" style="text-align:center">FAFA Billing · works offline · v1.0</p>`;
  $('[data-s=defaultDue]').value = s.defaultDue;

  v.addEventListener('input', e => {
    const k = e.target.dataset.s; if (!k) return;
    s[k] = e.target.type === 'checkbox' ? e.target.checked : (e.target.type === 'number' ? num(e.target.value) : e.target.value);
    save(); $('#nxt').textContent = nextNumber();
  });
  v.addEventListener('change', e => { const k = e.target.dataset.s; if (k && e.target.tagName === 'SELECT') { s[k] = e.target.value; save(); } });

  $('#logoFile').onchange = e => {
    const f = e.target.files[0]; if (!f) return;
    const img = new Image(); img.onload = () => {
      const k = Math.min(1, 400 / Math.max(img.width, img.height)); const c = document.createElement('canvas');
      c.width = img.width * k; c.height = img.height * k; c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      s.logo = c.toDataURL('image/png'); save(); route(); toast('Logo updated');
    }; img.src = URL.createObjectURL(f);
  };
  $('#signFile').onchange = e => {
    const f = e.target.files[0]; if (!f) return;
    const img = new Image(); img.onload = () => {
      const k = Math.min(1, 500 / img.width); const c = document.createElement('canvas');
      c.width = img.width * k; c.height = img.height * k; const g = c.getContext('2d'); g.drawImage(img, 0, 0, c.width, c.height);
      const d = g.getImageData(0, 0, c.width, c.height), p = d.data; // keep only the ink, drop the paper
      for (let i = 0; i < p.length; i += 4) { const l = (p[i] + p[i + 1] + p[i + 2]) / 3; p[i + 3] = Math.max(0, Math.min(255, (200 - l) * 2.5)); p[i] = p[i + 1] = p[i + 2] = 20; }
      g.putImageData(d, 0, 0); s.signature = c.toDataURL('image/png'); save(); route(); toast('Signature added');
    }; img.src = URL.createObjectURL(f);
  };
  $('#signReset') && ($('#signReset').onclick = () => { s.signature = ''; save(); route(); });
  $('#logoReset') && ($('#logoReset').onclick = () => { s.logo = ''; save(); route(); });

  const drawSvcs = () => {
    $('#svcs').innerHTML = DB.services.map(x => `<div class="svc-row" data-id="${x.id}"><input type="text" data-f="name" value="${esc(x.name)}"><input type="number" inputmode="decimal" data-f="rate" value="${esc(x.rate)}"><button class="btn btn-icon btn-ghost btn-danger" data-del>${ICON.trash}</button></div>`).join('') || '<p class="small muted">No saved services.</p>';
  };
  drawSvcs();
  $('#svcs').addEventListener('input', e => { const row = e.target.closest('.svc-row'); const x = DB.services.find(x => x.id === row.dataset.id); x[e.target.dataset.f] = e.target.dataset.f === 'rate' ? num(e.target.value) : e.target.value; save(); });
  $('#svcs').addEventListener('click', e => { if (!e.target.closest('[data-del]')) return; const id = e.target.closest('.svc-row').dataset.id; DB.services = DB.services.filter(x => x.id !== id); save(); drawSvcs(); });
  $('#addSvc').onclick = () => { DB.services.push({ id: uid(), name: '', rate: 0 }); save(); drawSvcs(); $$('#svcs [data-f=name]').pop().focus(); };

  $('#exp').onclick = () => {
    const blob = new Blob([JSON.stringify(DB, null, 1)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `fafa-billing-backup-${isoToday()}.json`; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 3000); toast('Backup downloaded');
  };
  $('#imp').onchange = async e => {
    const f = e.target.files[0]; if (!f) return;
    try { const d = JSON.parse(await f.text()); if (!d.settings || !Array.isArray(d.invoices)) throw new Error('Not a FAFA Billing backup');
      if (!confirm(`Restore backup with ${d.invoices.length} invoices and ${(d.clients || []).length} clients? This replaces the data on this device.`)) return;
      localStorage.setItem(KEY, JSON.stringify(d)); load(); toast('Backup restored'); route();
    } catch (err) { alert('Could not restore: ' + err.message); }
  };
  $('#wipe').onclick = () => { if (!confirm('Erase ALL invoices, clients and settings on this device? Download a backup first!')) return; if (!confirm('Are you absolutely sure?')) return; localStorage.removeItem(KEY); load(); route(); toast('All data erased'); };
}

/* ---------------- install / offline ---------------- */
let deferredPrompt;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredPrompt = e; $('#installBtn').hidden = false; });
$('#installBtn').onclick = async () => { if (!deferredPrompt) return; deferredPrompt.prompt(); await deferredPrompt.userChoice; deferredPrompt = null; $('#installBtn').hidden = true; };
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});

load(); route();
