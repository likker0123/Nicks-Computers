/* ==============================================================
   NICKS COMPUTERS - STOREFRONT CONTROLLER
   Powers Hero Carousel, 17 Categories, Product Carousels,
   Interactive Explorer, Cart Drawer, Compare, Search Overlay,
   Sell Hardware Quote, and Live Admin Panel Sync.
   ============================================================== */

(function () {
  const CFG = window.NICKS_CONFIG;
  let products = window.nicksLoadProducts();
  let activeCategoryKey = "All";
  let cart = loadJson(CFG.cartStorageKey, []);
  let wishlist = loadJson(CFG.wishlistStorageKey, []);
  let compareList = loadJson(CFG.compareStorageKey, []);

  function loadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function saveJson(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {}
  }

  function showToast(msg) {
    const container = document.getElementById("toastContainer");
    if (!container) return;
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = msg;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = "0";
      setTimeout(() => el.remove(), 250);
    }, 2800);
  }

  function isImageAsset(symbol) {
    if (!symbol || typeof symbol !== "string") return false;
    return (
      symbol.startsWith("assets/") ||
      symbol.startsWith("http://") ||
      symbol.startsWith("https://") ||
      symbol.startsWith("data:")
    );
  }

  function renderSymbolMedia(symbol, altText) {
    if (isImageAsset(symbol)) {
      const img = document.createElement("img");
      img.src = symbol;
      img.alt = altText;
      img.loading = "lazy";
      return img;
    }
    const span = document.createElement("span");
    span.className = "prod-emoji-fallback";
    span.textContent = symbol || "🖥️";
    return span;
  }

  /* ==============================================================
     HERO LIVE CINEMATIC CAROUSEL, PARTICLES, TELEMETRY & PARALLAX
     ============================================================== */
  const heroCarousel = document.getElementById("heroCarousel");
  const slides = Array.from(document.querySelectorAll(".hero-slide"));
  const dots = Array.from(document.querySelectorAll(".hero-dot"));
  const reelBtns = Array.from(document.querySelectorAll(".hero-reel-btn"));
  const heroProgressFill = document.getElementById("heroProgressFill");
  const HERO_INTERVAL_MS = 5500;
  let currentSlide = 0;
  let heroTimer = null;

  function restartProgressBar() {
    if (heroProgressFill) {
      heroProgressFill.style.transition = "none";
      heroProgressFill.style.width = "0%";
      void heroProgressFill.offsetWidth;
      heroProgressFill.style.transition = `width ${HERO_INTERVAL_MS}ms linear`;
      heroProgressFill.style.width = "100%";
    }
    reelBtns.forEach((b, i) => {
      const bar = b.querySelector(".hero-reel-bar");
      if (!bar) return;
      bar.style.transition = "none";
      bar.style.width = "0%";
      if (i === currentSlide) {
        void bar.offsetWidth;
        bar.style.transition = `width ${HERO_INTERVAL_MS}ms linear`;
        bar.style.width = "100%";
      }
    });
  }

  function goToSlide(idx) {
    if (!slides.length) return;
    currentSlide = (idx + slides.length) % slides.length;
    slides.forEach((s, i) => {
      const isAct = i === currentSlide;
      s.classList.remove("active");
      if (isAct) {
        void s.offsetWidth;
        s.classList.add("active");
      }
    });
    dots.forEach((d, i) => d.classList.toggle("active", i === currentSlide));
    reelBtns.forEach((b, i) => b.classList.toggle("active", i === currentSlide));
    restartProgressBar();
  }

  function resetHeroTimer() {
    if (heroTimer) clearInterval(heroTimer);
    restartProgressBar();
    heroTimer = setInterval(() => goToSlide(currentSlide + 1), HERO_INTERVAL_MS);
  }

  document.getElementById("heroPrev")?.addEventListener("click", () => {
    goToSlide(currentSlide - 1);
    resetHeroTimer();
  });
  document.getElementById("heroNext")?.addEventListener("click", () => {
    goToSlide(currentSlide + 1);
    resetHeroTimer();
  });
  [...dots, ...reelBtns].forEach(el => {
    el.addEventListener("click", () => {
      goToSlide(parseInt(el.dataset.goto, 10));
      resetHeroTimer();
    });
  });
  resetHeroTimer();

  /* Live Telemetry Tick (FPS & AIO Temp flicker) */
  const hudFpsVal = document.getElementById("hudFpsVal");
  const hudTempVal = document.getElementById("hudTempVal");
  if (hudFpsVal || hudTempVal) {
    setInterval(() => {
      if (hudFpsVal) hudFpsVal.textContent = `${238 + Math.floor(Math.random() * 19)} FPS`;
      if (hudTempVal) hudTempVal.textContent = `${59 + Math.floor(Math.random() * 5)}°C`;
    }, 1800);
  }

  /* Mouse-Reactive 3D Parallax on Hero HUD & Background */
  const heroHudCard = document.getElementById("heroHudCard");
  heroCarousel?.addEventListener("mousemove", (e) => {
    if (window.innerWidth <= 860) return;
    const rect = heroCarousel.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    if (heroHudCard) {
      heroHudCard.style.transform = `perspective(900px) rotateY(${nx * -9}deg) rotateX(${ny * 7}deg) translateY(-2px)`;
    }
    const activeBg = heroCarousel.querySelector(".hero-slide.active .hero-bg");
    if (activeBg) {
      activeBg.style.transform = `translate3d(${nx * -14}px, ${ny * -10}px, 0)`;
    }
  });
  heroCarousel?.addEventListener("mouseleave", () => {
    if (heroHudCard) heroHudCard.style.transform = "";
    heroCarousel.querySelectorAll(".hero-bg").forEach(bg => { bg.style.transform = ""; });
  });

  /* 60fps Ambient Crimson Ember Particle Canvas */
  const heroCanvas = document.getElementById("heroLiveCanvas");
  const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (heroCanvas && !reduceMotion) {
    const ctx = heroCanvas.getContext("2d");
    let cw = 0, ch = 0;
    const resizeCanvas = () => {
      cw = heroCanvas.width = heroCanvas.offsetWidth;
      ch = heroCanvas.height = heroCanvas.offsetHeight;
    };
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    const embers = Array.from({ length: 34 }, () => ({
      x: Math.random() * cw,
      y: Math.random() * ch,
      r: 1 + Math.random() * 2.4,
      vy: 0.35 + Math.random() * 0.9,
      vx: (Math.random() - 0.5) * 0.35,
      alpha: 0.25 + Math.random() * 0.55,
      hue: Math.random() > 0.25 ? "242, 13, 13" : "251, 146, 60"
    }));

    function drawEmbers() {
      if (!document.hidden && ctx) {
        ctx.clearRect(0, 0, cw, ch);
        embers.forEach(p => {
          p.y -= p.vy;
          p.x += p.vx;
          if (p.y < -8) { p.y = ch + 8; p.x = Math.random() * cw; }
          if (p.x < -8) p.x = cw + 8;
          if (p.x > cw + 8) p.x = -8;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${p.hue}, ${p.alpha})`;
          ctx.shadowBlur = 12;
          ctx.shadowColor = `rgba(${p.hue}, 0.75)`;
          ctx.fill();
        });
        ctx.shadowBlur = 0;
      }
      requestAnimationFrame(drawEmbers);
    }
    requestAnimationFrame(drawEmbers);
  }

  /* ==============================================================
     HEADER MEGA MENU & MOBILE NAV
     ============================================================== */
  const componentsDropdown = document.getElementById("componentsDropdown");
  const componentsDropdownBtn = document.getElementById("componentsDropdownBtn");
  const componentsMegaMenu = document.getElementById("componentsMegaMenu");

  if (componentsMegaMenu) {
    const gridWrap = document.createElement("div");
    gridWrap.className = "mega-cats-grid";

    window.NICKS_CATEGORIES.slice(0, 9).forEach(cat => {
      const a = document.createElement("a");
      a.href = "#shop-all";
      a.className = "mega-item";
      a.innerHTML = `
        <span class="material-symbols-outlined">${cat.icon}</span>
        <span class="mega-item-text">
          <strong>${cat.title}</strong>
          <small>All &rsaquo;</small>
        </span>
      `;
      a.addEventListener("click", (e) => {
        e.preventDefault();
        jumpToCategory(cat.id);
        componentsDropdown.classList.remove("open");
      });
      gridWrap.appendChild(a);
    });

    const promo = document.createElement("div");
    promo.className = "mega-promo-card";
    promo.innerHTML = `
      <div class="mega-promo-kicker">CUSTOM CONFIGURATOR</div>
      <h4>Custom PC Builder</h4>
      <p>Live socket check, wattage math &amp; instant WhatsApp quote.</p>
      <a href="pc-builder.html" class="btn btn-red btn-sm" style="width:100%;">Start your build &rarr;</a>
      <div class="mega-promo-links">
        <a href="#prebuilts">Prebuilt PCs &rsaquo;</a>
        <a href="#flash-deals">Deals &amp; Offers &rsaquo;</a>
      </div>
    `;

    componentsMegaMenu.replaceChildren(gridWrap, promo);
  }

  let megaHoverTimer = null;
  let megaHoveredAt = 0;
  let megaPinned = false;

  componentsDropdown?.addEventListener("mouseenter", () => {
    if (window.innerWidth > 860) {
      if (megaHoverTimer) clearTimeout(megaHoverTimer);
      megaHoveredAt = Date.now();
      componentsDropdown.classList.add("open");
      componentsDropdownBtn?.setAttribute("aria-expanded", "true");
    }
  });
  componentsDropdown?.addEventListener("mouseleave", () => {
    if (window.innerWidth > 860 && !megaPinned) {
      megaHoverTimer = setTimeout(() => {
        componentsDropdown.classList.remove("open");
        componentsDropdownBtn?.setAttribute("aria-expanded", "false");
      }, 150);
    }
  });

  componentsDropdownBtn?.addEventListener("click", (e) => {
    e.stopPropagation();
    const justHovered = (Date.now() - megaHoveredAt) < 400;
    if (justHovered && componentsDropdown.classList.contains("open") && !megaPinned) {
      megaPinned = true;
      componentsDropdownBtn.setAttribute("aria-expanded", "true");
      return;
    }
    const isOpen = componentsDropdown.classList.toggle("open");
    megaPinned = isOpen;
    componentsDropdownBtn.setAttribute("aria-expanded", String(isOpen));
  });

  document.addEventListener("click", (e) => {
    if (componentsDropdown && !componentsDropdown.contains(e.target)) {
      megaPinned = false;
      componentsDropdown.classList.remove("open");
      componentsDropdownBtn?.setAttribute("aria-expanded", "false");
    }
  });

  const menuToggle = document.getElementById("menuToggle");
  const mainNav = document.getElementById("mainNav");
  menuToggle?.addEventListener("click", () => {
    const isOpen = mainNav.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });

  /* ==============================================================
     PRODUCT CARD FACTORY (LEBYOPC STYLE)
     ============================================================== */
  function getStockClass(stock) {
    const s = (stock || "").toUpperCase();
    if (s.includes("SOLD")) return "badge-sold";
    if (s.includes("LOW")) return "badge-low";
    return "badge-in";
  }

  function createProductCard(p) {
    const card = document.createElement("article");
    card.className = "prod-card";

    const media = document.createElement("div");
    media.className = "prod-media";
    media.appendChild(renderSymbolMedia(p.symbol, p.name));

    // Top-left Stock/Status badge
    const stockText = p.stock || p.badge || "IN STOCK";
    const badge = document.createElement("span");
    badge.className = `prod-stock-badge ${getStockClass(stockText)}`;
    badge.textContent = stockText;
    media.appendChild(badge);

    // Top-right 3 quick action circles (Compare, Quick View, Wishlist)
    const actions = document.createElement("div");
    actions.className = "prod-quick-actions";

    const isCompared = compareList.includes(p.id);
    const compareBtn = document.createElement("button");
    compareBtn.type = "button";
    compareBtn.className = `prod-action-circle${isCompared ? " active" : ""}`;
    compareBtn.title = "Compare product";
    compareBtn.innerHTML = `<span class="material-symbols-outlined">compare_arrows</span>`;
    compareBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleCompare(p.id);
    });

    const quickViewBtn = document.createElement("button");
    quickViewBtn.type = "button";
    quickViewBtn.className = "prod-action-circle";
    quickViewBtn.title = "Quick view specs";
    quickViewBtn.innerHTML = `<span class="material-symbols-outlined">visibility</span>`;
    quickViewBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      openQuickView(p);
    });

    const isWished = wishlist.includes(p.id);
    const wishBtn = document.createElement("button");
    wishBtn.type = "button";
    wishBtn.className = `prod-action-circle${isWished ? " active" : ""}`;
    wishBtn.title = "Add to Wishlist";
    wishBtn.innerHTML = `<span class="material-symbols-outlined">favorite</span>`;
    wishBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleWishlist(p.id);
    });

    actions.append(compareBtn, quickViewBtn, wishBtn);
    media.appendChild(actions);

    // Hover slide-up Add to Cart (omitted if SOLD OUT)
    const isSoldOut = stockText.toUpperCase().includes("SOLD");
    if (!isSoldOut) {
      const hoverCta = document.createElement("button");
      hoverCta.type = "button";
      hoverCta.className = "prod-hover-cta";
      hoverCta.innerHTML = `<span class="material-symbols-outlined" style="font-size:16px;">add_shopping_cart</span> ADD TO CART`;
      hoverCta.addEventListener("click", (e) => {
        e.stopPropagation();
        addToCart(p.id);
      });
      media.appendChild(hoverCta);
    }

    // Card Body
    const body = document.createElement("div");
    body.className = "prod-body";

    const brandLabel = document.createElement("div");
    brandLabel.className = "prod-brand";
    brandLabel.textContent = (p.brand || p.category || "HARDWARE").toUpperCase();

    const title = document.createElement("h3");
    title.className = "prod-title";
    title.textContent = p.name;
    title.title = p.name;
    title.style.cursor = "pointer";
    title.addEventListener("click", () => openQuickView(p));

    const pricing = document.createElement("div");
    pricing.className = "prod-pricing";

    const priceNum = window.nicksParsePrice(p.price);
    const mrpNum = window.nicksParsePrice(p.mrp);
    const discPct = (mrpNum > priceNum && priceNum > 0) ? Math.round(((mrpNum - priceNum) / mrpNum) * 100) : 0;

    const priceRow = document.createElement("div");
    priceRow.className = "prod-price-row";

    const priceMeta = document.createElement("div");
    priceMeta.className = "prod-price-meta";

    const priceEl = document.createElement("span");
    priceEl.className = "prod-price";
    priceEl.textContent = p.price || "Ask for quote";
    priceMeta.appendChild(priceEl);

    if (p.mrp && p.mrp !== p.price) {
      const mrp = document.createElement("span");
      mrp.className = "prod-mrp";
      mrp.textContent = p.mrp;
      priceMeta.appendChild(mrp);
    }

    if (discPct >= 5) {
      const disc = document.createElement("span");
      disc.className = "prod-discount-pct";
      disc.textContent = `${discPct}% off`;
      priceMeta.appendChild(disc);
    }

    priceRow.append(priceMeta);
    pricing.appendChild(priceRow);

    const ecomActions = document.createElement("div");
    ecomActions.className = "prod-ecom-actions";

    if (isSoldOut) {
      const oosBtn = document.createElement("button");
      oosBtn.type = "button";
      oosBtn.className = "btn-ecom btn-ecom-disabled";
      oosBtn.disabled = true;
      oosBtn.textContent = "Out of Stock";
      ecomActions.appendChild(oosBtn);
    } else {
      const addCartBtn = document.createElement("button");
      addCartBtn.type = "button";
      addCartBtn.className = "btn-ecom btn-ecom-cart";
      addCartBtn.innerHTML = `<span class="material-symbols-outlined">add_shopping_cart</span> Add to Cart`;
      addCartBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        addToCart(p.id);
      });

      const buyNowBtn = document.createElement("button");
      buyNowBtn.type = "button";
      buyNowBtn.className = "btn-ecom btn-ecom-buy";
      buyNowBtn.innerHTML = `<span class="material-symbols-outlined">bolt</span> Buy Now`;
      buyNowBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        buyNowProduct(p.id);
      });

      ecomActions.append(buyNowBtn, addCartBtn);
    }

    body.append(brandLabel, title, pricing, ecomActions);
    card.append(media, body);
    return card;
  }

  /* ==============================================================
     FLASH DEALS WITH LIVE COUNTDOWN TIMERS
     ============================================================== */
  let flashEndTimes = {};
  let flashTimerInterval = null;

  function formatCountdown(ms) {
    const totalSec = Math.max(0, Math.floor(ms / 1000));
    const h = String(Math.floor(totalSec / 3600)).padStart(2, "0");
    const m = String(Math.floor((totalSec % 3600) / 60)).padStart(2, "0");
    const s = String(totalSec % 60).padStart(2, "0");
    return `${h}:${m}:${s}`;
  }

  function renderFlashDeals() {
    const section = document.getElementById("flash-deals");
    const track = document.getElementById("flashDealsTrack");
    if (!track) return;
    track.replaceChildren();

    const deals = window.NICKS_FLASH_DEALS || [];
    const now = Date.now();
    let renderedCount = 0;

    deals.forEach((deal, idx) => {
      const p = products.find(item => item.id === deal.productId);
      if (!p) return;
      renderedCount++;

      if (!flashEndTimes[deal.productId]) {
        flashEndTimes[deal.productId] = now + (deal.hoursLeft || 12) * 3600 * 1000 + idx * 173000;
      }

      const priceNum = window.nicksParsePrice(p.price);
      const mrpNum = window.nicksParsePrice(p.mrp);
      const discPct = (mrpNum > priceNum && priceNum > 0) ? Math.round(((mrpNum - priceNum) / mrpNum) * 100) : 15;

      const card = document.createElement("article");
      card.className = "prod-card flash-card";

      const media = document.createElement("div");
      media.className = "prod-media";
      media.appendChild(renderSymbolMedia(p.symbol, p.name));

      const discBadge = document.createElement("span");
      discBadge.className = "flash-disc-badge";
      discBadge.textContent = `-${discPct}%`;

      const timerBadge = document.createElement("span");
      timerBadge.className = "flash-timer-badge";
      timerBadge.dataset.flashId = deal.productId;
      timerBadge.textContent = formatCountdown(flashEndTimes[deal.productId] - now);

      media.append(discBadge, timerBadge);

      const isSoldOut = (p.stock || "").toUpperCase().includes("SOLD");
      if (!isSoldOut) {
        const hoverCta = document.createElement("button");
        hoverCta.type = "button";
        hoverCta.className = "prod-hover-cta";
        hoverCta.innerHTML = `<span class="material-symbols-outlined" style="font-size:16px;">add_shopping_cart</span> GRAB DEAL`;
        hoverCta.addEventListener("click", (e) => {
          e.stopPropagation();
          addToCart(p.id);
        });
        media.appendChild(hoverCta);
      }

      const body = document.createElement("div");
      body.className = "prod-body";

      const promo = document.createElement("div");
      promo.className = "flash-promo-tag";
      promo.textContent = deal.promoTag || "Flash Offer";

      const brandLabel = document.createElement("div");
      brandLabel.className = "prod-brand";
      brandLabel.textContent = (p.brand || p.category || "HARDWARE").toUpperCase();

      const title = document.createElement("h3");
      title.className = "prod-title";
      title.textContent = p.name;
      title.title = p.name;
      title.style.cursor = "pointer";
      title.addEventListener("click", () => openQuickView(p));

      const pricing = document.createElement("div");
      pricing.className = "prod-pricing";
      const priceRow = document.createElement("div");
      priceRow.className = "prod-price-row";

      const priceMeta = document.createElement("div");
      priceMeta.className = "prod-price-meta";
      priceMeta.innerHTML = `<span class="prod-price">${p.price}</span>${p.mrp && p.mrp !== p.price ? `<span class="prod-mrp">${p.mrp}</span>` : ""}<span class="prod-discount-pct">${discPct}% off</span>`;

      priceRow.append(priceMeta);
      pricing.appendChild(priceRow);

      const ecomActions = document.createElement("div");
      ecomActions.className = "prod-ecom-actions";

      if (isSoldOut) {
        const oosBtn = document.createElement("button");
        oosBtn.type = "button";
        oosBtn.className = "btn-ecom btn-ecom-disabled";
        oosBtn.disabled = true;
        oosBtn.textContent = "Out of Stock";
        ecomActions.appendChild(oosBtn);
      } else {
        const buyNowBtn = document.createElement("button");
        buyNowBtn.type = "button";
        buyNowBtn.className = "btn-ecom btn-ecom-buy";
        buyNowBtn.innerHTML = `<span class="material-symbols-outlined">bolt</span> Buy Now`;
        buyNowBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          buyNowProduct(p.id);
        });

        const addCartBtn = document.createElement("button");
        addCartBtn.type = "button";
        addCartBtn.className = "btn-ecom btn-ecom-cart";
        addCartBtn.innerHTML = `<span class="material-symbols-outlined">add_shopping_cart</span> Add to Cart`;
        addCartBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          addToCart(p.id);
        });

        ecomActions.append(buyNowBtn, addCartBtn);
      }

      body.append(promo, brandLabel, title, pricing, ecomActions);
      card.append(media, body);
      track.appendChild(card);
    });

    if (section) section.style.display = renderedCount > 0 ? "" : "none";

    if (flashTimerInterval) clearInterval(flashTimerInterval);
    if (renderedCount > 0) {
      flashTimerInterval = setInterval(() => {
        const current = Date.now();
        document.querySelectorAll(".flash-timer-badge").forEach(el => {
          const end = flashEndTimes[el.dataset.flashId];
          if (end) el.textContent = formatCountdown(end - current);
        });
      }, 1000);
    }
  }

  /* ==============================================================
     RENDER ALL HOMEPAGE SECTIONS
     ============================================================== */
  function renderCategories() {
    const grid = document.getElementById("categoriesGrid");
    if (!grid) return;
    grid.replaceChildren();
    const cats = typeof window.nicksLoadCategories === "function" ? window.nicksLoadCategories() : window.NICKS_CATEGORIES;
    cats.forEach(cat => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "category-card";
      card.innerHTML = `
        <img class="category-card-bg" src="${cat.image}" alt="${cat.title}" loading="lazy">
        <div class="category-card-body">
          <div>
            <div class="category-tag">${cat.tag}</div>
            <h3 class="category-title">${cat.title}</h3>
            <div class="category-sub">${cat.subtitle}</div>
          </div>
          <span class="material-symbols-outlined category-icon">${cat.icon}</span>
        </div>
      `;
      card.addEventListener("click", () => jumpToCategory(cat.id));
      grid.appendChild(card);
    });
  }

  const CATEGORY_ALIASES = {
    cpu: ["cpu", "processor", "processors"],
    gpu: ["gpu", "graphics card", "graphics cards"],
    motherboard: ["motherboard", "motherboards", "mobo"],
    ram: ["ram", "memory", "ram & memory", "memory (ram)"],
    storage: ["storage", "ssd", "hdd", "nvme", "ssd & hdd"],
    psu: ["psu", "power supply", "power supplies", "smps"],
    cabinet: ["cabinet", "cabinets", "case", "cases", "cabinets & cases"],
    cooling: ["cooling", "cooler", "coolers", "cpu coolers", "cooling solutions", "aio"],
    prebuilts: ["prebuilts", "prebuilt", "pre build", "pre-build", "prebuild", "prebuilt pcs", "pcs & builds", "custom pc", "gaming pc"],
    laptop: ["laptop", "laptops"],
    monitor: ["monitor", "monitors", "gaming monitors"],
    keyboard: ["keyboard", "keyboards"],
    mouse: ["mouse", "mice", "gaming mice"],
    "case-fan": ["case-fan", "case fan", "case fans", "fans"],
    "gpu-sag-bracket": ["gpu-sag-bracket", "gpu bracket", "gpu brackets", "bracket"],
    cables: ["cables", "cable", "sleeved cables"],
    "pre-owned": ["pre-owned", "used", "certified used", "used store"]
  };

  function matchesCategory(product, targetKey) {
    if (!targetKey || targetKey === "All") return true;
    const t = String(targetKey).toLowerCase().trim();
    const pKey = String(product.categoryKey || "").toLowerCase().trim();
    const pCat = String(product.category || "").toLowerCase().trim();
    if (pKey === t || pCat === t) return true;

    const aliases = CATEGORY_ALIASES[t];
    if (aliases) {
      return aliases.some(alias => pKey === alias || pCat === alias || pCat.includes(alias));
    }
    return false;
  }

  function renderCarousels() {
    const trendingSection = document.getElementById("trending");
    const prebuiltSection = document.getElementById("prebuilts");
    const gpuSection = document.getElementById("gpus");
    const trendingTrack = document.getElementById("trendingTrack");
    const prebuiltTrack = document.getElementById("prebuiltTrack");
    const gpuTrack = document.getElementById("gpuTrack");

    if (trendingTrack) {
      trendingTrack.replaceChildren();
      const trendingItems = products.filter(p => (p.sections || []).includes("trending"));
      const finalTrending = trendingItems.length ? trendingItems : products.slice(0, 8);
      finalTrending.forEach(p => trendingTrack.appendChild(createProductCard(p)));
      if (trendingSection) trendingSection.style.display = finalTrending.length ? "" : "none";
    }

    if (prebuiltTrack) {
      prebuiltTrack.replaceChildren();
      const prebuilts = products.filter(p => matchesCategory(p, "prebuilts"));
      prebuilts.forEach(p => prebuiltTrack.appendChild(createProductCard(p)));
      if (prebuiltSection) prebuiltSection.style.display = prebuilts.length ? "" : "none";
    }

    if (gpuTrack) {
      gpuTrack.replaceChildren();
      const gpus = products.filter(p => matchesCategory(p, "gpu") || (p.sections || []).includes("gpu"));
      gpus.forEach(p => gpuTrack.appendChild(createProductCard(p)));
      if (gpuSection) gpuSection.style.display = gpus.length ? "" : "none";
    }
  }

  function renderServices() {
    const track = document.getElementById("servicesTrack");
    if (!track) return;
    track.replaceChildren();
    const servicesList = typeof window.nicksLoadServices === "function" ? window.nicksLoadServices() : (window.NICKS_SERVICES || []);
    servicesList.forEach(srv => {
      const card = document.createElement("article");
      card.className = "service-card";
      const waHref = window.nicksWhatsappUrl(`Hi Nicks Computers! I want to book: ${srv.title} (${srv.price}). Please share available slots.`);
      const imgSrc = srv.image || "assets/service-assembly.jpg";
      card.innerHTML = `
        <div class="service-media">
          <img src="${imgSrc}" alt="${srv.title}" loading="lazy">
          <div class="service-pills-top">
            <span class="service-tag-pill">SERVICE</span>
            <span class="service-price-tag">From ${srv.price}</span>
          </div>
        </div>
        <div class="service-body">
          <h3>${srv.title}</h3>
          <p>${srv.desc || ""}</p>
          <div class="service-footer">
            <span>${srv.duration || "60 MINS"}</span>
            <a href="${waHref}" target="_blank" rel="noopener noreferrer" class="service-book-btn">BOOK SERVICE &rarr;</a>
          </div>
        </div>
      `;
      track.appendChild(card);
    });
  }

  function renderReviewsAndCerts() {
    const reviewsTrack = document.getElementById("reviewsTrack");
    if (reviewsTrack) {
      reviewsTrack.replaceChildren();
      window.NICKS_REVIEWS.forEach(r => {
        const card = document.createElement("article");
        card.className = "review-card";
        card.innerHTML = `
          <span class="review-corner-arrow" aria-hidden="true">&#8599;</span>
          <div class="review-author">
            <div class="review-avatar">${r.initials}</div>
            <div>
              <h4>${r.name}</h4>
              <span class="review-source">GOOGLE &bull; <strong class="review-verified">&#10003; VERIFIED</strong></span>
            </div>
          </div>
          <div class="stars">&#9733;&#9733;&#9733;&#9733;&#9733;</div>
          <p class="review-quote">"${r.quote}"</p>
        `;
        reviewsTrack.appendChild(card);
      });
    }

    const certTrack = document.getElementById("certTrack");
    const certDots = document.getElementById("certDots");
    if (certTrack) {
      certTrack.replaceChildren();
      if (certDots) certDots.replaceChildren();

      window.NICKS_CERTIFICATIONS.forEach((c, idx) => {
        const card = document.createElement("article");
        card.className = "cert-card";
        card.innerHTML = `
          <div class="cert-icon"><span class="material-symbols-outlined">${c.icon}</span></div>
          <h4>${c.title}</h4>
          <p>${c.desc}</p>
        `;
        certTrack.appendChild(card);

        if (certDots && idx < 4) {
          const dot = document.createElement("button");
          dot.type = "button";
          dot.className = `cert-dot${idx === 0 ? " active" : ""}`;
          dot.setAttribute("aria-label", `Go to check slide ${idx + 1}`);
          dot.addEventListener("click", () => {
            certTrack.scrollTo({ left: idx * 320, behavior: "smooth" });
            certDots.querySelectorAll(".cert-dot").forEach((d, i) => d.classList.toggle("active", i === idx));
          });
          certDots.appendChild(dot);
        }
      });
    }
  }

  /* Auto-scroll controllers for Reviews & Certification carousels */
  function setupAutoScroll(trackId, btnId, stepPx, intervalMs) {
    const track = document.getElementById(trackId);
    const btn = document.getElementById(btnId);
    if (!track) return;
    let paused = false;

    const timer = setInterval(() => {
      if (paused) return;
      if (track.scrollLeft + track.clientWidth >= track.scrollWidth - 8) {
        track.scrollTo({ left: 0, behavior: "smooth" });
      } else {
        track.scrollBy({ left: stepPx, behavior: "smooth" });
      }
    }, intervalMs);

    btn?.addEventListener("click", () => {
      paused = !paused;
      const icon = btn.querySelector(".material-symbols-outlined");
      if (icon) icon.textContent = paused ? "play_arrow" : "pause";
      btn.setAttribute("aria-label", paused ? "Resume auto-scroll" : "Pause auto-scroll");
    });

    track.addEventListener("mouseenter", () => { paused = true; });
    track.addEventListener("mouseleave", () => {
      const icon = btn?.querySelector(".material-symbols-outlined");
      if (!icon || icon.textContent === "pause") paused = false;
    });
    return timer;
  }

  setupAutoScroll("reviewsTrack", "reviewsPauseBtn", 360, 4800);
  setupAutoScroll("certTrack", "certPauseBtn", 320, 3800);

  /* 21 Quality Checks Modal */
  document.getElementById("openQualityChecksBtn")?.addEventListener("click", () => {
    const checks = window.NICKS_QUALITY_CHECKS || [];
    const listHtml = checks.map((item, idx) => `
      <div class="qc-item">
        <span class="qc-num">${String(idx + 1).padStart(2, "0")}</span>
        <span>${item}</span>
      </div>
    `).join("");

    openModal(`
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
        <div>
          <div class="section-kicker" style="margin-bottom:2px;">NICKS CERTIFIED</div>
          <h3 style="margin:0;font-size:20px;text-transform:uppercase;">21-Point Quality Inspection</h3>
        </div>
        <button type="button" class="icon-circle-btn" id="modalCloseX"><span class="material-symbols-outlined">close</span></button>
      </div>
      <div class="qc-grid">${listHtml}</div>
    `);
    document.getElementById("modalCloseX")?.addEventListener("click", closeModal);
  });

  /* ==============================================================
     INTERACTIVE FULL CATALOGUE EXPLORER
     ============================================================== */
  const catalogSearchInput = document.getElementById("catalogSearchInput");
  const catalogSortSelect = document.getElementById("catalogSortSelect");
  const catalogFilterChips = document.getElementById("catalogFilterChips");
  const catalogGrid = document.getElementById("catalogGrid");
  const catalogEmptyState = document.getElementById("catalogEmptyState");
  const catalogCountText = document.getElementById("catalogCountText");

  function renderCatalogChips() {
    if (!catalogFilterChips) return;
    catalogFilterChips.replaceChildren();

    const uniqueCats = [
      { key: "All", label: "All Hardware" },
      ...window.NICKS_CATEGORIES.filter(c =>
        c.id === activeCategoryKey || products.some(p => matchesCategory(p, c.id))
      ).map(c => ({ key: c.id, label: c.title }))
    ];

    // Include custom categories created in Admin Panel that don't match canonical IDs
    products.forEach(p => {
      const matchesCanonical = window.NICKS_CATEGORIES.some(c => matchesCategory(p, c.id));
      const k = p.categoryKey || p.category;
      if (!matchesCanonical && k && !uniqueCats.some(u => u.key === k || u.label.toLowerCase() === (p.category || "").toLowerCase())) {
        uniqueCats.push({ key: k, label: p.category });
      }
    });

    uniqueCats.forEach(c => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `filter-chip${activeCategoryKey === c.key ? " active" : ""}`;
      btn.textContent = c.label;
      btn.addEventListener("click", () => {
        activeCategoryKey = c.key;
        renderCatalogChips();
        renderCatalogGrid();
      });
      catalogFilterChips.appendChild(btn);
    });
  }

  function renderCatalogGrid() {
    if (!catalogGrid) return;
    const q = (catalogSearchInput?.value || "").trim().toLowerCase();
    const sortVal = catalogSortSelect?.value || "default";

    let list = products.filter(p => {
      const catMatch = matchesCategory(p, activeCategoryKey);
      const textMatch = !q || [p.name, p.category, p.brand, p.description].some(v => (v || "").toLowerCase().includes(q));
      return catMatch && textMatch;
    });

    if (sortVal === "price-asc") {
      list.sort((a, b) => window.nicksParsePrice(a.price) - window.nicksParsePrice(b.price));
    } else if (sortVal === "price-desc") {
      list.sort((a, b) => window.nicksParsePrice(b.price) - window.nicksParsePrice(a.price));
    } else if (sortVal === "name-asc") {
      list.sort((a, b) => a.name.localeCompare(b.name));
    }

    catalogGrid.replaceChildren();
    if (catalogCountText) catalogCountText.textContent = `Showing ${list.length} product${list.length === 1 ? "" : "s"}`;
    if (catalogEmptyState) {
      if (list.length) {
        catalogEmptyState.style.display = "none";
      } else {
        catalogEmptyState.style.display = "block";
        if (products.length > 0 && (activeCategoryKey !== "All" || q)) {
          const catMeta = window.NICKS_CATEGORIES.find(c => c.id === activeCategoryKey);
          const catLabel = catMeta ? catMeta.title : activeCategoryKey;
          catalogEmptyState.innerHTML = `No products found${activeCategoryKey !== "All" ? ` in <strong>${catLabel}</strong>` : ""}${q ? ` matching "${q}"` : ""}. <button type="button" class="btn btn-dark btn-sm" id="resetExplorerFilterBtn" style="margin-left:10px;">Show All Hardware</button>`;
          catalogEmptyState.querySelector("#resetExplorerFilterBtn")?.addEventListener("click", () => {
            if (catalogSearchInput) catalogSearchInput.value = "";
            jumpToCategory("All");
          });
        } else {
          catalogEmptyState.textContent = "Catalog is currently empty. Tell us which products to add or open the Admin Panel to add your items.";
        }
      }
    }

    list.forEach(p => catalogGrid.appendChild(createProductCard(p)));
  }

  function jumpToCategory(catKey) {
    activeCategoryKey = catKey || "All";
    if (catalogSearchInput && catKey !== "All") catalogSearchInput.value = "";
    renderCatalogChips();
    renderCatalogGrid();
    document.getElementById("shop-all")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  document.querySelectorAll("[data-jump-cat]").forEach(el => {
    el.addEventListener("click", (e) => {
      if (el.tagName === "A") e.preventDefault();
      jumpToCategory(el.dataset.jumpCat);
    });
  });

  catalogSearchInput?.addEventListener("input", renderCatalogGrid);
  catalogSortSelect?.addEventListener("change", renderCatalogGrid);

  /* Carousel Arrow Buttons */
  document.querySelectorAll("[data-scroll-target]").forEach(btn => {
    btn.addEventListener("click", () => {
      const target = document.getElementById(btn.dataset.scrollTarget);
      if (!target) return;
      const dir = parseInt(btn.dataset.dir, 10) || 1;
      target.scrollBy({ left: dir * 360, behavior: "smooth" });
    });
  });

  /* ==============================================================
     CART, WISHLIST & COMPARE
     ============================================================== */
  function updateCartUI() {
    const totalCount = cart.reduce((sum, item) => sum + item.qty, 0);
    const cartBadge = document.getElementById("cartBadge");
    const cartDrawerCount = document.getElementById("cartDrawerCount");
    if (cartBadge) cartBadge.textContent = totalCount;
    if (cartDrawerCount) cartDrawerCount.textContent = totalCount;

    const container = document.getElementById("cartItemsContainer");
    const subtotalEl = document.getElementById("cartSubtotal");
    if (!container) return;

    container.replaceChildren();
    let totalAmount = 0;

    if (!cart.length) {
      container.innerHTML = `<p style="color:var(--text-muted);text-align:center;margin-top:40px;">Your cart is empty. Add PC builds or components to request a fast quote or order.</p>`;
    } else {
      cart.forEach(item => {
        const prod = products.find(p => p.id === item.id) || item;
        const unitPrice = window.nicksParsePrice(prod.price);
        totalAmount += unitPrice * item.qty;

        const row = document.createElement("div");
        row.className = "cart-item";

        const mediaThumb = isImageAsset(prod.symbol)
          ? `<img src="${prod.symbol}" alt="${prod.name}">`
          : `<div style="width:64px;height:64px;border-radius:8px;background:#09090b;display:grid;place-items:center;font-size:28px;">${prod.symbol || "🖥️"}</div>`;

        row.innerHTML = `
          ${mediaThumb}
          <div class="cart-item-info">
            <h4 class="cart-item-title">${prod.name}</h4>
            <div style="font-family:'Outfit',sans-serif;font-weight:800;color:#fff;">${prod.price || "Ask for quote"}</div>
            <div class="cart-qty-row">
              <div class="qty-controls">
                <button type="button" data-dec="${item.id}">−</button>
                <span>${item.qty}</span>
                <button type="button" data-inc="${item.id}">+</button>
              </div>
              <button type="button" data-rem="${item.id}" style="background:none;border:none;color:#f87171;font-size:11px;cursor:pointer;">Remove</button>
            </div>
          </div>
        `;
        row.querySelector(`[data-dec="${item.id}"]`).addEventListener("click", () => changeCartQty(item.id, -1));
        row.querySelector(`[data-inc="${item.id}"]`).addEventListener("click", () => changeCartQty(item.id, 1));
        row.querySelector(`[data-rem="${item.id}"]`).addEventListener("click", () => removeFromCart(item.id));
        container.appendChild(row);
      });
    }

    if (subtotalEl) subtotalEl.textContent = window.nicksFormatINR(totalAmount);
  }

  function addToCart(productId, silent = false) {
    const existing = cart.find(i => i.id === productId);
    if (existing) {
      existing.qty += 1;
    } else {
      const prod = products.find(p => p.id === productId);
      if (!prod) return;
      cart.push({ id: prod.id, name: prod.name, price: prod.price, symbol: prod.symbol, qty: 1 });
    }
    saveJson(CFG.cartStorageKey, cart);
    updateCartUI();
    if (!silent) showToast("Added to cart!");
  }

  function buyNowProduct(productId) {
    const prod = products.find(p => p.id === productId);
    if (!prod) return;
    if ((prod.stock || "").toUpperCase().includes("SOLD")) {
      showToast("This item is currently out of stock.");
      return;
    }
    if (!cart.find(i => i.id === productId)) {
      addToCart(productId, true);
    }
    openRazorpayCheckout();
  }

  function changeCartQty(id, delta) {
    const idx = cart.findIndex(i => i.id === id);
    if (idx === -1) return;
    cart[idx].qty += delta;
    if (cart[idx].qty <= 0) cart.splice(idx, 1);
    saveJson(CFG.cartStorageKey, cart);
    updateCartUI();
  }

  function removeFromCart(id) {
    cart = cart.filter(i => i.id !== id);
    saveJson(CFG.cartStorageKey, cart);
    updateCartUI();
  }

  document.getElementById("clearCartBtn")?.addEventListener("click", () => {
    cart = [];
    saveJson(CFG.cartStorageKey, cart);
    updateCartUI();
  });

  document.getElementById("cartWhatsAppCheckout")?.addEventListener("click", () => {
    if (!cart.length) {
      showToast("Your cart is empty!");
      return;
    }
    const lines = cart.map((item, idx) => {
      const prod = products.find(p => p.id === item.id) || item;
      return `${idx + 1}. ${prod.name} x${item.qty} (${prod.price})`;
    });
    const total = cart.reduce((sum, i) => {
      const prod = products.find(p => p.id === i.id) || i;
      return sum + window.nicksParsePrice(prod.price) * i.qty;
    }, 0);
    const msg = `Hi Nicks Computers! I want to order/confirm availability for my cart:\n\n${lines.join("\n")}\n\nEstimated Total: ${window.nicksFormatINR(total)}`;
    window.open(window.nicksWhatsappUrl(msg), "_blank", "noopener");
  });

  /* ==============================================================
     CUSTOMER ACCOUNT (LOGIN / REGISTER) & MY ORDERS TRACKING
     ============================================================== */
  const USERS_KEY = "nicks_customers_users_v1";
  const SESSION_KEY = "nicks_customers_session_v1";
  const ORDERS_KEY = "nicks_customers_orders_v1";
  const ADDRESSES_KEY = "nicks_customers_addresses_v1";
  const ORDER_STAGES = [
    { key: "placed", label: "Order Placed" },
    { key: "confirmed", label: "Confirmed" },
    { key: "testing", label: "Stress Tested" },
    { key: "shipped", label: "Shipped" },
    { key: "delivered", label: "Delivered" }
  ];

  async function hashPassword(str) {
    if (window.crypto && window.crypto.subtle) {
      const data = new TextEncoder().encode("nicks_salt_" + str);
      const buf = await window.crypto.subtle.digest("SHA-256", data);
      return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, "0")).join("");
    }
    return "local_" + btoa(unescape(encodeURIComponent(str)));
  }

  function loadUsers() { return loadJson(USERS_KEY, []); }
  function saveUsers(users) { saveJson(USERS_KEY, users); }
  function loadSession() { return loadJson(SESSION_KEY, null); }
  function saveSession(user) { saveJson(SESSION_KEY, user); }

  function loadAllOrders() {
    const existing = loadJson(ORDERS_KEY, []);
    return Array.isArray(existing) ? existing : [];
  }

  function saveOrderRecord(order) {
    const list = loadAllOrders();
    list.unshift(order);
    saveJson(ORDERS_KEY, list);
    window.NICKS_FIREBASE?.saveOrder(order).catch(err => console.warn("Cloud order save:", err.message));
  }

  /* Saved Addresses Helpers */
  function loadAllAddresses() {
    const existing = loadJson(ADDRESSES_KEY, []);
    return Array.isArray(existing) ? existing : [];
  }

  function getUserAddresses(email) {
    if (!email) return [];
    const target = email.toLowerCase();
    return loadAllAddresses().filter(a => (a.ownerEmail || "").toLowerCase() === target);
  }

  function saveAddressRecord(addrObj) {
    let list = loadAllAddresses();
    const owner = (addrObj.ownerEmail || "").toLowerCase();
    if (addrObj.isDefault) {
      list = list.map(a => (a.ownerEmail || "").toLowerCase() === owner ? { ...a, isDefault: false } : a);
    } else if (!list.some(a => (a.ownerEmail || "").toLowerCase() === owner && a.id !== addrObj.id)) {
      addrObj.isDefault = true;
    }
    const idx = list.findIndex(a => a.id === addrObj.id);
    if (idx >= 0) list[idx] = addrObj;
    else list.unshift(addrObj);
    saveJson(ADDRESSES_KEY, list);
    window.NICKS_FIREBASE?.saveAddress(addrObj).catch(err => console.warn("Cloud address save:", err.message));
  }

  function deleteAddressRecord(id) {
    const list = loadAllAddresses().filter(a => a.id !== id);
    saveJson(ADDRESSES_KEY, list);
    window.NICKS_FIREBASE?.removeAddress(id).catch(err => console.warn("Cloud address delete:", err.message));
  }

  function setDefaultAddress(id, ownerEmail) {
    const owner = (ownerEmail || "").toLowerCase();
    const list = loadAllAddresses().map(a =>
      (a.ownerEmail || "").toLowerCase() === owner ? { ...a, isDefault: a.id === id } : a
    );
    saveJson(ADDRESSES_KEY, list);
  }

  function formatFullAddress(a) {
    return [a.street, a.city, a.state, a.pincode ? `- ${a.pincode}` : ""].filter(Boolean).join(", ").replace(", -", " -");
  }

  function updateAccountUI() {
    const user = loadSession();
    const dot = document.getElementById("accountOnlineDot");
    const avatar = document.getElementById("acctAvatar");
    const nameEl = document.getElementById("acctName");
    const emailEl = document.getElementById("acctEmail");
    const adminMenuBtn = document.getElementById("acctAdminBtn");
    const isAdminUser = user && (user.email || "").toLowerCase() === (CFG.email || "").toLowerCase();
    if (adminMenuBtn) adminMenuBtn.style.display = isAdminUser ? "flex" : "none";
    if (user) {
      if (dot) dot.style.display = "block";
      if (avatar) {
        if (user.picture) {
          avatar.innerHTML = `<img src="${user.picture}" alt="${user.name}">`;
        } else {
          avatar.textContent = (user.name || "U").trim().charAt(0).toUpperCase();
        }
      }
      if (nameEl) nameEl.textContent = user.name;
      if (emailEl) emailEl.textContent = user.email;
    } else {
      if (dot) dot.style.display = "none";
    }
  }

  function decodeGoogleJwt(token) {
    try {
      const part = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
      const json = decodeURIComponent(
        atob(part).split("").map(c => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2)).join("")
      );
      return JSON.parse(json);
    } catch (e) {
      return null;
    }
  }

  function openAuthModal(defaultTab = "login", afterLoginCallback = null) {
    const googleClientId = (CFG.googleClientId || "").trim();
    const googleBtnSvg = `<svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.6-.4-3.9z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 8 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C41.8 34.7 44 29.8 44 24c0-1.3-.1-2.6-.4-3.9z"/></svg>`;

    openModal(`
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
        <div>
          <div class="section-kicker" style="margin-bottom:2px;">CUSTOMER ACCOUNT</div>
          <h3 style="margin:0;font-size:20px;text-transform:uppercase;">Sign In / Register</h3>
        </div>
        <button type="button" class="icon-circle-btn" id="modalCloseX"><span class="material-symbols-outlined">close</span></button>
      </div>
      <div class="auth-tabs-bar">
        <button type="button" class="auth-tab-btn${defaultTab === "login" ? " active" : ""}" id="mTabLogin">Sign In</button>
        <button type="button" class="auth-tab-btn${defaultTab === "register" ? " active" : ""}" id="mTabRegister">Create Account</button>
      </div>

      <div id="googleAuthContainer" class="google-gis-slot">
        <button type="button" class="btn-google-auth" id="mGoogleSignInBtn">
          ${googleBtnSvg}
          <span>Continue with Google</span>
        </button>
      </div>
      <div class="auth-or-divider"><span>OR WITH EMAIL</span></div>

      <form id="mLoginForm" style="display:${defaultTab === "login" ? "flex" : "none"};flex-direction:column;gap:11px;">
        <input type="email" id="mLoginEmail" placeholder="Email Address *" required autocomplete="email" style="background:#08080a;border:1px solid var(--border-strong);color:#fff;padding:11px 14px;border-radius:8px;">
        <input type="password" id="mLoginPass" placeholder="Password *" required autocomplete="current-password" style="background:#08080a;border:1px solid var(--border-strong);color:#fff;padding:11px 14px;border-radius:8px;">
        <button type="submit" class="btn btn-red" style="width:100%;">Sign In &rarr;</button>
        <button type="button" class="btn btn-dark btn-sm" id="mGuestTrackBtn" style="width:100%;">&#128666; Track Order by Order ID (Without Login)</button>
      </form>

      <form id="mRegForm" style="display:${defaultTab === "register" ? "flex" : "none"};flex-direction:column;gap:11px;">
        <input type="text" id="mRegName" placeholder="Full Name *" required autocomplete="name" style="background:#08080a;border:1px solid var(--border-strong);color:#fff;padding:11px 14px;border-radius:8px;">
        <input type="email" id="mRegEmail" placeholder="Email Address *" required autocomplete="email" style="background:#08080a;border:1px solid var(--border-strong);color:#fff;padding:11px 14px;border-radius:8px;">
        <input type="tel" id="mRegPhone" placeholder="10-Digit Mobile Number *" required pattern="[0-9]{10}" autocomplete="tel" style="background:#08080a;border:1px solid var(--border-strong);color:#fff;padding:11px 14px;border-radius:8px;">
        <textarea id="mRegAddress" rows="2" placeholder="Default Delivery Address &amp; Pincode" style="background:#08080a;border:1px solid var(--border-strong);color:#fff;padding:11px 14px;border-radius:8px;resize:vertical;"></textarea>
        <input type="password" id="mRegPass" placeholder="Create Password (min 6 chars) *" minlength="6" required autocomplete="new-password" style="background:#08080a;border:1px solid var(--border-strong);color:#fff;padding:11px 14px;border-radius:8px;">
        <button type="submit" class="btn btn-red" style="width:100%;">Create Account &rarr;</button>
      </form>
      <p style="font-size:11px;color:var(--text-dim);text-align:center;margin:14px 0 0;">Your orders, profile &amp; saved addresses stay synced in this browser.</p>
    `);

    /* Real Google Identity Services initialization if Client ID is configured */
    const gSlot = document.getElementById("googleAuthContainer");
    if (googleClientId && window.google?.accounts?.id && gSlot) {
      try {
        window.google.accounts.id.initialize({
          client_id: googleClientId,
          callback: (response) => {
            const payload = decodeGoogleJwt(response.credential);
            if (!payload || !payload.email) {
              showToast("Google sign-in failed. Please try again.");
              return;
            }
            const gUser = {
              name: payload.name || payload.email.split("@")[0],
              email: payload.email.toLowerCase(),
              picture: payload.picture || "",
              phone: "",
              provider: "google"
            };
            const users = loadUsers();
            if (!users.some(u => u.email === gUser.email)) {
              users.push({ ...gUser, passwordHash: null });
              saveUsers(users);
            }
            saveSession(gUser);
            updateAccountUI();
            showToast(`Signed in with Google as ${gUser.name}!`);
            if (afterLoginCallback) afterLoginCallback();
            else openMyOrdersModal();
          }
        });
        gSlot.replaceChildren();
        window.google.accounts.id.renderButton(gSlot, {
          theme: "filled_black",
          size: "large",
          text: "continue_with",
          shape: "rectangular",
          width: 340
        });
      } catch (err) {
        console.warn("Google GIS init fallback:", err);
      }
    }

    document.getElementById("mGoogleSignInBtn")?.addEventListener("click", async () => {
      if (window.NICKS_FIREBASE && typeof window.NICKS_FIREBASE.signInGoogle === "function") {
        try {
          const fbUser = await window.NICKS_FIREBASE.signInGoogle();
          const gUser = {
            name: fbUser.displayName || (fbUser.email ? fbUser.email.split("@")[0] : "Customer"),
            email: (fbUser.email || "").toLowerCase(),
            picture: fbUser.photoURL || "",
            phone: "",
            provider: "firebase-google"
          };
          saveSession(gUser);
          updateAccountUI();
          showToast(`Signed in with Google as ${gUser.name}!`);
          if (afterLoginCallback) afterLoginCallback();
          else openMyOrdersModal();
          return;
        } catch (err) {
          console.warn("Firebase Google Sign-In fallback:", err.code || err.message);
          if (err.code === "auth/operation-not-allowed") {
            showToast("Enable Google Sign-In in Firebase Console > Authentication > Sign-in method.");
            return;
          }
          if (err.code !== "auth/popup-closed-by-user") {
            showToast(err.message || "Google Sign-In failed.");
          }
          return;
        }
      }
      if (!googleClientId) {
        showToast("Google Login setup: enable Google Auth in Firebase Console.");
      } else {
        showToast("Google Sign-In SDK is loading. Please try again in a second.");
      }
    });

    const tabL = document.getElementById("mTabLogin");
    const tabR = document.getElementById("mTabRegister");
    const formL = document.getElementById("mLoginForm");
    const formR = document.getElementById("mRegForm");

    tabL?.addEventListener("click", () => {
      tabL.classList.add("active"); tabR.classList.remove("active");
      formL.style.display = "flex"; formR.style.display = "none";
    });
    tabR?.addEventListener("click", () => {
      tabR.classList.add("active"); tabL.classList.remove("active");
      formR.style.display = "flex"; formL.style.display = "none";
    });
    document.getElementById("modalCloseX")?.addEventListener("click", closeModal);
    document.getElementById("mGuestTrackBtn")?.addEventListener("click", () => openMyOrdersModal("all", ""));

    formL?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const email = document.getElementById("mLoginEmail").value.trim().toLowerCase();
      const pass = document.getElementById("mLoginPass").value;
      if (window.NICKS_FIREBASE && typeof window.NICKS_FIREBASE.signInEmail === "function") {
        try {
          const fbUser = await window.NICKS_FIREBASE.signInEmail(email, pass);
          saveSession({
            name: fbUser.displayName || email.split("@")[0],
            email: (fbUser.email || email).toLowerCase(),
            phone: "",
            address: ""
          });
          updateAccountUI();
          showToast(`Welcome back, ${fbUser.displayName || email.split("@")[0]}!`);
          if (afterLoginCallback) afterLoginCallback();
          else openMyOrdersModal();
          return;
        } catch (err) {
          if (err.code !== "auth/operation-not-allowed") {
            showToast(err.code === "auth/invalid-credential" ? "Invalid email or password." : (err.message || "Sign in failed."));
            return;
          }
        }
      }
      const hash = await hashPassword(pass);
      const user = loadUsers().find(u => u.email === email && u.passwordHash === hash);
      if (!user) {
        showToast("Invalid email or password. Please try again or Create Account.");
        return;
      }
      saveSession({ name: user.name, email: user.email, phone: user.phone, address: user.address });
      updateAccountUI();
      showToast(`Welcome back, ${user.name}!`);
      if (afterLoginCallback) afterLoginCallback();
      else openMyOrdersModal();
    });

    formR?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const name = document.getElementById("mRegName").value.trim();
      const email = document.getElementById("mRegEmail").value.trim().toLowerCase();
      const phone = document.getElementById("mRegPhone").value.trim();
      const address = document.getElementById("mRegAddress").value.trim();
      const pass = document.getElementById("mRegPass").value;
      if (window.NICKS_FIREBASE && typeof window.NICKS_FIREBASE.registerEmail === "function") {
        try {
          await window.NICKS_FIREBASE.registerEmail(name, email, pass, phone, address);
          saveSession({ name, email, phone, address });
          updateAccountUI();
          showToast(`Account created on Firebase! Welcome, ${name}.`);
          if (afterLoginCallback) afterLoginCallback();
          else openMyOrdersModal();
          return;
        } catch (err) {
          if (err.code !== "auth/operation-not-allowed") {
            showToast(err.message || "Registration failed.");
            return;
          }
        }
      }
      const users = loadUsers();
      if (users.some(u => u.email === email)) {
        showToast("An account with this email already exists. Please Sign In.");
        return;
      }
      const passwordHash = await hashPassword(pass);
      users.push({ name, email, phone, address, passwordHash });
      saveUsers(users);
      saveSession({ name, email, phone, address });
      updateAccountUI();
      showToast(`Account created! Welcome, ${name}.`);
      if (afterLoginCallback) afterLoginCallback();
      else openMyOrdersModal();
    });
  }

  function renderOrderCardHtml(order) {
    const stageIdx = Math.max(0, ORDER_STAGES.findIndex(s => s.key === (order.status || "placed").toLowerCase()));
    const statusLabel = ORDER_STAGES[stageIdx]?.label || "Order Placed";
    const statusClass = `status-${(order.status || "placed").toLowerCase()}`;
    const formattedDate = new Date(order.date).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });

    const isDelivered = (order.status || "").toLowerCase() === "delivered";
    const timelineHtml = ORDER_STAGES.map((st, idx) => {
      const cls = (isDelivered || idx < stageIdx) ? "done" : idx === stageIdx ? "current" : "";
      const iconText = (isDelivered || idx < stageIdx) ? "&#10003;" : (idx + 1);
      return `
        <div class="ot-step ${cls}">
          <div class="ot-dot">${iconText}</div>
          <div class="ot-label">${st.label}</div>
        </div>
      `;
    }).join("");

    const itemsHtml = (order.items || []).map(it =>
      `<div>&bull; <strong>${it.qty}x</strong> ${it.name} <span style="color:var(--text-dim);">(${it.price})</span></div>`
    ).join("");

    const waHelp = window.nicksWhatsappUrl(`Hi Nicks Computers! I need help/update on my Order ID: ${order.orderId} (${window.nicksFormatINR(order.totalAmount)}).`);

    return `
      <div class="order-card">
        <div class="order-card-head">
          <div>
            <div style="font-family:'Outfit',sans-serif;font-size:15px;font-weight:900;color:#fff;">#${order.orderId}</div>
            <div style="font-size:11px;color:var(--text-dim);">Placed on ${formattedDate} &bull; ${order.paymentStatus || "Razorpay"}</div>
          </div>
          <div style="text-align:right;">
            <span class="order-status-pill ${statusClass}">${statusLabel}</span>
            <div style="font-family:'Outfit',sans-serif;font-size:17px;font-weight:800;margin-top:4px;">${window.nicksFormatINR(order.totalAmount)}</div>
          </div>
        </div>

        <div class="order-timeline">${timelineHtml}</div>

        <div class="order-tracking-box">
          <div><span>Courier</span><strong>${order.courier || "Assigning Partner"}</strong></div>
          <div><span>Tracking ID</span><strong>${order.trackingId || "Pending Dispatch"}</strong></div>
          <div><span>Latest Status</span><strong>${order.lastLocation || "Order received at Nicks Studio"}</strong></div>
          <div><span>Est. Delivery</span><strong>${order.eta || "3–5 Business Days"}</strong></div>
        </div>

        <div class="order-items-mini">${itemsHtml}</div>
        <div style="font-size:11px;color:var(--text-dim);margin-bottom:12px;">&#128205; Ship to: ${order.customerName} (${order.customerPhone}) &mdash; ${order.customerAddress}</div>

        <div class="order-actions-row">
          <a href="${waHelp}" target="_blank" rel="noopener noreferrer" class="btn btn-green btn-sm">WhatsApp Support &nearr;</a>
          <button type="button" class="btn btn-dark btn-sm" data-invoice-id="${order.orderId}">Print / Save Invoice</button>
        </div>
      </div>
    `;
  }

  function openMyOrdersModal(filterTab = "all", trackQuery = "") {
    const user = loadSession();
    const allOrders = loadAllOrders();
    let visibleOrders = trackQuery
      ? allOrders.filter(o =>
          o.orderId.toLowerCase().includes(trackQuery.toLowerCase()) ||
          (o.trackingId || "").toLowerCase().includes(trackQuery.toLowerCase())
        )
      : user
        ? allOrders.filter(o => (o.customerEmail || "").toLowerCase() === user.email.toLowerCase())
        : [];

    if (filterTab === "active") visibleOrders = visibleOrders.filter(o => o.status !== "delivered");
    if (filterTab === "delivered") visibleOrders = visibleOrders.filter(o => o.status === "delivered");

    const ordersHtml = visibleOrders.length
      ? visibleOrders.map(renderOrderCardHtml).join("")
      : `<div style="text-align:center;padding:30px 16px;color:var(--text-muted);font-size:13px;">
           ${trackQuery
             ? `No order found matching "<strong>${trackQuery}</strong>".`
             : user
               ? "You haven't placed any orders yet. Shop PCs & components or use Track by Order ID above!"
               : "Sign in to see your full order history, or enter your Order ID above to track."}
         </div>`;

    openModal(`
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
        <div>
          <div class="section-kicker" style="margin-bottom:2px;">ORDER TRACKING</div>
          <h3 style="margin:0;font-size:20px;text-transform:uppercase;">${user ? `${user.name}'s Orders` : "Track Your Order"}</h3>
        </div>
        <button type="button" class="icon-circle-btn" id="modalCloseX"><span class="material-symbols-outlined">close</span></button>
      </div>

      <form id="orderTrackSearchForm" class="orders-track-search">
        <input type="text" id="orderTrackInput" value="${trackQuery}" placeholder="Track by Order ID or Tracking ID (e.g. NC-2026-1042)">
        <button type="submit" class="btn btn-red btn-sm">Track</button>
      </form>

      <div class="orders-filter-row">
        <button type="button" class="filter-chip${filterTab === "all" ? " active" : ""}" data-of="all">All Orders</button>
        <button type="button" class="filter-chip${filterTab === "active" ? " active" : ""}" data-of="active">Active / In Transit</button>
        <button type="button" class="filter-chip${filterTab === "delivered" ? " active" : ""}" data-of="delivered">Delivered</button>
        ${!user ? `<button type="button" class="btn btn-dark btn-sm" id="ordersSignInBtn" style="margin-left:auto;">Sign In to View All</button>` : ""}
      </div>

      <div>${ordersHtml}</div>
    `);

    document.getElementById("modalCloseX")?.addEventListener("click", closeModal);
    document.getElementById("ordersSignInBtn")?.addEventListener("click", () => openAuthModal("login"));
    document.getElementById("orderTrackSearchForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      openMyOrdersModal(filterTab, document.getElementById("orderTrackInput").value.trim());
    });
    genericModalContent.querySelectorAll("[data-of]").forEach(btn => {
      btn.addEventListener("click", () => openMyOrdersModal(btn.dataset.of, trackQuery));
    });
    genericModalContent.querySelectorAll("[data-invoice-id]").forEach(btn => {
      btn.addEventListener("click", () => {
        const ord = allOrders.find(o => o.orderId === btn.dataset.invoiceId);
        if (!ord) return;
        const win = window.open("", "_blank", "width=700,height=640");
        if (!win) return;
        win.document.write(`
          <html><head><title>Invoice #${ord.orderId} - Nicks Computers</title>
          <style>body{font-family:Arial,sans-serif;padding:30px;color:#111}h1{margin:0 0 6px}table{width:100%;border-collapse:collapse;margin-top:20px}th,td{border:1px solid #ddd;padding:10px;text-align:left}th{background:#f5f5f5}</style>
          </head><body>
          <h1>NICKS COMPUTERS</h1><p>Phone: ${CFG.phoneDisplay} &bull; Email: ${CFG.email}</p><hr>
          <p><strong>Order ID:</strong> ${ord.orderId}<br><strong>Payment ID:</strong> ${ord.paymentId || "N/A"}<br><strong>Date:</strong> ${new Date(ord.date).toLocaleString("en-IN")}<br><strong>Status:</strong> ${ord.status.toUpperCase()}</p>
          <p><strong>Customer:</strong> ${ord.customerName} (${ord.customerPhone})<br><strong>Address:</strong> ${ord.customerAddress}</p>
          <table><tr><th>Item</th><th>Qty</th><th>Price</th></tr>
          ${(ord.items || []).map(i => `<tr><td>${i.name}</td><td>${i.qty}</td><td>${i.price}</td></tr>`).join("")}
          </table>
          <h3>Total Paid: ${window.nicksFormatINR(ord.totalAmount)}</h3>
          <script>window.print();</script></body></html>
        `);
        win.document.close();
      });
    });
  }

  /* Saved Addresses Manager Modal */
  function openAddressesModal(editingId = null) {
    const user = loadSession();
    if (!user) {
      openAuthModal("login", () => openAddressesModal());
      return;
    }
    const addrs = getUserAddresses(user.email);
    const editing = editingId ? addrs.find(a => a.id === editingId) : null;

    const listHtml = addrs.length
      ? addrs.map(a => `
          <div class="address-card${a.isDefault ? " default-addr" : ""}">
            <div class="address-card-top">
              <div style="display:flex;gap:6px;align-items:center;">
                <span class="addr-badge">${(a.label || "HOME").toUpperCase()}</span>
                ${a.isDefault ? `<span class="addr-badge addr-badge-default">&#10003; DEFAULT</span>` : ""}
              </div>
              <span style="font-size:11px;color:var(--text-dim);">${a.pincode || ""}</span>
            </div>
            <strong style="font-size:13px;color:#fff;display:block;margin-bottom:2px;">${a.name} &bull; ${a.phone}</strong>
            <div style="font-size:12px;color:#d4d4d8;">${formatFullAddress(a)}</div>
            <div class="address-actions">
              ${!a.isDefault ? `<button type="button" class="btn btn-dark btn-sm" data-addr-default="${a.id}">Set Default</button>` : ""}
              <button type="button" class="btn btn-dark btn-sm" data-addr-edit="${a.id}">Edit</button>
              <button type="button" class="btn btn-dark btn-sm" data-addr-del="${a.id}" style="color:#fca5a5;">Delete</button>
            </div>
          </div>
        `).join("")
      : `<div style="text-align:center;padding:18px;color:var(--text-muted);font-size:12px;background:#141418;border:1px solid var(--border);border-radius:10px;margin-bottom:14px;">No saved addresses yet. Add your delivery address below for faster checkout!</div>`;

    openModal(`
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
        <div>
          <div class="section-kicker" style="margin-bottom:2px;">ADDRESS BOOK</div>
          <h3 style="margin:0;font-size:20px;text-transform:uppercase;">Saved Addresses</h3>
        </div>
        <button type="button" class="icon-circle-btn" id="modalCloseX"><span class="material-symbols-outlined">close</span></button>
      </div>

      <div style="margin-bottom:16px;">${listHtml}</div>

      <div style="border-top:1px solid var(--border);padding-top:16px;">
        <h4 style="margin:0 0 12px;font-size:14px;text-transform:uppercase;letter-spacing:0.06em;">${editing ? "Edit Address" : "+ Add New Address"}</h4>
        <form id="saveAddressForm" style="display:flex;flex-direction:column;gap:10px;">
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
            <select id="addrLabel" style="background:#08080a;border:1px solid var(--border-strong);color:#fff;padding:10px 12px;border-radius:8px;font-size:13px;">
              <option value="HOME"${(!editing || editing.label === "HOME") ? " selected" : ""}>Home</option>
              <option value="WORK"${editing?.label === "WORK" ? " selected" : ""}>Work / Office</option>
              <option value="OTHER"${editing?.label === "OTHER" ? " selected" : ""}>Other</option>
            </select>
            <input type="text" id="addrPincode" value="${editing?.pincode || ""}" placeholder="6-Digit Pincode *" pattern="[0-9]{6}" required style="background:#08080a;border:1px solid var(--border-strong);color:#fff;padding:10px 12px;border-radius:8px;font-size:13px;">
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
            <input type="text" id="addrName" value="${editing?.name || user.name || ""}" placeholder="Full Name *" required style="background:#08080a;border:1px solid var(--border-strong);color:#fff;padding:10px 12px;border-radius:8px;font-size:13px;">
            <input type="tel" id="addrPhone" value="${editing?.phone || user.phone || ""}" placeholder="10-Digit Mobile *" pattern="[0-9]{10}" required style="background:#08080a;border:1px solid var(--border-strong);color:#fff;padding:10px 12px;border-radius:8px;font-size:13px;">
          </div>
          <textarea id="addrStreet" rows="2" placeholder="House / Flat No., Building, Area, Landmark *" required style="background:#08080a;border:1px solid var(--border-strong);color:#fff;padding:10px 12px;border-radius:8px;font-size:13px;resize:vertical;">${editing?.street || ""}</textarea>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
            <input type="text" id="addrCity" value="${editing?.city || ""}" placeholder="City *" required style="background:#08080a;border:1px solid var(--border-strong);color:#fff;padding:10px 12px;border-radius:8px;font-size:13px;">
            <input type="text" id="addrState" value="${editing?.state || ""}" placeholder="State *" required style="background:#08080a;border:1px solid var(--border-strong);color:#fff;padding:10px 12px;border-radius:8px;font-size:13px;">
          </div>
          <label style="display:inline-flex;align-items:center;gap:8px;font-size:12px;color:#d4d4d8;cursor:pointer;">
            <input type="checkbox" id="addrIsDefault"${(!addrs.length || editing?.isDefault) ? " checked" : ""} style="accent-color:var(--primary);">
            Set as Default Delivery Address
          </label>
          <div style="display:flex;gap:8px;">
            <button type="submit" class="btn btn-red btn-sm" style="flex:1;">${editing ? "Update Address" : "Save Address"}</button>
            ${editing ? `<button type="button" class="btn btn-dark btn-sm" id="cancelEditAddr">Cancel</button>` : ""}
          </div>
        </form>
      </div>
    `);

    document.getElementById("modalCloseX")?.addEventListener("click", closeModal);
    document.getElementById("cancelEditAddr")?.addEventListener("click", () => openAddressesModal());

    genericModalContent.querySelectorAll("[data-addr-default]").forEach(btn => {
      btn.addEventListener("click", () => {
        setDefaultAddress(btn.dataset.addrDefault, user.email);
        showToast("Default address updated!");
        openAddressesModal();
      });
    });
    genericModalContent.querySelectorAll("[data-addr-edit]").forEach(btn => {
      btn.addEventListener("click", () => openAddressesModal(btn.dataset.addrEdit));
    });
    genericModalContent.querySelectorAll("[data-addr-del]").forEach(btn => {
      btn.addEventListener("click", () => {
        deleteAddressRecord(btn.dataset.addrDel);
        showToast("Address removed.");
        openAddressesModal();
      });
    });

    document.getElementById("saveAddressForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      saveAddressRecord({
        id: editing ? editing.id : `addr_${Date.now()}`,
        ownerEmail: user.email,
        label: document.getElementById("addrLabel").value,
        name: document.getElementById("addrName").value.trim(),
        phone: document.getElementById("addrPhone").value.trim(),
        street: document.getElementById("addrStreet").value.trim(),
        city: document.getElementById("addrCity").value.trim(),
        state: document.getElementById("addrState").value.trim(),
        pincode: document.getElementById("addrPincode").value.trim(),
        isDefault: document.getElementById("addrIsDefault").checked
      });
      showToast(editing ? "Address updated!" : "Address saved!");
      openAddressesModal();
    });
  }

  /* Wire Header Account Button & Dropdown */
  const accountWrapper = document.getElementById("accountWrapper");
  const accountDropdown = document.getElementById("accountDropdown");
  document.getElementById("openAccountBtn")?.addEventListener("click", (e) => {
    e.stopPropagation();
    if (!loadSession()) {
      openAuthModal("login");
      return;
    }
    accountDropdown?.classList.toggle("open");
  });
  document.addEventListener("click", (e) => {
    if (accountWrapper && !accountWrapper.contains(e.target)) {
      accountDropdown?.classList.remove("open");
    }
  });
  document.getElementById("acctMyOrdersBtn")?.addEventListener("click", () => {
    accountDropdown?.classList.remove("open");
    openMyOrdersModal("all");
  });
  document.getElementById("acctAddressesBtn")?.addEventListener("click", () => {
    accountDropdown?.classList.remove("open");
    openAddressesModal();
  });
  document.getElementById("acctTrackOrderBtn")?.addEventListener("click", () => {
    accountDropdown?.classList.remove("open");
    openMyOrdersModal("all");
  });
  document.getElementById("acctLogoutBtn")?.addEventListener("click", () => {
    localStorage.removeItem(SESSION_KEY);
    window.NICKS_FIREBASE?.signOutUser().catch(() => {});
    accountDropdown?.classList.remove("open");
    updateAccountUI();
    showToast("Logged out successfully.");
  });
  document.getElementById("footerMyOrdersLink")?.addEventListener("click", (e) => {
    e.preventDefault();
    openMyOrdersModal("all");
  });

  updateAccountUI();

  /* Razorpay Secure Checkout Flow (Netlify Functions + Test-Key Fallback) */
  function openRazorpayCheckout() {
    if (!cart.length) {
      showToast("Your cart is empty!");
      return;
    }
    const total = cart.reduce((sum, i) => {
      const prod = products.find(p => p.id === i.id) || i;
      return sum + window.nicksParsePrice(prod.price) * i.qty;
    }, 0);

    if (total <= 0) {
      showToast("Cart contains quote-only items. Please contact support.");
      return;
    }

    const activeUser = loadSession();
    const savedAddrs = activeUser ? getUserAddresses(activeUser.email) : [];
    const defaultAddr = savedAddrs.find(a => a.isDefault) || savedAddrs[0] || null;
    const prefillName = defaultAddr?.name || activeUser?.name || "";
    const prefillPhone = defaultAddr?.phone || activeUser?.phone || "";
    const prefillAddress = defaultAddr ? formatFullAddress(defaultAddr) : (activeUser?.address || "");

    const savedChipsHtml = savedAddrs.length
      ? `<div style="margin-bottom:8px;">
           <div style="font-size:10px;font-weight:800;letter-spacing:0.08em;color:var(--text-dim);margin-bottom:6px;">SELECT SAVED ADDRESS:</div>
           <div class="checkout-saved-addrs">
             ${savedAddrs.map(a => `
               <button type="button" class="saved-addr-chip${defaultAddr && defaultAddr.id === a.id ? " selected" : ""}" data-pick-addr="${a.id}">
                 <strong>${a.label}${a.isDefault ? " • DEFAULT" : ""}</strong>
                 <span>${a.name} — ${a.city || a.pincode}</span>
               </button>
             `).join("")}
           </div>
         </div>`
      : "";

    openModal(`
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
        <div>
          <div class="section-kicker" style="margin-bottom:2px;">SECURE CHECKOUT</div>
          <h3 style="margin:0;font-size:20px;text-transform:uppercase;">Pay via Razorpay</h3>
        </div>
        <button type="button" class="icon-circle-btn" id="modalCloseX"><span class="material-symbols-outlined">close</span></button>
      </div>
      <div style="background:#141418;border:1px solid var(--border);border-radius:10px;padding:12px 14px;margin-bottom:14px;display:flex;justify-content:space-between;align-items:center;">
        <span style="font-size:13px;color:var(--text-muted);">Payable Amount (${cart.reduce((s, i) => s + i.qty, 0)} item(s))</span>
        <strong style="font-family:'Outfit',sans-serif;font-size:22px;color:#fff;">${window.nicksFormatINR(total)}</strong>
      </div>
      ${savedChipsHtml}
      <form id="rzpCustomerForm" style="display:flex;flex-direction:column;gap:11px;">
        <input type="text" id="rzpCustName" value="${prefillName}" placeholder="Full Name *" required autocomplete="name" style="background:#08080a;border:1px solid var(--border-strong);color:#fff;padding:11px 14px;border-radius:8px;">
        <input type="email" id="rzpCustEmail" value="${activeUser?.email || ""}" placeholder="Email Address *" required autocomplete="email" style="background:#08080a;border:1px solid var(--border-strong);color:#fff;padding:11px 14px;border-radius:8px;">
        <input type="tel" id="rzpCustPhone" value="${prefillPhone}" placeholder="10-Digit Mobile Number *" required pattern="[0-9]{10}" autocomplete="tel" style="background:#08080a;border:1px solid var(--border-strong);color:#fff;padding:11px 14px;border-radius:8px;">
        <textarea id="rzpCustAddress" rows="2" placeholder="Delivery Address &amp; Pincode *" required style="background:#08080a;border:1px solid var(--border-strong);color:#fff;padding:11px 14px;border-radius:8px;resize:vertical;">${prefillAddress}</textarea>
        ${activeUser ? `<label style="display:inline-flex;align-items:center;gap:8px;font-size:12px;color:#d4d4d8;cursor:pointer;"><input type="checkbox" id="rzpSaveAddrChk" style="accent-color:var(--primary);"> Save this address to my Address Book</label>` : ""}
        <button type="submit" class="btn btn-red" id="rzpProceedBtn" style="width:100%;">Proceed to Razorpay (UPI / Cards / NetBanking) &rarr;</button>
        <div style="font-size:11px;color:var(--text-dim);text-align:center;">&#128274; Powered by Razorpay &bull; Auto-saved to My Orders</div>
      </form>
    `);

    genericModalContent.querySelectorAll("[data-pick-addr]").forEach(btn => {
      btn.addEventListener("click", () => {
        const picked = savedAddrs.find(a => a.id === btn.dataset.pickAddr);
        if (!picked) return;
        genericModalContent.querySelectorAll("[data-pick-addr]").forEach(b => b.classList.remove("selected"));
        btn.classList.add("selected");
        document.getElementById("rzpCustName").value = picked.name || "";
        document.getElementById("rzpCustPhone").value = picked.phone || "";
        document.getElementById("rzpCustAddress").value = formatFullAddress(picked);
      });
    });

    document.getElementById("modalCloseX")?.addEventListener("click", closeModal);
    document.getElementById("rzpCustomerForm")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const customer = {
        name: document.getElementById("rzpCustName").value.trim(),
        email: document.getElementById("rzpCustEmail").value.trim(),
        phone: document.getElementById("rzpCustPhone").value.trim(),
        address: document.getElementById("rzpCustAddress").value.trim()
      };
      if (activeUser && document.getElementById("rzpSaveAddrChk")?.checked) {
        const pinMatch = customer.address.match(/\b(\d{6})\b/);
        saveAddressRecord({
          id: `addr_${Date.now()}`,
          ownerEmail: activeUser.email,
          label: "HOME",
          name: customer.name,
          phone: customer.phone,
          street: customer.address,
          city: "",
          state: "",
          pincode: pinMatch ? pinMatch[1] : "",
          isDefault: false
        });
      }
      const itemsSnapshot = cart.map(i => {
        const prod = products.find(p => p.id === i.id) || i;
        return { name: prod.name, qty: i.qty, price: prod.price };
      });
      const itemsSummary = itemsSnapshot.map(i => `${i.name} x${i.qty}`).join(", ");
      const amountInPaise = Math.round(total * 100);
      const proceedBtn = document.getElementById("rzpProceedBtn");
      proceedBtn.disabled = true;
      proceedBtn.textContent = "Connecting to Razorpay...";

      let keyId = (CFG.razorpayKeyId || "").trim();
      let serverOrderId = null;

      try {
        const orderRes = await fetch("/.netlify/functions/create-razorpay-order", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            amountInPaise,
            customerName: customer.name,
            customerPhone: customer.phone,
            itemsSummary
          })
        });
        if (orderRes.ok) {
          const orderData = await orderRes.json();
          serverOrderId = orderData.orderId;
          keyId = orderData.keyId || keyId;
        }
      } catch (err) {
        // Local static server has no Netlify Functions backend; fall back to Key ID if configured
      }

      if (!keyId) {
        proceedBtn.disabled = false;
        proceedBtn.textContent = "Proceed to Razorpay (UPI / Cards / NetBanking) →";
        showToast("Set your Razorpay Key ID in catalog-data.js (or Netlify Env Vars) first.");
        return;
      }

      if (typeof window.Razorpay !== "function") {
        proceedBtn.disabled = false;
        proceedBtn.textContent = "Proceed to Razorpay (UPI / Cards / NetBanking) →";
        showToast("Razorpay Checkout script failed to load. Check internet connection.");
        return;
      }

      const options = {
        key: keyId,
        amount: amountInPaise,
        currency: "INR",
        name: CFG.storeName,
        description: `Order (${itemsSnapshot.length} item(s))`,
        prefill: {
          name: customer.name,
          email: customer.email,
          contact: customer.phone
        },
        notes: {
          shipping_address: customer.address,
          items_summary: itemsSummary.slice(0, 240)
        },
        theme: { color: "#f20d0d" },
        handler: async function (response) {
          let verifiedStatus = "Received (Pending Server Verification)";
          if (serverOrderId && response.razorpay_signature) {
            try {
              const verRes = await fetch("/.netlify/functions/verify-razorpay-payment", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(response)
              });
              const verData = await verRes.json();
              verifiedStatus = verData.verified ? "Verified ✓" : "Verification Failed — Contact Support";
            } catch (err) {
              verifiedStatus = "Received (Verify in Razorpay Dashboard)";
            }
          }

          const localOrderId = response.razorpay_order_id || `NC-${new Date().getFullYear()}-${String(Math.floor(1000 + Math.random() * 9000))}`;
          saveOrderRecord({
            orderId: localOrderId,
            paymentId: response.razorpay_payment_id,
            customerEmail: customer.email.toLowerCase(),
            customerName: customer.name,
            customerPhone: customer.phone,
            customerAddress: customer.address,
            date: new Date().toISOString(),
            totalAmount: total,
            status: "confirmed",
            paymentStatus: `${verifiedStatus} (Razorpay)`,
            courier: "Assigning Partner",
            trackingId: "Pending Dispatch",
            lastLocation: "Order confirmed at Nicks Computers Studio",
            eta: "3–5 Business Days",
            items: itemsSnapshot
          });

          cart = [];
          saveJson(CFG.cartStorageKey, cart);
          updateCartUI();
          cartBackdrop?.classList.remove("open");

          const receiptMsg =
            `Hi Nicks Computers! I just completed payment via Razorpay.\n\n` +
            `Order ID: ${localOrderId}\n` +
            `Payment ID: ${response.razorpay_payment_id}\n` +
            `Status: ${verifiedStatus}\n` +
            `Amount: ${window.nicksFormatINR(total)}\n` +
            `Name: ${customer.name} (${customer.phone})\n` +
            `Address: ${customer.address}\n\n` +
            `Items:\n${itemsSnapshot.map(i => `• ${i.name} x${i.qty} (${i.price})`).join("\n")}`;

          openModal(`
            <div style="text-align:center;">
              <div style="width:58px;height:58px;border-radius:50%;background:rgba(16,185,129,0.18);border:1px solid rgba(16,185,129,0.5);color:#34d399;display:grid;place-items:center;margin:0 auto 12px;font-size:28px;">&#10003;</div>
              <div class="section-kicker" style="justify-content:center;">PAYMENT COMPLETE</div>
              <h3 style="margin:6px 0 8px;font-size:22px;text-transform:uppercase;">Order Confirmed!</h3>
              <p style="font-size:13px;color:var(--text-muted);margin:0 0 16px;">Status: <strong style="color:#34d399;">${verifiedStatus}</strong></p>
              <div style="background:#141418;border:1px solid var(--border);border-radius:12px;padding:14px;text-align:left;font-size:12px;display:flex;flex-direction:column;gap:6px;margin-bottom:16px;">
                <div style="display:flex;justify-content:space-between;"><span>Order ID</span><strong>#${localOrderId}</strong></div>
                <div style="display:flex;justify-content:space-between;"><span>Payment ID</span><strong>${response.razorpay_payment_id}</strong></div>
                <div style="display:flex;justify-content:space-between;"><span>Total Paid</span><strong style="color:#34d399;">${window.nicksFormatINR(total)}</strong></div>
                <div style="display:flex;justify-content:space-between;"><span>Customer</span><strong>${customer.name}</strong></div>
              </div>
              <button type="button" class="btn btn-red" id="trackNewOrderBtn" style="width:100%;margin-bottom:8px;">&#128666; Track This Order in My Orders</button>
              <a href="${window.nicksWhatsappUrl(receiptMsg)}" target="_blank" rel="noopener noreferrer" class="btn btn-green" style="width:100%;margin-bottom:8px;">Send Receipt on WhatsApp &nearr;</a>
              <button type="button" class="btn btn-dark btn-sm" id="modalCloseX" style="width:100%;">Continue Shopping</button>
            </div>
          `);
          document.getElementById("trackNewOrderBtn")?.addEventListener("click", () => openMyOrdersModal("all", localOrderId));
          document.getElementById("modalCloseX")?.addEventListener("click", closeModal);
        }
      };

      if (serverOrderId) options.order_id = serverOrderId;

      const rzp = new window.Razorpay(options);
      rzp.on("payment.failed", (resp) => {
        showToast(`Payment failed: ${resp.error?.description || "Transaction declined"}`);
      });
      proceedBtn.disabled = false;
      proceedBtn.textContent = "Proceed to Razorpay (UPI / Cards / NetBanking) →";
      rzp.open();
    });
  }

  document.getElementById("cartRazorpayCheckout")?.addEventListener("click", openRazorpayCheckout);

  const cartBackdrop = document.getElementById("cartBackdrop");
  document.getElementById("openCartBtn")?.addEventListener("click", () => cartBackdrop.classList.add("open"));
  document.getElementById("closeCartBtn")?.addEventListener("click", () => cartBackdrop.classList.remove("open"));
  cartBackdrop?.addEventListener("click", (e) => {
    if (e.target === cartBackdrop) cartBackdrop.classList.remove("open");
  });

  function toggleWishlist(id) {
    if (wishlist.includes(id)) {
      wishlist = wishlist.filter(x => x !== id);
      showToast("Removed from wishlist");
    } else {
      wishlist.push(id);
      showToast("Saved to wishlist");
    }
    saveJson(CFG.wishlistStorageKey, wishlist);
    refreshAllViews();
  }

  function toggleCompare(id) {
    if (compareList.includes(id)) {
      compareList = compareList.filter(x => x !== id);
    } else {
      if (compareList.length >= 3) compareList.shift();
      compareList.push(id);
      showToast("Added to comparison");
    }
    saveJson(CFG.compareStorageKey, compareList);
    updateCompareBadge();
    refreshAllViews();
  }

  function updateCompareBadge() {
    const badge = document.getElementById("compareBadge");
    if (!badge) return;
    badge.textContent = compareList.length;
    badge.style.display = compareList.length ? "grid" : "none";
  }

  /* ==============================================================
     MODALS (QUICK VIEW, COMPARE, SELL QUOTE)
     ============================================================== */
  const genericModal = document.getElementById("genericModal");
  const genericModalContent = document.getElementById("genericModalContent");

  function openModal(html) {
    genericModalContent.innerHTML = html;
    genericModal.classList.add("open");
  }

  function closeModal() {
    genericModal.classList.remove("open");
  }

  genericModal?.addEventListener("click", (e) => {
    if (e.target === genericModal) closeModal();
  });

  function openQuickView(p) {
    const mediaHtml = isImageAsset(p.symbol)
      ? `<img src="${p.symbol}" alt="${p.name}" style="width:100%;max-height:260px;object-fit:cover;border-radius:12px;">`
      : `<div style="height:220px;display:grid;place-items:center;font-size:72px;background:#09090b;border-radius:12px;">${p.symbol || "🖥️"}</div>`;

    const isSoldOutQv = (p.stock || "").toUpperCase().includes("SOLD");

    openModal(`
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;">
        <span class="prod-stock-badge ${getStockClass(p.stock || p.badge)}" style="position:static;">${p.stock || p.badge || "IN STOCK"}</span>
        <button type="button" class="icon-circle-btn" id="modalCloseX"><span class="material-symbols-outlined">close</span></button>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:22px;align-items:center;">
        <div>${mediaHtml}</div>
        <div>
          <div style="font-size:11px;font-weight:800;color:var(--primary);text-transform:uppercase;letter-spacing:0.1em;">${p.category}</div>
          <h3 style="margin:6px 0 10px;font-size:20px;">${p.name}</h3>
          <p style="font-size:13px;color:var(--text-muted);margin:0 0 16px;">${p.description || "Genuine hardware backed by Nicks Computers quality inspection."}</p>
          ${p.mrp && p.mrp !== p.price ? `<div class="prod-mrp">${p.mrp}</div>` : ""}
          <div style="font-family:'Outfit',sans-serif;font-size:28px;font-weight:900;margin-bottom:18px;">${p.price}</div>
          <div style="display:flex;gap:10px;flex-wrap:wrap;">
            ${isSoldOutQv
              ? `<button type="button" class="btn btn-dark btn-sm" disabled style="opacity:0.55;">Out of Stock</button>`
              : `<button type="button" class="btn btn-red btn-sm" id="qvBuyNow"><span class="material-symbols-outlined" style="font-size:16px;">bolt</span> Buy Now</button>
                 <button type="button" class="btn btn-dark btn-sm" id="qvAddCart"><span class="material-symbols-outlined" style="font-size:16px;">add_shopping_cart</span> Add to Cart</button>`
            }
          </div>
        </div>
      </div>
    `);

    document.getElementById("modalCloseX")?.addEventListener("click", closeModal);
    document.getElementById("qvBuyNow")?.addEventListener("click", () => {
      closeModal();
      buyNowProduct(p.id);
    });
    document.getElementById("qvAddCart")?.addEventListener("click", () => {
      addToCart(p.id);
      closeModal();
    });
  }

  function openCompareModal() {
    const items = compareList.map(id => products.find(p => p.id === id)).filter(Boolean);
    if (!items.length) {
      openModal(`
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <h3 style="margin:0;">Compare Products</h3>
          <button type="button" class="icon-circle-btn" id="modalCloseX"><span class="material-symbols-outlined">close</span></button>
        </div>
        <p style="color:var(--text-muted);font-size:13px;">Click the Compare icon (⇄) on up to 3 product cards to compare prices and specifications side-by-side.</p>
      `);
      document.getElementById("modalCloseX")?.addEventListener("click", closeModal);
      return;
    }

    const cols = items.map(p => `
      <div style="background:#15151b;border:1px solid var(--border);border-radius:12px;padding:14px;">
        <div style="font-size:10px;color:var(--primary);font-weight:800;">${p.category}</div>
        <h4 style="margin:6px 0 8px;font-size:14px;">${p.name}</h4>
        <div style="font-size:18px;font-weight:800;margin-bottom:8px;">${p.price}</div>
        <div style="font-size:11px;color:var(--text-muted);margin-bottom:10px;">${p.description || ""}</div>
        <button type="button" class="btn btn-dark btn-sm" data-rem-cmp="${p.id}" style="width:100%;">Remove</button>
      </div>
    `).join("");

    openModal(`
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;">
        <h3 style="margin:0;">Comparing ${items.length} Product(s)</h3>
        <button type="button" class="icon-circle-btn" id="modalCloseX"><span class="material-symbols-outlined">close</span></button>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:14px;">${cols}</div>
    `);
    document.getElementById("modalCloseX")?.addEventListener("click", closeModal);
    genericModalContent.querySelectorAll("[data-rem-cmp]").forEach(btn => {
      btn.addEventListener("click", () => {
        toggleCompare(btn.dataset.remCmp);
        openCompareModal();
      });
    });
  }

  document.getElementById("openCompareBtn")?.addEventListener("click", openCompareModal);
  document.getElementById("footerCompareLink")?.addEventListener("click", (e) => {
    e.preventDefault();
    openCompareModal();
  });

  /* Sell Hardware Quote Modal */
  document.getElementById("openSellModalBtn")?.addEventListener("click", () => {
    openModal(`
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
        <h3 style="margin:0;text-transform:uppercase;">Sell Your Old PC Hardware</h3>
        <button type="button" class="icon-circle-btn" id="modalCloseX"><span class="material-symbols-outlined">close</span></button>
      </div>
      <p style="font-size:13px;color:var(--text-muted);margin-top:0;">Share your component details and get an instant cash or upgrade quote from Nicks Computers on WhatsApp.</p>
      <form id="sellQuoteForm" style="display:flex;flex-direction:column;gap:12px;">
        <input type="text" id="sellPartType" placeholder="Component (e.g. RTX 3070 / Ryzen 5 5600X / Full PC)" required style="background:#08080a;border:1px solid var(--border-strong);color:#fff;padding:11px 14px;border-radius:8px;">
        <input type="text" id="sellCondition" placeholder="Condition & Bill/Box availability (e.g. Mint, Box + 1yr warranty left)" required style="background:#08080a;border:1px solid var(--border-strong);color:#fff;padding:11px 14px;border-radius:8px;">
        <input type="text" id="sellExpected" placeholder="Expected Price (₹)" style="background:#08080a;border:1px solid var(--border-strong);color:#fff;padding:11px 14px;border-radius:8px;">
        <button type="submit" class="btn btn-red">Send Quote Request on WhatsApp ↗</button>
      </form>
    `);
    document.getElementById("modalCloseX")?.addEventListener("click", closeModal);
    document.getElementById("sellQuoteForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const part = document.getElementById("sellPartType").value.trim();
      const cond = document.getElementById("sellCondition").value.trim();
      const exp = document.getElementById("sellExpected").value.trim() || "Open to offer";
      const msg = `Hi Nicks Computers! I want to SELL my hardware:\n• Item: ${part}\n• Condition: ${cond}\n• Expected Price: ${exp}`;
      window.open(window.nicksWhatsappUrl(msg), "_blank", "noopener");
      closeModal();
    });
  });

  /* ==============================================================
     FULL-SCREEN SEARCH OVERLAY
     ============================================================== */
  const searchOverlay = document.getElementById("searchOverlay");
  const overlaySearchInput = document.getElementById("overlaySearchInput");
  const overlaySortSelect = document.getElementById("overlaySortSelect");
  const overlayInStockOnly = document.getElementById("overlayInStockOnly");
  const overlayResults = document.getElementById("overlayResults");

  function renderOverlaySearch() {
    if (!overlayResults) return;
    const q = (overlaySearchInput?.value || "").trim().toLowerCase();
    const inStock = overlayInStockOnly?.checked;
    const sort = overlaySortSelect?.value || "default";

    let list = products.filter(p => {
      if (inStock && (p.stock || "").toUpperCase().includes("SOLD")) return false;
      if (!q) return true;
      return [p.name, p.category, p.brand, p.categoryKey, p.description].some(v => (v || "").toLowerCase().includes(q));
    });

    if (sort === "price-asc") list.sort((a, b) => window.nicksParsePrice(a.price) - window.nicksParsePrice(b.price));
    if (sort === "price-desc") list.sort((a, b) => window.nicksParsePrice(b.price) - window.nicksParsePrice(a.price));

    overlayResults.replaceChildren();
    list.slice(0, 8).forEach(p => overlayResults.appendChild(createProductCard(p)));

    const overlayBrowseCats = document.getElementById("overlayBrowseCats");
    const overlayCatsGrid = document.getElementById("overlayCatsGrid");
    if (overlayBrowseCats) overlayBrowseCats.style.display = "block";
    if (overlayCatsGrid) {
      overlayCatsGrid.replaceChildren();
      window.NICKS_CATEGORIES.slice(0, 12).forEach(cat => {
        const count = products.filter(p =>
          p.categoryKey === cat.id || (p.category || "").toLowerCase() === cat.title.toLowerCase()
        ).length;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "search-cat-tile";
        btn.innerHTML = `
          <span class="material-symbols-outlined">${cat.icon}</span>
          <div>
            <strong>${cat.title}</strong>
            <small>${count} item${count === 1 ? "" : "s"}</small>
          </div>
        `;
        btn.addEventListener("click", () => {
          searchOverlay.classList.remove("open");
          jumpToCategory(cat.id);
        });
        overlayCatsGrid.appendChild(btn);
      });
    }
  }

  document.getElementById("openSearchBtn")?.addEventListener("click", () => {
    searchOverlay.classList.add("open");
    renderOverlaySearch();
    setTimeout(() => overlaySearchInput?.focus(), 60);
  });

  document.getElementById("closeSearchBtn")?.addEventListener("click", () => {
    searchOverlay.classList.remove("open");
  });

  overlaySearchInput?.addEventListener("input", renderOverlaySearch);
  overlaySortSelect?.addEventListener("change", renderOverlaySearch);
  overlayInStockOnly?.addEventListener("change", renderOverlaySearch);

  document.querySelectorAll("[data-overlay-chip]").forEach(btn => {
    btn.addEventListener("click", () => {
      searchOverlay.classList.remove("open");
      jumpToCategory(btn.dataset.overlayChip);
    });
  });

  /* ==============================================================
     COOKIE BANNER, WHATSAPP LINKS & ADMIN LIVE SYNC
     ============================================================== */
  const generalWa = window.nicksWhatsappUrl("Hi Nicks Computers! I'm interested in custom PC builds and components. Please assist.");
  ["floatingWaBtn", "footerWaSocial", "footerWaContact"].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.href = generalWa;
  });

  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  const cookieBanner = document.getElementById("cookieBanner");
  if (cookieBanner && !localStorage.getItem(CFG.cookieStorageKey)) {
    cookieBanner.style.display = "block";
  }
  document.getElementById("acceptCookies")?.addEventListener("click", () => {
    localStorage.setItem(CFG.cookieStorageKey, "accepted");
    cookieBanner.style.display = "none";
  });
  document.getElementById("declineCookies")?.addEventListener("click", () => {
    localStorage.setItem(CFG.cookieStorageKey, "declined");
    cookieBanner.style.display = "none";
  });

  function refreshAllViews() {
    products = window.nicksLoadProducts();
    renderFlashDeals();
    renderCarousels();
    renderCatalogChips();
    renderCatalogGrid();
    updateCartUI();
    updateCompareBadge();
  }

  /* Back-to-Top Floating Button */
  const backToTopBtn = document.getElementById("backToTopBtn");
  window.addEventListener("scroll", () => {
    if (!backToTopBtn) return;
    backToTopBtn.classList.toggle("visible", window.scrollY > 420);
  });
  backToTopBtn?.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  window.addEventListener("storage", (e) => {
    if (e.key === CFG.storageKey) {
      refreshAllViews();
      showToast("Store inventory synced with Admin updates!");
    }
    if (e.key === CFG.servicesStorageKey) {
      renderServices();
      showToast("Service charges updated!");
    }
    if (e.key === CFG.categoriesStorageKey) {
      renderCategories();
      showToast("Category images updated!");
    }
  });

  window.addEventListener("nicks:products-synced", () => {
    refreshAllViews();
  });

  window.addEventListener("nicks:services-synced", () => {
    renderServices();
  });

  window.addEventListener("nicks:categories-synced", () => {
    renderCategories();
  });

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      searchOverlay?.classList.remove("open");
      cartBackdrop?.classList.remove("open");
      closeModal();
    }
    if ((e.altKey && e.key.toLowerCase() === "a") || (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === "a")) {
      window.location.href = "admin.html";
    }
  });

  // Private owner trigger: triple-click copyright line in footer to open Admin Panel
  let secretTapCount = 0;
  let secretTapTimer = null;
  document.getElementById("footerSecretAdminTrigger")?.addEventListener("click", () => {
    secretTapCount++;
    if (secretTapTimer) clearTimeout(secretTapTimer);
    if (secretTapCount >= 3) {
      secretTapCount = 0;
      window.location.href = "admin.html";
      return;
    }
    secretTapTimer = setTimeout(() => { secretTapCount = 0; }, 1200);
  });

  // Initial Boot
  renderCategories();
  renderServices();
  renderReviewsAndCerts();
  refreshAllViews();
})();
