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
    const track = document.getElementById("flashDealsTrack");
    if (!track) return;
    track.replaceChildren();

    const deals = window.NICKS_FLASH_DEALS || [];
    const now = Date.now();

    deals.forEach((deal, idx) => {
      const p = products.find(item => item.id === deal.productId);
      if (!p) return;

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

    if (flashTimerInterval) clearInterval(flashTimerInterval);
    flashTimerInterval = setInterval(() => {
      const current = Date.now();
      document.querySelectorAll(".flash-timer-badge").forEach(el => {
        const end = flashEndTimes[el.dataset.flashId];
        if (end) el.textContent = formatCountdown(end - current);
      });
    }, 1000);
  }

  /* ==============================================================
     RENDER ALL HOMEPAGE SECTIONS
     ============================================================== */
  function renderCategories() {
    const grid = document.getElementById("categoriesGrid");
    if (!grid) return;
    grid.replaceChildren();
    window.NICKS_CATEGORIES.forEach(cat => {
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

  function renderCarousels() {
    const trendingTrack = document.getElementById("trendingTrack");
    const prebuiltTrack = document.getElementById("prebuiltTrack");
    const gpuTrack = document.getElementById("gpuTrack");

    if (trendingTrack) {
      trendingTrack.replaceChildren();
      const trendingItems = products.filter(p => (p.sections || []).includes("trending"));
      (trendingItems.length ? trendingItems : products.slice(0, 8)).forEach(p => {
        trendingTrack.appendChild(createProductCard(p));
      });
    }

    if (prebuiltTrack) {
      prebuiltTrack.replaceChildren();
      const prebuilts = products.filter(p => p.categoryKey === "prebuilts" || (p.category || "").toLowerCase().includes("prebuilt") || (p.category || "").toLowerCase().includes("pc"));
      prebuilts.forEach(p => prebuiltTrack.appendChild(createProductCard(p)));
    }

    if (gpuTrack) {
      gpuTrack.replaceChildren();
      const gpus = products.filter(p => p.categoryKey === "gpu" || (p.category || "").toLowerCase().includes("graphics") || (p.sections || []).includes("gpu"));
      gpus.forEach(p => gpuTrack.appendChild(createProductCard(p)));
    }
  }

  function renderServices() {
    const track = document.getElementById("servicesTrack");
    if (!track) return;
    track.replaceChildren();
    window.NICKS_SERVICES.forEach(srv => {
      const card = document.createElement("article");
      card.className = "service-card";
      const waHref = window.nicksWhatsappUrl(`Hi Nicks Computers! I want to book: ${srv.title} (${srv.price}). Please share available slots.`);
      card.innerHTML = `
        <div class="service-media">
          <img src="${srv.image}" alt="${srv.title}" loading="lazy">
          <div class="service-pills-top">
            <span class="service-tag-pill">SERVICE</span>
            <span class="service-price-tag">From ${srv.price}</span>
          </div>
        </div>
        <div class="service-body">
          <h3>${srv.title}</h3>
          <p>${srv.desc}</p>
          <div class="service-footer">
            <span>${srv.duration}</span>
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
        products.some(p => p.categoryKey === c.id || (p.category || "").toLowerCase() === c.title.toLowerCase())
      ).map(c => ({ key: c.id, label: c.title }))
    ];

    // Also include any custom categories created in Admin Panel
    products.forEach(p => {
      const k = p.categoryKey || p.category;
      if (k && !uniqueCats.some(u => u.key === k || u.label.toLowerCase() === (p.category || "").toLowerCase())) {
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
      const catMatch =
        activeCategoryKey === "All" ||
        p.categoryKey === activeCategoryKey ||
        (p.category || "").toLowerCase() === activeCategoryKey.toLowerCase();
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
    if (catalogEmptyState) catalogEmptyState.style.display = list.length ? "none" : "block";

    list.forEach(p => catalogGrid.appendChild(createProductCard(p)));
  }

  function jumpToCategory(catKey) {
    activeCategoryKey = catKey || "All";
    renderCatalogChips();
    renderCatalogGrid();
    document.getElementById("shop-all")?.scrollIntoView({ behavior: "smooth" });
  }

  document.querySelectorAll("[data-jump-cat]").forEach(el => {
    el.addEventListener("click", () => jumpToCategory(el.dataset.jumpCat));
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
      <form id="rzpCustomerForm" style="display:flex;flex-direction:column;gap:11px;">
        <input type="text" id="rzpCustName" placeholder="Full Name *" required autocomplete="name" style="background:#08080a;border:1px solid var(--border-strong);color:#fff;padding:11px 14px;border-radius:8px;">
        <input type="email" id="rzpCustEmail" placeholder="Email Address *" required autocomplete="email" style="background:#08080a;border:1px solid var(--border-strong);color:#fff;padding:11px 14px;border-radius:8px;">
        <input type="tel" id="rzpCustPhone" placeholder="10-Digit Mobile Number *" required pattern="[0-9]{10}" autocomplete="tel" style="background:#08080a;border:1px solid var(--border-strong);color:#fff;padding:11px 14px;border-radius:8px;">
        <textarea id="rzpCustAddress" rows="2" placeholder="Delivery Address &amp; Pincode *" required style="background:#08080a;border:1px solid var(--border-strong);color:#fff;padding:11px 14px;border-radius:8px;resize:vertical;"></textarea>
        <button type="submit" class="btn btn-red" id="rzpProceedBtn" style="width:100%;">Proceed to Razorpay (UPI / Cards / NetBanking) &rarr;</button>
        <div style="font-size:11px;color:var(--text-dim);text-align:center;">&#128274; Powered by Razorpay &bull; Instant receipt &amp; WhatsApp order sync</div>
      </form>
    `);

    document.getElementById("modalCloseX")?.addEventListener("click", closeModal);
    document.getElementById("rzpCustomerForm")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const customer = {
        name: document.getElementById("rzpCustName").value.trim(),
        email: document.getElementById("rzpCustEmail").value.trim(),
        phone: document.getElementById("rzpCustPhone").value.trim(),
        address: document.getElementById("rzpCustAddress").value.trim()
      };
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

          cart = [];
          saveJson(CFG.cartStorageKey, cart);
          updateCartUI();
          cartBackdrop?.classList.remove("open");

          const receiptMsg =
            `Hi Nicks Computers! I just completed payment via Razorpay.\n\n` +
            `Payment ID: ${response.razorpay_payment_id}\n` +
            `${response.razorpay_order_id ? `Order ID: ${response.razorpay_order_id}\n` : ""}` +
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
                <div style="display:flex;justify-content:space-between;"><span>Payment ID</span><strong>${response.razorpay_payment_id}</strong></div>
                <div style="display:flex;justify-content:space-between;"><span>Total Paid</span><strong style="color:#34d399;">${window.nicksFormatINR(total)}</strong></div>
                <div style="display:flex;justify-content:space-between;"><span>Customer</span><strong>${customer.name}</strong></div>
              </div>
              <a href="${window.nicksWhatsappUrl(receiptMsg)}" target="_blank" rel="noopener noreferrer" class="btn btn-green" style="width:100%;margin-bottom:8px;">Send Receipt on WhatsApp &nearr;</a>
              <button type="button" class="btn btn-dark btn-sm" id="modalCloseX" style="width:100%;">Continue Shopping</button>
            </div>
          `);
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

  // Initial Boot
  renderCategories();
  renderServices();
  renderReviewsAndCerts();
  refreshAllViews();
})();
