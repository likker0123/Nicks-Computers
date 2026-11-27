/* ==============================================================
   NICKS COMPUTERS - CLIENT SCRIPT
   Specializing in Custom PC Builds & All PC Components
   Direct WhatsApp & Email Enquiry System
   ============================================================== */

/* ==============================================================
   STORE CONTACT CONFIGURATION
   ============================================================== */
const WHATSAPP_NUMBER = "917982179684";
const STORE_EMAIL = "singhayush5304@gmail.com";

/* ==============================================================
   PC BUILDS & PC COMPONENTS CATALOGUE DATA (WITH ADMIN SYNC)
   ============================================================== */
const STORAGE_KEY = "nicks_computers_products";

const DEFAULT_PRODUCTS = [
  // --- PC BUILDS ---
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

  // --- PC COMPONENTS ---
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

function loadCatalogue() {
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
    console.warn("Could not read catalogue from localStorage:", err);
  }
  // Initialize default catalogue in localStorage if not set
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_PRODUCTS));
  } catch (e) {}
  return [...DEFAULT_PRODUCTS];
}

let products = loadCatalogue();
let categories = ["All", ...new Set(products.map(p => p.category))];
let activeCategory = "All";

/* ==============================================================
   DOM ELEMENTS
   ============================================================== */
const productGrid = document.getElementById("productGrid");
const searchInput = document.getElementById("searchInput");
const categoryFilters = document.getElementById("categoryFilters");
const emptyState = document.getElementById("emptyState");

/* ==============================================================
   WHATSAPP URL BUILDER
   ============================================================== */
function whatsappUrl(message) {
  const digits = WHATSAPP_NUMBER.replace(/\D/g, "");
  if (!digits) {
    return `https://wa.me/?text=${encodeURIComponent(message)}`;
  }
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

/* ==============================================================
   RENDER CATEGORY FILTERS
   ============================================================== */
function renderFilters() {
  categoryFilters.replaceChildren();
  categories.forEach(category => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `filter-button${category === activeCategory ? " active" : ""}`;
    button.textContent = category;
    button.setAttribute("aria-pressed", String(category === activeCategory));
    button.addEventListener("click", () => {
      activeCategory = category;
      renderFilters();
      renderProducts();
    });
    categoryFilters.appendChild(button);
  });
}

/* ==============================================================
   RENDER PRODUCTS & PC COMPONENTS (WITH ENQUIRE BUTTON UNDER EACH)
   ============================================================== */
function renderProducts() {
  const query = searchInput.value.trim().toLowerCase();
  const filtered = products.filter(product => {
    const matchesCategory = activeCategory === "All" || product.category === activeCategory;
    const matchesSearch = [product.name, product.category, product.description].some(value =>
      value.toLowerCase().includes(query)
    );
    return matchesCategory && matchesSearch;
  });

  productGrid.replaceChildren();
  emptyState.hidden = filtered.length > 0;

  filtered.forEach(product => {
    const card = document.createElement("article");
    card.className = "product-card";

    // Visual thumbnail
    const visual = document.createElement("div");
    visual.className = "product-visual";

    const badge = document.createElement("span");
    badge.className = "product-badge";
    badge.textContent = product.badge;

    const symbol = document.createElement("span");
    symbol.className = "product-symbol";
    symbol.setAttribute("aria-hidden", "true");
    if (product.symbol && (product.symbol.startsWith("http://") || product.symbol.startsWith("https://") || product.symbol.startsWith("data:") || product.symbol.startsWith("images/") || /\.(jpeg|jpg|png|webp|svg|gif)$/i.test(product.symbol))) {
      const img = document.createElement("img");
      img.src = product.symbol;
      img.alt = product.name;
      img.style.maxHeight = "95px";
      img.style.maxWidth = "95px";
      img.style.objectFit = "contain";
      symbol.appendChild(img);
    } else {
      symbol.textContent = product.symbol || "🖥️";
    }

    visual.append(badge, symbol);

    // Product information
    const info = document.createElement("div");
    info.className = "product-info";

    const category = document.createElement("div");
    category.className = "product-category";
    category.textContent = product.category;

    const title = document.createElement("h3");
    title.textContent = product.name;

    const description = document.createElement("p");
    description.textContent = product.description;

    // Bottom container with Price & Direct Enquire Button
    const bottom = document.createElement("div");
    bottom.className = "product-bottom";

    const price = document.createElement("span");
    price.className = "product-price";
    price.textContent = product.price;

    // Pre-filled WhatsApp enquiry message with live price info
    const priceText = (product.price && product.price !== "Ask for quote" && product.price !== "Ask for price")
      ? ` (Price: ${product.price})`
      : "";
    const enquiryMsg = `Hi Nicks Computers! I'm interested in: ${product.name} [${product.category}]${priceText}. Please share current availability and specifications.`;

    const enquiryBtn = document.createElement("a");
    enquiryBtn.className = "enquire-button";
    enquiryBtn.href = whatsappUrl(enquiryMsg);
    enquiryBtn.target = "_blank";
    enquiryBtn.rel = "noopener noreferrer";
    enquiryBtn.innerHTML = `✆ Enquire ↗`;
    enquiryBtn.setAttribute("aria-label", `Enquire about ${product.name} on WhatsApp`);

    bottom.append(price, enquiryBtn);
    info.append(category, title, description, bottom);
    card.append(visual, info);
    productGrid.appendChild(card);
  });
}

searchInput.addEventListener("input", renderProducts);

/* ==============================================================
   GENERAL SITE & NAVIGATION SETUP
   ============================================================== */
const generalMessage = "Hi Nicks Computers! I'd like to enquire about your PC builds and computer components. Please help me with current prices and options.";

const contactWhatsAppBtn = document.getElementById("contactWhatsApp");
const floatingWhatsAppBtn = document.getElementById("floatingWhatsApp");
const contactEmailBtn = document.getElementById("contactEmail");

if (contactWhatsAppBtn) contactWhatsAppBtn.href = whatsappUrl(generalMessage);
if (floatingWhatsAppBtn) floatingWhatsAppBtn.href = whatsappUrl(generalMessage);

if (contactEmailBtn) {
  contactEmailBtn.href = `mailto:${STORE_EMAIL}?subject=${encodeURIComponent("Enquiry - Nicks Computers")}&body=${encodeURIComponent(generalMessage)}`;
}

const yearEl = document.getElementById("year");
if (yearEl) yearEl.textContent = new Date().getFullYear();

// Mobile Navigation Toggle
const menuToggle = document.getElementById("menuToggle");
const mainNav = document.getElementById("mainNav");

if (menuToggle && mainNav) {
  menuToggle.addEventListener("click", () => {
    const isOpen = mainNav.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
  });

  mainNav.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
      mainNav.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
    });
  });
}

/* ==============================================================
   LIVE STOREFRONT SYNC WITH ADMIN PANEL
   ============================================================== */
function refreshStore() {
  products = loadCatalogue();
  categories = ["All", ...new Set(products.map(p => p.category))];
  if (!categories.includes(activeCategory)) {
    activeCategory = "All";
  }
  renderFilters();
  renderProducts();
}

// Automatically sync when changes happen in Admin Panel (even in another tab)
window.addEventListener("storage", (e) => {
  if (e.key === STORAGE_KEY) {
    refreshStore();
  }
});

// Admin Shortcut: Press Alt + A (or Ctrl + Shift + A) to quickly open the Admin Dashboard
window.addEventListener("keydown", (e) => {
  if ((e.altKey && e.key.toLowerCase() === "a") || (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === "a")) {
    window.location.href = "admin.html";
  }
});

/* ==============================================================
   INITIALIZE
   ============================================================== */
renderFilters();
renderProducts();
