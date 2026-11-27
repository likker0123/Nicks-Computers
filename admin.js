/* ==============================================================
   NICKS COMPUTERS - ADMIN DASHBOARD CONTROLLER
   Full Product Inventory & Price Increase/Decrease System
   ============================================================== */

const STORAGE_KEY = "nicks_computers_products";
const PIN_STORAGE_KEY = "nicks_admin_pin";
const AUTH_STORAGE_KEY = "nicks_admin_auth";
const DEFAULT_PIN = "admin123";

// Initial Catalogue Baseline (12 Products)
const DEFAULT_PRODUCTS = [
  {
    id: "ar-omega-core",
    name: "AR Omega Core Pre-Build Gaming PC",
    category: "PCs & Builds",
    price: "₹199,999",
    description: "AMD Ryzen 7 7700X Processor | B650M WiFi Motherboard | RTX 5060Ti 16GB Graphics Card | 16GB DDR5 RAM | 1TB Gen 4 SSD | 360mm ARGB Liquid Cooler | 7 Fan ARGB Cabinet | 750W Gold PSU",
    symbol: "images/ar-omega-core.jpeg",
    badge: "GAMING RIG"
  },
  {
    id: "ar-thundercore",
    name: "AR Thundercore Pre-Build Gaming PC",
    category: "PCs & Builds",
    price: "₹112,999",
    description: "Intel i5 14400F Processor | RTX 3050 6GB Graphics | B760M DDR5 Motherboard | 16GB DDR5 RAM | 512GB SSD | Premium RGB Cabinet",
    symbol: "images/ar-thundercore.png",
    badge: "GAMING RIG"
  },
  {
    id: "ar-valkyrie-pro",
    name: "AR Valkyrie Pro Pre-Build PC",
    category: "PCs & Builds",
    price: "₹86,999",
    description: "Intel Ultra 5 225F Processor | RTX 3050 6GB Graphics | 8GB DDR5 RAM | 512GB SSD Storage | 4 Fan High Airflow Cabinet | 550W Power Supply",
    symbol: "images/ar-valkyrie-pro.jpeg",
    badge: "GAMING RIG"
  },
  {
    id: "ar-ultraforge",
    name: "AR UltraForge Pre-Build Gaming PC",
    category: "PCs & Builds",
    price: "₹83,499",
    description: "AMD Ryzen 5 5500 Processor | A520M-K Motherboard | RTX 3050 6GB Graphics Card | 16GB DDR4 RAM | 512GB SSD | 550W PSU | 4 Fan RGB Cabinet",
    symbol: "images/ar-ultraforge.jpeg",
    badge: "GAMING RIG"
  },
  {
    id: "ar-turbocore",
    name: "AR Turbocore Pre-Build Gaming PC",
    category: "PCs & Builds",
    price: "₹76,999",
    description: "Intel i5 14400F Processor | RTX 3050 6GB Graphics | 16GB DDR4 RAM | 512GB SSD | RGB Gaming Cabinet with High Airflow",
    symbol: "images/ar-turbocore.png",
    badge: "GAMING RIG"
  },
  {
    id: "ar-phoenix-pro",
    name: "AR Phoenix Pro Pre-Build Gaming PC",
    category: "PCs & Builds",
    price: "₹57,999",
    description: "AMD Ryzen 5 5600GT Processor | A520M Motherboard | 32GB DDR4 RAM (16GBx2) | 1TB NVMe SSD | Premium RGB Gaming Cabinet with PSU.",
    symbol: "images/ar-phoenix-pro.jpeg",
    badge: "PRE-BUILT RIG"
  },
  {
    id: "assembled-intel-i5-6th-gen",
    name: "Assembled Intel i5 6th Gen Gaming PC",
    category: "PCs & Builds",
    price: "₹29,999",
    description: "Intel Core i5 6th Gen Processor | 16GB DDR4 RAM | 256GB SSD | 4GB Dedicated GPU | RGB Cooling Gaming Cabinet with PSU",
    symbol: "images/assembled-intel-i5-6th-gen-pc-16gb-ram-256gb-ssd-4gb-gpu.png",
    badge: "PRE-BUILT RIG"
  },
  {
    id: "ar-avinova",
    name: "AR Avinova Pre-Build Gaming PC",
    category: "PCs & Builds",
    price: "₹26,999",
    description: "AMD Ryzen 3600 Processor | A520M Motherboard | 2GB GT610 Dedicated Graphics | 8GB DDR4 RAM | 256GB SSD | RGB Cabinet with PSU",
    symbol: "images/ar-avinova.jpeg",
    badge: "GAMING RIG"
  },
  {
    id: "ar-avinex",
    name: "AR Avinex Pre-Build Gaming PC",
    category: "PCs & Builds",
    price: "₹24,999",
    description: "AMD Ryzen 3200G Processor with Vega Graphics | A520M Motherboard | 8GB DDR4 RAM | 256GB SSD | RGB Gaming Cabinet with PSU",
    symbol: "images/ar-avinex.jpeg",
    badge: "GAMING RIG"
  },
  {
    id: "ar-basic-core-i7-3rd-gen",
    name: "AR Basic PC (Intel Core i7 3rd Gen)",
    category: "PCs & Builds",
    price: "₹12,999",
    description: "Intel Core i7 3rd Gen Processor | H61M Motherboard | 8GB DDR3 RAM | 256GB High-Speed SSD | RGB Cabinet with PSU",
    symbol: "images/ar-basic-core-i7-3rd-gen.jpeg",
    badge: "WORKSTATION"
  },
  {
    id: "ar-basic-core-i5-3rd-gen",
    name: "AR Basic PC (Intel Core i5 3rd Gen)",
    category: "PCs & Builds",
    price: "₹10,999",
    description: "Intel Core i5 3rd Gen Processor | H61M Motherboard | 8GB DDR3 RAM | 256GB High-Speed SSD | RGB Cabinet with PSU",
    symbol: "images/ar-basic-core-i5-3rd-gen.jpeg",
    badge: "BUDGET PC"
  },
  {
    id: "gaming-pc",
    name: "Custom Gaming Desktop PC",
    category: "PCs & Builds",
    price: "Ask for quote",
    description: "Custom-configured gaming rig with Intel Core / AMD Ryzen & RTX 40-Series GPU for max FPS, ultra settings and smooth esports.",
    symbol: "🖥️",
    badge: "GAMING RIG"
  },
  {
    id: "creator-workstation",
    name: "Workstation & Creator PC",
    category: "PCs & Builds",
    price: "Ask for quote",
    description: "High-core workstation engineered for 4K/8K video editing, Blender 3D rendering, Unreal Engine, Adobe Suite & CAD applications.",
    symbol: "⚙️",
    badge: "WORKSTATION"
  },
  {
    id: "custom-build-pc",
    name: "Personalised Custom PC Build",
    category: "PCs & Builds",
    price: "Request a build",
    description: "Share your budget and requirements. We verify all component compatibility, optimize thermals, and assemble your dream PC.",
    symbol: "✳",
    badge: "YOUR BUILD"
  },
  {
    id: "office-desktop",
    name: "Business & Office Desktop PC",
    category: "PCs & Builds",
    price: "Ask for quote",
    description: "High-speed, power-efficient, reliable desktop tailored for programming, office multitasking, accounting, and productivity.",
    symbol: "💻",
    badge: "PRODUCTIVITY"
  },
  {
    id: "processors-cpu",
    name: "Processors (Intel Core & AMD Ryzen)",
    category: "Processors (CPU)",
    price: "Ask for price",
    description: "Latest Intel 13th & 14th Gen (i3, i5, i7, i9) and AMD Ryzen (5000, 7000 & 9000 series) desktop CPUs with official warranty.",
    symbol: "🔲",
    badge: "CPU"
  },
  {
    id: "graphics-cards-gpu",
    name: "Graphics Cards (NVIDIA RTX & AMD)",
    category: "Graphics Cards (GPU)",
    price: "Ask for price",
    description: "NVIDIA GeForce RTX 4060, 4070, 4080, 4090 and AMD Radeon RX GPUs with Ray Tracing, DLSS 3, and ultra 1440p/4K capabilities.",
    symbol: "▧",
    badge: "GPU"
  },
  {
    id: "motherboards",
    name: "Gaming Motherboards (Intel & AMD)",
    category: "Motherboards",
    price: "Ask for price",
    description: "High-tier ATX, Micro-ATX & Mini-ITX motherboards (B760, Z790, B650, X670) featuring PCIe 5.0, WiFi 6E/7, and premium VRMs.",
    symbol: "🖧",
    badge: "MOTHERBOARD"
  },
  {
    id: "ram-memory",
    name: "RAM / Memory (DDR4 & DDR5 RGB)",
    category: "RAM & Memory",
    price: "Ask for price",
    description: "High-speed 16GB, 32GB & 64GB DDR4 and DDR5 gaming memory kits up to 6000MHz+ with Intel XMP & AMD EXPO profiles.",
    symbol: "▤",
    badge: "RAM"
  },
  {
    id: "storage-ssd",
    name: "Storage (Gen4/Gen5 NVMe SSD & HDD)",
    category: "Storage (SSD/HDD)",
    price: "Ask for price",
    description: "Ultra-fast M.2 NVMe SSDs (500GB, 1TB, 2TB up to 7400MB/s speeds) and high-capacity internal surveillance/desktop hard drives.",
    symbol: "💾",
    badge: "STORAGE"
  },
  {
    id: "power-supply-psu",
    name: "Power Supply Units (SMPS / PSU)",
    category: "Power Supplies (PSU)",
    price: "Ask for price",
    description: "550W, 650W, 750W, 850W, 1000W+ 80 PLUS Bronze & Gold certified, fully modular and semi-modular power supplies with tier-1 protection.",
    symbol: "⚡",
    badge: "POWER"
  },
  {
    id: "cabinets-cases",
    name: "Cabinets & Cases (Gaming Cabinets)",
    category: "Cabinets & Cases",
    price: "Ask for price",
    description: "Panoramic dual-chamber tempered glass cases and high-airflow mesh front cabinets equipped with pre-installed ARGB cooling fans.",
    symbol: "🗄️",
    badge: "CABINET"
  },
  {
    id: "cooling-solutions",
    name: "CPU Cooling (Liquid AIO & Air Coolers)",
    category: "Cooling Solutions",
    price: "Ask for price",
    description: "240mm & 360mm ARGB AIO liquid coolers and high-performance twin-tower air coolers for silent, sub-zero CPU temperatures.",
    symbol: "❄️",
    badge: "COOLING"
  }
];

/* ==============================================================
   STATE MANAGEMENT
   ============================================================== */
let products = [];
let activeCategory = "All";
let searchQuery = "";
let currentSort = "default";

// DOM Elements
const loginOverlay = document.getElementById("loginOverlay");
const loginForm = document.getElementById("loginForm");
const adminPassInput = document.getElementById("adminPass");
const rememberMeCheckbox = document.getElementById("rememberMe");
const adminApp = document.getElementById("adminApp");
const logoutBtn = document.getElementById("logoutBtn");
const changePinBtn = document.getElementById("changePinBtn");

const adminProductList = document.getElementById("adminProductList");
const adminEmptyState = document.getElementById("adminEmptyState");
const adminSearchInput = document.getElementById("adminSearchInput");
const adminCategorySelect = document.getElementById("adminCategorySelect");
const adminSortSelect = document.getElementById("adminSortSelect");
const priceStepInput = document.getElementById("priceStepInput");
const productCountBadge = document.getElementById("productCountBadge");

// Metrics
const metricTotalProducts = document.getElementById("metricTotalProducts");
const metricCategories = document.getElementById("metricCategories");
const metricPricedCount = document.getElementById("metricPricedCount");
const metricQuoteCount = document.getElementById("metricQuoteCount");

// Modals
const productModal = document.getElementById("productModal");
const productForm = document.getElementById("productForm");
const openAddModalBtn = document.getElementById("openAddModalBtn");
const closeProductModal = document.getElementById("closeProductModal");
const cancelProductBtn = document.getElementById("cancelProductBtn");
const modalTitle = document.getElementById("modalTitle");

const bulkPriceModal = document.getElementById("bulkPriceModal");
const openBulkPriceBtn = document.getElementById("openBulkPriceBtn");
const closeBulkModal = document.getElementById("closeBulkModal");
const cancelBulkBtn = document.getElementById("cancelBulkBtn");
const bulkPriceForm = document.getElementById("bulkPriceForm");

const exportModal = document.getElementById("exportModal");
const exportDataBtn = document.getElementById("exportDataBtn");
const closeExportModal = document.getElementById("closeExportModal");
const exportCodeText = document.getElementById("exportCodeText");
const copyJsCodeBtn = document.getElementById("copyJsCodeBtn");
const downloadJsonBtn = document.getElementById("downloadJsonBtn");
const importJsonInput = document.getElementById("importJsonInput");
const resetDefaultsBtn = document.getElementById("resetDefaultsBtn");

const pinModal = document.getElementById("pinModal");
const closePinModal = document.getElementById("closePinModal");
const cancelPinBtn = document.getElementById("cancelPinBtn");
const changePinForm = document.getElementById("changePinForm");

// Form Fields for Live Preview
const editProductId = document.getElementById("editProductId");
const formProdName = document.getElementById("formProdName");
const formProdCategory = document.getElementById("formProdCategory");
const formProdPrice = document.getElementById("formProdPrice");
const formProdBadge = document.getElementById("formProdBadge");
const formProdSymbol = document.getElementById("formProdSymbol");
const formProdDesc = document.getElementById("formProdDesc");
const formProdImageFile = document.getElementById("formProdImageFile");
const imageDropZone = document.getElementById("imageDropZone");
const dropZonePrompt = document.getElementById("dropZonePrompt");
const dropZonePreview = document.getElementById("dropZonePreview");
const dropPreviewImg = document.getElementById("dropPreviewImg");
const changeImageBtn = document.getElementById("changeImageBtn");
const removeImageBtn = document.getElementById("removeImageBtn");

// Live Preview elements
const previewBadge = document.getElementById("previewBadge");
const previewSymbol = document.getElementById("previewSymbol");
const previewCategory = document.getElementById("previewCategory");
const previewTitle = document.getElementById("previewTitle");
const previewDesc = document.getElementById("previewDesc");
const previewPrice = document.getElementById("previewPrice");

/* ==============================================================
   DATA PERSISTENCE HELPERS
   ============================================================== */
function loadProducts() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        // Merge any new default products that are not yet in user's saved list
        const existingIds = new Set(parsed.map(p => p.id));
        const newDefaults = DEFAULT_PRODUCTS.filter(dp => !existingIds.has(dp.id));
        if (newDefaults.length > 0) {
          const merged = [...newDefaults, ...parsed];
          localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
          return merged;
        }
        return parsed;
      }
    }
  } catch (err) {
    console.error("Error reading localStorage:", err);
  }
  // Initialize with default
  localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_PRODUCTS));
  return [...DEFAULT_PRODUCTS];
}

function saveProducts(newProducts) {
  products = newProducts;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
  updateMetrics();
  updateCategoryDropdowns();
  renderAdminProducts();
}

/* ==============================================================
   PRICE UTILITIES (PARSE, INCREASE, DECREASE, FORMAT)
   ============================================================== */

/**
 * Extracts numeric value from a price string like "₹45,000", "45000", "50k", etc.
 * Returns null if not numeric (e.g. "Ask for quote").
 */
function extractNumericPrice(priceStr) {
  if (!priceStr || typeof priceStr !== "string") return null;
  const digits = priceStr.replace(/[^0-9]/g, "");
  if (!digits) return null;
  return parseInt(digits, 10);
}

/**
 * Formats a number to Indian Rupee string: e.g. 45000 -> "₹45,000"
 */
function formatCurrency(amount) {
  return "₹" + amount.toLocaleString("en-IN");
}

/**
 * Adjusts a product's price by delta (+/- amount).
 * If product was currently "Ask for quote", it initializes it at the step amount or ₹1,000.
 */
function adjustProductPrice(productId, delta) {
  const index = products.findIndex(p => p.id === productId);
  if (index === -1) return;

  const product = products[index];
  const currentNum = extractNumericPrice(product.price);

  let newPriceStr;
  if (currentNum === null) {
    // Non-numeric price was present (e.g. "Ask for quote")
    const initialPrice = delta > 0 ? Math.max(1000, delta) : 1000;
    newPriceStr = formatCurrency(initialPrice);
    showToast(`Set initial price for "${product.name}" to ${newPriceStr}`, "success");
  } else {
    const updatedNum = Math.max(0, currentNum + delta);
    newPriceStr = formatCurrency(updatedNum);
    const sign = delta >= 0 ? `+₹${Math.abs(delta).toLocaleString("en-IN")}` : `-₹${Math.abs(delta).toLocaleString("en-IN")}`;
    showToast(`Updated "${product.name}" to ${newPriceStr} (${sign})`, "success");
  }

  products[index].price = newPriceStr;
  saveProducts([...products]);

  // Flash highlight row
  setTimeout(() => {
    const rowEl = document.querySelector(`[data-product-id="${productId}"]`);
    if (rowEl) {
      rowEl.classList.remove("price-updated-flash");
      void rowEl.offsetWidth; // trigger reflow
      rowEl.classList.add("price-updated-flash");
    }
  }, 10);
}

/**
 * Directly set product price (e.g. typed in input field or clicked quick chip)
 */
function setDirectPrice(productId, newPriceStr) {
  const index = products.findIndex(p => p.id === productId);
  if (index === -1) return;
  const cleanPrice = newPriceStr.trim();
  if (!cleanPrice) return;

  products[index].price = cleanPrice;
  saveProducts([...products]);
  showToast(`Updated price to "${cleanPrice}"`, "success");

  setTimeout(() => {
    const rowEl = document.querySelector(`[data-product-id="${productId}"]`);
    if (rowEl) {
      rowEl.classList.remove("price-updated-flash");
      void rowEl.offsetWidth;
      rowEl.classList.add("price-updated-flash");
    }
  }, 10);
}

/* ==============================================================
   METRICS & CATEGORY DROPDOWNS
   ============================================================== */
function updateMetrics() {
  metricTotalProducts.textContent = products.length;

  const uniqueCats = new Set(products.map(p => p.category.trim()).filter(Boolean));
  metricCategories.textContent = uniqueCats.size;

  let pricedCount = 0;
  let quoteCount = 0;

  products.forEach(p => {
    if (extractNumericPrice(p.price) !== null) {
      pricedCount++;
    } else {
      quoteCount++;
    }
  });

  metricPricedCount.textContent = pricedCount;
  metricQuoteCount.textContent = quoteCount;
}

function updateCategoryDropdowns() {
  const uniqueCats = ["All", ...new Set(products.map(p => p.category.trim()).filter(Boolean))];

  // Update adminCategorySelect
  const currentVal = adminCategorySelect.value;
  adminCategorySelect.replaceChildren();
  uniqueCats.forEach(cat => {
    const opt = document.createElement("option");
    opt.value = cat;
    opt.textContent = cat === "All" ? "All Categories" : cat;
    adminCategorySelect.appendChild(opt);
  });
  if (uniqueCats.includes(currentVal)) {
    adminCategorySelect.value = currentVal;
  } else {
    adminCategorySelect.value = "All";
    activeCategory = "All";
  }

  // Update bulkCategory select
  const currentBulkVal = document.getElementById("bulkCategory").value;
  const bulkCategorySelect = document.getElementById("bulkCategory");
  bulkCategorySelect.replaceChildren();
  uniqueCats.forEach(cat => {
    const opt = document.createElement("option");
    opt.value = cat;
    opt.textContent = cat === "All" ? "All Categories (Entire Store)" : cat;
    bulkCategorySelect.appendChild(opt);
  });
  if (uniqueCats.includes(currentBulkVal)) {
    bulkCategorySelect.value = currentBulkVal;
  }
}

/* ==============================================================
   RENDER ADMIN PRODUCT INVENTORY & PRICE STEPPERS
   ============================================================== */
function renderAdminProducts() {
  const query = searchQuery.trim().toLowerCase();
  const currentStep = parseInt(priceStepInput.value, 10) || 500;

  let filtered = products.filter(p => {
    const matchesCat = activeCategory === "All" || p.category === activeCategory;
    const matchesSearch = [p.name, p.category, p.description, p.price].some(val =>
      (val || "").toLowerCase().includes(query)
    );
    return matchesCat && matchesSearch;
  });

  // Sorting
  if (currentSort === "name-asc") {
    filtered.sort((a, b) => a.name.localeCompare(b.name));
  } else if (currentSort === "name-desc") {
    filtered.sort((a, b) => b.name.localeCompare(a.name));
  } else if (currentSort === "price-asc") {
    filtered.sort((a, b) => (extractNumericPrice(a.price) || 0) - (extractNumericPrice(b.price) || 0));
  } else if (currentSort === "price-desc") {
    filtered.sort((a, b) => (extractNumericPrice(b.price) || 0) - (extractNumericPrice(a.price) || 0));
  }

  productCountBadge.textContent = `Showing ${filtered.length} of ${products.length} products`;
  adminProductList.replaceChildren();

  if (filtered.length === 0) {
    adminEmptyState.style.display = "block";
    return;
  }
  adminEmptyState.style.display = "none";

  filtered.forEach(p => {
    const row = document.createElement("article");
    row.className = "admin-product-row";
    row.setAttribute("data-product-id", p.id);

    // 1. Visual Thumbnail
    const thumb = document.createElement("div");
    thumb.className = "row-thumb";
    if (p.symbol && (p.symbol.startsWith("http://") || p.symbol.startsWith("https://") || p.symbol.startsWith("data:") || p.symbol.startsWith("images/") || /\.(jpeg|jpg|png|webp|svg|gif)$/i.test(p.symbol))) {
      const img = document.createElement("img");
      img.src = p.symbol;
      img.alt = p.name;
      img.loading = "lazy";
      thumb.appendChild(img);
    } else {
      thumb.textContent = p.symbol || "📦";
    }

    // 2. Info column
    const info = document.createElement("div");
    info.className = "row-info";

    const badgeCat = document.createElement("div");
    badgeCat.className = "row-badge-cat";

    const catSpan = document.createElement("span");
    catSpan.className = "row-cat";
    catSpan.textContent = p.category;

    badgeCat.appendChild(catSpan);
    if (p.badge) {
      const bSpan = document.createElement("span");
      bSpan.className = "row-badge";
      bSpan.textContent = p.badge;
      badgeCat.appendChild(bSpan);
    }

    const title = document.createElement("h4");
    title.className = "row-name";
    title.textContent = p.name;
    title.title = p.name;

    const desc = document.createElement("p");
    desc.className = "row-desc";
    desc.textContent = p.description || "No specifications entered.";
    desc.title = p.description;

    info.append(badgeCat, title, desc);

    // 3. Price Controller Box (The Core User Feature)
    const priceBox = document.createElement("div");
    priceBox.className = "row-price-controller";

    const stepperMain = document.createElement("div");
    stepperMain.className = "price-stepper-main";

    // Minus Button [- Step]
    const minusBtn = document.createElement("button");
    minusBtn.type = "button";
    minusBtn.className = "btn-step btn-step-minus";
    minusBtn.title = `Decrease price by ₹${currentStep.toLocaleString("en-IN")}`;
    minusBtn.textContent = "−";
    minusBtn.addEventListener("click", () => {
      adjustProductPrice(p.id, -currentStep);
    });

    // Editable Price Input
    const priceInputWrap = document.createElement("div");
    priceInputWrap.className = "price-input-box";
    const priceInput = document.createElement("input");
    priceInput.type = "text";
    priceInput.value = p.price || "";
    priceInput.title = "Directly edit price and press Enter";
    priceInput.setAttribute("aria-label", `Price for ${p.name}`);

    priceInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        setDirectPrice(p.id, priceInput.value);
        priceInput.blur();
      }
    });
    priceInput.addEventListener("blur", () => {
      if (priceInput.value.trim() !== p.price) {
        setDirectPrice(p.id, priceInput.value);
      }
    });

    priceInputWrap.appendChild(priceInput);

    // Plus Button [+ Step]
    const plusBtn = document.createElement("button");
    plusBtn.type = "button";
    plusBtn.className = "btn-step btn-step-plus";
    plusBtn.title = `Increase price by ₹${currentStep.toLocaleString("en-IN")}`;
    plusBtn.textContent = "+";
    plusBtn.addEventListener("click", () => {
      adjustProductPrice(p.id, currentStep);
    });

    stepperMain.append(minusBtn, priceInputWrap, plusBtn);

    // Quick chips under stepper
    const chipsRow = document.createElement("div");
    chipsRow.className = "row-quick-chips";

    const chipSteps = [
      { label: `+₹${currentStep}`, delta: currentStep },
      { label: `+₹1k`, delta: 1000 },
      { label: `+₹5k`, delta: 5000 },
      { label: `-₹${currentStep}`, delta: -currentStep },
    ];

    chipSteps.forEach(cs => {
      const cBtn = document.createElement("button");
      cBtn.type = "button";
      cBtn.className = "chip-stepper-btn";
      cBtn.textContent = cs.label;
      cBtn.addEventListener("click", () => {
        adjustProductPrice(p.id, cs.delta);
      });
      chipsRow.appendChild(cBtn);
    });

    // Quick Quote chip
    const quoteBtn = document.createElement("button");
    quoteBtn.type = "button";
    quoteBtn.className = "chip-stepper-btn chip-quote";
    quoteBtn.textContent = "Quote Only";
    quoteBtn.title = 'Set price to "Ask for quote"';
    quoteBtn.addEventListener("click", () => {
      setDirectPrice(p.id, "Ask for quote");
    });
    chipsRow.appendChild(quoteBtn);

    priceBox.append(stepperMain, chipsRow);

    // 4. Action buttons (Edit full details, Delete, Move)
    const actions = document.createElement("div");
    actions.className = "row-actions";

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "btn-icon";
    editBtn.title = "Edit full details";
    editBtn.textContent = "✏️";
    editBtn.addEventListener("click", () => openEditProductModal(p.id));

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "btn-icon btn-icon-danger";
    deleteBtn.title = "Delete product";
    deleteBtn.textContent = "🗑️";
    deleteBtn.addEventListener("click", () => deleteProduct(p.id));

    actions.append(editBtn, deleteBtn);

    row.append(thumb, info, priceBox, actions);
    adminProductList.appendChild(row);
  });
}

/* ==============================================================
   ADD & EDIT PRODUCT MODAL & DRAG & DROP IMAGE HANDLER
   ============================================================== */

/**
 * Sets current image/symbol state for dropzone and live preview
 */
function setImageState(imgOrSymbol) {
  const val = imgOrSymbol ? imgOrSymbol.trim() : "🖥️";
  formProdSymbol.value = val;

  const isImage = val.startsWith("data:") || val.startsWith("http://") || val.startsWith("https://") || val.startsWith("images/") || /\.(jpeg|jpg|png|webp|svg|gif)$/i.test(val);
  if (isImage) {
    dropPreviewImg.src = val;
    dropZonePrompt.style.display = "none";
    dropZonePreview.style.display = "flex";
  } else {
    dropPreviewImg.src = "";
    dropZonePreview.style.display = "none";
    dropZonePrompt.style.display = "flex";
    if (formProdImageFile) formProdImageFile.value = "";
  }

  updateLivePreview();
}

/**
 * Compresses uploaded image file using Canvas (max 600px, 85% quality)
 * to keep LocalStorage lightweight and fast
 */
function processAndSetImageFile(file) {
  if (!file) return;
  if (!file.type || !file.type.startsWith("image/")) {
    showToast("Please drop or select a valid image file (PNG, JPG, WEBP)", "error");
    return;
  }

  const reader = new FileReader();
  reader.onload = (event) => {
    const img = new Image();
    img.onload = () => {
      const maxDim = 600;
      let width = img.width;
      let height = img.height;

      if (width > maxDim || height > maxDim) {
        if (width > height) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        } else {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }
      }

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, width, height);

      const mime = file.type === "image/png" ? "image/png" : "image/jpeg";
      const compressedDataUrl = canvas.toDataURL(mime, 0.85);

      setImageState(compressedDataUrl);
      showToast("Product image uploaded successfully!", "success");
    };
    img.src = event.target.result;
  };
  reader.readAsDataURL(file);
}

// Drag & Drop event bindings
if (imageDropZone) {
  ["dragenter", "dragover", "dragleave", "drop"].forEach(eventName => {
    imageDropZone.addEventListener(eventName, (e) => {
      e.preventDefault();
      e.stopPropagation();
    }, false);
  });

  ["dragenter", "dragover"].forEach(eventName => {
    imageDropZone.addEventListener(eventName, () => {
      imageDropZone.classList.add("drag-over");
    }, false);
  });

  ["dragleave", "drop"].forEach(eventName => {
    imageDropZone.addEventListener(eventName, () => {
      imageDropZone.classList.remove("drag-over");
    }, false);
  });

  imageDropZone.addEventListener("drop", (e) => {
    const files = e.dataTransfer ? e.dataTransfer.files : null;
    if (files && files.length > 0) {
      processAndSetImageFile(files[0]);
    }
  });

  imageDropZone.addEventListener("click", (e) => {
    if (e.target.closest("#removeImageBtn") || e.target.closest("#changeImageBtn")) return;
    formProdImageFile.click();
  });

  imageDropZone.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      formProdImageFile.click();
    }
  });
}

if (formProdImageFile) {
  formProdImageFile.addEventListener("change", () => {
    if (formProdImageFile.files && formProdImageFile.files.length > 0) {
      processAndSetImageFile(formProdImageFile.files[0]);
    }
  });
}

if (changeImageBtn) {
  changeImageBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    formProdImageFile.click();
  });
}

if (removeImageBtn) {
  removeImageBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    setImageState("🖥️");
    showToast("Product image removed", "info");
  });
}

function updateLivePreview() {
  previewTitle.textContent = formProdName.value.trim() || "Product Title Here";
  previewCategory.textContent = formProdCategory.value.trim() || "Category";
  previewPrice.textContent = formProdPrice.value.trim() || "Ask for quote";
  previewBadge.textContent = formProdBadge.value.trim() || "BADGE";
  previewDesc.textContent = formProdDesc.value.trim() || "Short specifications will appear here on the storefront.";

  const symbolVal = formProdSymbol.value.trim() || "🖥️";
  if (symbolVal.startsWith("http://") || symbolVal.startsWith("https://") || symbolVal.startsWith("data:") || symbolVal.startsWith("images/") || /\.(jpeg|jpg|png|webp|svg|gif)$/i.test(symbolVal)) {
    previewSymbol.innerHTML = `<img src="${symbolVal}" style="max-height:80px;border-radius:8px;">`;
  } else {
    previewSymbol.textContent = symbolVal;
  }
}

function openAddProductModal() {
  modalTitle.textContent = "Add New Product ✦";
  productForm.reset();
  editProductId.value = "";
  formProdPrice.value = "Ask for quote";
  formProdBadge.value = "NEW ARRIVAL";
  setImageState("🖥️");
  productModal.style.display = "flex";
  formProdName.focus();
}

function openEditProductModal(productId) {
  const product = products.find(p => p.id === productId);
  if (!product) return;

  modalTitle.textContent = "Edit Product Details";
  editProductId.value = product.id;
  formProdName.value = product.name || "";
  formProdCategory.value = product.category || "";
  formProdPrice.value = product.price || "";
  formProdBadge.value = product.badge || "";
  formProdDesc.value = product.description || "";

  if (product.symbol) {
    setImageState(product.symbol);
  } else {
    setImageState("🖥️");
  }

  productModal.style.display = "flex";
  formProdName.focus();
}

function closeProductModalHandler() {
  productModal.style.display = "none";
}

// Live preview event listeners
[formProdName, formProdCategory, formProdPrice, formProdBadge, formProdDesc].forEach(input => {
  input.addEventListener("input", updateLivePreview);
});

// Quick price chips inside modal
document.querySelectorAll(".quick-price-chips .chip-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    formProdPrice.value = btn.dataset.setPrice;
    updateLivePreview();
  });
});

// Quick badge chips inside modal
document.querySelectorAll(".quick-badge-chips .chip-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    formProdBadge.value = btn.dataset.setBadge;
    updateLivePreview();
  });
});

// Emoji buttons inside modal
document.querySelectorAll(".emoji-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    setImageState(btn.dataset.emoji);
  });
});

// Product form submit handler (Add / Edit)
productForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const id = editProductId.value.trim();
  const name = formProdName.value.trim();
  const category = formProdCategory.value.trim();
  const price = formProdPrice.value.trim() || "Ask for price";
  const badge = formProdBadge.value.trim() || "FEATURED";
  const symbol = formProdSymbol.value.trim() || "🖥️";
  const description = formProdDesc.value.trim();

  if (!name || !category) {
    showToast("Please provide product name and category", "error");
    return;
  }

  if (id) {
    // Edit existing product
    const index = products.findIndex(p => p.id === id);
    if (index !== -1) {
      products[index] = {
        ...products[index],
        name,
        category,
        price,
        badge,
        symbol,
        description
      };
      saveProducts([...products]);
      showToast(`Updated product "${name}"`, "success");
    }
  } else {
    // Add new product
    const newId = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") + "-" + Date.now().toString(36).slice(-4);
    const newProduct = {
      id: newId,
      name,
      category,
      price,
      description,
      symbol,
      badge
    };
    // Prepend to top of list for instant visibility
    saveProducts([newProduct, ...products]);
    showToast(`Added new product "${name}"!`, "success");
  }

  closeProductModalHandler();
});

function deleteProduct(productId) {
  const product = products.find(p => p.id === productId);
  if (!product) return;

  const confirmed = confirm(`Are you sure you want to delete "${product.name}"?\n\nThis will remove it from the storefront catalogue.`);
  if (!confirmed) return;

  const updated = products.filter(p => p.id !== productId);
  saveProducts(updated);
  showToast(`Deleted "${product.name}"`, "success");
}

/* ==============================================================
   BULK PRICE MODIFIER
   ============================================================== */
function openBulkModal() {
  updateBulkImpact();
  bulkPriceModal.style.display = "flex";
}

function closeBulkModalHandler() {
  bulkPriceModal.style.display = "none";
}

function updateBulkImpact() {
  const targetCat = document.getElementById("bulkCategory").value;
  const skipQuote = document.getElementById("bulkSkipQuote").checked;
  const impactEl = document.getElementById("bulkImpactCount");

  const matching = products.filter(p => {
    const catMatch = targetCat === "All" || p.category === targetCat;
    if (!catMatch) return false;
    if (skipQuote && extractNumericPrice(p.price) === null) return false;
    return true;
  });

  impactEl.textContent = `${matching.length} products will be updated`;
}

document.getElementById("bulkCategory").addEventListener("change", updateBulkImpact);
document.getElementById("bulkSkipQuote").addEventListener("change", updateBulkImpact);

// Quick bulk chips
document.querySelectorAll(".quick-bulk-chips .chip-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.getElementById("bulkValue").value = btn.dataset.bulkVal;
  });
});

document.getElementById("bulkType").addEventListener("change", (e) => {
  document.getElementById("bulkAffix").textContent = e.target.value === "percent" ? "%" : "₹";
});

bulkPriceForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const targetCat = document.getElementById("bulkCategory").value;
  const action = document.getElementById("bulkAction").value; // "increase" | "decrease"
  const type = document.getElementById("bulkType").value; // "fixed" | "percent"
  const val = parseFloat(document.getElementById("bulkValue").value);
  const skipQuote = document.getElementById("bulkSkipQuote").checked;

  if (isNaN(val) || val <= 0) {
    showToast("Please enter a valid amount or percentage", "error");
    return;
  }

  let count = 0;
  const updated = products.map(p => {
    const catMatch = targetCat === "All" || p.category === targetCat;
    if (!catMatch) return p;

    const currentNum = extractNumericPrice(p.price);
    if (currentNum === null) {
      if (skipQuote) return p;
      // non-numeric: set initial
      const newPrice = action === "increase" ? formatCurrency(Math.round(val)) : "₹0";
      count++;
      return { ...p, price: newPrice };
    }

    let delta = 0;
    if (type === "fixed") {
      delta = action === "increase" ? val : -val;
    } else {
      // Percentage
      delta = (currentNum * (val / 100)) * (action === "increase" ? 1 : -1);
      delta = Math.round(delta / 50) * 50; // round to nearest ₹50 for clean prices
    }

    const finalNum = Math.max(0, Math.round(currentNum + delta));
    count++;
    return { ...p, price: formatCurrency(finalNum) };
  });

  saveProducts(updated);
  closeBulkModalHandler();
  showToast(`Bulk updated ${count} products (${action === "increase" ? "+" : "-"}${val}${type === "percent" ? "%" : "₹"})`, "success");
});

/* ==============================================================
   EXPORT & BACKUP SYSTEM
   ============================================================== */
function generateJsCatalogueCode() {
  const formatted = JSON.stringify(products, null, 2);
  return `/* ==============================================================
   PC BUILDS & PC COMPONENTS CATALOGUE DATA
   Updated via Nicks Computers Admin Panel on ${new Date().toLocaleDateString("en-IN")}
   ============================================================== */
const products = ${formatted};
`;
}

function openExportModalHandler() {
  exportCodeText.value = generateJsCatalogueCode();
  exportModal.style.display = "flex";
}

function closeExportModalHandler() {
  exportModal.style.display = "none";
}

copyJsCodeBtn.addEventListener("click", () => {
  navigator.clipboard.writeText(exportCodeText.value).then(() => {
    showToast("JavaScript catalogue code copied to clipboard!", "success");
  }).catch(() => {
    exportCodeText.select();
    document.execCommand("copy");
    showToast("Code copied to clipboard!", "success");
  });
});

downloadJsonBtn.addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(products, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `nicks-computers-catalogue-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
  showToast("Downloaded backup JSON file", "success");
});

importJsonInput.addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (evt) => {
    try {
      const parsed = JSON.parse(evt.target.result);
      if (Array.isArray(parsed) && parsed.length > 0) {
        saveProducts(parsed);
        exportCodeText.value = generateJsCatalogueCode();
        showToast(`Successfully imported ${parsed.length} products!`, "success");
      } else {
        showToast("Invalid JSON file format", "error");
      }
    } catch (err) {
      showToast("Error parsing JSON file", "error");
    }
  };
  reader.readAsText(file);
});

resetDefaultsBtn.addEventListener("click", () => {
  const confirmed = confirm("Are you sure you want to reset the store to the default 12 products?\n\nAny custom products or price changes will be restored to defaults.");
  if (confirmed) {
    saveProducts([...DEFAULT_PRODUCTS]);
    showToast("Restored default store catalogue", "success");
  }
});

/* ==============================================================
   ADMIN AUTHENTICATION & PIN MANAGEMENT
   ============================================================== */
function checkAuth() {
  const isAuth = sessionStorage.getItem(AUTH_STORAGE_KEY) === "true" || localStorage.getItem(AUTH_STORAGE_KEY) === "true";
  if (isAuth) {
    loginOverlay.style.display = "none";
    adminApp.style.display = "block";
  } else {
    loginOverlay.style.display = "flex";
    adminApp.style.display = "none";
  }
}

loginForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const enteredPass = adminPassInput.value.trim();
  const storedPass = localStorage.getItem(PIN_STORAGE_KEY) || DEFAULT_PIN;

  if (enteredPass === storedPass) {
    if (rememberMeCheckbox.checked) {
      localStorage.setItem(AUTH_STORAGE_KEY, "true");
    } else {
      sessionStorage.setItem(AUTH_STORAGE_KEY, "true");
    }
    loginOverlay.style.display = "none";
    adminApp.style.display = "block";
    adminPassInput.value = "";
    showToast("Welcome to Nicks Computers Admin Panel!", "success");
  } else {
    showToast("Incorrect password. Please try again.", "error");
    adminPassInput.select();
  }
});

document.getElementById("togglePassBtn").addEventListener("click", () => {
  const type = adminPassInput.type === "password" ? "text" : "password";
  adminPassInput.type = type;
});

logoutBtn.addEventListener("click", () => {
  sessionStorage.removeItem(AUTH_STORAGE_KEY);
  localStorage.removeItem(AUTH_STORAGE_KEY);
  adminApp.style.display = "none";
  loginOverlay.style.display = "flex";
  showToast("Logged out successfully.", "success");
});

// Change PIN modal
changePinBtn.addEventListener("click", () => {
  changePinForm.reset();
  pinModal.style.display = "flex";
});

closePinModal.addEventListener("click", () => pinModal.style.display = "none");
cancelPinBtn.addEventListener("click", () => pinModal.style.display = "none");

changePinForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const currentPin = document.getElementById("currentPinInput").value.trim();
  const newPin = document.getElementById("newPinInput").value.trim();
  const confirmPin = document.getElementById("confirmPinInput").value.trim();
  const storedPin = localStorage.getItem(PIN_STORAGE_KEY) || DEFAULT_PIN;

  if (currentPin !== storedPin) {
    showToast("Current password does not match.", "error");
    return;
  }

  if (newPin !== confirmPin) {
    showToast("New passwords do not match.", "error");
    return;
  }

  localStorage.setItem(PIN_STORAGE_KEY, newPin);
  pinModal.style.display = "none";
  showToast("Admin password updated successfully!", "success");
});

/* ==============================================================
   TOAST NOTIFICATION HELPER
   ============================================================== */
function showToast(message, type = "info") {
  const container = document.getElementById("toastContainer");
  const toast = document.createElement("div");
  toast.className = `toast toast-${type}`;

  const icon = type === "success" ? "✓" : (type === "error" ? "✕" : "ℹ");
  toast.innerHTML = `<span style="font-weight:bold;color:${type === "success" ? "#10b981" : "#ef4444"}">${icon}</span> <span>${message}</span>`;

  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateY(10px)";
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

/* ==============================================================
   SEARCH, FILTER, SORT LISTENERS
   ============================================================== */
adminSearchInput.addEventListener("input", (e) => {
  searchQuery = e.target.value;
  renderAdminProducts();
});

adminCategorySelect.addEventListener("change", (e) => {
  activeCategory = e.target.value;
  renderAdminProducts();
});

adminSortSelect.addEventListener("change", (e) => {
  currentSort = e.target.value;
  renderAdminProducts();
});

priceStepInput.addEventListener("change", () => {
  renderAdminProducts();
});

// Modal open/close listeners
openAddModalBtn.addEventListener("click", openAddProductModal);
closeProductModal.addEventListener("click", closeProductModalHandler);
cancelProductBtn.addEventListener("click", closeProductModalHandler);

openBulkPriceBtn.addEventListener("click", openBulkModal);
closeBulkModal.addEventListener("click", closeBulkModalHandler);
cancelBulkBtn.addEventListener("click", closeBulkModalHandler);

exportDataBtn.addEventListener("click", openExportModalHandler);
closeExportModal.addEventListener("click", closeExportModalHandler);

// Close modals when clicking backdrop
[productModal, bulkPriceModal, exportModal, pinModal].forEach(modal => {
  modal.addEventListener("click", (e) => {
    if (e.target === modal) {
      modal.style.display = "none";
    }
  });
});

// Listen to storage events from other tabs
window.addEventListener("storage", (e) => {
  if (e.key === STORAGE_KEY) {
    products = loadProducts();
    updateMetrics();
    updateCategoryDropdowns();
    renderAdminProducts();
  }
});

/* ==============================================================
   INITIALIZATION
   ============================================================== */
checkAuth();
products = loadProducts();
updateMetrics();
updateCategoryDropdowns();
renderAdminProducts();
