const STORAGE_WISHLIST_KEY = 'silaistudio_final_wishlist';
const STORAGE_CART_KEY = 'silaistudio_final_cart';
const STORAGE_REVIEWS_KEY = 'silaistudio_final_reviews';
const STORAGE_ORDERS_KEY = 'silaistudio_final_orders';

function getDomMaterials() {
  const cards = Array.from(document.querySelectorAll('#materialsGrid .mat-card'));
  return cards.map((card, index) => {
    const id = Number(card.dataset.id) || index + 1;
    const category = card.dataset.cat || 'Fabric Material';
    const title = card.querySelector('.mat-title')?.textContent.trim() || `Material ${id}`;
    const shop = card.querySelector('.mat-shop')?.textContent.trim() || 'SilaiStudio Weaves';
    const weave = card.querySelector('.mat-spec')?.textContent.trim() || '';
    const priceText = card.querySelector('.mat-controls strong')?.textContent || '₹0';
    const price = Number(priceText.replace(/[^0-9.]/g, '')) || 0;
    const unit = card.querySelector('.mat-controls small')?.textContent.replace('/', '').trim() || 'meter';
    const imgEl = card.querySelector('.mat-media img');
    const img = imgEl ? (imgEl.getAttribute('src') || '') : '';
    return { id, category, title, price, unit, shop, weave, img, cardEl: card };
  });
}

function getDomTailors() {
  const cards = Array.from(document.querySelectorAll('#tailorsGrid .tailor-card'));
  return cards.map((card, index) => {
    const id = Number(card.dataset.tailorId) || index + 1;
    const name = card.querySelector('h4')?.textContent.trim() || `Tailor ${id}`;
    const specialty = card.querySelector('.tailor-badge')?.textContent.trim() || 'Bespoke Tailoring';
    const meta = card.querySelector('.tailor-meta-sub')?.textContent.trim() || '';
    const avatarEl = card.querySelector('.tailor-avatar');
    const avatar = avatarEl ? (avatarEl.getAttribute('src') || '') : '';
    const portfolio = Array.from(card.querySelectorAll('.portfolio-strip img')).map(img => img.getAttribute('src') || '');
    return { id, name, specialty, meta, avatar, portfolio };
  });
}

const HERO_EDITS = [
  {
    baseMatId: 3,
    trimMatId: 16,
    baseImg: '',
    trimImg: '',
    baseTag: 'BRIDAL WEAVE • 45" WIDTH',
    baseTitle: 'Crimson & Gold Katan Banarasi Brocade',
    trimTag: '+ Rajasthani Gota Trim',
    trimTitle: 'Antique Gold Zari Gota Patti',
    estimateTitle: '4.5m + 6m Trim • ₹7,080',
    estimateSub: 'Direct-to-Tailor Handover ✓'
  },
  {
    baseMatId: 4,
    trimMatId: 17,
    baseImg: '',
    trimImg: '',
    baseTag: 'MULBERRY SILK • 44" WIDTH',
    baseTitle: 'Deep Emerald Pure Mulberry Raw Silk',
    trimTag: '+ Alencon Scallop Lace',
    trimTitle: 'Alencon Ivory Scallop Bridal Lace',
    estimateTitle: '4.0m + 5m Lace • ₹5,100',
    estimateSub: '7-Day Size Fitting Included ✓'
  },
  {
    baseMatId: 2,
    trimMatId: 32,
    baseImg: '',
    trimImg: '',
    baseTag: 'ROYAL KATAN • 45" WIDTH',
    baseTitle: 'Azure Katan Banarasi Brocade',
    trimTag: '+ Zardosi Polki Motifs',
    trimTitle: 'Aurelia Zardosi & Polki Motif Set',
    estimateTitle: '3.5m + Motif Set • ₹4,900',
    estimateSub: 'Groom Atelier Express Dispatch ✓'
  }
];

const SILHOUETTES = [
  { name: 'Bridal Lehenga', desc: 'Flared Kali Lehenga, Choli & Scallop Dupatta' },
  { name: 'Anarkali', desc: 'Floor-grazing 16-kali Anarkali & Churidar' },
  { name: 'Groom Sherwani', desc: 'Structured Bandhgala Sherwani & Stole' },
  { name: 'Couture Blouse', desc: 'Padded Bridal Saree Blouse with Latkans' }
];

const TRENDING_TERMS = ['Aari', 'Silk', 'Lace', 'Kundan', 'Bridal', 'Zoya', 'Sajghar', 'Dupatta'];

function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) {
    return fallback;
  }
}

function saveJSON(key, val) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch (e) {}
}

const MATERIALS = getDomMaterials();
const TAILORS = getDomTailors();

const DEFAULT_ORDERS = [
  {
    id: 'ORD-9241',
    title: 'Crimson & Gold Katan Banarasi Brocade (3.5m)',
    amount: 4200,
    date: '01 Dec 2026',
    status: 'Order Placed',
    destination: `Direct to Tailor: ${TAILORS[0]?.name || 'Master Tailor'}`,
    payment: 'Google Pay (UPI)',
    img: MATERIALS[2]?.img || '',
    cancelReason: '',
    returnInfo: null
  },
  {
    id: 'ORD-8894',
    title: 'Deep Emerald Pure Mulberry Raw Silk (4m)',
    amount: 3400,
    date: '27 Nov 2026',
    status: 'Delivered',
    destination: 'Home Delivery (Pune 411045)',
    payment: 'PhonePe UPI',
    img: MATERIALS[3]?.img || '',
    cancelReason: '',
    returnInfo: null
  }
];

const state = {
  userName: 'Aarohi Deshmukh',
  city: 'Pune',
  activeCategory: 'ALL',
  searchQuery: '',
  acActiveIndex: -1,
  acFlatItems: [],
  wishlist: loadJSON(STORAGE_WISHLIST_KEY, [1, 4]),
  cart: loadJSON(STORAGE_CART_KEY, [{ id: 1, qty: 2.5 }]),
  orders: loadJSON(STORAGE_ORDERS_KEY, DEFAULT_ORDERS),
  deliveryMode: 'tailor',
  selectedTailor: TAILORS[0]?.name || 'Master Tailor',
  reviewsByTailor: loadJSON(STORAGE_REVIEWS_KEY, {
    1: [{ id: 1, author: 'Meera Kulkarni', stars: 5, text: 'Flawless bridal lehenga kalis and exact waist fitting on the very first trial!', photo: '' }]
  }),
  chatByTailor: {},
  activeTailorId: null,
  pendingReviewPhoto: '',
  pendingDamagePhotos: [],
  zoomState: { tailorId: null, idx: 0, scale: 1, ox: 50, oy: 50 },
  studio: {
    silhouette: 'Bridal Kali Lehenga',
    meters: 4.5,
    fabricId: MATERIALS[0]?.id || 1,
    laceId: MATERIALS.find(m => m.category === 'Lace Material')?.id || 16,
    size: 'M (36-30)',
    tailorName: TAILORS[0]?.name || 'Master Tailor'
  }
};

function showToast(msg) {
  const el = document.getElementById('toastPill');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.remove('show'), 2800);
}

function scrollToChapter(id) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: 'smooth' });
}

function resetHome() {
  state.activeCategory = 'ALL';
  state.searchQuery = '';
  const searchInput = document.getElementById('searchInput');
  if (searchInput) searchInput.value = '';
  document.getElementById('clearSearchBtn')?.classList.remove('visible');
  closeAutocomplete();
  document.querySelectorAll('.cat-chip').forEach(c => c.classList.toggle('active', c.dataset.filter === 'ALL'));
  filterMaterialsDom();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function handleCityChange(city) {
  state.city = city;
  showToast(`Atelier hub switched to ${city}`);
}

function selectHeroEdit(idx, btnEl) {
  document.querySelectorAll('#heroEditSwitcher .edit-pill').forEach(b => b.classList.remove('active'));
  if (btnEl) btnEl.classList.add('active');

  const edit = HERO_EDITS[idx] || HERO_EDITS[0];
  const baseMat = MATERIALS.find(m => m.id === edit.baseMatId);
  const trimMat = MATERIALS.find(m => m.id === edit.trimMatId);

  const baseImgEl = document.getElementById('heroBaseImg');
  const trimImgEl = document.getElementById('heroTrimImg');

  if (baseImgEl) {
    const src = edit.baseImg || baseMat?.img || baseImgEl.getAttribute('src') || '';
    baseImgEl.src = src;
  }
  if (trimImgEl) {
    const src = edit.trimImg || trimMat?.img || trimImgEl.getAttribute('src') || '';
    trimImgEl.src = src;
  }

  document.getElementById('heroBaseTag').textContent = edit.baseTag;
  document.getElementById('heroBaseTitle').textContent = edit.baseTitle;
  document.getElementById('heroTrimTag').textContent = edit.trimTag;
  document.getElementById('heroTrimTitle').textContent = edit.trimTitle;
  document.getElementById('heroEstimateTitle').textContent = edit.estimateTitle;
  document.getElementById('heroEstimateSub').textContent = edit.estimateSub;
}

const heroViewport = document.getElementById('hero3dViewport');
if (heroViewport) {
  heroViewport.addEventListener('mousemove', (e) => {
    const rect = heroViewport.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    const base = document.getElementById('heroBaseCard');
    const trim = document.getElementById('heroTrimCard');
    const fit = document.getElementById('heroFitCard');
    if (base) base.style.transform = `rotateY(${nx * 10}deg) rotateX(${-ny * 10}deg) translateZ(10px)`;
    if (trim) trim.style.transform = `translate3d(${nx * 18}px, ${ny * 14}px, 28px) rotate(${nx * 3}deg)`;
    if (fit) fit.style.transform = `translate3d(${-nx * 14}px, ${-ny * 12}px, 36px)`;
  });
  heroViewport.addEventListener('mouseleave', () => {
    ['heroBaseCard', 'heroTrimCard', 'heroFitCard'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.style.transform = '';
    });
  });
}

window.addEventListener('scroll', () => {
  const doc = document.documentElement;
  const maxScroll = doc.scrollHeight - doc.clientHeight;
  const pct = maxScroll > 0 ? (window.scrollY / maxScroll) * 100 : 0;
  const bar = document.getElementById('scrollProgressBar');
  if (bar) bar.style.width = `${pct}%`;
}, { passive: true });

function highlightMatchedText(text, query) {
  if (!query) return text;
  const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return text.replace(new RegExp(`(${escaped})`, 'gi'), '<mark class="hl-match">$1</mark>');
}

function openAutocomplete() {
  renderAutocomplete((document.getElementById('searchInput')?.value || '').trim());
  document.getElementById('autocompletePanel')?.classList.add('active');
}

function closeAutocomplete() {
  document.getElementById('autocompletePanel')?.classList.remove('active');
  state.acActiveIndex = -1;
}

function handleSearchTyping(val) {
  document.getElementById('clearSearchBtn')?.classList.toggle('visible', val.trim().length > 0);
  state.searchQuery = val.trim();
  state.acActiveIndex = -1;
  renderAutocomplete(state.searchQuery);
  document.getElementById('autocompletePanel')?.classList.add('active');
  filterMaterialsDom();
}

function clearSearchInput() {
  const input = document.getElementById('searchInput');
  if (!input) return;
  input.value = '';
  state.searchQuery = '';
  document.getElementById('clearSearchBtn')?.classList.remove('visible');
  renderAutocomplete('');
  filterMaterialsDom();
  input.focus();
}

function applySearchSuggestion(term) {
  const input = document.getElementById('searchInput');
  if (input) input.value = term;
  state.searchQuery = term;
  document.getElementById('clearSearchBtn')?.classList.add('visible');
  closeAutocomplete();
  filterMaterialsDom();
  scrollToChapter('chapter-materials');
}

function renderAutocomplete(rawQuery) {
  const panel = document.getElementById('autocompletePanel');
  if (!panel) return;
  const q = rawQuery.toLowerCase();
  state.acFlatItems = [];

  if (!q) {
    panel.innerHTML = `
      <div class="ac-group-title"><span>TRENDING ATELIER SEARCHES</span><span>Type 1+ letter</span></div>
      <div class="ac-chips-row">${TRENDING_TERMS.map(t => `<button type="button" class="ac-trend-chip" onclick="applySearchSuggestion('${t}')">🔍 ${t}</button>`).join('')}</div>
      <div class="ac-group-title"><span>RAW MATERIAL CATEGORIES (60)</span></div>
      ${['Fabric Material', 'Lace Material', 'Dimods & Stones', 'Dupatta Fabric'].map(cat => {
        const count = MATERIALS.filter(m => m.category === cat).length;
        const idx = state.acFlatItems.push({ type: 'category', value: cat }) - 1;
        return `<div class="ac-option" data-ac-idx="${idx}" onclick="selectAutocompleteItem(${idx})"><div class="ac-opt-left"><div class="ac-icon-box">✦</div><div class="ac-opt-text"><strong>${cat}</strong><small>${count} curated varieties</small></div></div><span style="font-size:11px; font-weight:700; color:var(--bronze);">Filter →</span></div>`;
      }).join('')}
    `;
    return;
  }

  const matchedMats = MATERIALS.filter(m => m.title.toLowerCase().includes(q) || m.category.toLowerCase().includes(q) || m.shop.toLowerCase().includes(q));
  const matchedTailors = TAILORS.filter(t => t.name.toLowerCase().includes(q) || t.specialty.toLowerCase().includes(q) || t.meta.toLowerCase().includes(q));
  const matchedSilhouettes = SILHOUETTES.filter(s => s.name.toLowerCase().includes(q) || s.desc.toLowerCase().includes(q));

  let html = '';
  if (matchedMats.length) {
    html += `<div class="ac-group-title"><span>MATCHING RAW TEXTILES (${matchedMats.length})</span><span>Instant Add</span></div>`;
    matchedMats.slice(0, 6).forEach(m => {
      const idx = state.acFlatItems.push({ type: 'material', id: m.id, title: m.title }) - 1;
      html += `<div class="ac-option" data-ac-idx="${idx}" onclick="selectAutocompleteItem(${idx})"><div class="ac-opt-left"><img src="${m.img}" class="ac-thumb" alt="${m.title}" /><div class="ac-opt-text"><strong>${highlightMatchedText(m.title, rawQuery)}</strong><small>${m.category} • ₹${m.price}/${m.unit}</small></div></div><button type="button" class="btn-dark" style="padding:5px 10px; font-size:11px;" onclick="event.stopPropagation(); addToBag(${m.id}, 2); closeAutocomplete();">+ Bag</button></div>`;
    });
  }
  if (matchedTailors.length) {
    html += `<div class="ac-group-title"><span>MASTER TAILOR STUDIOS (${matchedTailors.length})</span></div>`;
    matchedTailors.slice(0, 4).forEach(t => {
      const idx = state.acFlatItems.push({ type: 'tailor', id: t.id }) - 1;
      html += `<div class="ac-option" data-ac-idx="${idx}" onclick="selectAutocompleteItem(${idx})"><div class="ac-opt-left"><img src="${t.avatar}" class="ac-thumb" alt="${t.name}" /><div class="ac-opt-text"><strong>${highlightMatchedText(t.name, rawQuery)}</strong><small>${t.specialty} • ${t.meta}</small></div></div><span style="font-size:11px; font-weight:700; color:var(--bronze);">Chat →</span></div>`;
    });
  }
  if (matchedSilhouettes.length) {
    html += `<div class="ac-group-title"><span>BESPOKE GARMENT STYLES</span></div>`;
    matchedSilhouettes.forEach(s => {
      const idx = state.acFlatItems.push({ type: 'silhouette', name: s.name }) - 1;
      html += `<div class="ac-option" data-ac-idx="${idx}" onclick="selectAutocompleteItem(${idx})"><div class="ac-opt-left"><div class="ac-icon-box">✂</div><div class="ac-opt-text"><strong>${highlightMatchedText(s.name, rawQuery)}</strong><small>${s.desc}</small></div></div><span style="font-size:11px; font-weight:700; color:var(--bronze);">Match →</span></div>`;
    });
  }
  panel.innerHTML = html || `<div style="padding:18px 16px; text-align:center; font-size:13px; color:var(--muted);">No matches for "${rawQuery}"</div>`;
}

function selectAutocompleteItem(idx) {
  const item = state.acFlatItems[idx];
  if (!item) return;
  closeAutocomplete();
  if (item.type === 'category') {
    filterByCategory(item.value, document.querySelector(`.cat-chip[data-filter="${item.value}"]`));
    scrollToChapter('chapter-materials');
  } else if (item.type === 'material' || item.type === 'silhouette') {
    const val = item.title || item.name;
    const searchInput = document.getElementById('searchInput');
    if (searchInput) searchInput.value = val;
    state.searchQuery = val;
    document.getElementById('clearSearchBtn')?.classList.add('visible');
    filterMaterialsDom();
    scrollToChapter('chapter-materials');
  } else if (item.type === 'tailor') {
    openTailorModal(item.id);
  }
}

function handleSearchKeydown(e) {
  const panel = document.getElementById('autocompletePanel');
  if (e.key === 'Escape') {
    closeAutocomplete();
    return;
  }
  if (!panel?.classList.contains('active') || state.acFlatItems.length === 0) return;
  if (e.key === 'ArrowDown') {
    e.preventDefault();
    state.acActiveIndex = (state.acActiveIndex + 1) % state.acFlatItems.length;
    updateAcHighlight();
  } else if (e.key === 'ArrowUp') {
    e.preventDefault();
    state.acActiveIndex = (state.acActiveIndex - 1 + state.acFlatItems.length) % state.acFlatItems.length;
    updateAcHighlight();
  } else if (e.key === 'Enter' && state.acActiveIndex >= 0) {
    e.preventDefault();
    selectAutocompleteItem(state.acActiveIndex);
  }
}

function updateAcHighlight() {
  document.querySelectorAll('#autocompletePanel .ac-option').forEach(el => {
    el.classList.toggle('ac-highlighted', Number(el.dataset.acIdx) === state.acActiveIndex);
  });
}

function triggerVoiceSearch() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) {
    showToast('Voice search unavailable — type to search');
    return;
  }
  const btn = document.getElementById('micBtn');
  const rec = new SR();
  rec.lang = 'en-IN';
  btn?.classList.add('listening');
  rec.onresult = (ev) => {
    const txt = ev.results[0][0].transcript;
    const input = document.getElementById('searchInput');
    if (input) input.value = txt;
    handleSearchTyping(txt);
  };
  rec.onend = () => btn?.classList.remove('listening');
  rec.onerror = () => btn?.classList.remove('listening');
  rec.start();
}

function filterByCategory(cat, btnEl) {
  state.activeCategory = cat;
  document.querySelectorAll('.cat-chip').forEach(c => c.classList.remove('active'));
  if (btnEl) btnEl.classList.add('active');
  filterMaterialsDom();
}

function syncWishlistHeartsDom() {
  MATERIALS.forEach(m => {
    const heart = m.cardEl?.querySelector('.wish-heart');
    if (heart) heart.textContent = state.wishlist.includes(m.id) ? '❤️' : '🤍';
  });
}

function filterMaterialsDom() {
  const q = state.searchQuery.toLowerCase();
  let visibleCount = 0;

  MATERIALS.forEach(m => {
    const catOk = state.activeCategory === 'ALL' || m.category === state.activeCategory;
    const searchOk = !q || m.title.toLowerCase().includes(q) || m.category.toLowerCase().includes(q) || m.shop.toLowerCase().includes(q) || m.weave.toLowerCase().includes(q);
    const show = catOk && searchOk;
    if (m.cardEl) m.cardEl.style.display = show ? '' : 'none';
    if (show) visibleCount++;
  });

  const titleEl = document.getElementById('materialsChapterTitle');
  if (titleEl) {
    titleEl.textContent = state.activeCategory === 'ALL'
      ? `Raw Textiles & Embellishments (${visibleCount})`
      : `${state.activeCategory} (${visibleCount})`;
  }
  syncWishlistHeartsDom();
}

function addFromCard(matId) {
  const sel = document.getElementById(`qty-${matId}`);
  addToBag(matId, sel ? Number(sel.value) : 2);
}

function initStudioSelectors() {
  const fabrics = MATERIALS.filter(m => m.category === 'Fabric Material');
  const laces = MATERIALS.filter(m => m.category === 'Lace Material');
  const fabSelect = document.getElementById('studioFabricSelect');
  const laceSelect = document.getElementById('studioLaceSelect');
  const tailorSelect = document.getElementById('studioTailorSelect');

  if (fabSelect) fabSelect.innerHTML = fabrics.map(f => `<option value="${f.id}">${f.title} — ₹${f.price}/${f.unit}</option>`).join('');
  if (laceSelect) laceSelect.innerHTML = laces.map(l => `<option value="${l.id}">${l.title} — ₹${l.price}/${l.unit}</option>`).join('');
  if (tailorSelect) tailorSelect.innerHTML = TAILORS.map(t => `<option value="${t.name}">${t.name}</option>`).join('');

  updateStudioComposer();
}

function setStudioSilhouette(btnEl) {
  document.querySelectorAll('#studioSilhouettePills .sel-pill').forEach(b => b.classList.remove('active'));
  btnEl.classList.add('active');
  state.studio.silhouette = btnEl.dataset.sil;
  state.studio.meters = Number(btnEl.dataset.meters);
  const rangeEl = document.getElementById('studioMeterRange');
  if (rangeEl) rangeEl.value = state.studio.meters;
  updateStudioComposer();
}

function setStudioSize(btnEl, sizeLabel) {
  document.querySelectorAll('#studioSizePills .sel-pill').forEach(b => b.classList.remove('active'));
  btnEl.classList.add('active');
  state.studio.size = sizeLabel;
  updateStudioComposer();
}

function updateStudioComposer() {
  const fabId = Number(document.getElementById('studioFabricSelect')?.value || state.studio.fabricId);
  const laceId = Number(document.getElementById('studioLaceSelect')?.value || state.studio.laceId);
  const meters = Number(document.getElementById('studioMeterRange')?.value || state.studio.meters);
  const tailorName = document.getElementById('studioTailorSelect')?.value || state.studio.tailorName;

  state.studio = { ...state.studio, fabricId: fabId, laceId, meters, tailorName };

  const fab = MATERIALS.find(m => m.id === fabId) || MATERIALS[0];
  const lace = MATERIALS.find(m => m.id === laceId) || MATERIALS.find(m => m.category === 'Lace Material') || MATERIALS[0];
  const laceMeters = Math.max(2, Math.round(meters + 1.5));
  const kitTotal = Math.round((fab?.price || 0) * meters + (lace?.price || 0) * laceMeters);

  document.getElementById('studioMeterDisplay').textContent = meters;
  document.getElementById('studioSilBadge').textContent = state.studio.size;
  document.getElementById('studioSilTitle').textContent = state.studio.silhouette;
  document.getElementById('studioSilSub').textContent = `${meters}m Base Fabric + ${laceMeters}m Border Trim`;

  const fabImg = document.getElementById('studioFabricImg');
  const laceImg = document.getElementById('studioLaceImg');
  if (fabImg && fab) fabImg.src = fab.img;
  if (laceImg && lace) laceImg.src = lace.img;

  document.getElementById('studioFabricName').textContent = fab?.title || 'Base Fabric';
  document.getElementById('studioLaceName').textContent = lace?.title || 'Border Lace';
  document.getElementById('studioTotalPrice').textContent = `₹${kitTotal.toLocaleString('en-IN')}`;
  document.getElementById('studioTailorLabel').textContent = tailorName.split('—')[0].trim();
}

function addStudioKitToBag() {
  const { fabricId, laceId, meters, tailorName } = state.studio;
  addToBag(fabricId, meters, false);
  addToBag(laceId, Math.max(2, Math.round(meters + 1.5)), false);
  state.deliveryMode = 'tailor';
  state.selectedTailor = tailorName;
  openDrawer('cart');
}

function updateHeaderBadges() {
  document.getElementById('wishCountBadge').textContent = state.wishlist.length;
  document.getElementById('cartCountBadge').textContent = state.cart.length;
  document.getElementById('ordersCountBadge').textContent = state.orders.length;
}

function toggleWishlist(matId) {
  const idx = state.wishlist.indexOf(matId);
  if (idx >= 0) state.wishlist.splice(idx, 1);
  else state.wishlist.unshift(matId);
  saveJSON(STORAGE_WISHLIST_KEY, state.wishlist);
  updateHeaderBadges();
  syncWishlistHeartsDom();
}

function addToBag(matId, qty = 2, openBag = true) {
  const existing = state.cart.find(c => c.id === matId);
  if (existing) existing.qty += qty;
  else state.cart.push({ id: matId, qty });
  saveJSON(STORAGE_CART_KEY, state.cart);
  updateHeaderBadges();
  if (openBag) openDrawer('cart');
}

function openDrawer(mode) {
  const backdrop = document.getElementById('drawerBackdrop');
  const title = document.getElementById('drawerTitle');
  const body = document.getElementById('drawerBody');
  const foot = document.getElementById('drawerFoot');

  if (mode === 'wishlist') {
    title.textContent = `Saved Wishlist (${state.wishlist.length})`;
    foot.innerHTML = `<button type="button" class="btn-dark" style="width:100%;" onclick="closeDrawer()">Continue Browsing</button>`;
    body.innerHTML = state.wishlist.length ? state.wishlist.map(id => {
      const m = MATERIALS.find(x => x.id === id);
      if (!m) return '';
      return `<div style="display:flex; gap:12px; align-items:center; background:var(--ivory); border:1px solid var(--line); border-radius:16px; padding:10px;"><img src="${m.img}" style="width:60px; height:60px; border-radius:12px; object-fit:cover;" /><div style="flex:1;"><strong style="font-size:13px; display:block;">${m.title}</strong><small style="color:var(--muted);">₹${m.price}/${m.unit}</small><div style="display:flex; gap:6px; margin-top:6px;"><button type="button" class="btn-dark" style="padding:5px 10px; font-size:11px;" onclick="addToBag(${m.id}, 2)">Move to Bag</button><button type="button" class="cat-chip" style="padding:4px 9px; font-size:11px;" onclick="toggleWishlist(${m.id}); openDrawer('wishlist');">Remove</button></div></div></div>`;
    }).join('') : `<p style="font-size:13px; color:var(--muted);">Wishlist is empty.</p>`;
  } else {
    title.textContent = `Your Couture Bag (${state.cart.length})`;
    if (!state.cart.length) {
      body.innerHTML = `<p style="font-size:13px; color:var(--muted);">Bag is empty.</p>`;
      foot.innerHTML = '';
    } else {
      let total = 0;
      body.innerHTML = state.cart.map((entry, idx) => {
        const m = MATERIALS.find(x => x.id === entry.id);
        if (!m) return '';
        const sub = Math.round(m.price * entry.qty);
        total += sub;
        return `<div style="display:flex; gap:12px; align-items:center; background:var(--ivory); border:1px solid var(--line); border-radius:16px; padding:10px;"><img src="${m.img}" style="width:60px; height:60px; border-radius:12px; object-fit:cover;" /><div style="flex:1;"><strong style="font-size:13px; display:block;">${m.title}</strong><small style="color:var(--muted);">₹${m.price} × ${entry.qty} = ₹${sub}</small><div style="display:flex; gap:6px; margin-top:6px;"><button type="button" class="cat-chip" style="padding:2px 8px;" onclick="changeCartQty(${idx}, -0.5)">−</button><span style="font-size:12px; font-weight:700;">${entry.qty}</span><button type="button" class="cat-chip" style="padding:2px 8px;" onclick="changeCartQty(${idx}, 0.5)">+</button></div></div></div>`;
      }).join('') + `<div style="background:var(--ivory); border:1px solid var(--line); border-radius:16px; padding:14px;"><strong style="font-size:12px; display:block; margin-bottom:8px;">Dispatch Destination</strong><div style="display:flex; gap:8px; margin-bottom:10px;"><button type="button" class="${state.deliveryMode === 'tailor' ? 'btn-dark' : 'cat-chip'}" style="flex:1;" onclick="state.deliveryMode='tailor'; openDrawer('cart');">Direct to Tailor</button><button type="button" class="${state.deliveryMode === 'home' ? 'btn-dark' : 'cat-chip'}" style="flex:1;" onclick="state.deliveryMode='home'; openDrawer('cart');">Home Delivery</button></div>${state.deliveryMode === 'tailor' ? `<select class="form-field" onchange="state.selectedTailor=this.value">${TAILORS.map(t => `<option value="${t.name}" ${t.name === state.selectedTailor ? 'selected' : ''}>${t.name}</option>`).join('')}</select>` : `<p style="font-size:12px; color:var(--muted);">Home Delivery (${state.city})</p>`}</div>`;
      foot.innerHTML = `<div style="display:flex; justify-content:space-between; margin-bottom:10px;"><span>Total Payable</span><strong style="font-family:'Cormorant Garamond',serif; font-size:26px;">₹${total.toLocaleString('en-IN')}</strong></div><button type="button" class="btn-champagne" style="width:100%;" onclick="checkoutBag(${total})">Place Order Now</button>`;
    }
  }
  backdrop.classList.add('active');
}

function changeCartQty(idx, delta) {
  state.cart[idx].qty = Math.max(0, Number((state.cart[idx].qty + delta).toFixed(1)));
  if (state.cart[idx].qty === 0) state.cart.splice(idx, 1);
  saveJSON(STORAGE_CART_KEY, state.cart);
  updateHeaderBadges();
  openDrawer('cart');
}

function checkoutBag(total) {
  const first = MATERIALS.find(m => m.id === state.cart[0].id) || MATERIALS[0];
  state.orders.unshift({
    id: `ORD-${Math.floor(1000 + Math.random() * 9000)}`,
    title: `${first.title} (${state.cart[0].qty} ${first.unit})`,
    amount: total,
    date: '03 Dec 2026',
    status: 'Order Placed',
    destination: state.deliveryMode === 'tailor' ? `Direct to Tailor: ${state.selectedTailor}` : `Home Delivery (${state.city})`,
    payment: 'UPI Prepaid',
    img: first.img,
    cancelReason: '',
    returnInfo: null
  });
  saveJSON(STORAGE_ORDERS_KEY, state.orders);
  state.cart = [];
  saveJSON(STORAGE_CART_KEY, state.cart);
  updateHeaderBadges();
  closeDrawer();
  openOrdersModal();
}

function closeDrawer() {
  document.getElementById('drawerBackdrop')?.classList.remove('active');
}

function openOrdersModal(activeIdx = null, mode = null) {
  state.pendingDamagePhotos = [];
  const box = document.getElementById('modalBox');
  box.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid var(--line); padding-bottom:12px; margin-bottom:16px;">
      <h3 style="font-size:30px;">My Orders (${state.orders.length})</h3>
      <button type="button" class="cat-chip" onclick="closeModal()">✕ Close</button>
    </div>
    <div style="display:flex; flex-direction:column; gap:14px;">
      ${state.orders.map((o, idx) => {
        const isPlaced = o.status === 'Order Placed';
        const isDelivered = o.status === 'Delivered';
        const badgeClass = o.status === 'Cancelled' ? 'status-cancelled' : (isDelivered ? 'status-delivered' : (isPlaced ? 'status-placed' : 'status-returned'));
        return `
          <div style="background:var(--ivory); border:1px solid var(--line); border-radius:18px; padding:14px;">
            <div style="display:flex; gap:12px; align-items:center; justify-content:space-between; flex-wrap:wrap;">
              <div style="display:flex; gap:12px; align-items:center;">
                <img src="${o.img}" style="width:62px; height:62px; border-radius:12px; object-fit:cover;" />
                <div>
                  <span style="font-size:11px; font-weight:700; color:var(--bronze);">${o.id}</span>
                  <span class="status-chip ${badgeClass}">${o.status}</span>
                  <strong style="font-size:14px; display:block; margin-top:2px;">${o.title}</strong>
                  <small style="color:var(--muted);">₹${o.amount.toLocaleString('en-IN')} • ${o.destination}</small>
                </div>
              </div>
              <div style="display:flex; gap:8px;">
                ${isPlaced ? `<button type="button" class="cat-chip" style="border-color:var(--danger); color:var(--danger);" onclick="openOrdersModal(${idx}, 'cancel')">Cancel Order</button><button type="button" class="cat-chip" onclick="markOrderDelivered(${idx})">Mark Delivered</button>` : ''}
                ${isDelivered ? `<button type="button" class="btn-dark" onclick="openOrdersModal(${idx}, 'return')">Return / Exchange</button>` : ''}
              </div>
            </div>
            ${o.cancelReason ? `<div style="margin-top:10px; padding:8px 12px; border-radius:10px; background:rgba(163,42,41,0.08); font-size:12px; color:var(--danger);">Cancelled: ${o.cancelReason}</div>` : ''}
            ${o.returnInfo ? `<div style="margin-top:10px; padding:10px 12px; border-radius:10px; background:rgba(212,163,102,0.16); font-size:12px;"><strong>${o.returnInfo.type} (${o.returnInfo.reason})</strong>${o.returnInfo.photos?.length ? `<div style="display:flex; gap:8px; margin-top:8px;">${o.returnInfo.photos.map(src => `<img src="${src}" style="width:60px; height:60px; border-radius:8px; object-fit:cover;" />`).join('')}</div>` : ''}</div>` : ''}
            ${activeIdx === idx && mode === 'cancel' ? `<div style="margin-top:12px; padding:12px; background:var(--cream); border-radius:14px;"><select id="cancelReasonSelect-${idx}" class="form-field" style="margin-bottom:8px;"><option>Changed my mind / Ordered by mistake</option><option>Need different fabric length or shade</option><option>Delivery timeline is too late</option></select><input type="text" id="cancelNoteInput-${idx}" class="form-field" style="margin-bottom:8px;" placeholder="Optional note..." /><button type="button" class="btn-dark" style="background:var(--danger);" onclick="confirmCancelOrder(${idx})">Confirm Cancellation</button></div>` : ''}
            ${activeIdx === idx && mode === 'return' ? `<div style="margin-top:12px; padding:12px; background:var(--cream); border-radius:14px;"><select id="returnTypeSelect-${idx}" class="form-field" style="margin-bottom:8px;"><option>Return & Full Refund</option><option>Replacement / Size Alteration</option></select><select id="returnReasonSelect-${idx}" class="form-field" style="margin-bottom:8px;" onchange="toggleDamagePhotoRequirement(${idx})"><option value="Damaged / Torn / Stained Material">Damaged / Torn / Stained Material (Photo Required)</option><option value="Size / Fitting Issue">Size / Fitting Issue</option><option value="Wrong Color / Weave Delivered">Wrong Color / Weave Delivered</option></select><div id="damageUploadBox-${idx}" style="margin-bottom:8px;"><button type="button" class="cat-chip" onclick="document.getElementById('returnDamagePhotoInput').click()">+ Upload Damage Photo</button><div id="damagePreviewStrip" style="display:flex; gap:8px; margin-top:8px;"></div></div><input type="text" id="returnNoteInput-${idx}" class="form-field" style="margin-bottom:8px;" placeholder="Damage / fitting details..." /><button type="button" class="btn-dark" onclick="confirmReturnOrder(${idx})">Submit Return</button></div>` : ''}
          </div>
        `;
      }).join('')}
    </div>
  `;
  document.getElementById('modalBackdrop')?.classList.add('active');
}

function markOrderDelivered(idx) {
  state.orders[idx].status = 'Delivered';
  saveJSON(STORAGE_ORDERS_KEY, state.orders);
  openOrdersModal(idx, 'return');
}

function confirmCancelOrder(idx) {
  const reason = document.getElementById(`cancelReasonSelect-${idx}`).value;
  const note = document.getElementById(`cancelNoteInput-${idx}`).value.trim();
  state.orders[idx].status = 'Cancelled';
  state.orders[idx].cancelReason = note ? `${reason} (${note})` : reason;
  saveJSON(STORAGE_ORDERS_KEY, state.orders);
  openOrdersModal();
}

function toggleDamagePhotoRequirement(idx) {
  const reason = document.getElementById(`returnReasonSelect-${idx}`).value;
  const box = document.getElementById(`damageUploadBox-${idx}`);
  if (box) box.style.display = reason.includes('Damaged') ? 'block' : 'none';
}

function handleReturnDamagePhotoUpload(event) {
  const files = Array.from(event.target.files || []);
  Promise.all(files.map(f => new Promise(res => {
    const r = new FileReader();
    r.onload = e => res(e.target.result);
    r.readAsDataURL(f);
  }))).then(urls => {
    state.pendingDamagePhotos = [...state.pendingDamagePhotos, ...urls];
    const strip = document.getElementById('damagePreviewStrip');
    if (strip) strip.innerHTML = state.pendingDamagePhotos.map(src => `<img src="${src}" style="width:60px; height:60px; border-radius:8px; object-fit:cover;" />`).join('');
  });
  event.target.value = '';
}

function confirmReturnOrder(idx) {
  const type = document.getElementById(`returnTypeSelect-${idx}`).value;
  const reason = document.getElementById(`returnReasonSelect-${idx}`).value;
  const note = document.getElementById(`returnNoteInput-${idx}`).value.trim();
  if (reason.includes('Damaged') && state.pendingDamagePhotos.length === 0) {
    showToast('Please upload a damage photo');
    return;
  }
  state.orders[idx].status = 'Return Scheduled';
  state.orders[idx].returnInfo = { type, reason, note, photos: [...state.pendingDamagePhotos] };
  saveJSON(STORAGE_ORDERS_KEY, state.orders);
  state.pendingDamagePhotos = [];
  openOrdersModal();
}

function openZoomModal(tailorId, idx) {
  state.zoomState = { tailorId, idx, scale: 1, ox: 50, oy: 50 };
  renderZoomModal();
}

function renderZoomModal() {
  const t = TAILORS.find(x => x.id === state.zoomState.tailorId);
  if (!t) return;
  const src = t.portfolio[state.zoomState.idx] || '';
  const { scale, ox, oy } = state.zoomState;
  document.getElementById('modalBox').innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;"><h3 style="font-size:24px;">${t.name}</h3><div style="display:flex; gap:8px;"><button type="button" class="cat-chip" onclick="adjustZoom(-0.4)">−</button><span id="zoomBadge">${Math.round(scale * 100)}%</span><button type="button" class="cat-chip" onclick="adjustZoom(0.4)">+</button><button type="button" class="btn-dark" onclick="openTailorModal(${t.id})">Back</button></div></div>
    <div onwheel="handleWheelZoom(event)" onmousemove="handleZoomPan(event)" onclick="toggleClickZoom(event)" style="height:420px; border-radius:20px; background:var(--obsidian); overflow:hidden; display:grid; place-items:center; cursor:${scale > 1 ? 'zoom-out' : 'zoom-in'};"><img id="zoomImg" src="${src}" style="max-width:100%; max-height:100%; object-fit:contain; transform:scale(${scale}); transform-origin:${ox}% ${oy}%; transition:transform 0.3s var(--ease-expo);" /></div>
  `;
  document.getElementById('modalBackdrop')?.classList.add('active');
}

function adjustZoom(d) {
  state.zoomState.scale = Math.max(1, Math.min(3, Number((state.zoomState.scale + d).toFixed(2))));
  renderZoomModal();
}

function toggleClickZoom(e) {
  if (state.zoomState.scale > 1) {
    state.zoomState.scale = 1;
    state.zoomState.ox = 50;
    state.zoomState.oy = 50;
  } else {
    const rect = e.currentTarget.getBoundingClientRect();
    state.zoomState.ox = Math.round(((e.clientX - rect.left) / rect.width) * 100);
    state.zoomState.oy = Math.round(((e.clientY - rect.top) / rect.height) * 100);
    state.zoomState.scale = 2.5;
  }
  renderZoomModal();
}

function handleWheelZoom(e) {
  e.preventDefault();
  adjustZoom(e.deltaY < 0 ? 0.3 : -0.3);
}

function handleZoomPan(e) {
  if (state.zoomState.scale <= 1) return;
  const rect = e.currentTarget.getBoundingClientRect();
  state.zoomState.ox = Math.round(((e.clientX - rect.left) / rect.width) * 100);
  state.zoomState.oy = Math.round(((e.clientY - rect.top) / rect.height) * 100);
  const img = document.getElementById('zoomImg');
  if (img) img.style.transformOrigin = `${state.zoomState.ox}% ${state.zoomState.oy}%`;
}

function openTailorModal(tailorId) {
  state.activeTailorId = tailorId;
  const t = TAILORS.find(x => x.id === tailorId);
  if (!t) return;
  if (!state.chatByTailor[tailorId]) state.chatByTailor[tailorId] = [{ sender: 'tailor', text: `Namaste! Share outfit photos or fitting notes.`, img: '' }];
  const msgs = state.chatByTailor[tailorId];
  const revs = state.reviewsByTailor[tailorId] || [];

  document.getElementById('modalBox').innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid var(--line); padding-bottom:12px; margin-bottom:14px;"><div style="display:flex; gap:12px; align-items:center;"><img src="${t.avatar}" class="tailor-avatar" alt="${t.name}" /><div><h3 style="font-size:26px;">${t.name}</h3><p style="font-size:12px; color:var(--muted);">${t.specialty} • ${t.meta}</p></div></div><button type="button" class="cat-chip" onclick="closeModal()">✕ Close</button></div>
    <div style="background:var(--ivory); border:1px solid var(--line); border-radius:18px; padding:14px; margin-bottom:14px;">
      <div style="max-height:170px; overflow-y:auto; display:flex; flex-direction:column; gap:8px; background:var(--cream); padding:10px; border-radius:12px; margin-bottom:10px;">${msgs.map(m => `<div style="align-self:${m.sender === 'user' ? 'flex-end' : 'flex-start'}; background:${m.sender === 'user' ? 'var(--espresso)' : 'var(--sand)'}; color:${m.sender === 'user' ? 'var(--ivory)' : 'var(--ink)'}; padding:8px 12px; border-radius:12px; max-width:80%; font-size:12px;">${m.text}${m.img ? `<img src="${m.img}" style="display:block; max-width:160px; border-radius:8px; margin-top:6px;" />` : ''}</div>`).join('')}</div>
      <div style="display:flex; gap:8px;"><button type="button" class="cat-chip" onclick="document.getElementById('chatPhotoInput').click()">📷 Photo</button><input type="text" id="tailorChatText" class="form-field" placeholder="Stitching instructions..." /><button type="button" class="btn-dark" onclick="sendTailorChat()">Send</button></div>
    </div>
    <div style="background:var(--ivory); border:1px solid var(--line); border-radius:18px; padding:14px;">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;"><strong style="font-size:13px;">✍️ Photo Review</strong><div style="display:flex; gap:8px;"><select id="revStars" class="qty-select"><option value="5">★★★★★ (5)</option><option value="4">★★★★☆ (4)</option><option value="3">★★★☆☆ (3)</option></select><button type="button" class="cat-chip" onclick="document.getElementById('reviewPhotoInput').click()">📷 Photo</button></div></div>
      ${state.pendingReviewPhoto ? `<div style="display:flex; align-items:center; gap:8px; margin-bottom:8px;"><img src="${state.pendingReviewPhoto}" style="width:44px; height:44px; border-radius:8px; object-fit:cover;" /><button type="button" class="cat-chip" onclick="state.pendingReviewPhoto=''; openTailorModal(${t.id});">✕</button></div>` : ''}
      <div style="display:flex; gap:8px;"><input type="text" id="revText" class="form-field" placeholder="Write review..." /><button type="button" class="btn-dark" onclick="postTailorReview(${t.id})">Post</button></div>
      <div style="margin-top:12px; display:flex; flex-direction:column; gap:8px; max-height:150px; overflow-y:auto;">${revs.map(r => `<div style="background:var(--cream); border:1px solid var(--line); border-radius:12px; padding:9px 12px; font-size:12px;"><div style="display:flex; justify-content:space-between;"><strong>${r.author}</strong><span>${'★'.repeat(r.stars)}</span></div><p style="margin-top:3px; color:var(--muted);">${r.text}</p>${r.photo ? `<img src="${r.photo}" style="display:block; max-width:130px; border-radius:8px; margin-top:6px;" />` : ''}</div>`).join('')}</div>
    </div>
  `;
  document.getElementById('modalBackdrop')?.classList.add('active');
}

function sendTailorChat() {
  const input = document.getElementById('tailorChatText');
  const txt = input.value.trim();
  if (!txt || !state.activeTailorId) return;
  state.chatByTailor[state.activeTailorId].push({ sender: 'user', text: txt, img: '' });
  openTailorModal(state.activeTailorId);
}

function handleChatPhotoUpload(e) {
  const file = e.target.files?.[0];
  if (!file || !state.activeTailorId) return;
  const r = new FileReader();
  r.onload = (ev) => {
    state.chatByTailor[state.activeTailorId].push({ sender: 'user', text: file.name, img: ev.target.result });
    openTailorModal(state.activeTailorId);
  };
  r.readAsDataURL(file);
  e.target.value = '';
}

function handleReviewPhotoUpload(e) {
  const file = e.target.files?.[0];
  if (!file || !state.activeTailorId) return;
  const r = new FileReader();
  r.onload = (ev) => {
    state.pendingReviewPhoto = ev.target.result;
    openTailorModal(state.activeTailorId);
  };
  r.readAsDataURL(file);
  e.target.value = '';
}

function postTailorReview(tailorId) {
  const text = document.getElementById('revText').value.trim();
  const stars = Number(document.getElementById('revStars').value);
  if (!text && !state.pendingReviewPhoto) return;
  if (!state.reviewsByTailor[tailorId]) state.reviewsByTailor[tailorId] = [];
  state.reviewsByTailor[tailorId].unshift({ id: Date.now(), author: state.userName, stars, text: text || 'Outfit photo review', photo: state.pendingReviewPhoto });
  saveJSON(STORAGE_REVIEWS_KEY, state.reviewsByTailor);
  state.pendingReviewPhoto = '';
  openTailorModal(tailorId);
}

function closeModal() {
  document.getElementById('modalBackdrop')?.classList.remove('active');
}

document.addEventListener('click', (e) => {
  if (!e.target.closest('#searchContainer')) closeAutocomplete();
});

selectHeroEdit(0, document.querySelector('#heroEditSwitcher .edit-pill'));
initStudioSelectors();
updateHeaderBadges();
filterMaterialsDom();