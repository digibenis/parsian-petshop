/* ==========================================================================
   پت شاپ پارسیان – تعامل‌های اصلی (وانیلا جاوااسکریپت، بدون کتابخانه)
   ========================================================================== */
(function () {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const FA_DIGITS = '۰۱۲۳۴۵۶۷۸۹';
  const toFa = (value) => String(value).replace(/\d/g, (d) => FA_DIGITS[Number(d)]);
  const toEn = (value) => String(value)
    .replace(/[۰-۹]/g, (d) => String(FA_DIGITS.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
  const faMoney = (n) => Number(n).toLocaleString('fa-IR');
  const pad2 = (n) => toFa(String(n).padStart(2, '0'));

  /* ---------- ۱) هدر چسبان: سایه بعد از اسکرول ---------- */
  const header = $('#siteHeader');
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- قفل اسکرول صفحه هنگام باز بودن لایه‌ها ---------- */
  const syncScrollLock = () => {
    const anyOpen = $$('.cart.is-open, .mmenu.is-open, .modal.is-open').length > 0;
    document.body.classList.toggle('no-scroll', anyOpen);
    document.body.classList.toggle('menu-open', $('.mmenu.is-open') !== null);
  };

  /* ---------- ۲) منوی موبایل ---------- */
  const menu = $('#mobileMenu');
  const menuOverlay = $('#menuOverlay');
  const menuToggle = $('#menuToggle');
  const menuClose = $('#menuClose');

  const openMenu = () => {
    closeCart();
    menu.classList.add('is-open');
    menuOverlay.classList.add('is-open');
    menu.setAttribute('aria-hidden', 'false');
    menuOverlay.setAttribute('aria-hidden', 'false');
    menuToggle.setAttribute('aria-expanded', 'true');
    syncScrollLock();
    menuClose.focus();
  };
  const closeMenu = (returnFocus) => {
    if (!menu.classList.contains('is-open')) return;
    menu.classList.remove('is-open');
    menuOverlay.classList.remove('is-open');
    menu.setAttribute('aria-hidden', 'true');
    menuOverlay.setAttribute('aria-hidden', 'true');
    menuToggle.setAttribute('aria-expanded', 'false');
    syncScrollLock();
    if (returnFocus) menuToggle.focus();
  };
  menuToggle.addEventListener('click', openMenu);
  menuClose.addEventListener('click', () => closeMenu(true));
  menuOverlay.addEventListener('click', () => closeMenu(true));
  $$('a', menu).forEach((link) => link.addEventListener('click', () => closeMenu(false)));

  /* ---------- ۳) منوی کشویی دسته‌بندی‌ها (دسکتاپ) ---------- */
  const catItem = $('.nav__item--has-sub');
  const catBtn = $('#catMenuBtn');
  if (catItem && catBtn) {
    const setCatOpen = (open) => {
      catItem.classList.toggle('is-open', open);
      catBtn.setAttribute('aria-expanded', String(open));
    };
    catBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      setCatOpen(!catItem.classList.contains('is-open'));
    });
    document.addEventListener('click', (e) => {
      if (!catItem.contains(e.target)) setCatOpen(false);
    });
    $$('a', catItem).forEach((a) => a.addEventListener('click', () => setCatOpen(false)));
  }

  /* ---------- ۴) جست‌وجو ---------- */
  const searchToggle = $('#searchToggle');
  const searchPanel = $('#searchPanel');
  const searchForm = $('#searchForm');
  const searchInput = $('#searchInput');
  const searchHint = $('#searchHint');

  const setSearchOpen = (open) => {
    searchPanel.hidden = !open;
    searchToggle.setAttribute('aria-expanded', String(open));
    if (open) searchInput.focus();
  };
  searchToggle.addEventListener('click', () => setSearchOpen(searchPanel.hidden));
  document.addEventListener('click', (e) => {
    if (!searchPanel.hidden && !searchPanel.contains(e.target) && !searchToggle.contains(e.target)) {
      setSearchOpen(false);
    }
  });
  searchForm.addEventListener('submit', (e) => {
    e.preventDefault();
    state.query = searchInput.value.trim();
    applyFilters();
    setSearchOpen(false);
    document.querySelector('#bestsellers').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  searchInput.addEventListener('input', () => {
    state.query = searchInput.value.trim();
    applyFilters();
    if (!state.query) {
      searchHint.textContent = 'نتیجه در بخش «پرفروش‌ترین‌ها» نمایش داده می‌شود.';
    }
  });

  /* ---------- ۵) فیلتر محصولات پرفروش ---------- */
  const state = { pet: 'all', query: '' };
  const bsCards = $$('#bsGrid .pcard');
  const bsEmpty = $('#bsEmpty');
  const bsCount = $('#bsCount');
  const chips = $$('.chip[data-pet]');

  const normalize = (text) => toEn(String(text || '')).replace(/\u200c/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();

  function applyFilters() {
    const q = normalize(state.query);
    let visible = 0;
    bsCards.forEach((card) => {
      const pets = (card.dataset.pet || '').split(' ');
      const haystack = normalize(`${card.dataset.search || ''} ${card.textContent}`);
      const matchPet = state.pet === 'all' || pets.includes(state.pet);
      const matchQuery = !q || haystack.includes(q);
      const show = matchPet && matchQuery;
      card.hidden = !show;
      if (show) visible += 1;
    });
    bsEmpty.hidden = visible > 0;
    bsCount.textContent = visible > 0
      ? `نمایش ${toFa(visible)} محصول`
      : 'محصولی پیدا نشد';
    chips.forEach((chip) => {
      const active = chip.dataset.pet === state.pet;
      chip.classList.toggle('is-active', active);
      chip.setAttribute('aria-pressed', String(active));
    });
    if (state.query) {
      searchHint.textContent = visible > 0
        ? `${toFa(visible)} محصول برای «${state.query}» پیدا شد.`
        : `برای «${state.query}» محصولی پیدا نشد.`;
    }
  }

  const setPetFilter = (pet) => {
    state.pet = pet || 'all';
    applyFilters();
  };

  chips.forEach((chip) => {
    chip.addEventListener('click', () => setPetFilter(chip.dataset.pet));
  });

  // لینک‌های دسته‌بندی (کارت‌ها، منوی کشویی و منوی موبایل)
  $$('a[data-filter]').forEach((link) => {
    link.addEventListener('click', () => setPetFilter(link.dataset.filter));
  });

  applyFilters();

  /* ---------- ۶) آکاردئون پرسش‌های متداول ---------- */
  const faqItems = $$('.faq__item');
  const setFaqOpen = (item, open) => {
    const btn = $('.faq__q', item);
    const panel = $('.faq__a', item);
    item.classList.toggle('is-open', open);
    btn.setAttribute('aria-expanded', String(open));
    panel.style.maxHeight = open ? `${panel.scrollHeight}px` : '0px';
  };
  faqItems.forEach((item) => {
    const btn = $('.faq__q', item);
    btn.addEventListener('click', () => {
      const willOpen = !item.classList.contains('is-open');
      faqItems.forEach((other) => {
        if (other !== item) setFaqOpen(other, false);
      });
      setFaqOpen(item, willOpen);
    });
  });
  // باز کردن آیتم اول و تنظیم مجدد ارتفاع در تغییر اندازه صفحه
  if (faqItems.length) setFaqOpen(faqItems[0], true);
  const refreshFaqHeights = () => {
    $$('.faq__item.is-open').forEach((item) => {
      const panel = $('.faq__a', item);
      panel.style.maxHeight = 'none';
      const h = panel.scrollHeight;
      panel.style.maxHeight = `${h}px`;
    });
  };
  let faqTimer;
  window.addEventListener('resize', () => {
    clearTimeout(faqTimer);
    faqTimer = setTimeout(refreshFaqHeights, 120);
  });

  /* ---------- ۷) شمارش معکوس پیشنهادهای ویژه ---------- */
  const cdHours = $('#cd-hours');
  const cdMinutes = $('#cd-minutes');
  const cdSeconds = $('#cd-seconds');
  function tickCountdown() {
    if (!cdHours) return;
    const now = new Date();
    const end = new Date(now);
    end.setHours(24, 0, 0, 0);
    let diff = Math.floor((end - now) / 1000);
    if (diff < 0) diff = 0;
    const h = Math.floor(diff / 3600);
    const m = Math.floor((diff % 3600) / 60);
    const s = diff % 60;
    cdHours.textContent = pad2(h);
    cdMinutes.textContent = pad2(m);
    cdSeconds.textContent = pad2(s);
  }
  tickCountdown();
  window.setInterval(tickCountdown, 1000);

  /* ---------- ۸) پیام شناور (Toast) ---------- */
  const toastEl = $('#toast');
  let toastTimer;
  function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toastEl.classList.remove('is-visible'), 2800);
  }
  function hideToast() {
    window.clearTimeout(toastTimer);
    toastEl.classList.remove('is-visible');
  }

  /* ---------- ۹) سبد خرید کشویی ---------- */
  const CART_KEY = 'parsian_cart_v1';
  const FREE_SHIPPING = 500000;
  const cartDrawer = $('#cartDrawer');
  const cartOverlay = $('#cartOverlay');
  const cartToggle = $('#cartToggle');
  const cartClose = $('#cartClose');
  const cartItemsEl = $('#cartItems');
  const cartEmpty = $('#cartEmpty');
  const cartFoot = $('#cartFoot');
  const cartCount = $('#cartCount');
  const cartTitleCount = $('#cartTitleCount');
  const cartTotal = $('#cartTotal');
  const cartMsg = $('#cartMsg');
  const shipMsg = $('#shipMsg');
  const shipBarFill = $('#shipBarFill');
  const ICON_TRASH = '<svg class="icon" aria-hidden="true"><use href="#i-trash"></use></svg>';

  let cart = loadCart();

  function loadCart() {
    try {
      const raw = JSON.parse(window.localStorage.getItem(CART_KEY) || '[]');
      if (!Array.isArray(raw)) return [];
      return raw
        .filter((it) => it && typeof it.id === 'string' && typeof it.name === 'string' && Number(it.price) > 0)
        .map((it) => ({
          id: it.id,
          name: it.name,
          price: Number(it.price),
          img: String(it.img || ''),
          qty: Math.min(99, Math.max(1, parseInt(it.qty, 10) || 1))
        }));
    } catch (err) {
      return [];
    }
  }

  function saveCart() {
    try { window.localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch (err) { /* حافظه محلی غیرفعال است */ }
  }

  const cartQty = () => cart.reduce((sum, it) => sum + it.qty, 0);
  const cartSum = () => cart.reduce((sum, it) => sum + it.qty * it.price, 0);

  function addToCart(product) {
    const id = String(product.id || '');
    const price = Number(product.price) || 0;
    if (!id || !product.name || price <= 0) return;
    const found = cart.find((it) => it.id === id);
    if (found) {
      found.qty = Math.min(99, found.qty + 1);
    } else {
      cart.push({ id, name: String(product.name), price, img: String(product.img || ''), qty: 1 });
    }
    saveCart();
    renderCart();
    showToast(`«${product.name}» به سبد خرید اضافه شد.`);
  }

  function renderCart() {
    cartItemsEl.textContent = '';
    const empty = cart.length === 0;
    cartEmpty.hidden = !empty;
    cartFoot.hidden = empty;

    const count = cartQty();
    const total = cartSum();
    cartCount.textContent = toFa(count);
    cartCount.hidden = count === 0;
    cartTitleCount.textContent = count ? `(${toFa(count)} کالا)` : '';
    cartTotal.textContent = `${faMoney(total)} تومان`;

    if (!empty) {
      const frag = document.createDocumentFragment();
      cart.forEach((item) => {
        const li = document.createElement('li');
        li.className = 'cart-item';
        li.dataset.id = item.id;

        const img = document.createElement('img');
        img.className = 'cart-item__img';
        img.src = item.img;
        img.alt = item.name;
        img.width = 68;
        img.height = 68;

        const info = document.createElement('div');
        info.className = 'cart-item__info';
        const name = document.createElement('h3');
        name.className = 'cart-item__name';
        name.textContent = item.name;
        const unit = document.createElement('span');
        unit.className = 'cart-item__price';
        unit.textContent = `${faMoney(item.price)} تومان`;
        const qty = document.createElement('div');
        qty.className = 'qty';
        qty.innerHTML = `<button type="button" data-action="dec" aria-label="کاهش تعداد">−</button><span aria-live="polite">${toFa(item.qty)}</span><button type="button" data-action="inc" aria-label="افزایش تعداد">+</button>`;
        info.append(name, unit, qty);

        const side = document.createElement('div');
        side.className = 'cart-item__side';
        const remove = document.createElement('button');
        remove.type = 'button';
        remove.className = 'cart-item__remove';
        remove.dataset.action = 'remove';
        remove.setAttribute('aria-label', `حذف ${item.name} از سبد`);
        remove.innerHTML = ICON_TRASH;
        const line = document.createElement('span');
        line.className = 'cart-item__total';
        line.textContent = `${faMoney(item.price * item.qty)} تومان`;
        side.append(remove, line);

        li.append(img, info, side);
        frag.appendChild(li);
      });
      cartItemsEl.appendChild(frag);
    }

    const remain = Math.max(0, FREE_SHIPPING - total);
    if (empty) {
      shipMsg.textContent = `با خرید بالای ${faMoney(FREE_SHIPPING)} تومان، ارسال رایگان می‌شود.`;
      shipMsg.classList.remove('is-free');
      shipBarFill.style.width = '0%';
    } else if (remain > 0) {
      shipMsg.textContent = `${faMoney(remain)} تومان تا ارسال رایگان باقی مانده است.`;
      shipMsg.classList.remove('is-free');
      shipBarFill.style.width = `${Math.min(100, (total / FREE_SHIPPING) * 100)}%`;
    } else {
      shipMsg.textContent = 'تبریک! ارسال این سفارش رایگان است.';
      shipMsg.classList.add('is-free');
      shipBarFill.style.width = '100%';
    }
    cartMsg.textContent = '';
    cartMsg.classList.remove('is-error');
  }

  function openCart() {
    closeMenu(false);
    hideToast();
    cartDrawer.classList.add('is-open');
    cartOverlay.classList.add('is-open');
    cartDrawer.setAttribute('aria-hidden', 'false');
    cartOverlay.setAttribute('aria-hidden', 'false');
    syncScrollLock();
    cartClose.focus();
  }

  function closeCart(returnFocus) {
    if (!cartDrawer.classList.contains('is-open')) return;
    cartDrawer.classList.remove('is-open');
    cartOverlay.classList.remove('is-open');
    cartDrawer.setAttribute('aria-hidden', 'true');
    cartOverlay.setAttribute('aria-hidden', 'true');
    syncScrollLock();
    if (returnFocus) cartToggle.focus();
  }

  cartToggle.addEventListener('click', openCart);
  cartClose.addEventListener('click', () => closeCart(true));
  cartOverlay.addEventListener('click', () => closeCart(true));
  $('#cartContinue').addEventListener('click', () => closeCart(true));
  $('#cartEmptyBtn').addEventListener('click', () => {
    closeCart(false);
    document.querySelector('#bestsellers').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  cartItemsEl.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;
    const li = btn.closest('.cart-item');
    const idx = cart.findIndex((it) => it.id === li.dataset.id);
    if (idx === -1) return;
    const action = btn.dataset.action;
    if (action === 'inc') {
      cart[idx].qty = Math.min(99, cart[idx].qty + 1);
    } else if (action === 'dec') {
      cart[idx].qty -= 1;
      if (cart[idx].qty <= 0) cart.splice(idx, 1);
    } else if (action === 'remove') {
      const removed = cart.splice(idx, 1)[0];
      showToast(`«${removed.name}» از سبد حذف شد.`);
    }
    saveCart();
    renderCart();
  });

  $('#cartCheckout').addEventListener('click', () => {
    if (!cart.length) return;
    cartMsg.textContent = 'این یک فروشگاه نمونه است؛ سفارش شما ثبت شد، اما پرداخت واقعی انجام نمی‌شود.';
    showToast('سفارش آزمایشی ثبت شد. از خرید شما سپاسگزاریم!');
  });

  renderCart();

  /* ---------- ۱۰) پنجره مشاهده سریع محصول ---------- */
  const productModal = $('#productModal');
  const articleModal = $('#articleModal');
  const pm = {
    img: $('#pmImg'), cat: $('#pmCat'), title: $('#pmTitle'), stars: $('#pmStars'),
    rating: $('#pmRating'), desc: $('#pmDesc'), price: $('#pmPrice'), old: $('#pmOld')
  };
  let currentProduct = null;
  let modalTrigger = null;

  function readProduct(btn) {
    const d = btn.dataset;
    return {
      id: d.id, name: d.name, price: Number(d.price), old: Number(d.old) || 0,
      img: d.img, cat: d.cat || '', rating: d.rating || '5', desc: d.desc || ''
    };
  }

  function openProduct(product, trigger) {
    currentProduct = product;
    modalTrigger = trigger || null;
    pm.img.src = product.img;
    pm.img.alt = product.name;
    pm.cat.textContent = product.cat;
    pm.title.textContent = product.name;
    pm.stars.style.setProperty('--rating', product.rating);
    pm.stars.setAttribute('aria-label', `امتیاز ${toFa(product.rating)} از ۵`);
    pm.rating.textContent = toFa(product.rating);
    pm.desc.textContent = product.desc;
    pm.price.textContent = `${faMoney(product.price)} تومان`;
    if (product.old > product.price) {
      pm.old.textContent = `${faMoney(product.old)} تومان`;
      pm.old.hidden = false;
    } else {
      pm.old.textContent = '';
      pm.old.hidden = true;
    }
    productModal.classList.add('is-open');
    productModal.setAttribute('aria-hidden', 'false');
    syncScrollLock();
    $('#pmAdd').focus();
  }

  function closeModals(returnFocus) {
    const wasOpen = productModal.classList.contains('is-open') || articleModal.classList.contains('is-open');
    [productModal, articleModal].forEach((m) => {
      m.classList.remove('is-open');
      m.setAttribute('aria-hidden', 'true');
    });
    syncScrollLock();
    if (wasOpen && returnFocus && typeof returnFocus.focus === 'function') returnFocus.focus();
  }

  $('#pmAdd').addEventListener('click', () => {
    if (!currentProduct) return;
    const product = currentProduct;
    closeModals(null);
    addToCart(product);
    openCart();
  });

  /* ---------- ۱۱) مقاله‌های مجله (نمایش در پنجره) ---------- */
  const ARTICLES = {
    puppy: {
      title: 'راهنمای کامل نگهداری توله‌سگ تازه', tag: 'آموزش سگ', read: '۵ دقیقه مطالعه', date: '۱۸ آذر ۱۴۰۵', datetime: '2026-12-09',
      img: 'assets/images/m1.webp', alt: 'نمای نزدیک سر و بینی سگ سیاه هنگام قدم‌زدن',
      paragraphs: [
        'هفته‌های اول ورود توله‌سگ به خانه هم برای شما و هم برای او پر از تغییر است. اولین قدم، آماده کردن یک جای آرام و گرم برای خواب، کاسه آب همیشگی و اسباب‌بازی‌های مناسب دندان‌آوری است. تا زمان تکمیل واکسیناسیون، توله‌سگ را از تماس با سگ‌های ناشناس دور نگه دارید.',
        'تغذیه توله‌سگ باید مخصوص سن او باشد. غذای خشک توله‌سگ را در چهار وعده کوچک در روز بدهید و همیشه آب تازه در دسترس بگذارید. از دادن غذای انسان، استخوان پخته و شیر گاو پرهیز کنید؛ این خوراکی‌ها می‌توانند باعث دل‌پیچه یا مسمومیت شوند.',
        'برای آموزش دستشویی، بعد از هر وعده غذا و هر بار بیدار شدن، توله‌سگ را به محل ثابتی ببرید و موفقیت او را با تشویقی و تحسین پاداش دهید. تنبیه کردن هیچ فایده‌ای ندارد؛ صبوری و تکرار، سریع‌ترین راه یادگیری است. اگر درباره واکسیناسیون یا رفتار توله‌سگ سوالی داشتید، مشاوره رایگان دامپزشک ما در خدمت شماست.'
      ]
    },
    kitten: {
      title: 'چطور گربه خود را فعال و شاد نگه داریم؟', tag: 'بازی و رفتار گربه', read: '۴ دقیقه مطالعه', date: '۵ آذر ۱۴۰۵', datetime: '2026-11-26',
      img: 'assets/images/m2.webp', alt: 'بچه‌گربه بنگال در حال بازی با اسباب‌بازی پری',
      paragraphs: [
        'گربه‌ها حتی وقتی در خانه زندگی می‌کنند، به شکار و بازی نیاز دارند. فقط ده تا پانزده دقیقه بازی هدفمند در روز کافی است تا انرژی گربه تخلیه شود و از بی‌حوصلگی، چاقی و رفتارهای ناخواسته جلوگیری شود.',
        'چوب پری، توپ پشمالو و موشک ابریشمی از بهترین گزینه‌ها هستند. بازی را به شکل شکار ترتیب دهید؛ یعنی اسباب‌بازی را مثل طعمه حرکت دهید، بگذارید گربه آن را بگیرد و در پایان یک تشویقی کوچک بدهید.',
        'اسباب‌بازی‌ها را هر چند روز یک‌بار عوض کنید تا برای گربه تازگی داشته باشند. بعد از بازی، اسباب‌بازی‌های نخی را جمع کنید تا گربه نخ را نبلعد. توجه به تغییر رفتار گربه هم مهم است؛ اگر بیش از دو روز اشتها یا فعالیتش کم شد، با دامپزشک مشورت کنید.'
      ]
    },
    aquarium: {
      title: 'راه‌اندازی آکواریوم خانگی برای شروع‌کننده‌ها', tag: 'آکواریوم', read: '۶ دقیقه مطالعه', date: '۲۱ آبان ۱۴۰۵', datetime: '2026-11-12',
      img: 'assets/images/m3.webp', alt: 'نمای نزدیک ماهی‌های آکواریوم در حال شنا در آب',
      paragraphs: [
        'قبل از خرید ماهی، جای تانک را درست انتخاب کنید؛ دور از نور مستقیم آفتاب و نزدیک پریز برق. برای شروع، یک تانک ۴۰ تا ۶۰ لیتری با ماهی‌های مقاوم مثل دانیو و گوپی بهتر از تانک کوچک است، چون آب پایدارتری دارد.',
        'آکواریوم تازه را حداقل یک هفته با فیلتر روشن و باکتری مایع راه‌اندازی کنید تا چرخه آب کامل شود. دما را با بخاری تنظیم و با دماسنج کنترل کنید و هر هفته حدود یک‌چهارم آب را با آب هم‌دما تعویض کنید.',
        'غذای پولکی یا گرانولی را به اندازه‌ای بریزید که ماهی‌ها در دو تا سه دقیقه تمام کنند؛ غذای اضافه آب را کدر می‌کند. ماهی‌های جدید را چند روز در قرنطینه نگه دارید تا سلامتشان مطمئن شود.'
      ]
    }
  };
  const am = { img: $('#amImg'), meta: $('#amMeta'), title: $('#amTitle'), body: $('#amBody') };

  function openArticle(key, trigger) {
    const data = ARTICLES[key];
    if (!data) return;
    modalTrigger = trigger || null;
    am.img.src = data.img;
    am.img.alt = data.alt;
    am.title.textContent = data.title;
    am.meta.innerHTML = `<svg class="icon icon--xs" aria-hidden="true"><use href="#i-clock"></use></svg><span>${data.read}</span><span aria-hidden="true">•</span><time datetime="${data.datetime}">${data.date}</time>`;
    am.body.textContent = '';
    data.paragraphs.forEach((text) => {
      const p = document.createElement('p');
      p.textContent = text;
      am.body.appendChild(p);
    });
    articleModal.classList.add('is-open');
    articleModal.setAttribute('aria-hidden', 'false');
    syncScrollLock();
    $('.modal__close', articleModal).focus();
  }

  /* ---------- کلیک‌های سراسری: افزودن، مشاهده، مقاله، بستن پنجره ---------- */
  document.addEventListener('click', (e) => {
    const addBtn = e.target.closest('.js-add');
    if (addBtn) {
      addToCart(readProduct(addBtn));
      return;
    }
    const viewBtn = e.target.closest('.js-view');
    if (viewBtn) {
      const source = viewBtn.closest('.pcard') && viewBtn.closest('.pcard').querySelector('.js-add');
      if (source) openProduct(readProduct(source), viewBtn);
      return;
    }
    const articleBtn = e.target.closest('.js-article');
    if (articleBtn) {
      openArticle(articleBtn.dataset.article, articleBtn);
      return;
    }
    const closer = e.target.closest('[data-close-modal]');
    if (closer) {
      closeModals(modalTrigger);
      return;
    }
    if (e.target.classList.contains('modal')) closeModals(modalTrigger);
  });

  /* ---------- ۱۲) بستن لایه‌ها با کلید Escape ---------- */
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (productModal.classList.contains('is-open') || articleModal.classList.contains('is-open')) {
      closeModals(modalTrigger);
    } else if (cartDrawer.classList.contains('is-open')) {
      closeCart(true);
    } else if (menu.classList.contains('is-open')) {
      closeMenu(true);
    } else if (!searchPanel.hidden) {
      setSearchOpen(false);
    } else if (catItem && catItem.classList.contains('is-open')) {
      catItem.classList.remove('is-open');
      catBtn.setAttribute('aria-expanded', 'false');
    }
  });

  /* ---------- ۱۳) فرم خبرنامه ---------- */
  const nlForm = $('#newsletterForm');
  const nlEmail = $('#nlEmail');
  const nlMsg = $('#nlMsg');

  nlEmail.addEventListener('input', () => {
    nlEmail.removeAttribute('aria-invalid');
    if (nlMsg.classList.contains('is-error')) {
      nlMsg.textContent = '';
      nlMsg.classList.remove('is-error');
    }
  });

  nlForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = nlEmail.value.trim();
    const valid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
    if (!valid) {
      nlEmail.setAttribute('aria-invalid', 'true');
      nlMsg.classList.add('is-error');
      nlMsg.textContent = 'لطفاً یک ایمیل معتبر وارد کنید؛ مثلاً name@example.com';
      nlEmail.focus();
      return;
    }
    nlEmail.removeAttribute('aria-invalid');
    nlForm.reset();
    nlMsg.classList.remove('is-error');
    nlMsg.textContent = 'عضویت شما با موفقیت ثبت شد. کد تخفیف ۵٪ اولین خرید: PARSIAN5';
    showToast('عضویت در خبرنامه با موفقیت انجام شد.');
  });

  /* ---------- ۱۴) فرم تماس ---------- */
  const cfForm = $('#contactForm');
  const cfMsg = $('#cfMsg');
  const cf = { name: $('#cfName'), phone: $('#cfPhone'), subject: $('#cfSubject'), message: $('#cfMessage') };

  const markField = (field, bad) => {
    if (bad) field.setAttribute('aria-invalid', 'true');
    else field.removeAttribute('aria-invalid');
  };

  Object.values(cf).forEach((field) => {
    const clear = () => {
      field.removeAttribute('aria-invalid');
      if (cfMsg.classList.contains('is-error')) {
        cfMsg.textContent = '';
        cfMsg.classList.remove('is-error');
      }
    };
    field.addEventListener('input', clear);
    field.addEventListener('change', clear);
  });

  cfForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = cf.name.value.trim();
    const phoneDigits = toEn(cf.phone.value).replace(/[\s\-()]/g, '').replace(/^(\+98|0098|98)/, '0');
    const subject = cf.subject.value;
    const message = cf.message.value.trim();

    const nameBad = name.length < 3;
    const phoneBad = !/^0\d{10}$/.test(phoneDigits);
    const subjectBad = !subject;
    const messageBad = message.length < 10;

    markField(cf.name, nameBad);
    markField(cf.phone, phoneBad);
    markField(cf.subject, subjectBad);
    markField(cf.message, messageBad);

    const firstBad = (nameBad && cf.name) || (phoneBad && cf.phone) || (subjectBad && cf.subject) || (messageBad && cf.message) || null;
    if (firstBad) {
      cfMsg.classList.add('is-error');
      cfMsg.textContent = 'لطفاً فیلدهای مشخص‌شده را کامل و درست پر کنید.';
      firstBad.focus();
      return;
    }

    cfForm.reset();
    cfMsg.classList.remove('is-error');
    cfMsg.textContent = 'پیام شما با موفقیت ثبت شد. همکاران ما حداکثر تا یک روز کاری با شما تماس می‌گیرند.';
    showToast('پیام شما ثبت شد. سپاس از تماس شما!');
  });
})();
