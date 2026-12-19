const STORAGE_KEYS = {
            CONFIG: 'msconfig_cfg_v1',
            PRODUCTS: 'msconfig_products_v1',
            QUOTES: 'msconfig_quotes_v1',
            SALES: 'msconfig_sales_v1',
            CLIENTS: 'msconfig_clients_v1'
        };

        const DEFAULT_LOGO_SVG = `
            <svg viewBox="0 0 280 90" xmlns="http://www.w3.org/2000/svg" class="w-full h-full">
                <defs>
                    <linearGradient id="msBlueGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stop-color="#023e8a"/>
                        <stop offset="55%" stop-color="#0077b6"/>
                        <stop offset="100%" stop-color="#00b4d8"/>
                    </linearGradient>
                </defs>
                <!-- Fondo blanco limpio -->
                <rect width="280" height="90" rx="8" fill="#ffffff"/>
                <!-- Ícono azul redondeado pixelado -->
                <rect x="8" y="14" width="60" height="62" rx="16" fill="url(#msBlueGrad)"/>
                <!-- Píxeles blancos -->
                <rect x="48" y="18" width="8" height="8" rx="1" fill="#ffffff"/>
                <rect x="58" y="14" width="12" height="10" rx="1" fill="#ffffff"/>
                <rect x="56" y="28" width="14" height="8" rx="1" fill="#ffffff"/>
                <rect x="26" y="46" width="10" height="10" rx="1" fill="#ffffff"/>
                <rect x="38" y="36" width="16" height="8" rx="1" fill="#ffffff"/>
                <rect x="44" y="44" width="8" height="18" rx="1" fill="#ffffff"/>
                <rect x="56" y="48" width="10" height="8" rx="1" fill="#ffffff"/>
                <rect x="58" y="58" width="6" height="6" rx="1" fill="#ffffff"/>
                <!-- Texto msconfig -->
                <text x="76" y="54" font-family="Inter, Arial, sans-serif" font-size="38" font-weight="800" fill="#000000" letter-spacing="-1">ms</text>
                <text x="129" y="54" font-family="Inter, Arial, sans-serif" font-size="38" font-weight="500" fill="#8c8c8c" letter-spacing="-1">config</text>
                <!-- Subtítulo -->
                <text x="78" y="70" font-family="Inter, Arial, sans-serif" font-size="11.5" font-weight="500" fill="#777777">Equipos y Servicios Tecnológicos</text>
            </svg>
        `;

        let appConfig = {};
        let products = [];
        let quotesHistory = [];
        let salesHistory = [];
        let clientsDirectory = [];
        let currentProductFilter = 'TODOS';
        let currentQuoteItems = [];
        let currentServiceItems = [];
        let currentSaleItems = [];
        let tempLogoBase64 = null;
        let activePDFQuoteId = null;

        const DEFAULT_PRODUCTS = [
            { id: 'p1', code: 'TEC-001', name: 'Router Wi-Fi 6 Doble Banda AX1800', brand: 'TP-Link', model: 'Archer AX23', color: 'Negro', unit: 'Pza', price: 490.00, stock: 8, availability: 'En Stock', deliveryStatus: 'N/A' },
            { id: 'p2', code: 'CCTV-002', name: 'Cámara de Seguridad Bullet 2MP Full HD', brand: 'Hikvision', model: 'DS-2CE16D0T-EXIF', color: 'Blanco', unit: 'Pza', price: 215.00, stock: 15, availability: 'En Stock', deliveryStatus: 'N/A' },
            { id: 'p3', code: 'RED-003', name: 'Cable UTP Cat 6 Exterior 100% Cobre', brand: 'Dahua', model: 'PFM920I-6UN-C', color: 'Negro', unit: 'Metro', price: 6.50, stock: 300, availability: 'En Stock', deliveryStatus: 'N/A' },
            { id: 'p4', code: 'LAP-004', name: 'Laptop Core i5 12va Gen 16GB RAM 512GB SSD', brand: 'Lenovo', model: 'IdeaPad Slim 3', color: 'Gris Ártico', unit: 'Pza', price: 4850.00, stock: 0, availability: 'A Pedido', deliveryStatus: 'NO ENTREGADO' },
            { id: 'p5', code: 'ENE-005', name: 'Estabilizador de Voltaje 1200VA 6 Tomas', brand: 'Forza', model: 'FVR-1222', color: 'Negro', unit: 'Pza', price: 260.00, stock: 0, availability: 'A Pedido', deliveryStatus: 'ENTREGADO' }
        ];

        const DEFAULT_CONFIG = {
            name: 'MSCONFIG',
            nit: '7648278014',
            phone: '+591 77463893',
            email: 'msconfigbeni@gmail.com',
            address: 'Zona Sitraluz, Calle #3 S/N, Trinidad - Beni',
            social: 'fb.com/msconfigbeni | msconfigbeni',
            nextNumber: 1,
            nextServiceNumber: 1,
            nextSaleNumber: 1,
            logo: null
        };

        document.addEventListener('DOMContentLoaded', () => {
            loadData();
            applyConfigToUI();
            renderProductsTable();
            renderHistoryTable();
            renderInlineQuotesHistory();
            renderSalesHistoryTable();
            nuevaCotizacion(true);
            nuevaCotizacionServicio(true);
            nuevaNotaVenta(true);
        });

        function loadData() {
            const savedCfg = localStorage.getItem(STORAGE_KEYS.CONFIG);
            appConfig = savedCfg ? { ...DEFAULT_CONFIG, ...JSON.parse(savedCfg) } : { ...DEFAULT_CONFIG };
            tempLogoBase64 = appConfig.logo;

            const savedProds = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
            if (savedProds) {
                products = JSON.parse(savedProds);
            } else {
                products = [...DEFAULT_PRODUCTS];
                localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
            }

            const savedQuotes = localStorage.getItem(STORAGE_KEYS.QUOTES);
            quotesHistory = savedQuotes ? JSON.parse(savedQuotes) : [];

            const savedSales = localStorage.getItem(STORAGE_KEYS.SALES);
            salesHistory = savedSales ? JSON.parse(savedSales) : [];

            const savedClients = localStorage.getItem(STORAGE_KEYS.CLIENTS);
            clientsDirectory = savedClients ? JSON.parse(savedClients) : [];
        }

        function persistConfig() { localStorage.setItem(STORAGE_KEYS.CONFIG, JSON.stringify(appConfig)); }
        function persistProducts() { localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products)); }
        function persistQuotes() { localStorage.setItem(STORAGE_KEYS.QUOTES, JSON.stringify(quotesHistory)); }
        function persistSales() { localStorage.setItem(STORAGE_KEYS.SALES, JSON.stringify(salesHistory)); }
        function persistClients() { localStorage.setItem(STORAGE_KEYS.CLIENTS, JSON.stringify(clientsDirectory)); }

        // --- SINCRONIZACIÓN DE CLIENTES EXISTENTES ---
        function syncClientsFromHistory() {
            let changed = false;
            [...quotesHistory, ...salesHistory].forEach(rec => {
                const name = (rec.client || '').trim();
                if (!name) return;
                const key = name.toLowerCase();
                const exists = clientsDirectory.some(c => (c.name || '').toLowerCase() === key);
                if (!exists) {
                    clientsDirectory.push({
                        id: 'c_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
                        name,
                        nit: rec.nit || 'S/N',
                        phone: rec.phone || '',
                        email: rec.email || ''
                    });
                    changed = true;
                }
            });
            if (changed) persistClients();
        }
        function loadData() {
            const savedCfg = localStorage.getItem(STORAGE_KEYS.CONFIG);
            appConfig = savedCfg ? { ...DEFAULT_CONFIG, ...JSON.parse(savedCfg) } : { ...DEFAULT_CONFIG };
            tempLogoBase64 = appConfig.logo;

            const savedProds = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
            if (savedProds) {
                products = JSON.parse(savedProds);
            } else {
                products = [...DEFAULT_PRODUCTS];
                localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
            }

            const savedQuotes = localStorage.getItem(STORAGE_KEYS.QUOTES);
            quotesHistory = savedQuotes ? JSON.parse(savedQuotes) : [];

            const savedSales = localStorage.getItem(STORAGE_KEYS.SALES);
            salesHistory = savedSales ? JSON.parse(savedSales) : [];

            const savedClients = localStorage.getItem(STORAGE_KEYS.CLIENTS);
            clientsDirectory = savedClients ? JSON.parse(savedClients) : [];

            syncClientsFromHistory();
        }

        function persistConfig() { localStorage.setItem(STORAGE_KEYS.CONFIG, JSON.stringify(appConfig)); }
        // --- SINCRONIZACIÓN DE CLIENTES EXISTENTES ---
        function syncClientsFromHistory() {
            let changed = false;
            [...quotesHistory, ...salesHistory].forEach(rec => {
                const name = (rec.client || '').trim();
                if (!name) return;
                const key = name.toLowerCase();
                const exists = clientsDirectory.some(c => (c.name || '').toLowerCase() === key);
                if (!exists) {
                    clientsDirectory.push({
                        id: 'c_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
                        name,
                        nit: rec.nit || 'S/N',
                        phone: rec.phone || '',
                        email: rec.email || ''
                    });
                    changed = true;
                }
            });
            if (changed) persistClients();
        }

        function saveOrUpdateClient(name, nit, phone, email) {
            const cleanName = (name || '').trim();
            if (!cleanName) return;
            const key = cleanName.toLowerCase();
            const existing = clientsDirectory.find(c => (c.name || '').toLowerCase() === key);
            if (existing) {
                if (nit && nit !== 'S/N') existing.nit = nit;
                if (phone) existing.phone = phone;
                if (email) existing.email = email;
            } else {
                clientsDirectory.unshift({
                    id: 'c_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
                    name: cleanName,
                    nit: nit || 'S/N',
                    phone: phone || '',
                    email: email || ''
                });
            }
            persistClients();
        }

        function handleClientInput(mode, value) {
            const dd = document.getElementById(`${mode}-client-suggest`);
            if (!dd) return;
            const q = (value || '').toLowerCase().trim();
            const matches = clientsDirectory.filter(c =>
                !q ||
                (c.name || '').toLowerCase().includes(q) ||
                (c.nit || '').toLowerCase().includes(q)
            );
            if (!matches.length) {
                dd.classList.add('hidden');
                return;
            }
            dd.innerHTML = matches.slice(0, 8).map(c => `
                <div onmousedown="selectClient('${mode}', '${c.id}')" class="px-3 py-2 hover:bg-blue-50 cursor-pointer border-b border-slate-100 last:border-b-0">
                    <div class="text-xs font-bold text-slate-900">${escapeHtml(c.name)}</div>
                    <div class="text-[11px] text-slate-500">NIT/CI: ${escapeHtml(c.nit || 'S/N')} • Cel: ${escapeHtml(c.phone || '-')} • ${escapeHtml(c.email || '-')}</div>
                </div>
            `).join('');
            dd.classList.remove('hidden');
        }

        function hideClientSuggestions(mode) {
            setTimeout(() => {
                const dd = document.getElementById(`${mode}-client-suggest`);
                if (dd) dd.classList.add('hidden');
            }, 150);
        }

        function selectClient(mode, clientId) {
            const c = clientsDirectory.find(it => it.id === clientId);
            if (!c) return;
            const setVal = (id, val) => { const el = document.getElementById(id); if (el) el.value = val; };
            setVal(`${mode}-client`, c.name);
            setVal(`${mode}-nit`, c.nit || 'S/N');
            setVal(`${mode}-phone`, c.phone || '');
            setVal(`${mode}-email`, c.email || '');
            const dd = document.getElementById(`${mode}-client-suggest`);
            if (dd) dd.classList.add('hidden');
            showToast(`Datos de "${c.name}" cargados.`, 'info');
        }

        function formatQuoteNumber(num) { return 'COT-' + String(num).padStart(4, '0'); }
        function formatServiceNumber(num) { return 'SERV-' + String(num).padStart(4, '0'); }
        function formatSaleNumber(num) { return 'NV-' + String(num).padStart(4, '0'); }

        function getTodayISO() {
            const d = new Date();
            const offset = d.getTimezoneOffset();
            return new Date(d.getTime() - (offset * 60 * 1000)).toISOString().split('T')[0];
        }

        let toastTimer;
        function showToast(msg, type = 'success') {
            const toast = document.getElementById('toast');
            const inner = document.getElementById('toast-inner');
            document.getElementById('toast-msg').textContent = msg;
            document.getElementById('toast-icon').innerHTML = type === 'success' ? '✓' : (type === 'error' ? '!' : 'i');
            inner.className = 'flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg text-white text-sm font-medium ' +
                (type === 'success' ? 'bg-emerald-600' : (type === 'error' ? 'bg-rose-600' : 'bg-slate-900'));
            clearTimeout(toastTimer);
            toast.classList.remove('hidden');
            setTimeout(() => toast.classList.remove('translate-y-4', 'opacity-0'), 10);
            toastTimer = setTimeout(() => {
                toast.classList.add('translate-y-4', 'opacity-0');
                setTimeout(() => toast.classList.add('hidden'), 300);
            }, 3000);
        }

        function askConfirm(title, message, onConfirm) {
            const modal = document.getElementById('confirm-modal');
            document.getElementById('confirm-title').textContent = title;
            document.getElementById('confirm-message').textContent = message;
            modal.classList.remove('hidden');
            modal.classList.add('flex');
            const okBtn = document.getElementById('confirm-ok');
            const cancelBtn = document.getElementById('confirm-cancel');
            const cleanup = () => {
                modal.classList.add('hidden');
                modal.classList.remove('flex');
                okBtn.onclick = null;
                cancelBtn.onclick = null;
            };
            okBtn.onclick = () => { cleanup(); onConfirm(); };
            cancelBtn.onclick = cleanup;
        }

        function switchTab(tabId) {
            const target = document.getElementById('tab-' + tabId);
            if (!target) return;
            document.querySelectorAll('.tab-content').forEach(el => el.classList.remove('active'));
            target.classList.add('active');
            document.querySelectorAll('.tab-btn').forEach(btn => {
                btn.className = btn.dataset.tab === tabId
                    ? 'tab-btn active flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs sm:text-sm font-medium transition bg-blue-600 text-white shadow-sm'
                    : 'tab-btn flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs sm:text-sm font-medium transition text-slate-300 hover:bg-slate-800 hover:text-white';
            });
        }

        function applyConfigToUI() {
            const setText = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
            const setHtml = (id, val) => { const el = document.getElementById(id); if (el) el.innerHTML = val; };
            const setVal  = (id, val) => { const el = document.getElementById(id); if (el) el.value = val; };

            const logoHtml = appConfig.logo
                ? `<img src="${appConfig.logo}" alt="Logo" class="w-full h-full object-contain">`
                : DEFAULT_LOGO_SVG;

            const defaultFavicon = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 120'%3E%3Crect width='120' height='120' rx='20' fill='%230f172a'/%3E%3Cpath d='M24 85V35h14l22 30 22-30h14v50H82V57L60 85 38 57v28H24z' fill='%233b82f6'/%3E%3Ccircle cx='96' cy='24' r='6' fill='%2310b981'/%3E%3C/svg%3E";
            const fav = document.getElementById('dynamic-favicon');
            const appIcon = document.getElementById('dynamic-apple-icon');
            if (fav) { fav.href = appConfig.logo || defaultFavicon; fav.type = appConfig.logo ? 'image/png' : 'image/svg+xml'; }
            if (appIcon) appIcon.href = appConfig.logo || defaultFavicon;

            setHtml('nav-logo-container', logoHtml);
            setText('nav-biz-name', appConfig.name);

            ['quote', 'serv', 'sale'].forEach(prefix => {
                setHtml(`${prefix}-logo-box`, logoHtml);
                setText(`${prefix}-biz-name`, appConfig.name);
                setText(`${prefix}-biz-nit`, appConfig.nit || '');
                setText(`${prefix}-biz-email`, appConfig.email || '');
                setText(`${prefix}-biz-phone`, appConfig.phone);
                setText(`${prefix}-biz-address`, appConfig.address);
            });
            setText('print-footer-biz', appConfig.name);
            setText('serv-print-footer-biz', appConfig.name);
            setText('sale-print-footer-biz', appConfig.name);

            setVal('cfg-name', appConfig.name);
            setVal('cfg-nit', appConfig.nit || '');
            setVal('cfg-phone', appConfig.phone);
            setVal('cfg-email', appConfig.email || '');
            setVal('cfg-address', appConfig.address);
            setVal('cfg-social', appConfig.social);
            setVal('cfg-next-num', appConfig.nextNumber);
            setVal('cfg-next-serv-num', appConfig.nextServiceNumber || 1);
            setVal('cfg-next-sale-num', appConfig.nextSaleNumber || 1);
            setHtml('config-logo-preview', logoHtml);
        }

        function handleLogoUpload(event) {
            const file = event.target.files[0];
            if (!file || !file.type.startsWith('image/')) return;
            const reader = new FileReader();
            reader.onload = (e) => {
                tempLogoBase64 = e.target.result;
                document.getElementById('config-logo-preview').innerHTML = `<img src="${tempLogoBase64}" alt="Logo" class="w-full h-full object-contain">`;
                showToast('Logo cargado. Haz clic en "Guardar Configuración".', 'info');
            };
            reader.readAsDataURL(file);
        }

        function removeCustomLogo() {
            tempLogoBase64 = null;
            document.getElementById('config-logo-preview').innerHTML = DEFAULT_LOGO_SVG;
            document.getElementById('config-logo-input').value = '';
        }

        function saveConfig(e) {
            e.preventDefault();
            appConfig.name = document.getElementById('cfg-name').value.trim();
            appConfig.nit = document.getElementById('cfg-nit').value.trim();
            appConfig.phone = document.getElementById('cfg-phone').value.trim();
            appConfig.email = document.getElementById('cfg-email').value.trim();
            appConfig.address = document.getElementById('cfg-address').value.trim();
            appConfig.social = document.getElementById('cfg-social').value.trim();
            appConfig.nextNumber = Math.max(1, parseInt(document.getElementById('cfg-next-num').value) || 1);
            appConfig.nextServiceNumber = Math.max(1, parseInt(document.getElementById('cfg-next-serv-num').value) || 1);
            appConfig.nextSaleNumber = Math.max(1, parseInt(document.getElementById('cfg-next-sale-num').value) || 1);
            appConfig.logo = tempLogoBase64;
            persistConfig();
            applyConfigToUI();
            document.getElementById('quote-number').value = formatQuoteNumber(appConfig.nextNumber);
            document.getElementById('serv-number').value = formatServiceNumber(appConfig.nextServiceNumber);
            document.getElementById('sale-number').value = formatSaleNumber(appConfig.nextSaleNumber);
            showToast('Configuración guardada.');
        }

        // --- COTIZACIÓN PRODUCTOS ---
        function nuevaCotizacion(silent = false) {
            document.getElementById('quote-number').value = formatQuoteNumber(appConfig.nextNumber || 1);
            document.getElementById('quote-date').value = getTodayISO();
            document.getElementById('quote-validity').value = '7 días';
            document.getElementById('quote-client').value = '';
            document.getElementById('quote-nit').value = '';
            document.getElementById('quote-phone').value = '';
            document.getElementById('quote-email').value = '';
            document.getElementById('quote-notes').value = 'Precios expresados en Bolivianos (Bs.).';
            currentQuoteItems = [{ productId: null, code: 'ITEM-01', detail: '', brand: '', model: '', color: '', unit: 'Pza', qty: 1, price: 0 }];
            renderQuoteItems();
            if (!silent) showToast('Nueva cotización lista.', 'info');
        }

        function agregarFilaVacia() {
            currentQuoteItems.push({ productId: null, code: 'ITEM-' + String(currentQuoteItems.length + 1).padStart(2, '0'), detail: '', brand: '', model: '', color: '', unit: 'Pza', qty: 1, price: 0 });
            renderQuoteItems();
        }

        function eliminarFila(idx) {
            if (currentQuoteItems.length === 1) currentQuoteItems[0] = { productId: null, code: 'ITEM-01', detail: '', brand: '', model: '', color: '', unit: 'Pza', qty: 1, price: 0 };
            else currentQuoteItems.splice(idx, 1);
            renderQuoteItems();
        }

        function updateQuoteItem(idx, field, value) {
            currentQuoteItems[idx][field] = (field === 'qty' || field === 'price') ? (parseFloat(value) || 0) : value;
            const sub = document.getElementById(`row-subtotal-${idx}`);
            if (sub) sub.textContent = (currentQuoteItems[idx].qty * currentQuoteItems[idx].price).toFixed(2);
            recalcQuoteTotals();
        }

        function handleDetailInput(idx, value) {
            currentQuoteItems[idx].detail = value;
            const dd = document.getElementById(`quote-suggest-${idx}`);
            if (dd) { dd.innerHTML = buildSuggestDropdownHtml('quote', idx, value); dd.classList.remove('hidden'); }
        }
        function hideDetailSuggestions(idx) { setTimeout(() => { const dd = document.getElementById(`quote-suggest-${idx}`); if (dd) dd.classList.add('hidden'); }, 150); }
        function selectSuggestedProduct(idx, productId) {
            const p = products.find(it => it.id === productId);
            if (!p) return;
            currentQuoteItems[idx] = { productId: p.id, code: p.code, detail: p.name, brand: p.brand, model: p.model, color: p.color, unit: p.unit, qty: 1, price: p.price };
            renderQuoteItems();
            showToast(p.stock <= 0 ? `"${p.name}" NO tiene stock disponible.` : `"${p.name}" cargado (Stock: ${p.stock}).`, p.stock <= 0 ? 'error' : 'success');
        }

        function renderQuoteItems() {
            const tbody = document.getElementById('quote-items-body');
            if (!tbody) return;
            tbody.innerHTML = currentQuoteItems.map((item, idx) => {
                const prod = products.find(p => p.id === item.productId || (item.code && p.code === item.code));
                return `
                <tr class="hover:bg-slate-50/60">
                    <td class="p-1.5 align-top"><input type="text" value="${escapeAttr(item.code)}" onchange="updateQuoteItem(${idx},'code',this.value)" class="w-full px-1.5 py-1.5 rounded border border-slate-200 text-xs font-mono font-semibold"></td>
                    <td class="p-1.5 align-top relative">
                        <input type="text" value="${escapeAttr(item.detail)}" oninput="handleDetailInput(${idx},this.value)" onfocus="handleDetailInput(${idx},this.value)" onblur="hideDetailSuggestions(${idx})" placeholder="Escribe Ej: Router..." class="w-full px-2 py-1.5 rounded border border-slate-200 text-xs font-medium">
                        <div id="quote-suggest-${idx}" class="hidden absolute left-1.5 min-w-[340px] top-full z-30 bg-white border border-slate-300 rounded-xl shadow-xl max-h-60 overflow-y-auto no-print"></div>
                    </td>
                    <td class="p-1.5 align-top"><input type="text" value="${escapeAttr(item.brand||'')}" onchange="updateQuoteItem(${idx},'brand',this.value)" class="w-full px-1.5 py-1.5 rounded border border-slate-200 text-xs"></td>
                    <td class="p-1.5 align-top"><input type="text" value="${escapeAttr(item.model||'')}" onchange="updateQuoteItem(${idx},'model',this.value)" class="w-full px-1.5 py-1.5 rounded border border-slate-200 text-xs"></td>
                    <td class="p-1.5 align-top"><input type="text" value="${escapeAttr(item.color||'')}" onchange="updateQuoteItem(${idx},'color',this.value)" class="w-full px-1.5 py-1.5 rounded border border-slate-200 text-xs"></td>
                    <td class="p-1.5 align-top"><input type="text" value="${escapeAttr(item.unit)}" onchange="updateQuoteItem(${idx},'unit',this.value)" class="w-full px-1.5 py-1.5 rounded border border-slate-200 text-center text-xs"></td>
                    <td class="p-1.5 align-top"><input type="number" min="0" step="any" value="${item.qty}" oninput="updateQuoteItem(${idx},'qty',this.value)" class="w-full px-1.5 py-1.5 rounded border border-slate-200 text-center text-xs font-semibold"></td>
                    <td class="p-1.5 align-top"><input type="number" min="0" step="0.01" value="${item.price}" oninput="updateQuoteItem(${idx},'price',this.value)" class="w-full px-1.5 py-1.5 rounded border border-slate-200 text-right text-xs font-semibold"></td>
                    <td class="p-1.5 align-top text-center">${formatStockCell(prod)}</td>
                    <td class="p-1.5 align-top text-right pt-2.5 font-bold text-xs"><span id="row-subtotal-${idx}">${(item.qty * item.price).toFixed(2)}</span></td>
                    <td class="p-1.5 align-top text-center pt-1.5 no-print"><button onclick="eliminarFila(${idx})" class="text-slate-400 hover:text-rose-600 font-bold">✕</button></td>
                </tr>`;
            }).join('');
            recalcQuoteTotals();
        }

        function recalcQuoteTotals() {
            const total = currentQuoteItems.reduce((a, b) => a + (b.qty * b.price), 0);
            document.getElementById('quote-grand-total').textContent = total.toFixed(2);
            document.getElementById('quote-items-count').textContent = currentQuoteItems.length;
        }

        function guardarCotizacion() {
            const client = document.getElementById('quote-client').value.trim();
            if (!client) { showToast('Ingresa el nombre del cliente.', 'error'); return false; }
            const number = document.getElementById('quote-number').value.trim();
            const record = {
                id: 'q_' + Date.now(),
                number,
                date: document.getElementById('quote-date').value,
                validity: document.getElementById('quote-validity').value.trim() || '7 días',
                client,
                nit: document.getElementById('quote-nit').value.trim() || 'S/N',
                phone: document.getElementById('quote-phone').value.trim(),
                email: document.getElementById('quote-email').value.trim(),
                notes: document.getElementById('quote-notes').value.trim(),
                items: JSON.parse(JSON.stringify(currentQuoteItems)),
                total: currentQuoteItems.reduce((a, b) => a + (b.qty * b.price), 0)
            };
            quotesHistory.unshift(record);
            persistQuotes();
            saveOrUpdateClient(record.client, record.nit, record.phone, record.email);
            if (number === formatQuoteNumber(appConfig.nextNumber)) {
                appConfig.nextNumber += 1;
                persistConfig();
                document.getElementById('cfg-next-num').value = appConfig.nextNumber;
                document.getElementById('quote-number').value = formatQuoteNumber(appConfig.nextNumber);
            }
            renderHistoryTable();
            renderInlineQuotesHistory();
            showToast('Cotización guardada con éxito');
            return true;
        }

        function guardarEImprimirCotizacion() {
            if (document.getElementById('quote-client').value.trim()) guardarCotizacion();
            window.print();
        }

        // --- COTIZACIÓN SERVICIOS ---
        function nuevaCotizacionServicio(silent = false) {
            document.getElementById('serv-number').value = formatServiceNumber(appConfig.nextServiceNumber || 1);
            document.getElementById('serv-date').value = getTodayISO();
            document.getElementById('serv-validity').value = '7 días';
            document.getElementById('serv-client').value = '';
            document.getElementById('serv-nit').value = '';
            document.getElementById('serv-phone').value = '';
            document.getElementById('serv-email').value = '';
            document.getElementById('serv-notes').value = 'Precios expresados en Bolivianos (Bs.).';
            currentServiceItems = [{ productId: null, detail: '', qty: 1, price: 0 }];
            renderServiceItems();
            if (!silent) showToast('Nueva Cotización de Servicios lista.', 'info');
        }
        function agregarFilaVaciaServicio() { currentServiceItems.push({ productId: null, detail: '', qty: 1, price: 0 }); renderServiceItems(); }
        function eliminarFilaServicio(idx) {
            if (currentServiceItems.length === 1) currentServiceItems[0] = { productId: null, detail: '', qty: 1, price: 0 };
            else currentServiceItems.splice(idx, 1);
            renderServiceItems();
        }
        function updateServiceItem(idx, field, value) {
            currentServiceItems[idx][field] = (field === 'qty' || field === 'price') ? (parseFloat(value) || 0) : value;
            const sub = document.getElementById(`serv-row-subtotal-${idx}`);
            if (sub) sub.textContent = (currentServiceItems[idx].qty * currentServiceItems[idx].price).toFixed(2);
            recalcServiceTotals();
        }
        function handleServiceDetailInput(idx, value) {
            currentServiceItems[idx].detail = value;
            const dd = document.getElementById(`serv-suggest-${idx}`);
            if (dd) { dd.innerHTML = buildSuggestDropdownHtml('service', idx, value); dd.classList.remove('hidden'); }
        }
        function hideServiceDetailSuggestions(idx) { setTimeout(() => { const dd = document.getElementById(`serv-suggest-${idx}`); if (dd) dd.classList.add('hidden'); }, 150); }
        function selectServiceSuggestedProduct(idx, productId) {
            const p = products.find(it => it.id === productId);
            if (!p) return;
            currentServiceItems[idx] = { productId: p.id, detail: p.name, qty: 1, price: p.price };
            renderServiceItems();
            showToast(`"${p.name}" cargado.`);
        }
        function renderServiceItems() {
            const tbody = document.getElementById('serv-items-body');
            if (!tbody) return;
            tbody.innerHTML = currentServiceItems.map((item, idx) => `
                <tr class="hover:bg-slate-50/60">
                    <td class="p-2 text-center font-mono font-bold text-xs text-slate-600">${idx + 1}</td>
                    <td class="p-2 relative">
                        <input type="text" value="${escapeAttr(item.detail)}" oninput="handleServiceDetailInput(${idx},this.value)" onfocus="handleServiceDetailInput(${idx},this.value)" onblur="hideServiceDetailSuggestions(${idx})" placeholder="Buscar en base de datos..." class="w-full px-2.5 py-1.5 rounded border border-slate-200 text-xs font-medium">
                        <div id="serv-suggest-${idx}" class="hidden absolute left-2 min-w-[340px] top-full z-30 bg-white border border-slate-300 rounded-xl shadow-xl max-h-60 overflow-y-auto no-print"></div>
                    </td>
                    <td class="p-2"><input type="number" min="0" step="any" value="${item.qty}" oninput="updateServiceItem(${idx},'qty',this.value)" class="w-full px-2 py-1.5 rounded border border-slate-200 text-center text-xs font-semibold"></td>
                    <td class="p-2"><input type="number" min="0" step="0.01" value="${item.price}" oninput="updateServiceItem(${idx},'price',this.value)" class="w-full px-2 py-1.5 rounded border border-slate-200 text-right text-xs font-semibold"></td>
                    <td class="p-2 text-right font-bold text-xs"><span id="serv-row-subtotal-${idx}">${(item.qty * item.price).toFixed(2)}</span></td>
                    <td class="p-2 text-center no-print"><button onclick="eliminarFilaServicio(${idx})" class="text-slate-400 hover:text-rose-600 font-bold">✕</button></td>
                </tr>`).join('');
            recalcServiceTotals();
        }
        function recalcServiceTotals() {
            const total = currentServiceItems.reduce((a, b) => a + (b.qty * b.price), 0);
            document.getElementById('serv-grand-total').textContent = total.toFixed(2);
            document.getElementById('serv-items-count').textContent = currentServiceItems.length;
        }
        function guardarCotizacionServicio() {
            const client = document.getElementById('serv-client').value.trim();
            if (!client) { showToast('Ingresa el nombre del cliente.', 'error'); return false; }
            const number = document.getElementById('serv-number').value.trim();
            const record = {
                id: 's_' + Date.now(),
                type: 'SERVICIO',
                number,
                date: document.getElementById('serv-date').value,
                validity: document.getElementById('serv-validity').value.trim() || '7 días',
                client,
                nit: document.getElementById('serv-nit').value.trim() || 'S/N',
                phone: document.getElementById('serv-phone').value.trim(),
                email: document.getElementById('serv-email').value.trim(),
                notes: document.getElementById('serv-notes').value.trim(),
                items: currentServiceItems.map((it, i) => ({ productId: it.productId, code: String(i + 1), detail: it.detail, unit: 'Serv.', qty: it.qty, price: it.price })),
                total: currentServiceItems.reduce((a, b) => a + (b.qty * b.price), 0)
            };
            quotesHistory.unshift(record);
            persistQuotes();
            saveOrUpdateClient(record.client, record.nit, record.phone, record.email);
            if (number === formatServiceNumber(appConfig.nextServiceNumber || 1)) {
                appConfig.nextServiceNumber = (appConfig.nextServiceNumber || 1) + 1;
                persistConfig();
                document.getElementById('cfg-next-serv-num').value = appConfig.nextServiceNumber;
                document.getElementById('serv-number').value = formatServiceNumber(appConfig.nextServiceNumber);
            }
            renderHistoryTable();
            renderInlineQuotesHistory();
            showToast('Cotización guardada con éxito');
            return true;
        }
        function guardarEImprimirServicio() {
            if (document.getElementById('serv-client').value.trim()) guardarCotizacionServicio();
            window.print();
        }

        // --- NOTA DE VENTA ---
        function nuevaNotaVenta(silent = false) {
            document.getElementById('sale-number').value = formatSaleNumber(appConfig.nextSaleNumber || 1);
            document.getElementById('sale-date').value = getTodayISO();
            document.getElementById('sale-client').value = '';
            document.getElementById('sale-nit').value = '';
            document.getElementById('sale-notes').value = 'Gracias por su compra.';
            currentSaleItems = [{ productId: null, code: 'ITEM-01', detail: '', brand: '', model: '', color: '', unit: 'Pza', qty: 1, price: 0 }];
            renderSaleItems();
            if (!silent) showToast('Nueva Nota de Venta lista.', 'info');
        }
        function agregarFilaVaciaVenta() {
            currentSaleItems.push({ productId: null, code: 'ITEM-' + String(currentSaleItems.length + 1).padStart(2, '0'), detail: '', brand: '', model: '', color: '', unit: 'Pza', qty: 1, price: 0 });
            renderSaleItems();
        }
        function eliminarFilaVenta(idx) {
            if (currentSaleItems.length === 1) currentSaleItems[0] = { productId: null, code: 'ITEM-01', detail: '', brand: '', model: '', color: '', unit: 'Pza', qty: 1, price: 0 };
            else currentSaleItems.splice(idx, 1);
            renderSaleItems();
        }
        function updateSaleItem(idx, field, value) {
            currentSaleItems[idx][field] = (field === 'qty' || field === 'price') ? (parseFloat(value) || 0) : value;
            const sub = document.getElementById(`sale-row-subtotal-${idx}`);
            if (sub) sub.textContent = (currentSaleItems[idx].qty * currentSaleItems[idx].price).toFixed(2);
            recalcSaleTotals();
        }
        function handleSaleDetailInput(idx, value) {
            currentSaleItems[idx].detail = value;
            const dd = document.getElementById(`sale-suggest-${idx}`);
            if (dd) { dd.innerHTML = buildSuggestDropdownHtml('sale', idx, value); dd.classList.remove('hidden'); }
        }
        function hideSaleDetailSuggestions(idx) { setTimeout(() => { const dd = document.getElementById(`sale-suggest-${idx}`); if (dd) dd.classList.add('hidden'); }, 150); }
        function selectSaleSuggestedProduct(idx, productId) {
            const p = products.find(it => it.id === productId);
            if (!p) return;
            currentSaleItems[idx] = { productId: p.id, code: p.code, detail: p.name, brand: p.brand, model: p.model, color: p.color, unit: p.unit, qty: 1, price: p.price };
            renderSaleItems();
            showToast(p.stock <= 0 ? `"${p.name}" SIN STOCK disponible.` : `"${p.name}" cargado (Stock: ${p.stock}).`, p.stock <= 0 ? 'error' : 'success');
        }
        function renderSaleItems() {
            const tbody = document.getElementById('sale-items-body');
            if (!tbody) return;
            tbody.innerHTML = currentSaleItems.map((item, idx) => {
                const prod = products.find(p => p.id === item.productId || (item.code && p.code === item.code));
                return `
                <tr class="hover:bg-slate-50/60">
                    <td class="p-1.5 align-top"><input type="text" value="${escapeAttr(item.code)}" onchange="updateSaleItem(${idx},'code',this.value)" class="w-full px-1.5 py-1.5 rounded border border-slate-200 text-xs font-mono font-semibold"></td>
                    <td class="p-1.5 align-top relative">
                        <input type="text" value="${escapeAttr(item.detail)}" oninput="handleSaleDetailInput(${idx},this.value)" onfocus="handleSaleDetailInput(${idx},this.value)" onblur="hideSaleDetailSuggestions(${idx})" placeholder="Escribe Ej: Router..." class="w-full px-2 py-1.5 rounded border border-slate-200 text-xs font-medium">
                        <div id="sale-suggest-${idx}" class="hidden absolute left-1.5 min-w-[340px] top-full z-30 bg-white border border-slate-300 rounded-xl shadow-xl max-h-60 overflow-y-auto no-print"></div>
                    </td>
                    <td class="p-1.5 align-top"><input type="text" value="${escapeAttr(item.brand||'')}" onchange="updateSaleItem(${idx},'brand',this.value)" class="w-full px-1.5 py-1.5 rounded border border-slate-200 text-xs"></td>
                    <td class="p-1.5 align-top"><input type="text" value="${escapeAttr(item.model||'')}" onchange="updateSaleItem(${idx},'model',this.value)" class="w-full px-1.5 py-1.5 rounded border border-slate-200 text-xs"></td>
                    <td class="p-1.5 align-top"><input type="text" value="${escapeAttr(item.color||'')}" onchange="updateSaleItem(${idx},'color',this.value)" class="w-full px-1.5 py-1.5 rounded border border-slate-200 text-xs"></td>
                    <td class="p-1.5 align-top"><input type="text" value="${escapeAttr(item.unit)}" onchange="updateSaleItem(${idx},'unit',this.value)" class="w-full px-1.5 py-1.5 rounded border border-slate-200 text-center text-xs"></td>
                    <td class="p-1.5 align-top"><input type="number" min="0" step="any" value="${item.qty}" oninput="updateSaleItem(${idx},'qty',this.value)" class="w-full px-1.5 py-1.5 rounded border border-slate-200 text-center text-xs font-semibold"></td>
                    <td class="p-1.5 align-top"><input type="number" min="0" step="0.01" value="${item.price}" oninput="updateSaleItem(${idx},'price',this.value)" class="w-full px-1.5 py-1.5 rounded border border-slate-200 text-right text-xs font-semibold"></td>
                    <td class="p-1.5 align-top text-center">${formatStockCell(prod)}</td>
                    <td class="p-1.5 align-top text-right pt-2.5 font-bold text-xs"><span id="sale-row-subtotal-${idx}">${(item.qty * item.price).toFixed(2)}</span></td>
                    <td class="p-1.5 align-top text-center pt-1.5 no-print"><button onclick="eliminarFilaVenta(${idx})" class="text-slate-400 hover:text-rose-600 font-bold">✕</button></td>
                </tr>`;
            }).join('');
            recalcSaleTotals();
        }
        function recalcSaleTotals() {
            const total = currentSaleItems.reduce((a, b) => a + (b.qty * b.price), 0);
            document.getElementById('sale-grand-total').textContent = total.toFixed(2);
            document.getElementById('sale-items-count').textContent = currentSaleItems.length;
        }
        function guardarNotaVenta() {
            const client = document.getElementById('sale-client').value.trim();
            if (!client) { showToast('Ingresa el nombre del cliente.', 'error'); return false; }
            for (const item of currentSaleItems) {
                const prod = products.find(p => p.id === item.productId || (item.code && p.code === item.code));
                if (prod) {
                    if (prod.availability === 'A Pedido') {
                        prod.deliveryStatus = 'ENTREGADO';
                    } else {
                        prod.stock = Math.max(0, (parseFloat(prod.stock) || 0) - (parseFloat(item.qty) || 0));
                    }
                }
            }
            const number = document.getElementById('sale-number').value.trim();
            const record = {
                id: 'v_' + Date.now(),
                number,
                date: document.getElementById('sale-date').value,
                client,
                nit: document.getElementById('sale-nit').value.trim() || 'S/N',
                notes: document.getElementById('sale-notes').value.trim(),
                items: JSON.parse(JSON.stringify(currentSaleItems)),
                total: currentSaleItems.reduce((a, b) => a + (b.qty * b.price), 0)
            };
            salesHistory.unshift(record);
            persistProducts();
            persistSales();
            saveOrUpdateClient(record.client, record.nit, '', '');
            if (number === formatSaleNumber(appConfig.nextSaleNumber || 1)) {
                appConfig.nextSaleNumber = (appConfig.nextSaleNumber || 1) + 1;
                persistConfig();
                document.getElementById('cfg-next-sale-num').value = appConfig.nextSaleNumber;
                document.getElementById('sale-number').value = formatSaleNumber(appConfig.nextSaleNumber);
            }
            renderProductsTable();
            renderSalesHistoryTable();
            showToast('Nota de venta guardada y stock actualizado.');
            return true;
        }
        function imprimirNotaVenta() {
            if (document.getElementById('sale-client').value.trim()) guardarNotaVenta();
            window.print();
        }
        function matchesAuditFilters(record) {
            const q = (document.getElementById('history-search')?.value || '').toLowerCase().trim();
            const from = document.getElementById('history-date-from')?.value || '';
            const to = document.getElementById('history-date-to')?.value || '';
            if (q) {
                const haystack = `${record.number || ''} ${record.client || ''} ${record.nit || ''} ${record.phone || ''} ${record.email || ''}`.toLowerCase();
                if (!haystack.includes(q)) return false;
            }
            if (from && record.date && record.date < from) return false;
            if (to && record.date && record.date > to) return false;
            return true;
        }
        function refreshAuditViews() {
            renderHistoryTable();
            renderSalesHistoryTable();
        }
        function clearAuditFilters() {
            const s = document.getElementById('history-search');
            const f = document.getElementById('history-date-from');
            const t = document.getElementById('history-date-to');
            if (s) s.value = '';
            if (f) f.value = '';
            if (t) t.value = '';
            refreshAuditViews();
        }
        function renderHistoryTable() {
            const tbody = document.getElementById('history-table-body');
            if (!tbody) return;
            const filtered = quotesHistory.filter(matchesAuditFilters);
            if (!filtered.length) { tbody.innerHTML = `<tr><td colspan="8" class="py-8 text-center text-slate-400">Sin cotizaciones registradas.</td></tr>`; return; }
            tbody.innerHTML = filtered.map(q => `
                <tr class="hover:bg-slate-50">
                    <td class="py-3 px-4 font-mono font-bold text-blue-700">${escapeHtml(q.number)}</td>
                    <td class="py-3 px-4 text-slate-600">${escapeHtml(q.date)}</td>
                    <td class="py-3 px-4 font-semibold">${escapeHtml(q.client)}</td>
                    <td class="py-3 px-4 text-slate-600">${escapeHtml(q.nit)}</td>
                    <td class="py-3 px-4 text-slate-600">
                        <div>${escapeHtml(q.phone || '-')}</div>
                        <div class="text-[10px] text-slate-400">${escapeHtml(q.email || '-')}</div>
                    </td>
                    <td class="py-3 px-4 text-center">${(q.items || []).length}</td>
                    <td class="py-3 px-4 text-right font-bold">Bs. ${Number(q.total || 0).toFixed(2)}</td>
                    <td class="py-3 px-4 text-right whitespace-nowrap">
                        <button onclick="openQuotePDF('${q.id}')" class="px-2 py-1 rounded bg-rose-50 text-rose-700 font-semibold mr-1">PDF</button>
                        <button onclick="loadQuoteToEditor('${q.id}')" class="px-2 py-1 rounded bg-blue-50 text-blue-700 font-semibold mr-1">Ver</button>
                        <button onclick="convertQuoteToSale('${q.id}')" class="px-2 py-1 rounded bg-emerald-50 text-emerald-700 font-semibold mr-1">Vender</button>
                        <button onclick="deleteQuote('${q.id}')" class="px-2 py-1 rounded bg-slate-100 text-slate-700 font-semibold">Eliminar</button>
                    </td>
                </tr>`).join('');
        }
        function renderInlineQuotesHistory() {
            const tbody = document.getElementById('quote-inline-history-body');
            const countEl = document.getElementById('quote-inline-count');
            if (!tbody) return;
            const q = (document.getElementById('quote-inline-search')?.value || '').toLowerCase().trim();
            const filtered = quotesHistory.filter(it => !q || `${it.number || ''} ${it.client || ''} ${it.nit || ''} ${it.phone || ''} ${it.email || ''}`.toLowerCase().includes(q));
            if (countEl) countEl.textContent = filtered.length;
            if (!filtered.length) { tbody.innerHTML = `<tr><td colspan="7" class="py-8 text-center text-slate-400">Sin cotizaciones registradas.</td></tr>`; return; }
            tbody.innerHTML = filtered.map(it => {
                const detail = (it.items || []).map(x => `${x.qty}x ${x.detail || 'Ítem'}`).join(', ');
                return `
                <tr class="hover:bg-slate-50">
                    <td class="py-3 px-4 font-mono font-bold text-blue-700">${escapeHtml(it.number)}</td>
                    <td class="py-3 px-4 text-slate-600"><div>${escapeHtml(it.date)}</div><div class="text-[10px] text-slate-400">Validez: ${escapeHtml(it.validity || '7 días')}</div></td>
                    <td class="py-3 px-4">
                        <div class="font-semibold text-slate-900">${escapeHtml(it.client)}</div>
                        <div class="text-[10px] text-slate-500">NIT/CI: ${escapeHtml(it.nit || 'S/N')}</div>
                        <div class="text-[10px] text-slate-500">Cel: ${escapeHtml(it.phone || '-')} • ${escapeHtml(it.email || '-')}</div>
                    </td>
                    <td class="py-3 px-4 text-slate-600 max-w-[240px] truncate" title="${escapeAttr(detail)}">${escapeHtml(detail || '-')}</td>
                    <td class="py-3 px-4 text-right font-bold">Bs. ${Number(it.total || 0).toFixed(2)}</td>
                    <td class="py-3 px-4 text-center"><span class="px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 text-[10px] font-bold">EMITIDA</span></td>
                    <td class="py-3 px-4 text-right whitespace-nowrap">
                        <button onclick="openQuotePDF('${it.id}')" class="px-2 py-1 rounded bg-rose-50 text-rose-700 font-semibold mr-1">PDF</button>
                        <button onclick="loadQuoteToEditor('${it.id}')" class="px-2 py-1 rounded bg-blue-50 text-blue-700 font-semibold mr-1">Ver</button>
                        <button onclick="convertQuoteToSale('${it.id}')" class="px-2 py-1 rounded bg-emerald-50 text-emerald-700 font-semibold mr-1">Vender</button>
                        <button onclick="deleteQuote('${it.id}')" class="px-2 py-1 rounded bg-slate-100 text-slate-700 font-semibold">Eliminar</button>
                    </td>
                </tr>`;
            }).join('');
        }
        function buildQuotePDFDocumentHtml(q) {
            const logoHtml = appConfig.logo
                ? `<img src="${appConfig.logo}" alt="Logo" style="width:72px;height:72px;object-fit:contain;">`
                : DEFAULT_LOGO_SVG;
            const subtotal = Number(q.total || 0);
            const discount = Number(q.discount || 0);
            const grandTotal = Math.max(0, subtotal - discount);
            const rowsHtml = (q.items || []).map((it, i) => `
                <tr>
                    <td style="padding:7px 6px;border-bottom:1px solid #e2e8f0;text-align:center;color:#475569;">${i + 1}</td>
                    <td style="padding:7px 6px;border-bottom:1px solid #e2e8f0;font-weight:600;color:#0f172a;">${escapeHtml(it.detail || '-')}</td>
                    <td style="padding:7px 6px;border-bottom:1px solid #e2e8f0;color:#334155;">${escapeHtml(it.brand || '-')}</td>
                    <td style="padding:7px 6px;border-bottom:1px solid #e2e8f0;color:#334155;">${escapeHtml(it.model || '-')}</td>
                    <td style="padding:7px 6px;border-bottom:1px solid #e2e8f0;color:#334155;">${escapeHtml(it.color || '-')}</td>
                    <td style="padding:7px 6px;border-bottom:1px solid #e2e8f0;text-align:center;color:#334155;">${escapeHtml(it.unit || 'Unidad')}</td>
                    <td style="padding:7px 6px;border-bottom:1px solid #e2e8f0;text-align:center;font-weight:700;color:#0f172a;">${Number(it.qty || 0)}</td>
                    <td style="padding:7px 6px;border-bottom:1px solid #e2e8f0;text-align:right;color:#0f172a;">${Number(it.price || 0).toFixed(2).replace('.', ',')}</td>
                    <td style="padding:7px 6px;border-bottom:1px solid #e2e8f0;text-align:right;font-weight:700;color:#0f172a;">${(Number(it.qty || 0) * Number(it.price || 0)).toFixed(2).replace('.', ',')}</td>
                </tr>`).join('');

            return `
                <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:16px;padding-bottom:16px;border-bottom:2px solid #0f172a;flex-wrap:wrap;">
                    <div style="display:flex;align-items:flex-start;gap:14px;">
                        <div style="width:76px;height:76px;border-radius:12px;border:1px solid #e2e8f0;display:flex;align-items:center;justify-content:center;overflow:hidden;background:#ffffff;flex-shrink:0;">
                            ${logoHtml}
                        </div>
                        <div style="font-size:10.5px;line-height:1.45;color:#475569;">
                            <div style="font-size:19px;font-weight:800;color:#0f172a;line-height:1.1;">${escapeHtml(appConfig.name)}</div>
                            <div style="color:#0284c7;font-weight:600;font-size:10.5px;margin-bottom:4px;">Equipos y Servicios Tecnológicos</div>
                            <div><strong>NIT:</strong> ${escapeHtml(appConfig.nit || '7648278014')} &nbsp;&bull;&nbsp; ${escapeHtml(appConfig.email || 'msconfigbeni@gmail.com')}</div>
                            <div><strong>Tel:</strong> ${escapeHtml(appConfig.phone || '+591 77463893')}</div>
                            <div><strong>Dir:</strong> ${escapeHtml(appConfig.address || 'Zona Sitraluz, Calle #3 S/N, Trinidad - Beni')}</div>
                            <div style="font-weight:600;color:#0f172a;margin-top:2px;">fb.com/msconfigbeni &nbsp;&bull;&nbsp; msconfigbeni</div>
                        </div>
                    </div>
                    <div style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:12px;padding:10px 14px;min-width:190px;text-align:right;font-size:10.5px;">
                        <span style="display:inline-block;background:#2563eb;color:#ffffff;font-size:9px;font-weight:700;padding:2px 8px;border-radius:999px;margin-bottom:4px;">${q.type === 'SERVICIO' ? 'SERVICIOS' : 'COTIZACIÓN'}</span>
                        <div style="font-family:monospace;font-size:15px;font-weight:800;color:#0f172a;">N° ${escapeHtml(q.number)}</div>
                        <div style="color:#475569;margin-top:3px;">Fecha: <strong style="color:#0f172a;">${escapeHtml(q.date)}</strong></div>
                        <div style="color:#475569;">Validez: <strong style="color:#0f172a;">${escapeHtml(q.validity || '7 días')}</strong></div>
                    </div>
                </div>

                <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:10px 14px;margin-top:14px;display:grid;grid-template-columns:1.5fr 1fr 1fr 1.3fr;gap:12px;font-size:10.5px;">
                    <div>
                        <div style="color:#64748b;font-size:9.5px;">Cliente / Razón Social:</div>
                        <div style="font-weight:700;color:#0f172a;margin-top:1px;">${escapeHtml(q.client || '-')}</div>
                    </div>
                    <div>
                        <div style="color:#64748b;font-size:9.5px;">NIT / CI:</div>
                        <div style="font-weight:700;color:#0f172a;margin-top:1px;">${escapeHtml(q.nit || '-')}</div>
                    </div>
                    <div>
                        <div style="color:#64748b;font-size:9.5px;">Celular / Contacto:</div>
                        <div style="font-weight:700;color:#0f172a;margin-top:1px;">${escapeHtml(q.phone || '-')}</div>
                    </div>
                    <div>
                        <div style="color:#64748b;font-size:9.5px;">Email:</div>
                        <div style="font-weight:700;color:#0f172a;margin-top:1px;">${escapeHtml(q.email || '-')}</div>
                    </div>
                </div>

                <table style="width:100%;border-collapse:collapse;margin-top:14px;font-size:10px;">
                    <thead>
                        <tr style="background:#0f172a;color:#ffffff;font-size:9px;text-transform:uppercase;letter-spacing:0.3px;">
                            <th style="padding:7px 6px;text-align:center;border-top-left-radius:8px;width:36px;">NRO.</th>
                            <th style="padding:7px 6px;text-align:left;">NOMBRE / DETALLE DEL PRODUCTO</th>
                            <th style="padding:7px 6px;text-align:left;">MARCA</th>
                            <th style="padding:7px 6px;text-align:left;">MODELO</th>
                            <th style="padding:7px 6px;text-align:left;">COLOR</th>
                            <th style="padding:7px 6px;text-align:center;">UNIDAD</th>
                            <th style="padding:7px 6px;text-align:center;">CANT.</th>
                            <th style="padding:7px 6px;text-align:right;">P. UNIT.</th>
                            <th style="padding:7px 6px;text-align:right;border-top-right-radius:8px;">SUBTOTAL</th>
                        </tr>
                    </thead>
                    <tbody>${rowsHtml}</tbody>
                </table>

                <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:16px;margin-top:16px;flex-wrap:wrap;">
                    <div style="flex:1;min-width:220px;">
                        <div style="font-size:9px;font-weight:700;color:#64748b;text-transform:uppercase;margin-bottom:4px;">OBSERVACIONES Y CONDICIONES</div>
                        <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:10px 12px;font-size:10px;color:#475569;line-height:1.45;">
                            ${escapeHtml(q.notes || 'Precios expresados en moneda local. Productos con disponibilidad "A Pedido" sujetos a confirmación de entrega. Gracias por su preferencia.')}
                        </div>
                    </div>
                    <div style="width:230px;background:#f8fafc;border:1px solid #cbd5e1;border-radius:10px;padding:10px 14px;font-size:10.5px;">
                        <div style="display:flex;justify-content:space-between;color:#475569;margin-bottom:4px;">
                            <span>Subtotal:</span>
                            <strong style="color:#0f172a;">Bs. ${subtotal.toFixed(2).replace('.', ',')}</strong>
                        </div>
                        <div style="display:flex;justify-content:space-between;color:#475569;margin-bottom:6px;">
                            <span>Descuento:</span>
                            <strong style="color:#0f172a;">Bs. ${discount.toFixed(2).replace('.', ',')}</strong>
                        </div>
                        <div style="display:flex;justify-content:space-between;align-items:center;border-top:1px solid #cbd5e1;padding-top:6px;">
                            <strong style="color:#0f172a;font-size:11px;">TOTAL GENERAL:</strong>
                            <strong style="color:#2563eb;font-size:13.5px;">Bs. ${grandTotal.toFixed(2).replace('.', ',')}</strong>
                        </div>
                    </div>
                </div>

                <div style="margin-top:20px;padding-top:10px;border-top:1px solid #e2e8f0;text-align:center;font-size:9px;color:#94a3b8;">
                    ${escapeHtml(appConfig.name)} &bull; ${escapeHtml(appConfig.phone || '')} &bull; ${escapeHtml(appConfig.email || '')} &bull; Trinidad - Beni
                </div>
            `;
        }

        function openQuotePDF(id) {
            const q = quotesHistory.find(it => it.id === id);
            if (!q) return;
            activePDFQuoteId = id;
            const titleEl = document.getElementById('pdf-modal-title');
            const sheetEl = document.getElementById('pdf-preview-sheet');
            const modalEl = document.getElementById('pdf-preview-modal');
            if (titleEl) {
                const label = q.type === 'SERVICIO' ? 'Cotización de Servicios' : 'Cotización de Productos';
                titleEl.textContent = `${label} ${q.number} — Vista PDF`;
            }
            if (sheetEl) sheetEl.innerHTML = buildQuotePDFDocumentHtml(q);
            if (modalEl) {
                modalEl.classList.remove('hidden');
                modalEl.classList.add('flex');
            }
        }

        function closePDFPreview() {
            const modalEl = document.getElementById('pdf-preview-modal');
            if (modalEl) {
                modalEl.classList.add('hidden');
                modalEl.classList.remove('flex');
            }
        }

        function printCurrentPDFPreview() {
            const q = quotesHistory.find(it => it.id === activePDFQuoteId);
            if (!q) return;
            const docHtml = buildQuotePDFDocumentHtml(q);
            const win = window.open('', '_blank', 'width=850,height=1000');
            if (!win) {
                showToast('Permite ventanas emergentes para imprimir el PDF.', 'error');
                return;
            }
            win.document.write(`<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8"><title>${escapeHtml(q.number)}_${escapeHtml(q.client)}</title>
                <style>
                    @page { size: auto; margin: 8mm 10mm 10mm 10mm; }
                    html, body {
                        font-family: 'Inter', Arial, sans-serif;
                        color: #0f172a;
                        margin: 0;
                        padding: 0;
                        background: #ffffff;
                        display: block;
                        vertical-align: top;
                        -webkit-print-color-adjust: exact !important;
                        print-color-adjust: exact !important;
                    }
                    .sheet {
                        width: 100%;
                        max-width: 720px;
                        margin: 0 auto;
                        padding: 4px 8px 8px 8px;
                        box-sizing: border-box;
                    }
                </style></head><body><div class="sheet">${docHtml}</div>
                <script>window.onload=function(){setTimeout(function(){window.print();},150);};<\/script></body></html>`);
            win.document.close();
        }
        function loadQuoteToEditor(id) {
            const q = quotesHistory.find(it => it.id === id);
            if (!q) return;
            if (q.type === 'SERVICIO') {
                document.getElementById('serv-number').value = q.number;
                document.getElementById('serv-date').value = q.date;
                document.getElementById('serv-validity').value = q.validity || '7 días';
                document.getElementById('serv-client').value = q.client;
                document.getElementById('serv-nit').value = q.nit;
                document.getElementById('serv-phone').value = q.phone || '';
                document.getElementById('serv-email').value = q.email || '';
                document.getElementById('serv-notes').value = q.notes || '';
                currentServiceItems = (q.items||[]).map(it => ({ productId: it.productId||null, detail: it.detail||'', qty: it.qty||1, price: it.price||0 }));
                renderServiceItems();
                switchTab('servicios');
            } else {
                document.getElementById('quote-number').value = q.number;
                document.getElementById('quote-date').value = q.date;
                document.getElementById('quote-validity').value = q.validity || '7 días';
                document.getElementById('quote-client').value = q.client;
                document.getElementById('quote-nit').value = q.nit;
                document.getElementById('quote-phone').value = q.phone || '';
                document.getElementById('quote-email').value = q.email || '';
                document.getElementById('quote-notes').value = q.notes || '';
                currentQuoteItems = JSON.parse(JSON.stringify(q.items || []));
                renderQuoteItems();
                switchTab('cotizar');
            }
            showToast(`Cotización ${q.number} cargada.`, 'info');
        }
        function deleteQuote(id) {
            const q = quotesHistory.find(it => it.id === id);
            if (!q) return;
            askConfirm('Eliminar Cotización', `¿Eliminar ${q.number}?`, () => {
                quotesHistory = quotesHistory.filter(it => it.id !== id);
                persistQuotes();
                renderHistoryTable();
                renderInlineQuotesHistory();
                showToast(`Cotización ${q.number} eliminada.`);
            });
        }
        function convertQuoteToSale(id) {
            const q = quotesHistory.find(it => it.id === id);
            if (!q) return;
            document.getElementById('sale-number').value = formatSaleNumber(appConfig.nextSaleNumber || 1);
            document.getElementById('sale-date').value = getTodayISO();
            document.getElementById('sale-client').value = q.client;
            document.getElementById('sale-nit').value = q.nit;
            document.getElementById('sale-notes').value = `Convertida desde ${q.number}. ` + (q.notes || '');
            currentSaleItems = (q.items||[]).map(it => ({ productId: it.productId||null, code: it.code||'ITEM', detail: it.detail||'', brand: it.brand||'', model: it.model||'', color: it.color||'', unit: it.unit||'Pza', qty: it.qty||1, price: it.price||0 }));
            renderSaleItems();
            switchTab('venta');
            showToast(`Cotización ${q.number} cargada en Nota de Venta.`, 'info');
        }
        function renderSalesHistoryTable() {
            const tbody = document.getElementById('sales-history-table-body');
            if (!tbody) return;
            const filtered = salesHistory.filter(matchesAuditFilters);
            document.getElementById('kpi-sales-count').textContent = filtered.length;
            document.getElementById('kpi-total-income').textContent = filtered.reduce((a, s) => a + (parseFloat(s.total)||0), 0).toFixed(2);
            updateSaleKPIs();
            if (!filtered.length) { tbody.innerHTML = `<tr><td colspan="7" class="py-8 text-center text-slate-400">Sin notas de venta.</td></tr>`; return; }
            tbody.innerHTML = filtered.map(s => `
                <tr class="hover:bg-slate-50">
                    <td class="py-3 px-4 font-mono font-bold text-emerald-700">${escapeHtml(s.number)}</td>
                    <td class="py-3 px-4 text-slate-600">${escapeHtml(s.date)}</td>
                    <td class="py-3 px-4 font-semibold">${escapeHtml(s.client)}</td>
                    <td class="py-3 px-4 text-slate-600">${escapeHtml(s.nit)}</td>
                    <td class="py-3 px-4 text-center">${(s.items||[]).length}</td>
                    <td class="py-3 px-4 text-right font-bold">Bs. ${Number(s.total||0).toFixed(2)}</td>
                    <td class="py-3 px-4 text-right whitespace-nowrap">
                        <button onclick="loadSaleToEditor('${s.id}')" class="px-2 py-1 rounded bg-emerald-50 text-emerald-700 font-semibold mr-1">Ver / Imprimir</button>
                        <button onclick="deleteSale('${s.id}')" class="px-2 py-1 rounded bg-rose-50 text-rose-700 font-semibold">Eliminar</button>
                    </td>
                </tr>`).join('');
        }
        function loadSaleToEditor(id) {
            const s = salesHistory.find(it => it.id === id);
            if (!s) return;
            document.getElementById('sale-number').value = s.number;
            document.getElementById('sale-date').value = s.date;
            document.getElementById('sale-client').value = s.client;
            document.getElementById('sale-nit').value = s.nit;
            document.getElementById('sale-notes').value = s.notes || '';
            currentSaleItems = JSON.parse(JSON.stringify(s.items || []));
            renderSaleItems();
            switchTab('venta');
        }
        function deleteSale(id) {
            const s = salesHistory.find(it => it.id === id);
            if (!s) return;
            askConfirm('Eliminar Nota de Venta', `¿Eliminar ${s.number} y devolver el stock?`, () => {
                (s.items||[]).forEach(item => {
                    const p = products.find(x => x.id === item.productId || (item.code && x.code === item.code));
                    if (p) p.stock = (parseFloat(p.stock)||0) + (parseFloat(item.qty)||0);
                });
                salesHistory = salesHistory.filter(it => it.id !== id);
                persistProducts(); persistSales();
                renderProductsTable(); renderSalesHistoryTable();
                showToast(`Venta ${s.number} eliminada y stock restaurado.`);
            });
        }
        function updateSaleKPIs() {
            const today = getTodayISO();
            document.getElementById('sale-kpi-total-income').textContent = 'Bs. ' + salesHistory.reduce((a, s) => a + (parseFloat(s.total)||0), 0).toFixed(2);
            document.getElementById('sale-kpi-today-income').textContent = 'Bs. ' + salesHistory.filter(s => s.date === today).reduce((a, s) => a + (parseFloat(s.total)||0), 0).toFixed(2);
            document.getElementById('sale-kpi-sales-count').textContent = salesHistory.length;
            document.getElementById('sale-kpi-units-sold').textContent = salesHistory.reduce((a, s) => a + (s.items||[]).reduce((sum, it) => sum + (parseFloat(it.qty)||0), 0), 0);
        }

        // --- BASE DE DATOS ---
        function toggleDeliveryField() {
            const isOrder = document.getElementById('prod-availability').value === 'A Pedido';
            const sel = document.getElementById('prod-delivery');
            const wrap = document.getElementById('delivery-status-wrapper');
            sel.disabled = !isOrder;
            if (isOrder) {
                if (sel.value === 'N/A') sel.value = 'NO ENTREGADO';
                sel.className = 'w-full px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500';
                wrap.classList.remove('opacity-60');
            } else {
                sel.value = 'N/A';
                sel.className = 'w-full px-3 py-2 rounded-lg border border-slate-300 text-xs bg-slate-100 text-slate-500 cursor-not-allowed focus:outline-none';
                wrap.classList.add('opacity-60');
            }
        }
        function saveProduct(e) {
            e.preventDefault();
            const editId = document.getElementById('prod-edit-id').value;
            const avail = document.getElementById('prod-availability').value;
            const data = {
                id: editId || 'p_' + Date.now(),
                code: document.getElementById('prod-code').value.trim(),
                name: document.getElementById('prod-name').value.trim(),
                brand: document.getElementById('prod-brand').value.trim(),
                model: document.getElementById('prod-model').value.trim(),
                color: document.getElementById('prod-color').value.trim(),
                unit: document.getElementById('prod-unit').value,
                price: parseFloat(document.getElementById('prod-price').value) || 0,
                stock: parseInt(document.getElementById('prod-stock').value) || 0,
                availability: avail,
                deliveryStatus: avail === 'A Pedido' ? document.getElementById('prod-delivery').value : 'N/A'
            };
            if (editId) { const i = products.findIndex(p => p.id === editId); if (i !== -1) products[i] = data; }
            else products.unshift(data);
            persistProducts(); resetProductForm(); renderProductsTable();
            showToast(editId ? 'Producto actualizado.' : 'Producto registrado.');
        }
        function resetProductForm() {
            document.getElementById('product-form').reset();
            document.getElementById('prod-edit-id').value = '';
            document.getElementById('prod-form-title').textContent = 'Registrar Nuevo Producto';
            document.getElementById('prod-cancel-edit').classList.add('hidden');
            toggleDeliveryField();
        }
        function editProduct(id) {
            const p = products.find(it => it.id === id);
            if (!p) return;
            document.getElementById('prod-edit-id').value = p.id;
            document.getElementById('prod-code').value = p.code;
            document.getElementById('prod-name').value = p.name;
            document.getElementById('prod-brand').value = p.brand;
            document.getElementById('prod-model').value = p.model;
            document.getElementById('prod-color').value = p.color || '';
            document.getElementById('prod-unit').value = p.unit || 'Pza';
            document.getElementById('prod-price').value = p.price;
            document.getElementById('prod-stock').value = p.stock;
            document.getElementById('prod-availability').value = p.availability;
            toggleDeliveryField();
            if (p.availability === 'A Pedido') document.getElementById('prod-delivery').value = p.deliveryStatus || 'NO ENTREGADO';
            document.getElementById('prod-form-title').textContent = 'Editar Producto';
            document.getElementById('prod-cancel-edit').classList.remove('hidden');
        }
        function deleteProduct(id) {
            askConfirm('Eliminar Producto', '¿Eliminar este producto de la base de datos?', () => {
                products = products.filter(p => p.id !== id);
                persistProducts(); renderProductsTable();
                showToast('Producto eliminado.');
            });
        }
        function adjustStock(id, delta) {
            const p = products.find(it => it.id === id);
            if (!p) return;
            p.stock = Math.max(0, (parseInt(p.stock)||0) + delta);
            persistProducts(); renderProductsTable();
        }
        function toggleDeliveryStatus(id) {
            const p = products.find(it => it.id === id);
            if (!p || p.availability !== 'A Pedido') return;
            p.deliveryStatus = p.deliveryStatus === 'ENTREGADO' ? 'NO ENTREGADO' : 'ENTREGADO';
            persistProducts(); renderProductsTable();
        }
        function setProductFilter(f) {
            currentProductFilter = f;
            document.querySelectorAll('.filter-btn').forEach(btn => {
                btn.className = btn.dataset.filter === f
                    ? 'filter-btn px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-900 text-white'
                    : 'filter-btn px-3 py-1.5 rounded-lg text-xs font-semibold bg-white border border-slate-300 text-slate-600 hover:bg-slate-50';
            });
            renderProductsTable();
        }
        function renderProductsTable() {
            const tbody = document.getElementById('products-table-body');
            if (!tbody) return;
            const q = (document.getElementById('prod-search')?.value || '').toLowerCase().trim();
            const filtered = products.filter(p => {
                const okQ = !q || p.code.toLowerCase().includes(q) || p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q) || p.model.toLowerCase().includes(q);
                if (!okQ) return false;
                if (currentProductFilter === 'En Stock') return p.availability === 'En Stock';
                if (currentProductFilter === 'A Pedido') return p.availability === 'A Pedido';
                if (currentProductFilter === 'NO ENTREGADO') return p.availability === 'A Pedido' && p.deliveryStatus === 'NO ENTREGADO';
                return true;
            });
            if (!filtered.length) { tbody.innerHTML = `<tr><td colspan="8" class="py-8 text-center text-slate-400">No se encontraron productos.</td></tr>`; return; }
            tbody.innerHTML = filtered.map(p => `
                <tr class="hover:bg-slate-50">
                    <td class="py-3 px-4 font-mono font-bold text-slate-700">${escapeHtml(p.code)}</td>
                    <td class="py-3 px-4"><div class="font-semibold text-slate-900">${escapeHtml(p.name)}</div><div class="text-[11px] text-slate-500">${escapeHtml(p.brand)} • ${escapeHtml(p.model)}</div></td>
                    <td class="py-3 px-3 text-center text-slate-600">${escapeHtml(p.color||'-')}</td>
                    <td class="py-3 px-3 text-center whitespace-nowrap">
                        <button onclick="adjustStock('${p.id}',-1)" class="px-1.5 py-0.5 rounded bg-slate-100 hover:bg-slate-200 font-bold">-</button>
                        <span class="mx-1.5 font-bold ${p.stock>0?'text-emerald-700':'text-rose-600'}">${p.stock}</span>
                        <button onclick="adjustStock('${p.id}',1)" class="px-1.5 py-0.5 rounded bg-slate-100 hover:bg-slate-200 font-bold">+</button>
                    </td>
                    <td class="py-3 px-3 text-right font-bold">Bs. ${Number(p.price).toFixed(2)}</td>
                    <td class="py-3 px-3 text-center"><span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${p.availability==='En Stock'?'bg-emerald-100 text-emerald-700':'bg-amber-100 text-amber-800'}">${escapeHtml(p.availability)}</span></td>
                    <td class="py-3 px-3 text-center">${p.availability==='A Pedido'?`<button onclick="toggleDeliveryStatus('${p.id}')" class="px-2 py-0.5 rounded-full text-[10px] font-bold ${p.deliveryStatus==='ENTREGADO'?'bg-blue-100 text-blue-700':'bg-rose-100 text-rose-700'}">${escapeHtml(p.deliveryStatus)}</button>`:`<span class="text-slate-400">N/A</span>`}</td>
                    <td class="py-3 px-4 text-right whitespace-nowrap">
                        <button onclick="editProduct('${p.id}')" class="px-2 py-1 rounded bg-blue-50 text-blue-700 font-semibold mr-1">Editar</button>
                        <button onclick="deleteProduct('${p.id}')" class="px-2 py-1 rounded bg-rose-50 text-rose-700 font-semibold">Eliminar</button>
                    </td>
                </tr>`).join('');
        }
        function formatStockCell(prod) {
            if (!prod) return `<span class="text-[10px] text-slate-400">Manual</span>`;
            const cls = prod.stock > 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700';
            return `<span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${cls}">Stock: ${prod.stock}</span>`;
        }
        function buildSuggestDropdownHtml(mode, idx, query) {
            const q = (query||'').toLowerCase().trim();
            const matches = products.filter(p => !q || p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q) || p.model.toLowerCase().includes(q) || p.code.toLowerCase().includes(q));
            if (!matches.length) return `<div class="p-3 text-xs text-slate-400 text-center">Sin coincidencias.</div>`;
            const fn = mode === 'sale' ? 'selectSaleSuggestedProduct' : (mode === 'service' ? 'selectServiceSuggestedProduct' : 'selectSuggestedProduct');
            return matches.slice(0, 12).map(p => `
                <div onmousedown="${fn}(${idx},'${p.id}')" class="px-3 py-2 hover:bg-blue-50 cursor-pointer border-b border-slate-100 last:border-b-0 flex justify-between items-center gap-3">
                    <div class="min-w-0"><div class="text-xs font-bold text-slate-800 truncate">${escapeHtml(p.name)}</div><div class="text-[11px] text-slate-500 truncate">${escapeHtml(p.brand)} • ${escapeHtml(p.model)}</div></div>
                    <div class="text-right shrink-0"><div class="text-xs font-extrabold">Bs. ${Number(p.price).toFixed(2)}</div><div class="text-[10px] font-bold ${p.stock>0?'text-emerald-600':'text-rose-600'}">${p.stock>0?'Stock: '+p.stock:'SIN STOCK'}</div></div>
                </div>`).join('');
        }

        // --- EXPORTAR / IMPORTAR ---
        function csvCell(v) { return `"${String(v ?? '').replace(/"/g, '""')}"`; }
        function downloadBlob(content, filename, mime) {
            const url = URL.createObjectURL(new Blob([content], { type: mime }));
            const a = document.createElement('a'); a.href = url; a.download = filename; a.click(); URL.revokeObjectURL(url);
        }
        function exportQuotesCSV() {
            const rows = quotesHistory.map(q => [q.number, q.date, q.validity||'7 días', q.client, q.nit, q.phone||'', q.email||'', (q.items||[]).length, Number(q.total||0).toFixed(2)].map(csvCell).join(','));
            downloadBlob('\uFEFF' + [['Nro','Fecha','Validez','Cliente','NIT','Celular','Email','Items','Total'].map(csvCell).join(','), ...rows].join('\n'), 'cotizaciones_msconfig.csv', 'text/csv;charset=utf-8;');
        }
        function exportSalesCSV() {
            const rows = salesHistory.map(s => [s.number, s.date, s.client, s.nit, (s.items||[]).length, Number(s.total||0).toFixed(2)].map(csvCell).join(','));
            downloadBlob('\uFEFF' + [['Nro','Fecha','Cliente','NIT','Items','Total'].map(csvCell).join(','), ...rows].join('\n'), 'ventas_msconfig.csv', 'text/csv;charset=utf-8;');
        }
        function exportBackupJSON() { downloadLocalFile('database_seed.json'); }
        function importBackupJSON(event) {
            const file = event.target.files[0]; if (!file) return;
            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const data = JSON.parse(e.target.result);
                    if (data.config) { appConfig = { ...DEFAULT_CONFIG, ...data.config }; tempLogoBase64 = appConfig.logo; persistConfig(); }
                    if (Array.isArray(data.products)) { products = data.products; persistProducts(); }
                    if (Array.isArray(data.quotesHistory)) { quotesHistory = data.quotesHistory; persistQuotes(); }
                    if (Array.isArray(data.salesHistory)) { salesHistory = data.salesHistory; persistSales(); }
                    if (Array.isArray(data.clientsDirectory)) { clientsDirectory = data.clientsDirectory; persistClients(); }
                    applyConfigToUI(); renderProductsTable(); refreshAuditViews(); renderInlineQuotesHistory();
                    showToast('Respaldo restaurado.');
                } catch { showToast('Archivo JSON inválido.', 'error'); }
            };
            reader.readAsText(file); event.target.value = '';
        }
        function downloadLocalFile(filename) {
            let content = '', mime = 'text/plain;charset=utf-8';
            if (filename === 'index.html') { content = '<!DOCTYPE html>\n' + document.documentElement.outerHTML; mime = 'text/html;charset=utf-8'; }
            else if (filename === 'styles.css') { content = (document.querySelector('style')?.textContent || '').trim(); mime = 'text/css;charset=utf-8'; }
            else if (filename === 'app.js') { const sc = document.querySelectorAll('script'); content = (sc[sc.length - 1]?.textContent || '').trim(); mime = 'application/javascript;charset=utf-8'; }
            else if (filename === 'database_seed.json') { content = JSON.stringify({ app: 'MSCONFIG', config: appConfig, products, quotesHistory, salesHistory, clientsDirectory }, null, 2); mime = 'application/json;charset=utf-8'; }
            downloadBlob(content, filename, mime);
            showToast(`Archivo "${filename}" descargado.`);
        }

        function escapeHtml(s) { return s == null ? '' : String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
        function escapeAttr(s) { return escapeHtml(s).replace(/"/g,'&quot;'); }