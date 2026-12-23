const state = {
  lang: localStorage.getItem('atlas_lang') || 'en',
  vehicleId: SITE_CONFIG.lavage.vehicles[0].id,
  packageId: SITE_CONFIG.lavage.packages[0].id,
  activeCategory: 'All',
  searchQuery: '',
  vegOnly: false,
  tray: []
};

function t(key) {
  const dict = TRANSLATIONS[state.lang] || TRANSLATIONS.en;
  return dict[key] !== undefined ? dict[key] : (TRANSLATIONS.en[key] ?? key);
}

function fmtPrice(amount) {
  return `${Number(amount).toFixed(amount % 1 === 0 ? 0 : 2)} ${SITE_CONFIG.currency}`;
}

function showToast(message) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  document.getElementById('toastText').textContent = message;
  toast.classList.remove('hidden');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => toast.classList.add('hidden'), 2600);
}

function setLanguage(lang) {
  if (!TRANSLATIONS[lang]) return;
  state.lang = lang;
  localStorage.setItem('atlas_lang', lang);

  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';

  document.querySelectorAll('.lang-btn').forEach((btn) => {
    const active = btn.getAttribute('data-lang-btn') === lang;
    btn.className = active
      ? 'lang-btn px-2.5 py-1.5 rounded-lg text-[11px] font-mono font-bold transition bg-blue-700 text-white'
      : 'lang-btn px-2.5 py-1.5 rounded-lg text-[11px] font-mono font-bold transition text-slate-600 hover:bg-slate-100';
  });

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (key === 'heroTitle') el.innerHTML = t(key);
    else el.textContent = t(key);
  });

  const plate = document.getElementById('lavagePlate');
  const search = document.getElementById('menuSearch');
  const msg = document.getElementById('inquiryMessage');
  if (plate) plate.placeholder = t('platePlaceholder');
  if (search) search.placeholder = t('searchPlaceholder');
  if (msg) msg.placeholder = t('messagePlaceholder');

  const vegBtn = document.getElementById('vegToggleBtn');
  if (vegBtn) vegBtn.textContent = state.vegOnly ? t('vegOn') : t('vegOff');

  const topicSel = document.getElementById('inquiryTopic');
  if (topicSel) topicSel.innerHTML = t('topics').map((op) => `<option>${op}</option>`).join('');

  const pickupSel = document.getElementById('pickupTime');
  if (pickupSel) pickupSel.innerHTML = t('pickupModes').map((op) => `<option>${op}</option>`).join('');

  renderBindings();
  renderFuelTicker();
  renderLavageEstimator();
  renderMenu();
  renderTray();
  renderHours();
}

function renderBindings() {
  document.querySelectorAll('[data-bind]').forEach((el) => {
    const key = el.getAttribute('data-bind');
    if (SITE_CONFIG[key] !== undefined) el.textContent = SITE_CONFIG[key];
  });
  document.title = `${SITE_CONFIG.name} — ${t('tagline')}`;
  const cur = document.getElementById('currencyLabel');
  const phone = document.getElementById('phoneLink');
  const wa = document.getElementById('whatsappLink');
  const mail = document.getElementById('emailFooterLink');
  if (cur) cur.textContent = SITE_CONFIG.currency;
  if (phone) phone.href = `tel:${SITE_CONFIG.phone.replace(/\s+/g, '')}`;
  if (wa) wa.href = `https://wa.me/${SITE_CONFIG.whatsappNumber}`;
  if (mail) {
    mail.href = `mailto:${SITE_CONFIG.email}`;
    mail.textContent = SITE_CONFIG.email;
  }
}

function renderFuelTicker() {
  const container = document.getElementById('fuelTickerList');
  if (!container) return;
  container.innerHTML = SITE_CONFIG.fuels
    .map((f) => {
      const badge = f.badgeKey ? t(f.badgeKey) : f.badge;
      return `
        <div class="flex items-center justify-between rounded-2xl bg-white border border-slate-200 px-4 py-3.5">
          <div class="flex items-center gap-3">
            <span class="px-2 py-0.5 rounded-md bg-slate-100 font-mono text-[11px] text-slate-700">${badge}</span>
            <span class="font-semibold text-slate-900 text-sm">${t(f.nameKey)}</span>
          </div>
          <div class="font-mono font-bold text-base ${f.accent}">
            ${f.price.toFixed(2)} <span class="text-xs text-slate-500 font-normal">${SITE_CONFIG.currency}${f.unit}</span>
          </div>
        </div>`;
    })
    .join('');
}

function renderLavageEstimator() {
  const vContainer = document.getElementById('vehicleOptions');
  const pContainer = document.getElementById('packageOptions');
  if (!vContainer || !pContainer) return;

  vContainer.innerHTML = SITE_CONFIG.lavage.vehicles
    .map((v) => {
      const active = v.id === state.vehicleId;
      return `
        <button type="button" onclick="selectVehicle('${v.id}')" class="text-start p-3.5 rounded-2xl border transition ${
          active ? 'border-blue-700 bg-blue-50 text-slate-900' : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
        }">
          <div class="font-semibold text-sm">${t(v.labelKey)}</div>
          <div class="font-mono text-[11px] text-slate-500 mt-0.5">${Math.round(v.mult * 100)}% ${t('rateSuffix')}</div>
        </button>`;
    })
    .join('');

  pContainer.innerHTML = SITE_CONFIG.lavage.packages
    .map((p) => {
      const active = p.id === state.packageId;
      return `
        <button type="button" onclick="selectPackage('${p.id}')" class="text-start p-3.5 rounded-2xl border transition ${
          active ? 'border-red-600 bg-red-50 text-slate-900' : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
        }">
          <div class="font-semibold text-sm">${t(p.labelKey)}</div>
          <div class="text-[11px] text-slate-500 mt-1 line-clamp-2">${t(p.descKey)}</div>
        </button>`;
    })
    .join('');

  const slotSelect = document.getElementById('lavageSlot');
  if (slotSelect && !slotSelect.options.length) {
    slotSelect.innerHTML = SITE_CONFIG.lavage.slots.map((s) => `<option value="${s}">${s}</option>`).join('');
    slotSelect.addEventListener('change', updateLavageSummary);
  }
  updateLavageSummary();
}

function selectVehicle(id) { state.vehicleId = id; renderLavageEstimator(); }
function selectPackage(id) { state.packageId = id; renderLavageEstimator(); }

function updateLavageSummary() {
  const vehicle = SITE_CONFIG.lavage.vehicles.find((v) => v.id === state.vehicleId) || SITE_CONFIG.lavage.vehicles[0];
  const pkg = SITE_CONFIG.lavage.packages.find((p) => p.id === state.packageId) || SITE_CONFIG.lavage.packages[0];
  const slotSelect = document.getElementById('lavageSlot');
  const slot = (slotSelect && slotSelect.value) || SITE_CONFIG.lavage.slots[0];
  const total = Math.round(pkg.basePrice * vehicle.mult);

  document.getElementById('summaryVehicle').textContent = t(vehicle.labelKey);
  document.getElementById('summaryPackage').textContent = t(pkg.labelKey);
  document.getElementById('summarySlot').textContent = slot;
  document.getElementById('lavageDuration').textContent = `~${pkg.minutes} ${t('minSuffix')}`;
  document.getElementById('summaryPrice').textContent = fmtPrice(total);
}

function confirmLavageBooking() {
  const vehicle = SITE_CONFIG.lavage.vehicles.find((v) => v.id === state.vehicleId);
  const pkg = SITE_CONFIG.lavage.packages.find((p) => p.id === state.packageId);
  const slot = document.getElementById('lavageSlot').value;
  const plate = document.getElementById('lavagePlate').value.trim() || t('notProvided');
  const total = Math.round(pkg.basePrice * vehicle.mult);
  const ref = `LAV-${Math.floor(1000 + Math.random() * 9000)}`;

  const box = document.getElementById('lavageConfirmationBox');
  box.classList.remove('hidden');
  box.innerHTML = `<div class="font-mono font-bold">${ref}</div><div>${t(vehicle.labelKey)} · ${t(pkg.labelKey)} · ${slot} · ${plate}</div><div><strong>${fmtPrice(total)}</strong></div>`;
  showToast(`${ref} — ${slot}`);
}

function renderMenu() {
  const tabs = document.getElementById('menuCategoryTabs');
  const grid = document.getElementById('menuGrid');
  if (!tabs || !grid) return;

  const catKeys = ['All', ...new Set(SITE_CONFIG.menu.map((m) => m.catKey))];
  tabs.innerHTML = catKeys
    .map((key) => {
      const active = key === state.activeCategory;
      const label = key === 'All' ? t('allCats') : t(key);
      return `<button onclick="setCategory('${key}')" class="px-4 py-2 rounded-xl text-xs font-semibold border transition ${
        active ? 'bg-red-600 text-white border-red-600' : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-300'
      }">${label}</button>`;
    })
    .join('');

  const filtered = SITE_CONFIG.menu.filter((item) => {
    const matchesCat = state.activeCategory === 'All' || item.catKey === state.activeCategory;
    const matchesVeg = !state.vegOnly || item.veg;
    const q = state.searchQuery.trim().toLowerCase();
    const matchesSearch = !q || t(item.nameKey).toLowerCase().includes(q) || t(item.descKey).toLowerCase().includes(q);
    return matchesCat && matchesVeg && matchesSearch;
  });

  if (!filtered.length) {
    grid.innerHTML = `<div class="col-span-full glass-panel rounded-2xl p-8 text-center text-slate-500 text-sm">${t('noDishes')}</div>`;
    return;
  }

  grid.innerHTML = filtered
    .map((item) => `
      <article class="glass-panel rounded-3xl p-6 flex flex-col justify-between hover:border-blue-700/40 transition">
        <div>
          <div class="flex items-center justify-between gap-2 mb-3">
            <span class="text-[11px] font-mono px-2.5 py-1 rounded-lg bg-blue-50 text-blue-800 font-semibold">${t(item.catKey)}</span>
            <span class="text-[11px] font-mono text-slate-500">${item.prep}${item.veg ? ' · VEG' : ''}</span>
          </div>
          <h3 class="font-display text-lg font-bold text-slate-900">${t(item.nameKey)}</h3>
          <p class="text-slate-600 text-sm mt-1.5 leading-relaxed">${t(item.descKey)}</p>
        </div>
        <div class="mt-6 pt-4 border-t border-slate-200 flex items-center justify-between">
          <span class="font-mono font-bold text-red-600 text-base">${fmtPrice(item.price)}</span>
          <button onclick="addToTray('${item.id}')" class="px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold transition">${t('addToTray')}</button>
        </div>
      </article>`)
    .join('');
}

function setCategory(cat) { state.activeCategory = cat; renderMenu(); }

function toggleVegFilter() {
  state.vegOnly = !state.vegOnly;
  const btn = document.getElementById('vegToggleBtn');
  btn.textContent = state.vegOnly ? t('vegOn') : t('vegOff');
  btn.classList.toggle('border-red-600', state.vegOnly);
  btn.classList.toggle('text-red-700', state.vegOnly);
  renderMenu();
}

function addToTray(id) {
  const item = SITE_CONFIG.menu.find((m) => m.id === id);
  if (!item) return;
  const existing = state.tray.find((tItem) => tItem.id === id);
  if (existing) existing.qty += 1;
  else state.tray.push({ ...item, qty: 1 });
  renderTray();
  showToast(`${t('toastAdded')}: ${t(item.nameKey)}`);
}

function updateQty(id, delta) {
  const idx = state.tray.findIndex((tItem) => tItem.id === id);
  if (idx === -1) return;
  state.tray[idx].qty += delta;
  if (state.tray[idx].qty <= 0) state.tray.splice(idx, 1);
  renderTray();
}

function renderTray() {
  const badge = document.getElementById('trayCountBadge');
  const container = document.getElementById('trayItems');
  const subtotalEl = document.getElementById('traySubtotal');
  if (!badge || !container || !subtotalEl) return;

  const count = state.tray.reduce((acc, i) => acc + i.qty, 0);
  badge.textContent = count;

  if (!state.tray.length) {
    container.innerHTML = `<div class="text-sm text-slate-500 py-8 text-center">${t('trayEmpty')}</div>`;
    subtotalEl.textContent = fmtPrice(0);
    return;
  }

  container.innerHTML = state.tray
    .map((i) => `
      <div class="flex items-center justify-between rounded-2xl bg-slate-50 border border-slate-200 p-3.5">
        <div>
          <div class="text-sm font-semibold text-slate-900">${t(i.nameKey)}</div>
          <div class="text-xs font-mono text-red-600 font-semibold">${fmtPrice(i.price * i.qty)}</div>
        </div>
        <div class="flex items-center gap-2">
          <button onclick="updateQty('${i.id}', -1)" class="w-7 h-7 rounded-lg bg-slate-200 text-slate-900 text-xs font-bold">-</button>
          <span class="font-mono text-xs w-5 text-center">${i.qty}</span>
          <button onclick="updateQty('${i.id}', 1)" class="w-7 h-7 rounded-lg bg-slate-200 text-slate-900 text-xs font-bold">+</button>
        </div>
      </div>`)
    .join('');

  subtotalEl.textContent = fmtPrice(state.tray.reduce((acc, i) => acc + i.price * i.qty, 0));
}

function openTrayDrawer() { document.getElementById('trayDrawer').classList.remove('hidden'); }
function closeTrayDrawer() { document.getElementById('trayDrawer').classList.add('hidden'); }

function submitTrayOrder() {
  if (!state.tray.length) { showToast(t('toastEmptyTray')); return; }
  const mode = document.getElementById('pickupTime').value;
  const code = `ORD-${Math.floor(100 + Math.random() * 900)}`;
  const box = document.getElementById('trayConfirmation');
  box.classList.remove('hidden');
  box.textContent = `${code} — ${mode}`;
  state.tray = [];
  renderTray();
  showToast(code);
}

function renderHours() {
  const table = document.getElementById('hoursTable');
  if (!table) return;
  table.innerHTML = SITE_CONFIG.hours
    .map((h) => `
      <div class="flex items-center justify-between py-1.5 border-b border-slate-200/80">
        <span class="text-slate-700">${t(h.labelKey)}</span>
        <span class="font-mono text-xs text-blue-700 font-semibold">${h.timeKey ? t(h.timeKey) : h.time}</span>
      </div>`)
    .join('');
}

function copyAddress() {
  const text = `${SITE_CONFIG.name} — ${SITE_CONFIG.address}`;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => showToast(t('toastAddressCopied'))).catch(() => fallbackCopy(text));
  } else fallbackCopy(text);
}

function fallbackCopy(text) {
  const ta = document.createElement('textarea');
  ta.value = text;
  document.body.appendChild(ta);
  ta.select();
  try { document.execCommand('copy'); showToast(t('toastAddressCopied')); } catch (e) {}
  document.body.removeChild(ta);
}

function submitInquiry(e) {
  e.preventDefault();
  const status = document.getElementById('inquiryStatus');
  status.classList.remove('hidden');
  status.textContent = t('inquirySent');
  e.target.reset();
  showToast(t('toastInquiry'));
}

function initReveals() {
  const io = new IntersectionObserver(
    (entries) => entries.forEach((entry) => {
      if (entry.isIntersecting) { entry.target.classList.add('is-visible'); io.unobserve(entry.target); }
    }),
    { threshold: 0.1 }
  );
  document.querySelectorAll('.reveal').forEach((el) => io.observe(el));
}

async function loadSection(slotId, url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to load ${url}`);
  document.getElementById(slotId).innerHTML = await res.text();
}

async function bootApp() {
  await Promise.all([
    loadSection('slot-header', './sections/header.html'),
    loadSection('slot-hero', './sections/hero.html'),
    loadSection('slot-services', './sections/services.html'),
    loadSection('slot-lavage', './sections/lavage.html'),
    loadSection('slot-restaurant', './sections/restaurant.html'),
    loadSection('slot-contact', './sections/contact.html'),
    loadSection('slot-footer', './sections/footer.html'),
    loadSection('slot-tray', './sections/tray-drawer.html')
  ]);

  const search = document.getElementById('menuSearch');
  if (search) {
    search.addEventListener('input', (e) => {
      state.searchQuery = e.target.value;
      renderMenu();
    });
  }

  setLanguage(state.lang);
  initReveals();
}

bootApp();