/* ==============================================================
   NICKS COMPUTERS - UNIFIED CATALOGUE, SERVICES & PC BUILDER DATA
   Shared across Storefront (index.html), Custom PC Builder (pc-builder.html),
   Calculators (tools.html), and Admin Dashboard (admin.html).
   ============================================================== */

window.NICKS_CONFIG = {
  storeName: "NICKS COMPUTERS",
  whatsappNumber: "917982179684",
  phoneDisplay: "+91 7982179684",
  email: "singhayush5304@gmail.com",
  address: "Nicks Computers Studio & Hub, New Delhi · Pan-India Shipping",
  hours: "Mon–Sat · 10:00 AM – 8:00 PM IST",
  // Public Razorpay Key ID ONLY (e.g. "rzp_test_..." or "rzp_live_...").
  // NEVER paste your Razorpay Key Secret here — put Key Secret in Netlify Env Variables!
  razorpayKeyId: "rzp_live_TmCdDrVkr3iZWV",
  // Google OAuth 2.0 Web Client ID (e.g. "123456789-xxx.apps.googleusercontent.com")
  // Get one from Google Cloud Console > APIs & Services > Credentials.
  googleClientId: "",
  storageKey: "nicks_computers_products_v4",
  servicesStorageKey: "nicks_computers_services_v1",
  categoriesStorageKey: "nicks_computers_categories_v1",
  cartStorageKey: "nicks_computers_cart",
  wishlistStorageKey: "nicks_computers_wishlist",
  compareStorageKey: "nicks_computers_compare",
  cookieStorageKey: "nicks_computers_cookie_consent"
};

window.NICKS_CATEGORIES = [
  { id: "cpu", tag: "CPU DEALS", title: "Processors", subtitle: "Intel Core & AMD Ryzen", icon: "memory", image: "assets/cat-cpu.jpg" },
  { id: "gpu", tag: "GPU DEALS", title: "Graphics Cards", subtitle: "NVIDIA RTX & Radeon RX", icon: "developer_board", image: "assets/cat-gpu.jpg" },
  { id: "motherboard", tag: "MOTHERBOARDS", title: "Motherboards", subtitle: "AM5, AM4 & LGA 1700/1851", icon: "grid_view", image: "assets/cat-mobo.jpg" },
  { id: "ram", tag: "RAM DEALS", title: "Memory (RAM)", subtitle: "DDR4 & DDR5 RGB Kits", icon: "view_module", image: "assets/cat-ram.jpg" },
  { id: "storage", tag: "STORAGE", title: "SSD & HDD", subtitle: "Gen4 & Gen5 NVMe M.2", icon: "hard_drive", image: "assets/cat-storage.jpg" },
  { id: "psu", tag: "PSU DEALS", title: "Power Supplies", subtitle: "80+ Bronze & Gold Modular", icon: "bolt", image: "assets/cat-psu.jpg" },
  { id: "cabinet", tag: "CABINETS", title: "Gaming Cabinets", subtitle: "Panoramic Glass & Airflow", icon: "desktop_windows", image: "assets/cat-cabinet.jpg" },
  { id: "cooling", tag: "COOLING", title: "CPU Coolers", subtitle: "240/360mm AIO & Air Towers", icon: "ac_unit", image: "assets/cat-cooling.jpg" },
  { id: "prebuilts", tag: "PREBUILT PCS", title: "Prebuilt PCs", subtitle: "Plug & Play Gaming Rigs", icon: "computer", image: "assets/hero-pc-1.jpg" },
  { id: "laptop", tag: "LAPTOPS", title: "Laptops", subtitle: "Gaming & Creator Workstations", icon: "laptop_mac", image: "assets/cat-laptop.jpg" },
  { id: "monitor", tag: "MONITORS", title: "Gaming Monitors", subtitle: "165Hz–360Hz IPS & OLED", icon: "monitor", image: "assets/cat-monitor.jpg" },
  { id: "keyboard", tag: "KEYBOARDS", title: "Keyboards", subtitle: "Hot-Swap Mechanical & Hall Effect", icon: "keyboard", image: "assets/cat-keyboard.jpg" },
  { id: "mouse", tag: "MICE", title: "Gaming Mice", subtitle: "Ultralight Wireless & Wired", icon: "mouse", image: "assets/cat-mouse.jpg" },
  { id: "case-fan", tag: "FANS", title: "Case Fans", subtitle: "ARGB High-Airflow Kits", icon: "mode_fan", image: "assets/cat-fans.jpg" },
  { id: "gpu-sag-bracket", tag: "BRACKETS", title: "GPU Brackets", subtitle: "Support Your Heavy GPU", icon: "construction", image: "assets/cat-bracket.jpg" },
  { id: "cables", tag: "CABLES", title: "Sleeved Cables", subtitle: "12VHPWR & Custom Extensions", icon: "cable", image: "assets/cat-cables.jpg" },
  { id: "pre-owned", tag: "USED STORE", title: "Certified Used", subtitle: "21-Point Tested & Warrantied", icon: "storefront", image: "assets/cat-used.jpg" }
];

window.NICKS_DEFAULT_PRODUCTS = [];

window.NICKS_SERVICES = [
  {
    id: "srv-assembly",
    title: "PROFESSIONAL PC ASSEMBLY SERVICE",
    desc: "Clean cable management, BIOS update, XMP/EXPO tuning & thermal stress test by certified builders.",
    price: "₹2,499",
    duration: "60 MINS",
    image: "assets/service-assembly.jpg"
  },
  {
    id: "srv-home-setup",
    title: "PC ASSEMBLY & SETUP AT YOUR HOME",
    desc: "Doorstep assembly, Windows & drivers setup, monitor calibration and full desk cable management.",
    price: "₹4,999",
    duration: "90 MINS",
    image: "assets/service-diag.jpg"
  },
  {
    id: "srv-diagnosis",
    title: "PC DIAGNOSIS AT YOUR HOME",
    desc: "Complete hardware troubleshooting, boot failure check, thermal diagnostics & component testing.",
    price: "₹1,499",
    duration: "60 MINS",
    image: "assets/service-clean.jpg"
  },
  {
    id: "srv-gpu-repaste",
    title: "GPU DEEP CLEANING & REPASTING",
    desc: "Premium Kryonaut / PTM7950 thermal pad & paste upgrade to drop GPU hotspot temps up to 15°C.",
    price: "₹1,999",
    duration: "45 MINS",
    image: "assets/gpu-2.jpg"
  },
  {
    id: "srv-deep-clean",
    title: "FULL PC DEEP CLEANING SERVICE",
    desc: "ESD-safe dust extraction, radiator flush, fan bearing check & fresh CPU thermal paste application.",
    price: "₹1,299",
    duration: "60 MINS",
    image: "assets/hero-builder-3.jpg"
  }
];

window.NICKS_REVIEWS = [
  {
    initials: "SM",
    name: "Saurav Mishra",
    source: "GOOGLE | VERIFIED_SOURCE",
    quote: "Sharing my personal experience. I was following Nicks Computers for a custom RTX rig deal. Their team was super helpful, sent real photos & stress test videos before shipping at a very competitive price."
  },
  {
    initials: "MV",
    name: "Mani Vignesh",
    source: "GOOGLE | VERIFIED_SOURCE",
    quote: "10/10. My priority was getting parts from a trustable source who can help if anything goes wrong. Their staff is easily reachable on WhatsApp and verifies every component before dispatch."
  },
  {
    initials: "AK",
    name: "Anant Kapoor",
    source: "GOOGLE | VERIFIED_SOURCE",
    quote: "Booked a custom workstation & home setup with Nicks Computers. Cable management was immaculate, BIOS XMP was pre-configured, and thermals stay cool under 4K rendering."
  },
  {
    initials: "RV",
    name: "Rohan Verma",
    source: "GOOGLE | VERIFIED_SOURCE",
    quote: "Bought a Ryzen 7 7800X3D + B650 Tomahawk combo. Got genuine sealed boxes with GST invoice and super fast delivery. Best custom PC builder experience!"
  }
];

window.NICKS_CERTIFICATIONS = [
  { icon: "biotech", title: "24-HOUR STRESS TEST", desc: "OCCT, FurMark & Cinebench thermal + stability burn-in on every system." },
  { icon: "cleaning_services", title: "DEEP CLEANING", desc: "Ultrasonic & ESD-safe detailing with fresh thermal paste & pads." },
  { icon: "verified", title: "TESTED WARRANTY", desc: "Up to 1 Year replacement warranty on certified used parts, up to 10 years on new." },
  { icon: "memory", title: "COMPONENT VERIFIED", desc: "GPU-Z, CrystalDiskInfo & memory health validated with zero bad sectors." },
  { icon: "security", title: "SECURE DATA WIPE", desc: "DOD-grade SSD/HDD sanitization and clean OS/driver readiness." },
  { icon: "system_update_alt", title: "FIRMWARE UPDATED", desc: "Latest stable motherboard BIOS & VBIOS flashed before dispatch." },
  { icon: "thermostat", title: "THERMAL OPTIMIZED", desc: "Custom fan curves & undervolt profiles tuned for quiet performance." },
  { icon: "inventory_2", title: "ESD-SAFE PACKAGING", desc: "Expanding foam GPU internal bracing & shock-proof courier boxing." }
];

window.NICKS_FLASH_DEALS = [];

window.NICKS_QUALITY_CHECKS = [
  "Physical PCB & Solder Joint Visual Inspection",
  "GPU-Z Core, Memory & VBIOS Authenticity Check",
  "30-Minute FurMark Thermal & Hotspot Stress Test",
  "OCCT Power Supply & Transient Spike Load Test",
  "Cinebench R23 Multi-Core CPU Stability Burn-In",
  "MemTest86 RAM Error-Free Dual-Channel Pass",
  "CrystalDiskInfo SMART & NVMe Health Verification",
  "Bad-Sector Full Surface Scan (SSDs & HDDs)",
  "PCIe Slot & All Display Output Ports (HDMI/DP) Test",
  "USB, Audio, Ethernet & Wi-Fi/BT Port Validation",
  "VRM & MOSFET Thermal Camera Load Inspection",
  "Ultrasonic & ESD-Safe Dust Deep Cleaning",
  "Fresh Thermal Paste (Kryonaut / PTM7950) Application",
  "Replacement of Worn Thermal Pads (VRAM & VRM)",
  "Fan Bearing Noise, RPM Curve & PWM Control Check",
  "Motherboard BIOS Update & XMP/EXPO Profile Validation",
  "Coil Whine & Acoustic Decibel Bench Test",
  "DOD-Grade Secure Data Wipe on All Storage Drives",
  "Power Cable & Modular Pin Continuity Check",
  "24-Hour Continuous Real-World Gaming Burn-In",
  "ESD-Safe Anti-Static & Foam-Braced Final Packaging"
];

/* Helpers for loading & syncing products across pages */
window.nicksLoadProducts = function () {
  try {
    const raw = localStorage.getItem(window.NICKS_CONFIG.storageKey);
    if (raw !== null) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    }
    // Clear legacy product caches once when initializing clean v4 catalog
    ["nicks_computers_products", "nicks_computers_products_v2", "nicks_computers_products_v3",
     window.NICKS_CONFIG.cartStorageKey, window.NICKS_CONFIG.wishlistStorageKey, window.NICKS_CONFIG.compareStorageKey]
      .forEach(k => localStorage.removeItem(k));
  } catch (e) {
    console.warn("Catalogue load fallback:", e);
  }
  try {
    localStorage.setItem(window.NICKS_CONFIG.storageKey, JSON.stringify(window.NICKS_DEFAULT_PRODUCTS));
  } catch (e) {}
  return [...window.NICKS_DEFAULT_PRODUCTS];
};

window.nicksLoadServices = function () {
  try {
    const raw = localStorage.getItem(window.NICKS_CONFIG.servicesStorageKey);
    if (raw !== null) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    }
  } catch (e) {
    console.warn("Services load fallback:", e);
  }
  try {
    localStorage.setItem(window.NICKS_CONFIG.servicesStorageKey, JSON.stringify(window.NICKS_SERVICES));
  } catch (e) {}
  return [...window.NICKS_SERVICES];
};

window.nicksLoadCategories = function () {
  const defaults = window.NICKS_CATEGORIES || [];
  try {
    const raw = localStorage.getItem(window.NICKS_CONFIG.categoriesStorageKey);
    if (raw !== null) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length) {
        const byId = new Map(parsed.map(c => [c.id, c]));
        return defaults.map(def => {
          const ov = byId.get(def.id);
          return ov ? { ...def, ...ov } : { ...def };
        });
      }
    }
  } catch (e) {
    console.warn("Categories load fallback:", e);
  }
  return defaults.map(c => ({ ...c }));
};

window.nicksParsePrice = function (priceStr) {
  if (!priceStr || typeof priceStr !== "string") return 0;
  const digits = priceStr.replace(/[^0-9]/g, "");
  return digits ? parseInt(digits, 10) : 0;
};

window.nicksFormatINR = function (num) {
  return "₹" + Math.max(0, Math.round(num)).toLocaleString("en-IN");
};

window.nicksWhatsappUrl = function (message) {
  const digits = window.NICKS_CONFIG.whatsappNumber.replace(/\D/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
};
