// app.js — Base limpia para MSCONFIG (GitHub Pages + Firestore msconfig-db)
const STORAGE_KEY = 'msconfig_state_v1';
const LOCKOUT_KEY = 'msconfig_lockout_v1';
const MAX_FAILED_ATTEMPTS = 3;
const LOCKOUT_MS = 10 * 60 * 1000;

const defaultState = {
  business: {
    name: 'MSCONFIG',
    location: 'Zona Sitraluz, Trinidad - Beni, Bolivia',
    quotePrefix: 'COT-',
    salePrefix: 'NV-',
    nextQuoteSeq: 1,
    nextSaleSeq: 1
  },
  users: [],
  sessionUser: null,
  clients: [],
  products: [],
  quotes: [],
  sales: [],
  cashMovements: [],
  updatedAt: null
};

let appState = null;

function createDefaultState() {
  return JSON.parse(JSON.stringify(defaultState));
}

function syncClientsFromHistory(state) {
  const map = new Map();
  for (const c of state.clients || []) {
    if (c?.name) map.set(c.name.trim().toLowerCase(), c);
  }
  for (const item of [...(state.quotes || []), ...(state.sales || [])]) {
    const name = item?.clientName?.trim();
    if (!name) continue;
    const key = name.toLowerCase();
    if (!map.has(key)) {
      map.set(key, {
        name,
        nitCi: item.clientNit || '',
        phone: item.clientPhone || ''
      });
    }
  }
  state.clients = Array.from(map.values());
}

function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      appState = createDefaultState();
      return appState;
    }
    const parsed = JSON.parse(raw);
    appState = { ...createDefaultState(), ...parsed };
    syncClientsFromHistory(appState);
    return appState;
  } catch (err) {
    console.error('Error al leer localStorage:', err);
    appState = createDefaultState();
    return appState;
  }
}

function saveData(options = { syncCloud: true }) {
  appState.updatedAt = new Date().toISOString();
  syncClientsFromHistory(appState);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));

  if (options.syncCloud && typeof window.msconfigCloudSave === 'function') {
    window.msconfigCloudSave(appState).catch((err) => {
      console.warn('Sincronización Firestore pendiente:', err);
    });
  }
}

function formatCorrelative(prefix, seq) {
  return `${prefix}${String(seq).padStart(4, '0')}`;
}

function applySaleStock(saleItems, reverse = false) {
  const factor = reverse ? 1 : -1;
  for (const line of saleItems) {
    const prod = appState.products.find((p) => p.id === line.productId);
    if (!prod) continue;
    const qty = Number(line.qty) || 0;
    prod.stock = Math.max(0, (Number(prod.stock) || 0) + qty * factor);
  }
}

function canAttemptLogin() {
  const raw = sessionStorage.getItem(LOCKOUT_KEY);
  if (!raw) return { allowed: true, remainingMs: 0 };
  const info = JSON.parse(raw);
  const remainingMs = (info.lockedUntil || 0) - Date.now();
  if (remainingMs > 0) return { allowed: false, remainingMs };
  sessionStorage.removeItem(LOCKOUT_KEY);
  return { allowed: true, remainingMs: 0 };
}

function recordFailedLogin() {
  const raw = sessionStorage.getItem(LOCKOUT_KEY);
  const info = raw ? JSON.parse(raw) : { attempts: 0, lockedUntil: 0 };
  info.attempts += 1;
  if (info.attempts >= MAX_FAILED_ATTEMPTS) {
    info.lockedUntil = Date.now() + LOCKOUT_MS;
    info.attempts = 0;
  }
  sessionStorage.setItem(LOCKOUT_KEY, JSON.stringify(info));
}

function downloadJsonBackup(filename = 'database_seed.json') {
  const blob = new Blob([JSON.stringify(appState, null, 2)], {
    type: 'application/json;charset=utf-8'
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

async function downloadRepoAsset(path) {
  const targetUrl = new URL(path, document.baseURI).href;
  const res = await fetch(targetUrl, { cache: 'no-store' });
  if (!res.ok) throw new Error(`HTTP ${res.status} al descargar ${path}`);
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = path.split('/').pop();
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
function convertQuoteToSale(quoteId, paymentInfo = {}) {
  const quote = appState.quotes.find((q) => q.id === quoteId);
  if (!quote) {
    throw new Error('Cotización no encontrada.');
  }
  if (quote.status === 'converted' || quote.convertedSaleId) {
    throw new Error(`Esta cotización ya fue convertida (${quote.convertedSaleNumber || 'NV'}).`);
  }

  const saleNumber = formatCorrelative(
    appState.business.salePrefix || 'NV-',
    appState.business.nextSaleSeq || 1
  );

  const items = (quote.items || []).map((line) => ({
    productId: line.productId,
    detail: line.detail,
    brand: line.brand || '',
    model: line.model || '',
    color: line.color || '',
    unit: line.unit || 'UND',
    qty: Number(line.qty) || 0,
    unitPrice: Number(line.unitPrice) || 0,
    subtotal: (Number(line.qty) || 0) * (Number(line.unitPrice) || 0),
    availability: line.availability || 'in_stock',
    deliveryStatus: line.availability === 'on_order' ? (line.deliveryStatus || 'pending') : 'delivered'
  }));

  const total = items.reduce((sum, item) => sum + item.subtotal, 0);
  const paymentMethod = paymentInfo.paymentMethod || 'qr'; // 'qr' | 'transfer' | 'cash' | 'credit'
  const isCredit = paymentMethod === 'credit';

  const sale = {
    id: `sale_${Date.now()}`,
    number: saleNumber,
    sourceQuoteId: quote.id,
    sourceQuoteNumber: quote.number,
    date: new Date().toISOString(),
    clientName: quote.clientName || '',
    clientNit: quote.clientNit || '',
    clientPhone: quote.clientPhone || '',
    items,
    total,
    paymentMethod,
    paymentRef: paymentInfo.paymentRef || '',
    status: isCredit ? 'pending_credit' : 'paid',
    balanceDue: isCredit ? total : 0,
    cancelled: false
  };

  // Descontar stock solo de lo que está en stock (o según tu regla de inventario)
  const stockLines = items.filter((item) => item.availability !== 'on_order');
  applySaleStock(stockLines, false);

  appState.sales.unshift(sale);
  appState.business.nextSaleSeq = (Number(appState.business.nextSaleSeq) || 1) + 1;

  quote.status = 'converted';
  quote.convertedSaleId = sale.id;
  quote.convertedSaleNumber = sale.number;

  if (!isCredit && Array.isArray(appState.cashMovements)) {
    appState.cashMovements.unshift({
      id: `mov_${Date.now()}`,
      saleId: sale.id,
      number: sale.number,
      date: sale.date,
      type: 'income',
      method: paymentMethod, // separado para reportes de QR y transferencia
      amount: total,
      reference: sale.paymentRef
    });
  }

  saveData({ syncCloud: true });
  document.dispatchEvent(new CustomEvent('msconfig:state-updated', { detail: { sale } }));
  return sale;
}

function bindEvents() {
  document.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-download]');
    if (!btn) return;
    const asset = btn.getAttribute('data-download');
    try {
      if (asset === 'database_seed.json') {
        downloadJsonBackup(asset);
      } else {
        await downloadRepoAsset(asset);
      }
    } catch (err) {
      console.error(err);
      alert(`No se pudo descargar ${asset}.`);
    }
  });

  window.addEventListener('beforeunload', () => {
    if (appState?.sessionUser) {
      appState.sessionUser = null;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  loadData();
  bindEvents(document.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-convert-quote]');
  if (!btn) return;

  const quoteId = btn.getAttribute('data-convert-quote');
  const paymentMethod =
    document.querySelector('#salePaymentMethod')?.value || 'qr';
  const paymentRef =
    document.querySelector('#salePaymentRef')?.value?.trim() || '';

  try {
    const sale = convertQuoteToSale(quoteId, { paymentMethod, paymentRef });
    alert(`Cotización convertida a ${sale.number}`);
  } catch (err) {
    alert(err.message);
  }
}););

  if (typeof window.msconfigCloudSubscribe === 'function') {
    window.msconfigCloudSubscribe((remoteState) => {
      if (!remoteState?.updatedAt) return;
      if (!appState.updatedAt || remoteState.updatedAt > appState.updatedAt) {
        appState = { ...createDefaultState(), ...remoteState };
        syncClientsFromHistory(appState);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
        document.dispatchEvent(new CustomEvent('msconfig:state-updated'));
      }
    });
  }
});
