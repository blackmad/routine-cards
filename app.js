(function () {
  const PAPER_MM = {
    A4: { w: 210, h: 297, label: 'A4' },
    Letter: { w: 215.9, h: 279.4, label: 'US Letter' },
    A5: { w: 148, h: 210, label: 'A5' },
    A3: { w: 297, h: 420, label: 'A3' },
  };

  const GRID_PRESETS = [
    { value: '4x2', cols: 4, rows: 2, title: '4 × 2', sub: '8 / page · classic' },
    { value: '3x2', cols: 3, rows: 2, title: '3 × 2', sub: '6 / page · large' },
    { value: '5x2', cols: 5, rows: 2, title: '5 × 2', sub: '10 / page · compact' },
    { value: '2x2', cols: 2, rows: 2, title: '2 × 2', sub: '4 / page · jumbo' },
    { value: '3x3', cols: 3, rows: 3, title: '3 × 3', sub: '9 / page · square' },
    { value: '2x3', cols: 2, rows: 3, title: '2 × 3', sub: '6 / page · portrait' },
  ];

  const TOD_ORDER = ['morning', 'daytime', 'night'];

  const TOD_META = {
    morning: {
      short: 'Morning',
      tr: 'Sabah',
      nl: 'Ochtend',
      en: 'Morning',
      svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <clipPath id="horizon-clip">
            <rect x="0" y="0" width="100" height="63"/>
          </clipPath>
        </defs>
        <!-- Sun rays radiating up above horizon -->
        <g stroke="#E6B242" stroke-width="4.5" stroke-linecap="round">
          <line x1="50" y1="15" x2="50" y2="26"/>
          <line x1="25" y1="26" x2="33" y2="34"/>
          <line x1="75" y1="26" x2="67" y2="34"/>
          <line x1="12" y1="50" x2="22" y2="52"/>
          <line x1="88" y1="50" x2="78" y2="52"/>
        </g>
        <!-- Rising half-sun cleanly clipped at the horizon -->
        <circle cx="50" cy="63" r="24" fill="#F6C85F" clip-path="url(#horizon-clip)"/>
        <!-- Soft horizon line + rolling hills in FRONT of the sun -->
        <path d="M8 65 Q30 58 52 63 Q74 58 92 65 L92 78 L8 78 Z" fill="#A9C49B"/>
        <path d="M8 70 Q50 64 92 70 L92 80 L8 80 Z" fill="#8DAF7E"/>
      </svg>`,
    },
    daytime: {
      short: 'Daytime',
      tr: 'Gündüz',
      nl: 'Overdag',
      en: 'Daytime',
      svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
        <circle cx="62" cy="38" r="19" fill="#F6C85F"/>
        <g stroke="#E6B242" stroke-width="4" stroke-linecap="round">
          <line x1="62" y1="9" x2="62" y2="14"/>
          <line x1="88" y1="38" x2="84" y2="38"/>
          <line x1="81" y1="19" x2="77" y2="23"/>
          <line x1="43" y1="19" x2="47" y2="23"/>
        </g>
        <path d="M18 68c0-9 7-16 16-16 4-9 13-15 23-13 9 2 16 9 17 18 7 1 12 7 12 14 0 8-7 15-15 15H32c-8 0-14-7-14-18z" fill="#FFFFFF" stroke="#B7D8E8" stroke-width="3"/>
      </svg>`,
    },
    night: {
      short: 'Night',
      tr: 'Gece',
      nl: 'Nacht',
      en: 'Night',
      svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
        <path d="M54 18 A30 30 0 1 0 82 62 A24 24 0 1 1 54 18 Z" fill="#F6D57A"/>
        <polygon points="74,20 77,27 84,28 79,33 80,40 74,36 68,40 69,33 64,28 71,27" fill="#F6D57A"/>
        <circle cx="24" cy="28" r="3" fill="#FDF6E3" opacity="0.85"/>
        <circle cx="84" cy="52" r="2.6" fill="#FDF6E3" opacity="0.75"/>
        <circle cx="30" cy="78" r="2.5" fill="#F6D57A" opacity="0.8"/>
      </svg>`,
    },
  };

  function inferTimeOfDay(card) {
    const en = (card.en || '').toLowerCase();
    if (card.cat === 'morning') return 'morning';
    if (card.cat === 'bedtime') return 'night';
    if (en.includes('breakfast') || en.includes('dressed') || en.includes('vitamin') || en.includes('daycare') || en.includes('school') || en.includes('backpack') || en.includes('diaper bag') || en.includes('brush hair') || en.includes('wash face')) {
      return 'morning';
    }
    if (en.includes('dinner') || en.includes('pajama') || en.includes('let in the cat') || en.includes('lights out') || en.includes('cuddle') || en.includes('story')) {
      return 'night';
    }
    return 'daytime';
  }

  // For duplicated cards like Brush teeth x2, automatically assign Morning + Night!
  function getInstanceTod(card, copyIndex, totalCopies, override) {
    if (override) return override;
    if ((card.en || '').toLowerCase().includes('brush teeth') && totalCopies === 2) {
      return copyIndex === 0 ? 'morning' : 'night';
    }
    if ((card.en || '').toLowerCase().includes('wash face') && totalCopies === 2) {
      return copyIndex === 0 ? 'morning' : 'night';
    }
    if ((card.en || '').toLowerCase().includes('use toilet') && totalCopies === 2) {
      return copyIndex === 0 ? 'morning' : 'daytime';
    }
    return inferTimeOfDay(card);
  }

  const PACKS = [
    {
      id: 'illustrated',
      title: 'Illustrated',
      desc: 'Cheerful flat-vector clipart from The Montessori Room, plus 14 matching extras including Go to daycare and Let out the cat.',
      samples: ['ill-wake-up', 'ill-let-out-cat', 'ill-story-time'],
      starterIds: [
        'ill-wake-up', 'ill-make-bed', 'ill-use-toilet', 'ill-wash-hands',
        'ill-wash-face', 'ill-brush-teeth', 'ill-get-dressed', 'ill-eat-breakfast',
        'ill-take-vitamin-d', 'ill-put-on-shoes', 'ill-put-on-jacket', 'ill-go-to-daycare',
        'ill-clean-up', 'ill-let-out-cat', 'ill-take-a-bath', 'ill-story-time', 'ill-go-to-bed',
      ],
      defaultQty: { 'ill-brush-teeth': 2, 'ill-wash-face': 2 },
    },
    {
      id: 'cutpaper',
      title: 'Cut-paper',
      desc: 'Warm textured collage art from The Montessori Toddler (Hiyoko Imai), plus 32 matching cut-paper extras.',
      samples: ['cp-wake-up', 'cp-let-out-cat', 'cp-story-time'],
      starterIds: [
        'cp-wake-up', 'cp-make-bed', 'cp-change-diaper', 'cp-wash-hands',
        'cp-wash-face', 'cp-brush-teeth', 'cp-get-dressed', 'cp-eat-breakfast',
        'cp-take-vitamin-d', 'cp-put-on-shoes', 'cp-put-on-jacket', 'cp-go-to-daycare',
        'cp-clean-up', 'cp-let-out-cat', 'cp-bath', 'cp-pajamas-on', 'cp-lights-out',
      ],
      defaultQty: { 'cp-brush-teeth': 2, 'cp-wash-face': 2 },
    },
    {
      id: 'photo',
      title: 'Photo',
      desc: 'Real-life Montessori toddler photos covering daily habits, chores, play, and outdoor outings.',
      samples: ['pho-wake-up', 'pho-wash-hands', 'pho-feed-pets'],
      starterIds: [
        'pho-wake-up', 'pho-make-bed', 'pho-use-toilet', 'pho-wash-hands',
        'pho-brush-teeth', 'pho-get-dressed', 'pho-eat-breakfast', 'pho-have-a-drink',
        'pho-put-on-shoes', 'pho-go-to-daycare', 'pho-clean-up', 'pho-feed-pets',
        'pho-eat-dinner', 'pho-take-a-bath', 'pho-story-time', 'pho-sleep',
      ],
      defaultQty: { 'pho-brush-teeth': 2 },
    },
  ];

  const STORAGE_KEY = 'trilingual_routine_cards_v3';

  const defaultSelectedByPack = Object.fromEntries(
    PACKS.map((p) => [p.id, p.starterIds.slice()])
  );
  const defaultQtyById = Object.assign({}, ...PACKS.map((p) => p.defaultQty || {}));

  const defaultState = {
    activePack: null,
    selectedByPack: defaultSelectedByPack,
    qtyById: defaultQtyById,
    todOverrideById: {},
    customCards: [],
    filterSet: 'all',
    filterCat: 'all',
    search: '',
    paperSize: 'A4',
    orientation: 'landscape',
    gridPreset: '3x3',
    border: 'crop',
    rounded: false,
    includeBacks: true,
    duplexFlip: 'cols',
    artScale: 62,
    langs: { tr: true, nl: true, en: true },
    langOrder: 'en,tr,nl',
    showLangTags: false,
    previewMode: false,
  };

  let state = loadState();

  function loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (saved && typeof saved === 'object') {
        return {
          ...defaultState,
          ...saved,
          langOrder: saved.langOrderV4 ? (saved.langOrder || 'en,tr,nl') : 'en,tr,nl',
          gridPreset: saved.layoutDefaultsV5 ? (saved.gridPreset || '3x3') : '3x3',
          border: saved.layoutDefaultsV5 ? (saved.border || 'crop') : 'crop',
          rounded: saved.layoutDefaultsV5 ? Boolean(saved.rounded) : false,
          showLangTags: saved.langTagsOffV6 ? Boolean(saved.showLangTags) : false,
          selectedByPack: {
            ...defaultSelectedByPack,
            ...(saved.selectedByPack || {}),
          },
          qtyById: {
            ...defaultQtyById,
            ...(saved.qtyById || {}),
          },
          todOverrideById: { ...(saved.todOverrideById || {}) },
          langs: { ...defaultState.langs, ...(saved.langs || {}) },
        };
      }
    } catch (_) {}
    return {
      ...defaultState,
      selectedByPack: { ...defaultSelectedByPack },
      qtyById: { ...defaultQtyById },
    };
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        selectedByPack: state.selectedByPack,
        qtyById: state.qtyById,
        todOverrideById: state.todOverrideById,
        customCards: state.customCards,
        paperSize: state.paperSize,
        orientation: state.orientation,
        gridPreset: state.gridPreset,
        border: state.border,
        rounded: state.rounded,
        includeBacks: state.includeBacks,
        duplexFlip: state.duplexFlip,
        artScale: state.artScale,
        langs: state.langs,
        langOrder: state.langOrder,
        langOrderV4: true,
        layoutDefaultsV5: true,
        langTagsOffV6: true,
        showLangTags: state.showLangTags,
      }));
    } catch (_) {}
  }

  function getPackMeta(packId) {
    return PACKS.find((p) => p.id === packId) || PACKS[0];
  }

  function allCards() {
    return [...state.customCards, ...window.ROUTINE_CARDS];
  }

  function packCards(packId = state.activePack) {
    if (!packId) return [];
    return allCards().filter((c) => c.set === packId);
  }

  function getSelectedIds(packId = state.activePack) {
    if (!packId) return [];
    if (!Array.isArray(state.selectedByPack[packId])) {
      state.selectedByPack[packId] = [];
    }
    return state.selectedByPack[packId];
  }

  function setSelectedIds(ids, packId = state.activePack) {
    if (!packId) return;
    state.selectedByPack[packId] = ids;
  }

  function getQty(cardId) {
    const q = Number(state.qtyById[cardId]);
    return Number.isFinite(q) && q >= 1 ? Math.min(6, Math.round(q)) : 1;
  }

  function getCardTod(card) {
    return state.todOverrideById[card.id] || inferTimeOfDay(card);
  }

  function getExpandedPrintItems() {
    const byId = new Map(packCards().map((c) => [c.id, c]));
    const items = [];
    getSelectedIds().forEach((id) => {
      const card = byId.get(id);
      if (!card) return;
      const qty = getQty(id);
      const override = state.todOverrideById[id] || null;
      for (let i = 0; i < qty; i++) {
        items.push({
          card,
          tod: getInstanceTod(card, i, qty, override),
        });
      }
    });
    return items;
  }

  function getActiveLangs() {
    return state.langOrder.split(',').filter((l) => state.langs[l]);
  }

  function getPaperDims() {
    const base = PAPER_MM[state.paperSize] || PAPER_MM.A4;
    if (state.orientation === 'landscape') {
      return { w: base.h, h: base.w, label: `${base.label} landscape` };
    }
    return { w: base.w, h: base.h, label: `${base.label} portrait` };
  }

  function getGrid() {
    const [cols, rows] = state.gridPreset.split('x').map(Number);
    return { cols, rows, perPage: cols * rows };
  }

  function getFilteredCards() {
    const q = state.search.trim().toLowerCase();
    const selSet = new Set(getSelectedIds());
    return packCards().filter((card) => {
      if (state.filterSet === 'new' && !card.isNew && !card.isCustom) return false;
      if (state.filterSet === 'selected' && !selSet.has(card.id)) return false;
      if (state.filterCat !== 'all' && card.cat !== state.filterCat) return false;
      if (q) {
        const hay = `${card.tr} ${card.nl} ${card.en}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  // DOM refs
  const el = {
    packView: document.getElementById('pack-view'),
    packGrid: document.getElementById('pack-grid'),
    appLayout: document.getElementById('app-layout'),
    activePackTitle: document.getElementById('active-pack-title'),
    activePackDesc: document.getElementById('active-pack-desc'),
    btnChangePack: document.getElementById('btn-change-pack'),
    btnChangePackInline: document.getElementById('btn-change-pack-inline'),
    btnAddCustom: document.getElementById('btn-add-custom'),
    cardGrid: document.getElementById('card-grid'),
    emptyState: document.getElementById('empty-state'),
    chips: document.getElementById('category-chips'),
    selectedCount: document.getElementById('selected-count'),
    sheetSummary: document.getElementById('sheet-summary'),
    cardSizeEst: document.getElementById('card-size-estimate'),
    pickerView: document.getElementById('picker-view'),
    previewView: document.getElementById('preview-view'),
    previewSheets: document.getElementById('preview-sheets'),
    previewSubtitle: document.getElementById('preview-subtitle'),
    printRoot: document.getElementById('print-root'),
    dynamicPageStyle: document.getElementById('dynamic-page-style'),
    btnTogglePreview: document.getElementById('btn-toggle-preview'),
    btnBackToPicker: document.getElementById('btn-back-to-picker'),
    btnPrint: document.getElementById('btn-print'),
    searchInput: document.getElementById('search-input'),
    paperSize: document.getElementById('paper-size'),
    orientation: document.getElementById('orientation'),
    gridPicker: document.getElementById('grid-picker'),
    cardBorder: document.getElementById('card-border'),
    roundedCorners: document.getElementById('rounded-corners'),
    includeBacks: document.getElementById('include-backs'),
    duplexFlipWrap: document.getElementById('duplex-flip-wrap'),
    duplexFlip: document.getElementById('duplex-flip'),
    duplexHint: document.getElementById('duplex-hint'),
    artScale: document.getElementById('art-scale'),
    artScaleVal: document.getElementById('art-scale-val'),
    langTr: document.getElementById('lang-tr'),
    langNl: document.getElementById('lang-nl'),
    langEn: document.getElementById('lang-en'),
    langOrder: document.getElementById('lang-order'),
    showLangTags: document.getElementById('show-lang-tags'),
    modal: document.getElementById('custom-modal'),
    customForm: document.getElementById('custom-card-form'),
    customImage: document.getElementById('custom-image'),
    customImagePreview: document.getElementById('custom-image-preview'),
    customTr: document.getElementById('custom-tr'),
    customNl: document.getElementById('custom-nl'),
    customEn: document.getElementById('custom-en'),
  };

  function renderPackChooser() {
    const byId = new Map(allCards().map((c) => [c.id, c]));
    el.packGrid.innerHTML = '';

    PACKS.forEach((pack) => {
      const cardsInPack = packCards(pack.id);
      const extras = cardsInPack.filter((c) => c.isNew || c.isCustom).length;
      const selCount = getSelectedIds(pack.id).reduce((sum, id) => sum + getQty(id), 0);

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pack-card';

      const trio = document.createElement('div');
      trio.className = 'pack-preview-trio';
      pack.samples.forEach((sid) => {
        const sc = byId.get(sid);
        if (!sc) return;
        const mini = document.createElement('div');
        mini.className = `pack-mini ${pack.id === 'photo' ? 'is-photo' : ''}`;
        const img = document.createElement('img');
        img.src = sc.src;
        img.alt = sc.en;
        const lbl = document.createElement('span');
        lbl.textContent = sc.tr;
        mini.appendChild(img);
        mini.appendChild(lbl);
        trio.appendChild(mini);
      });

      const info = document.createElement('div');
      info.className = 'pack-info';
      const h3 = document.createElement('h3');
      h3.textContent = pack.title;
      const p = document.createElement('p');
      p.textContent = pack.desc;
      info.appendChild(h3);
      info.appendChild(p);

      const foot = document.createElement('div');
      foot.className = 'pack-footer';
      const count = document.createElement('span');
      count.className = 'pack-count';
      count.textContent = `${cardsInPack.length} cards${extras ? ` · ${extras} new` : ''}`;
      const cta = document.createElement('span');
      cta.className = 'pack-cta';
      cta.textContent = `Choose cards (${selCount}) →`;
      foot.appendChild(count);
      foot.appendChild(cta);

      btn.appendChild(trio);
      btn.appendChild(info);
      btn.appendChild(foot);
      btn.addEventListener('click', () => openPack(pack.id));
      el.packGrid.appendChild(btn);
    });
  }

  function openPack(packId) {
    state.activePack = packId;
    state.filterSet = 'all';
    state.filterCat = 'all';
    state.search = '';
    state.previewMode = false;
    el.searchInput.value = '';
    document.querySelectorAll('.tab').forEach((t) => {
      t.classList.toggle('is-active', t.dataset.set === 'all');
    });

    const pack = getPackMeta(packId);
    el.activePackTitle.textContent = `${pack.title} pack`;
    el.activePackDesc.textContent = pack.desc;

    el.packView.classList.add('hidden');
    el.appLayout.classList.remove('hidden');
    el.pickerView.classList.remove('hidden');
    el.previewView.classList.add('hidden');
    el.btnChangePack.classList.remove('hidden');
    el.btnAddCustom.classList.remove('hidden');
    el.btnTogglePreview.classList.remove('hidden');
    el.btnPrint.classList.remove('hidden');
    el.btnTogglePreview.textContent = 'Preview sheets';

    renderChips();
    updateMeta();
    renderPickerGrid();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function showPackChooser() {
    state.activePack = null;
    state.previewMode = false;
    el.appLayout.classList.add('hidden');
    el.packView.classList.remove('hidden');
    el.btnChangePack.classList.add('hidden');
    el.btnAddCustom.classList.add('hidden');
    el.btnTogglePreview.classList.add('hidden');
    el.btnPrint.classList.add('hidden');
    renderPackChooser();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function renderGridPicker() {
    el.gridPicker.innerHTML = '';
    const isLand = state.orientation === 'landscape';
    GRID_PRESETS.forEach((preset) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `grid-tile ${state.gridPreset === preset.value ? 'is-active' : ''}`;
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', state.gridPreset === preset.value ? 'true' : 'false');

      const mini = document.createElement('div');
      mini.className = `grid-mini-page ${isLand ? 'is-landscape' : 'is-portrait'}`;
      mini.style.gridTemplateColumns = `repeat(${preset.cols}, 1fr)`;
      mini.style.gridTemplateRows = `repeat(${preset.rows}, 1fr)`;
      for (let i = 0; i < preset.cols * preset.rows; i++) {
        const cell = document.createElement('div');
        cell.className = 'grid-mini-cell';
        mini.appendChild(cell);
      }

      const title = document.createElement('span');
      title.className = 'grid-tile-label';
      title.textContent = preset.title;
      const sub = document.createElement('span');
      sub.className = 'grid-tile-sub';
      sub.textContent = preset.sub;

      btn.appendChild(mini);
      btn.appendChild(title);
      btn.appendChild(sub);
      btn.addEventListener('click', () => {
        state.gridPreset = preset.value;
        saveState();
        renderGridPicker();
        updateMeta();
        if (state.previewMode) renderPreviewSheets();
      });
      el.gridPicker.appendChild(btn);
    });
  }

  function syncControlsFromState() {
    el.paperSize.value = state.paperSize;
    el.orientation.value = state.orientation;
    renderGridPicker();
    el.cardBorder.value = state.border;
    el.roundedCorners.checked = state.rounded;
    el.includeBacks.checked = state.includeBacks;
    el.duplexFlip.value = state.duplexFlip;
    el.duplexFlipWrap.classList.toggle('hidden', !state.includeBacks);
    el.artScale.value = state.artScale;
    el.artScaleVal.textContent = `${state.artScale}%`;
    el.langTr.checked = state.langs.tr;
    el.langNl.checked = state.langs.nl;
    el.langEn.checked = state.langs.en;
    el.langOrder.value = state.langOrder;
    el.showLangTags.checked = state.showLangTags;
  }

  function renderChips() {
    const catsInPack = new Set(packCards().map((c) => c.cat));
    el.chips.innerHTML = '';
    window.ROUTINE_CATEGORIES.forEach((cat) => {
      if (cat.id !== 'all' && !catsInPack.has(cat.id)) return;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `chip ${state.filterCat === cat.id ? 'is-active' : ''}`;
      btn.textContent = cat.label;
      btn.addEventListener('click', () => {
        state.filterCat = cat.id;
        renderChips();
        renderPickerGrid();
      });
      el.chips.appendChild(btn);
    });
  }

  function renderPickerGrid() {
    const cards = getFilteredCards();
    const selSet = new Set(getSelectedIds());
    const activeLangs = getActiveLangs();

    el.cardGrid.innerHTML = '';
    el.emptyState.classList.toggle('hidden', cards.length > 0);

    cards.forEach((card) => {
      const isSelected = selSet.has(card.id);
      const qty = getQty(card.id);
      const tod = getCardTod(card);
      const isBrushPair = (card.en || '').toLowerCase().includes('brush teeth') && qty === 2 && !state.todOverrideById[card.id];
      const isWashFacePair = (card.en || '').toLowerCase().includes('wash face') && qty === 2 && !state.todOverrideById[card.id];
      const isAmPmPair = isBrushPair || isWashFacePair;

      const item = document.createElement('div');
      item.className = `picker-card ${isSelected ? 'is-selected' : ''}`;
      item.setAttribute('role', 'checkbox');
      item.setAttribute('aria-checked', isSelected ? 'true' : 'false');
      item.tabIndex = 0;

      const check = document.createElement('div');
      check.className = 'picker-check';
      check.textContent = isSelected ? '✓' : '';
      item.appendChild(check);

      if (card.isNew || card.isCustom) {
        const badge = document.createElement('span');
        badge.className = 'badge-new';
        badge.textContent = card.isCustom ? 'Custom' : 'New';
        item.appendChild(badge);
      }

      const art = document.createElement('div');
      art.className = `picker-art ${card.set === 'photo' || card.isCustom ? 'is-photo' : ''}`;
      const img = document.createElement('img');
      img.src = card.src;
      img.alt = card.en;
      img.loading = 'lazy';
      art.appendChild(img);
      item.appendChild(art);

      const labels = document.createElement('div');
      labels.className = 'picker-labels';
      activeLangs.forEach((lang, idx) => {
        const line = document.createElement('div');
        line.className = `lbl-line ${idx === 0 ? 'is-primary' : ''}`;
        if (state.showLangTags) {
          const tag = document.createElement('span');
          tag.className = 'lang-tag';
          tag.textContent = lang.toUpperCase();
          line.appendChild(tag);
        }
        line.appendChild(document.createTextNode(card[lang]));
        labels.appendChild(line);
      });
      item.appendChild(labels);

      // Quantity stepper & time-of-day back badge (shown on selected cards)
      if (isSelected) {
        const controls = document.createElement('div');
        controls.className = 'picker-card-controls';
        controls.addEventListener('click', (e) => e.stopPropagation());

        const stepper = document.createElement('div');
        stepper.className = 'qty-stepper';
        const minus = document.createElement('button');
        minus.type = 'button';
        minus.className = 'qty-btn';
        minus.textContent = '−';
        minus.setAttribute('aria-label', `Decrease copies of ${card.en}`);
        minus.addEventListener('click', () => {
          const next = qty - 1;
          if (next < 1) {
            setSelectedIds(getSelectedIds().filter((id) => id !== card.id));
            delete state.qtyById[card.id];
          } else {
            state.qtyById[card.id] = next;
          }
          saveState();
          updateMeta();
          renderPickerGrid();
          if (state.previewMode) renderPreviewSheets();
        });

        const val = document.createElement('span');
        val.className = 'qty-val';
        val.textContent = `${qty}×`;

        const plus = document.createElement('button');
        plus.type = 'button';
        plus.className = 'qty-btn';
        plus.textContent = '+';
        plus.setAttribute('aria-label', `Increase copies of ${card.en}`);
        plus.addEventListener('click', () => {
          state.qtyById[card.id] = Math.min(6, qty + 1);
          saveState();
          updateMeta();
          renderPickerGrid();
          if (state.previewMode) renderPreviewSheets();
        });

        stepper.appendChild(minus);
        stepper.appendChild(val);
        stepper.appendChild(plus);
        controls.appendChild(stepper);

        if (state.includeBacks) {
          const pill = document.createElement('button');
          pill.type = 'button';
          if (isAmPmPair) {
            pill.className = 'tod-pill is-morning';
            pill.textContent = 'AM + PM';
          } else {
            pill.className = `tod-pill is-${tod}`;
            pill.textContent = TOD_META[tod].short;
          }
          pill.title = 'Click to change card back (Morning / Daytime / Night)';
          pill.addEventListener('click', () => {
            const nextIdx = (TOD_ORDER.indexOf(tod) + 1) % TOD_ORDER.length;
            state.todOverrideById[card.id] = TOD_ORDER[nextIdx];
            saveState();
            renderPickerGrid();
            if (state.previewMode) renderPreviewSheets();
          });
          controls.appendChild(pill);
        }

        item.appendChild(controls);
      }

      const toggle = () => {
        const ids = getSelectedIds().slice();
        const idx = ids.indexOf(card.id);
        if (idx >= 0) ids.splice(idx, 1);
        else ids.push(card.id);
        setSelectedIds(ids);
        saveState();
        updateMeta();
        renderPickerGrid();
        if (state.previewMode) renderPreviewSheets();
      };

      item.addEventListener('click', toggle);
      item.addEventListener('keydown', (e) => {
        if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault();
          toggle();
        }
      });

      el.cardGrid.appendChild(item);
    });
  }

  function updateDuplexHint() {
    if (!el.duplexHint) return;
    if (state.duplexFlip === 'none') {
      el.duplexHint.textContent = 'For manual single-sided printing or cutting fronts & backs separately.';
      return;
    }
    const isLand = state.orientation === 'landscape';
    // Flipping left<->right is short-edge on Landscape, long-edge on Portrait.
    // Flipping top<->bottom is long-edge on Landscape, short-edge on Portrait.
    const setting = state.duplexFlip === 'cols'
      ? (isLand ? 'Short-edge binding' : 'Long-edge binding')
      : (isLand ? 'Long-edge binding' : 'Short-edge binding');
    el.duplexHint.textContent = `In your print dialog, choose: ${setting} (${state.orientation}).`;
  }

  function updatePageStyle() {
    const dims = getPaperDims();
    el.dynamicPageStyle.textContent = `
      @page {
        size: ${dims.w}mm ${dims.h}mm;
        margin: 0;
      }
    `;
  }

  function mirrorSlotsForBack(pageItems, cols, rows, mode) {
    // Pad to full grid first so empty slots mirror accurately!
    const grid = pageItems.slice();
    while (grid.length < cols * rows) grid.push(null);

    if (mode === 'none') return grid;
    const out = new Array(cols * rows).fill(null);
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const srcIdx = r * cols + c;
        const dstR = mode === 'rows' ? rows - 1 - r : r;
        const dstC = mode === 'cols' ? cols - 1 - c : c;
        out[dstR * cols + dstC] = grid[srcIdx];
      }
    }
    return out;
  }

  function attachCropMarks(cardEl) {
    if (state.border !== 'crop') return;
    ['crop-tl', 'crop-tr', 'crop-bl', 'crop-br'].forEach((cls) => {
      const m = document.createElement('span');
      m.className = `crop-mark ${cls}`;
      m.setAttribute('aria-hidden', 'true');
      cardEl.appendChild(m);
    });
  }

  function buildSheetElement(pageItems, forPrint, isBack) {
    const dims = getPaperDims();
    const { cols, rows } = getGrid();
    const activeLangs = getActiveLangs();

    const marginMm = dims.w <= 160 ? 5 : 8;
    const gapMm = state.border === 'crop' ? (dims.w <= 160 ? 4 : 6) : (dims.w <= 160 ? 2.5 : 4);
    const availW = dims.w - marginMm * 2 - gapMm * (cols - 1);
    const availH = dims.h - marginMm * 2 - gapMm * (rows - 1);
    const cardW = availW / cols;
    const cardH = availH / rows;

    const primaryFontMm = Math.max(3.1, Math.min(9.6, Math.min(cardW * 0.068, cardH * 0.082)));
    const secondaryFontMm = Math.max(2.6, primaryFontMm * 0.78);

    const sheet = document.createElement('div');
    sheet.className = 'print-sheet';
    sheet.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
    sheet.style.gridTemplateRows = `repeat(${rows}, 1fr)`;
    sheet.style.padding = `${marginMm}mm`;
    sheet.style.gap = `${gapMm}mm`;

    let scaleFactor = 1;
    const unit = forPrint ? 'mm' : 'px';

    if (forPrint) {
      sheet.style.width = `${dims.w}mm`;
      sheet.style.height = `${dims.h}mm`;
    } else {
      const maxPreviewPx = Math.min(860, el.previewSheets.clientWidth || 780);
      scaleFactor = maxPreviewPx / dims.w;
      sheet.style.width = `${dims.w * scaleFactor}px`;
      sheet.style.height = `${dims.h * scaleFactor}px`;
      sheet.style.padding = `${marginMm * scaleFactor}px`;
      sheet.style.gap = `${gapMm * scaleFactor}px`;
    }

    const slots = isBack
      ? mirrorSlotsForBack(pageItems, cols, rows, state.duplexFlip)
      : (() => {
          const arr = pageItems.slice();
          while (arr.length < cols * rows) arr.push(null);
          return arr;
        })();

    slots.forEach((entry) => {
      if (!entry) {
        sheet.appendChild(document.createElement('div'));
        return;
      }

      if (isBack) {
        const meta = TOD_META[entry.tod] || TOD_META.daytime;
        const c = document.createElement('div');
        c.className = `print-card is-back back-${entry.tod} border-${state.border} ${state.rounded ? 'is-rounded' : ''}`;

        const icon = document.createElement('div');
        icon.className = 'back-icon';
        icon.innerHTML = meta.svg;
        c.appendChild(icon);

        const labels = document.createElement('div');
        labels.className = 'back-labels';
        activeLangs.forEach((lang, idx) => {
          const line = document.createElement('div');
          line.className = `p-line ${idx === 0 ? 'is-primary' : ''}`;
          line.style.fontSize = `${(idx === 0 ? primaryFontMm * 1.15 : secondaryFontMm * 1.05) * scaleFactor}${unit}`;
          if (state.showLangTags) {
            const tag = document.createElement('span');
            tag.className = 'lang-tag';
            tag.textContent = lang.toUpperCase();
            line.appendChild(tag);
          }
          line.appendChild(document.createTextNode(meta[lang]));
          labels.appendChild(line);
        });
        c.appendChild(labels);
        attachCropMarks(c);
        sheet.appendChild(c);
        return;
      }

      const { card } = entry;
      const c = document.createElement('div');
      c.className = `print-card border-${state.border} ${state.rounded ? 'is-rounded' : ''}`;

      const art = document.createElement('div');
      art.className = `print-art ${card.set === 'photo' || card.isCustom ? 'is-photo' : ''}`;
      art.style.height = `${state.artScale}%`;
      const img = document.createElement('img');
      img.src = card.src;
      img.alt = card.en;
      art.appendChild(img);
      c.appendChild(art);

      const labels = document.createElement('div');
      labels.className = 'print-labels';
      activeLangs.forEach((lang, idx) => {
        const line = document.createElement('div');
        line.className = `p-line ${idx === 0 ? 'is-primary' : ''}`;
        line.style.fontSize = `${(idx === 0 ? primaryFontMm : secondaryFontMm) * scaleFactor}${unit}`;
        if (state.showLangTags) {
          const tag = document.createElement('span');
          tag.className = 'lang-tag';
          tag.textContent = lang.toUpperCase();
          line.appendChild(tag);
        }
        line.appendChild(document.createTextNode(card[lang]));
        labels.appendChild(line);
      });
      c.appendChild(labels);
      attachCropMarks(c);
      sheet.appendChild(c);
    });

    return sheet;
  }

  function renderSheetsInto(container, forPrint) {
    const items = getExpandedPrintItems();
    const { perPage } = getGrid();
    container.innerHTML = '';

    if (items.length === 0) {
      if (!forPrint) {
        container.innerHTML = '<p class="empty-state">Select at least one card to preview print sheets.</p>';
      }
      return;
    }

    const totalFrontPages = Math.ceil(items.length / perPage);
    for (let p = 0; p < totalFrontPages; p++) {
      const slice = items.slice(p * perPage, (p + 1) * perPage);
      const frontSheet = buildSheetElement(slice, forPrint, false);
      if (forPrint) {
        container.appendChild(frontSheet);
      } else {
        const wrap = document.createElement('div');
        wrap.className = 'sheet-wrapper';
        const lbl = document.createElement('div');
        lbl.className = 'sheet-label';
        lbl.textContent = state.includeBacks
          ? `Sheet ${p + 1} of ${totalFrontPages} — Front`
          : `Page ${p + 1} of ${totalFrontPages}`;
        wrap.appendChild(lbl);
        wrap.appendChild(frontSheet);
        container.appendChild(wrap);
      }

      if (state.includeBacks) {
        const backSheet = buildSheetElement(slice, forPrint, true);
        if (forPrint) {
          container.appendChild(backSheet);
        } else {
          const wrap = document.createElement('div');
          wrap.className = 'sheet-wrapper';
          const lbl = document.createElement('div');
          lbl.className = 'sheet-label';
          lbl.textContent = `Sheet ${p + 1} of ${totalFrontPages} — Back (Morning / Daytime / Night)`;
          wrap.appendChild(lbl);
          wrap.appendChild(backSheet);
          container.appendChild(wrap);
        }
      }
    }
  }

  function renderPreviewSheets() {
    const dims = getPaperDims();
    const items = getExpandedPrintItems();
    const { perPage } = getGrid();
    const frontPages = Math.ceil(items.length / perPage);
    const totalPages = state.includeBacks ? frontPages * 2 : frontPages;
    const pack = getPackMeta(state.activePack);
    el.previewSubtitle.textContent = `${pack.title} · ${items.length} card${items.length === 1 ? '' : 's'} · ${totalPages} page${totalPages === 1 ? '' : 's'}${state.includeBacks ? ' (front + back)' : ''} on ${dims.label}`;
    renderSheetsInto(el.previewSheets, false);
  }

  function updateMeta() {
    const items = getExpandedPrintItems();
    const dims = getPaperDims();
    const { cols, rows, perPage } = getGrid();
    const frontPages = Math.ceil(items.length / perPage);
    const totalPages = state.includeBacks ? frontPages * 2 : frontPages;
    const marginMm = dims.w <= 160 ? 5 : 8;
    const gapMm = state.border === 'crop' ? (dims.w <= 160 ? 4 : 6) : (dims.w <= 160 ? 2.5 : 4);
    const cardW = (dims.w - marginMm * 2 - gapMm * (cols - 1)) / cols;
    const cardH = (dims.h - marginMm * 2 - gapMm * (rows - 1)) / rows;

    el.selectedCount.textContent = String(items.length);
    el.sheetSummary.textContent = `${items.length} card${items.length === 1 ? '' : 's'} · ${totalPages} page${totalPages === 1 ? '' : 's'}${state.includeBacks ? ' (duplex)' : ''} on ${dims.label}`;
    el.cardSizeEst.textContent = `Card size: ~${cardW.toFixed(1)} × ${cardH.toFixed(1)} mm`;
    updateDuplexHint();
    updatePageStyle();
  }

  function setPreviewMode(on) {
    state.previewMode = on;
    el.pickerView.classList.toggle('hidden', on);
    el.previewView.classList.toggle('hidden', !on);
    el.btnTogglePreview.textContent = on ? 'Back to picker' : 'Preview sheets';
    if (on) renderPreviewSheets();
  }

  function onLayoutChange() {
    state.paperSize = el.paperSize.value;
    state.orientation = el.orientation.value;
    renderGridPicker();
    state.border = el.cardBorder.value;
    state.rounded = el.roundedCorners.checked;
    state.includeBacks = el.includeBacks.checked;
    state.duplexFlip = el.duplexFlip.value;
    el.duplexFlipWrap.classList.toggle('hidden', !state.includeBacks);
    state.artScale = Number(el.artScale.value);
    el.artScaleVal.textContent = `${state.artScale}%`;
    state.langs = {
      tr: el.langTr.checked,
      nl: el.langNl.checked,
      en: el.langEn.checked,
    };
    if (!state.langs.tr && !state.langs.nl && !state.langs.en) {
      state.langs.en = true;
      el.langEn.checked = true;
    }
    state.langOrder = el.langOrder.value;
    state.showLangTags = el.showLangTags.checked;

    saveState();
    updateMeta();
    if (state.activePack) {
      renderPickerGrid();
      if (state.previewMode) renderPreviewSheets();
    }
  }

  // Event wiring
  el.btnChangePack.addEventListener('click', showPackChooser);
  el.btnChangePackInline.addEventListener('click', showPackChooser);

  document.querySelectorAll('.tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.tab').forEach((t) => t.classList.remove('is-active'));
      tab.classList.add('is-active');
      state.filterSet = tab.dataset.set;
      renderPickerGrid();
    });
  });

  el.searchInput.addEventListener('input', (e) => {
    state.search = e.target.value;
    renderPickerGrid();
  });

  [
    el.paperSize, el.orientation, el.cardBorder,
    el.roundedCorners, el.includeBacks, el.duplexFlip,
    el.artScale, el.langTr, el.langNl, el.langEn,
    el.langOrder, el.showLangTags,
  ].forEach((node) => node.addEventListener('input', onLayoutChange));

  document.getElementById('btn-select-starter').addEventListener('click', () => {
    const pack = getPackMeta(state.activePack);
    setSelectedIds(pack.starterIds.slice());
    if (pack.defaultQty) {
      Object.entries(pack.defaultQty).forEach(([k, v]) => { state.qtyById[k] = v; });
    }
    saveState(); updateMeta(); renderPickerGrid();
    if (state.previewMode) renderPreviewSheets();
  });

  document.getElementById('btn-select-all-pack').addEventListener('click', () => {
    setSelectedIds(packCards().map((c) => c.id));
    saveState(); updateMeta(); renderPickerGrid();
    if (state.previewMode) renderPreviewSheets();
  });

  document.getElementById('btn-select-visible').addEventListener('click', () => {
    const sel = new Set(getSelectedIds());
    getFilteredCards().forEach((c) => sel.add(c.id));
    setSelectedIds(Array.from(sel));
    saveState(); updateMeta(); renderPickerGrid();
    if (state.previewMode) renderPreviewSheets();
  });

  document.getElementById('btn-clear-selection').addEventListener('click', () => {
    setSelectedIds([]);
    saveState(); updateMeta(); renderPickerGrid();
    if (state.previewMode) renderPreviewSheets();
  });

  el.btnTogglePreview.addEventListener('click', () => setPreviewMode(!state.previewMode));
  el.btnBackToPicker.addEventListener('click', () => setPreviewMode(false));

  el.btnPrint.addEventListener('click', () => {
    if (getSelectedIds().length === 0) {
      alert('Select at least one card first.');
      return;
    }
    updatePageStyle();
    renderSheetsInto(el.printRoot, true);
    setTimeout(() => window.print(), 80);
  });

  // Custom card modal
  let pendingDataUrl = null;
  const closeModal = () => {
    el.modal.classList.add('hidden');
    el.customForm.reset();
    el.customImagePreview.classList.add('hidden');
    el.customImagePreview.innerHTML = '';
    pendingDataUrl = null;
  };

  el.btnAddCustom.addEventListener('click', () => {
    el.modal.classList.remove('hidden');
    el.customTr.focus();
  });
  document.querySelectorAll('[data-close-modal]').forEach((n) => n.addEventListener('click', closeModal));

  el.customImage.addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      pendingDataUrl = String(reader.result);
      el.customImagePreview.innerHTML = `<img src="${pendingDataUrl}" alt="Preview" />`;
      el.customImagePreview.classList.remove('hidden');
    };
    reader.readAsDataURL(file);
  });

  el.customForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!pendingDataUrl || !state.activePack) return;
    const id = `custom-${Date.now()}`;
    state.customCards.unshift({
      id,
      set: state.activePack,
      cat: 'home',
      isCustom: true,
      src: pendingDataUrl,
      tr: el.customTr.value.trim(),
      nl: el.customNl.value.trim(),
      en: el.customEn.value.trim(),
    });
    const ids = getSelectedIds().slice();
    ids.unshift(id);
    setSelectedIds(ids);
    saveState();
    updateMeta();
    renderPickerGrid();
    if (state.previewMode) renderPreviewSheets();
    closeModal();
  });

  window.addEventListener('resize', () => {
    if (state.activePack && state.previewMode) renderPreviewSheets();
  });

  syncControlsFromState();
  renderPackChooser();
})();
