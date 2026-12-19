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
  bindEvents();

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
