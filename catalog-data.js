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
  storageKey: "nicks_computers_products_v3",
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

window.NICKS_DEFAULT_PRODUCTS = [
  // ================= PREBUILT PCS =================
  {
    id: "prebuilt-rtx-4060-ryzen5",
    name: "Nicks Phantom Gaming PC | Ryzen 5 7600 | RTX 4060 8GB | 16GB DDR5 | 1TB NVMe",
    category: "Prebuilts",
    categoryKey: "prebuilts",
    brand: "Nicks Custom",
    mrp: "₹92,000",
    price: "₹78,999",
    stock: "LOW STOCK",
    badge: "LOW STOCK",
    symbol: "assets/hero-pc-1.jpg",
    sections: ["trending", "prebuilt"],
    description: "Plug & Play 1080p/1440p esports & AAA gaming desktop with 3-Year component warranty and full 24-hour stress test."
  },
  {
    id: "prebuilt-rtx-4070-super-i7",
    name: "Nicks Apex 1440p Rig | Intel Core i7-14700K | RTX 4070 Super 12GB | 32GB DDR5 | 1TB Gen4",
    category: "Prebuilts",
    categoryKey: "prebuilts",
    brand: "Nicks Custom",
    mrp: "₹1,64,999",
    price: "₹1,42,500",
    stock: "IN STOCK",
    badge: "READY TO SHIP",
    symbol: "assets/pc-tower-2.jpg",
    sections: ["trending", "prebuilt"],
    description: "240mm Liquid AIO cooled powerhouse engineered for high-FPS 1440p gaming, streaming, and 4K editing."
  },
  {
    id: "prebuilt-budget-1660-ryzen",
    name: "Nicks Starter Esports PC | Ryzen 5 5500 | GTX 1660 Super 6GB | 16GB DDR4 | 512GB NVMe",
    category: "Prebuilts",
    categoryKey: "prebuilts",
    brand: "Nicks Custom",
    mrp: "₹52,000",
    price: "₹41,999",
    stock: "LOW STOCK",
    badge: "LOW STOCK",
    symbol: "assets/cat-cabinet.jpg",
    sections: ["prebuilt"],
    description: "Value-packed gaming & productivity desktop ready for Valorant, GTA V, CS2, and everyday multitasking."
  },
  {
    id: "prebuilt-creator-4080-super",
    name: "Nicks Titan 4K Workstation | Ryzen 9 9900X | RTX 4080 Super 16GB | 64GB DDR5 | 2TB Gen4",
    category: "Prebuilts",
    categoryKey: "prebuilts",
    brand: "Nicks Custom",
    mrp: "₹2,65,000",
    price: "₹2,34,999",
    stock: "IN STOCK",
    badge: "WORKSTATION",
    symbol: "assets/hero-builder-3.jpg",
    sections: ["prebuilt"],
    description: "Flagship 3D rendering, Blender, Unreal Engine, and 4K Ultra gaming build with 1000W 80+ Gold PSU."
  },

  // ================= PROCESSORS (CPU) =================
  {
    id: "cpu-ryzen-9-9950x",
    name: "AMD Ryzen 9 9950X Processor | 16-Core 32-Thread Flagship AM5 CPU",
    category: "Processors (CPU)",
    categoryKey: "cpu",
    brand: "AMD",
    mrp: "₹79,990",
    price: "₹57,499",
    stock: "IN STOCK",
    badge: "CPU",
    symbol: "assets/cat-cpu.jpg",
    sections: ["trending"],
    builderPart: "cpu",
    socket: "AM5",
    ramSupport: "DDR5",
    tdp: 170,
    hasIgpu: true,
    perfScore: 98,
    description: "Zen 5 16-Core flagship desktop processor up to 5.7GHz boost clock for extreme gaming and heavy workstation loads."
  },
  {
    id: "cpu-ryzen-7-7800x3d",
    name: "AMD Ryzen 7 7800X3D Gaming Processor | 8-Core 3D V-Cache AM5 CPU",
    category: "Processors (CPU)",
    categoryKey: "cpu",
    brand: "AMD",
    mrp: "₹48,999",
    price: "₹38,999",
    stock: "LOW STOCK",
    badge: "LOW STOCK",
    symbol: "assets/cat-cpu.jpg",
    sections: ["trending"],
    builderPart: "cpu",
    socket: "AM5",
    ramSupport: "DDR5",
    tdp: 120,
    hasIgpu: true,
    perfScore: 95,
    description: "96MB L3 3D V-Cache gaming king delivering unmatched frame rates in competitive and AAA titles."
  },
  {
    id: "cpu-ryzen-5-7600x",
    name: "AMD Ryzen 5 7600X Desktop Processor | 6-Core 12-Thread AM5",
    category: "Processors (CPU)",
    categoryKey: "cpu",
    brand: "AMD",
    mrp: "₹29,500",
    price: "₹19,799",
    stock: "IN STOCK",
    badge: "CPU",
    symbol: "assets/cat-cpu.jpg",
    sections: [],
    builderPart: "cpu",
    socket: "AM5",
    ramSupport: "DDR5",
    tdp: 105,
    hasIgpu: true,
    perfScore: 82,
    description: "Sweet-spot AM5 gaming CPU supporting PCIe 5.0 and DDR5 memory."
  },
  {
    id: "cpu-intel-i7-14700k",
    name: "Intel Core i7-14700K 14th Gen Processor | 20-Core (8P+12E) LGA1700",
    category: "Processors (CPU)",
    categoryKey: "cpu",
    brand: "Intel",
    mrp: "₹46,500",
    price: "₹36,499",
    stock: "IN STOCK",
    badge: "CPU",
    symbol: "assets/cat-cpu.jpg",
    sections: [],
    builderPart: "cpu",
    socket: "LGA1700",
    ramSupport: "DDR5",
    tdp: 125,
    hasIgpu: true,
    perfScore: 92,
    description: "20-Core hybrid architecture up to 5.6GHz with UHD 770 graphics for gaming and creator workflows."
  },
  {
    id: "cpu-intel-i5-14400f",
    name: "Intel Core i5-14400F 14th Gen Processor | 10-Core LGA1700 (No iGPU)",
    category: "Processors (CPU)",
    categoryKey: "cpu",
    brand: "Intel",
    mrp: "₹23,900",
    price: "₹16,899",
    stock: "IN STOCK",
    badge: "VALUE CPU",
    symbol: "assets/cat-cpu.jpg",
    sections: [],
    builderPart: "cpu",
    socket: "LGA1700",
    ramSupport: "DDR4/DDR5",
    tdp: 65,
    hasIgpu: false,
    perfScore: 76,
    description: "10-Core 16-Thread budget gaming champion (requires dedicated graphics card)."
  },

  // ================= MOTHERBOARDS =================
  {
    id: "mobo-msi-b650-tomahawk",
    name: "MSI MAG B650 TOMAHAWK WIFI AM5 ATX Gaming Motherboard (DDR5)",
    category: "Motherboards",
    categoryKey: "motherboard",
    brand: "MSI",
    mrp: "₹28,999",
    price: "₹21,499",
    stock: "IN STOCK",
    badge: "AM5",
    symbol: "assets/cat-mobo.jpg",
    sections: ["trending"],
    builderPart: "motherboard",
    socket: "AM5",
    ramType: "DDR5",
    tdp: 35,
    description: "14+2+1 Duet Rail Power System, Wi-Fi 6E, 2.5G LAN, Triple M.2 Lightning Gen4 slots."
  },
  {
    id: "mobo-asus-x870-prime",
    name: "ASUS TUF GAMING X870-PLUS WIFI AM5 PCIe 5.0 ATX Motherboard",
    category: "Motherboards",
    categoryKey: "motherboard",
    brand: "ASUS",
    mrp: "₹42,500",
    price: "₹32,999",
    stock: "IN STOCK",
    badge: "PCIe 5.0",
    symbol: "assets/cat-mobo.jpg",
    sections: [],
    builderPart: "motherboard",
    socket: "AM5",
    ramType: "DDR5",
    tdp: 45,
    description: "Next-gen AM5 board with USB4, Wi-Fi 7, PCIe 5.0 GPU & M.2 support for Ryzen 9000 series."
  },
  {
    id: "mobo-gigabyte-b760m-aorus",
    name: "GIGABYTE B760M AORUS ELITE AX DDR5 LGA1700 Motherboard",
    category: "Motherboards",
    categoryKey: "motherboard",
    brand: "Gigabyte",
    mrp: "₹21,500",
    price: "₹16,299",
    stock: "IN STOCK",
    badge: "LGA1700",
    symbol: "assets/cat-mobo.jpg",
    sections: [],
    builderPart: "motherboard",
    socket: "LGA1700",
    ramType: "DDR5",
    tdp: 35,
    description: "Twin 12+1+1 VRM design, Wi-Fi 6E, M.2 Thermal Guard for Intel 12th/13th/14th Gen."
  },
  {
    id: "mobo-msi-b760m-bomber-ddr4",
    name: "MSI PRO B760M-E DDR4 LGA1700 Micro-ATX Motherboard",
    category: "Motherboards",
    categoryKey: "motherboard",
    brand: "MSI",
    mrp: "₹12,999",
    price: "₹9,299",
    stock: "IN STOCK",
    badge: "DDR4",
    symbol: "assets/cat-mobo.jpg",
    sections: [],
    builderPart: "motherboard",
    socket: "LGA1700",
    ramType: "DDR4",
    tdp: 30,
    description: "Reliable budget LGA1700 motherboard supporting DDR4 memory and NVMe SSDs."
  },

  // ================= GRAPHICS CARDS (GPU) =================
  {
    id: "gpu-rtx-4070-super-12g",
    name: "INNO3D / ZOTAC GeForce RTX 4070 SUPER Twin X2 12GB GDDR6X GPU",
    category: "Graphics Cards (GPU)",
    categoryKey: "gpu",
    brand: "NVIDIA",
    mrp: "₹69,999",
    price: "₹56,999",
    stock: "LOW STOCK",
    badge: "LOW STOCK",
    symbol: "assets/cat-gpu.jpg",
    sections: ["trending", "gpu"],
    builderPart: "gpu",
    tdp: 220,
    perfScore: 90,
    description: "12GB GDDR6X, DLSS 3.5 Frame Generation, Ray Tracing powerhouse for 1440p Ultra gaming."
  },
  {
    id: "gpu-rtx-4060-8g",
    name: "MSI GeForce RTX 4060 VENTUS 2X BLACK OC 8GB GDDR6 Graphics Card",
    category: "Graphics Cards (GPU)",
    categoryKey: "gpu",
    brand: "MSI",
    mrp: "₹36,500",
    price: "₹28,499",
    stock: "IN STOCK",
    badge: "BESTSELLER",
    symbol: "assets/gpu-3.jpg",
    sections: ["gpu"],
    builderPart: "gpu",
    tdp: 115,
    perfScore: 76,
    description: "Ultra-efficient Ada Lovelace GPU with DLSS 3 and quiet dual-fan cooling."
  },
  {
    id: "gpu-rtx-4080-super-16g",
    name: "ASUS TUF Gaming GeForce RTX 4080 SUPER OC 16GB GDDR6X",
    category: "Graphics Cards (GPU)",
    categoryKey: "gpu",
    brand: "ASUS",
    mrp: "₹1,24,000",
    price: "₹1,04,999",
    stock: "IN STOCK",
    badge: "4K ULTRA",
    symbol: "assets/gpu-2.jpg",
    sections: ["gpu"],
    builderPart: "gpu",
    tdp: 320,
    perfScore: 98,
    description: "Axial-tech triple fan military-grade 4K gaming and AI rendering graphics card."
  },
  {
    id: "gpu-rx-6700xt-used",
    name: "SAPPHIRE PULSE AMD Radeon RX 6700 XT 12GB GDDR6 (Nicks Certified Pre-Owned)",
    category: "Graphics Cards (GPU)",
    categoryKey: "pre-owned",
    brand: "AMD",
    mrp: "₹38,999",
    price: "₹21,499",
    stock: "SOLD OUT",
    badge: "SOLD OUT",
    symbol: "assets/cat-bracket.jpg",
    sections: ["gpu", "trending"],
    builderPart: "gpu",
    tdp: 230,
    perfScore: 80,
    description: "21-Point stress tested, freshly repasted pre-owned GPU with 6-Month Nicks replacement warranty."
  },

  // ================= RAM & MEMORY =================
  {
    id: "ram-corsair-32gb-ddr5",
    name: "Corsair Vengeance RGB 32GB (2x16GB) DDR5 6000MHz CL30 EXPO/XMP Kit",
    category: "RAM & Memory",
    categoryKey: "ram",
    brand: "Corsair",
    mrp: "₹14,999",
    price: "₹10,899",
    stock: "IN STOCK",
    badge: "DDR5",
    symbol: "assets/cat-ram.jpg",
    sections: ["trending"],
    builderPart: "ram",
    ramType: "DDR5",
    tdp: 10,
    description: "Tight CL30 timings, dual AMD EXPO & Intel XMP profiles, dynamic 10-zone RGB lighting."
  },
  {
    id: "ram-gskill-16gb-ddr4",
    name: "G.SKILL Trident Z RGB 16GB (2x8GB) DDR4 3600MHz Gaming Memory",
    category: "RAM & Memory",
    categoryKey: "ram",
    brand: "G.Skill",
    mrp: "₹7,200",
    price: "₹4,499",
    stock: "IN STOCK",
    badge: "DDR4",
    symbol: "assets/cat-ram.jpg",
    sections: [],
    builderPart: "ram",
    ramType: "DDR4",
    tdp: 8,
    description: "Iconic brushed aluminum heatspreader with smooth RGB light bar for DDR4 systems."
  },

  // ================= STORAGE (SSD) =================
  {
    id: "ssd-wd-sn850x-1tb",
    name: "WD Black SN850X 1TB Gen4 NVMe M.2 SSD (Up to 7,300 MB/s)",
    category: "Storage (SSD/HDD)",
    categoryKey: "storage",
    brand: "Western Digital",
    mrp: "₹12,999",
    price: "₹8,499",
    stock: "IN STOCK",
    badge: "GEN4 NVME",
    symbol: "assets/cat-storage.jpg",
    sections: [],
    builderPart: "storage",
    tdp: 8,
    description: "Extreme Gen4 speeds engineered for instant game loads and DirectStorage."
  },
  {
    id: "ssd-crucial-p3-plus-1tb",
    name: "Crucial P3 Plus 1TB PCIe 4.0 NVMe M.2 SSD (5,000 MB/s)",
    category: "Storage (SSD/HDD)",
    categoryKey: "storage",
    brand: "Crucial",
    mrp: "₹8,500",
    price: "₹5,699",
    stock: "IN STOCK",
    badge: "VALUE SSD",
    symbol: "assets/cat-storage.jpg",
    sections: [],
    builderPart: "storage",
    tdp: 6,
    description: "Reliable 1TB PCIe 4.0 storage upgrade for gaming rigs and laptops."
  },

  // ================= POWER SUPPLIES (PSU) =================
  {
    id: "psu-msi-a850gl-gold",
    name: "MSI MAG A850GL PCIE5 850W 80+ Gold Fully Modular ATX 3.0 PSU",
    category: "Power Supplies (PSU)",
    categoryKey: "psu",
    brand: "MSI",
    mrp: "₹13,500",
    price: "₹9,499",
    stock: "IN STOCK",
    badge: "ATX 3.0",
    symbol: "assets/cat-psu.jpg",
    sections: [],
    builderPart: "psu",
    wattage: 850,
    tdp: 0,
    description: "Native 16-pin 12VHPWR connector for RTX 40-series GPUs, 80+ Gold efficiency."
  },
  {
    id: "psu-deepcool-pk650d",
    name: "DeepCool PK650D 650W 80+ Bronze Certified Power Supply",
    category: "Power Supplies (PSU)",
    categoryKey: "psu",
    brand: "DeepCool",
    mrp: "₹6,200",
    price: "₹4,399",
    stock: "IN STOCK",
    badge: "650W",
    symbol: "assets/cat-psu.jpg",
    sections: [],
    builderPart: "psu",
    wattage: 650,
    tdp: 0,
    description: "DC-to-DC stable 12V rail power supply for mid-range RTX 4060 / 4060 Ti builds."
  },

  // ================= CABINETS & COOLING =================
  {
    id: "cab-lianli-o11-vision",
    name: "Lian Li O11 Vision Panoramic Tempered Glass Dual-Chamber Cabinet (Black)",
    category: "Cabinets & Cases",
    categoryKey: "cabinet",
    brand: "Lian Li",
    mrp: "₹15,999",
    price: "₹12,499",
    stock: "IN STOCK",
    badge: "DUAL CHAMBER",
    symbol: "assets/cat-cabinet.jpg",
    sections: [],
    builderPart: "cabinet",
    tdp: 0,
    description: "Three-sided pillarless tempered glass showcase chassis with clean hidden cable chamber."
  },
  {
    id: "cab-ant-esports-ice-112",
    name: "Ant Esports Crystal X2 Mid-Tower Gaming Cabinet with 4x ARGB Fans",
    category: "Cabinets & Cases",
    categoryKey: "cabinet",
    brand: "Ant Esports",
    mrp: "₹6,499",
    price: "₹4,499",
    stock: "IN STOCK",
    badge: "4X ARGB",
    symbol: "assets/pc-tower-2.jpg",
    sections: [],
    builderPart: "cabinet",
    tdp: 0,
    description: "Panoramic front & side glass gaming chassis pre-installed with 4 ARGB high-airflow fans."
  },
  {
    id: "cool-deepcool-lt720-360",
    name: "DeepCool LS720 SE 360mm ARGB Liquid AIO CPU Cooler (Black)",
    category: "Cooling Solutions",
    categoryKey: "cooling",
    brand: "DeepCool",
    mrp: "₹12,999",
    price: "₹8,999",
    stock: "IN STOCK",
    badge: "360MM AIO",
    symbol: "assets/cat-cooling.jpg",
    sections: [],
    builderPart: "cooler",
    tdp: 15,
    description: "Infinity mirror ARGB pump head with high-static-pressure 120mm fans up to 300W TDP."
  },
  {
    id: "cool-ak400-air",
    name: "DeepCool AK400 Zero Dark Plus Dual-Fan Tower Air Cooler",
    category: "Cooling Solutions",
    categoryKey: "cooling",
    brand: "DeepCool",
    mrp: "₹4,299",
    price: "₹2,899",
    stock: "IN STOCK",
    badge: "AIR COOLER",
    symbol: "assets/cat-fans.jpg",
    sections: [],
    builderPart: "cooler",
    tdp: 8,
    description: "Stealth black heatsink with 4 direct-touch copper heatpipes for silent operation."
  },

  // ================= LAPTOPS & PERIPHERALS =================
  {
    id: "laptop-asus-rog-strix-g16",
    name: "ASUS ROG Strix G16 | Intel Core i7-13650HX | RTX 4060 8GB | 16GB | 1TB | 165Hz",
    category: "Laptops",
    categoryKey: "laptop",
    brand: "ASUS",
    mrp: "₹1,45,990",
    price: "₹1,18,990",
    stock: "LOW STOCK",
    badge: "LOW STOCK",
    symbol: "assets/cat-laptop.jpg",
    sections: ["trending"],
    description: "ROG Nebula 16-inch 165Hz display, Tri-Fan cooling, MUX Switch + NVIDIA Advanced Optimus."
  },
  {
    id: "periph-lg-ultragear-27-180hz",
    name: "LG UltraGear 27GS75Q 27-inch QHD (1440p) IPS 180Hz 1ms Gaming Monitor",
    category: "Monitors",
    categoryKey: "monitor",
    brand: "LG",
    mrp: "₹29,990",
    price: "₹21,499",
    stock: "IN STOCK",
    badge: "180HZ QHD",
    symbol: "assets/cat-monitor.jpg",
    sections: [],
    builderPart: "peripherals",
    tdp: 0,
    description: "2560x1440 IPS display with HDR10, G-SYNC Compatible & FreeSync support."
  },
  {
    id: "periph-aula-f75-mech",
    name: "AULA F75 Gasket-Mounted Hot-Swap Wireless Mechanical Keyboard",
    category: "Keyboards",
    categoryKey: "keyboard",
    brand: "AULA",
    mrp: "₹8,999",
    price: "₹5,999",
    stock: "IN STOCK",
    badge: "WIRELESS",
    symbol: "assets/cat-keyboard.jpg",
    sections: [],
    builderPart: "peripherals",
    tdp: 0,
    description: "Tri-mode wireless (2.4GHz / BT / USB-C) creamy thocky switches with volume knob."
  },
  {
    id: "periph-logitech-g-pro-x",
    name: "Logitech G Pro X Superlight 2 Wireless Esports Gaming Mouse",
    category: "Gaming Mice",
    categoryKey: "mouse",
    brand: "Logitech",
    mrp: "₹16,995",
    price: "₹12,999",
    stock: "IN STOCK",
    badge: "60G WIRELESS",
    symbol: "assets/cat-mouse.jpg",
    sections: [],
    builderPart: "peripherals",
    tdp: 0,
    description: "HERO 2 32K sensor, 2000Hz polling rate, lightweight tournament wireless mouse."
  }
];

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

window.NICKS_FLASH_DEALS = [
  { productId: "gpu-rtx-4070-super-12g", promoTag: "Weekend Offer :)", hoursLeft: 14 },
  { productId: "cpu-ryzen-7-7800x3d", promoTag: "Gaming King Deal", hoursLeft: 9 },
  { productId: "prebuilt-rtx-4060-ryzen5", promoTag: "Ready to Ship", hoursLeft: 18 },
  { productId: "ram-corsair-32gb-ddr5", promoTag: "Hot Upgrade", hoursLeft: 6 },
  { productId: "mobo-msi-b650-tomahawk", promoTag: "Builder Combo", hoursLeft: 21 },
  { productId: "ssd-wd-sn850x-1tb", promoTag: "Flash Drop", hoursLeft: 11 },
  { productId: "cool-deepcool-lt720-360", promoTag: "Cooling Sale", hoursLeft: 16 },
  { productId: "laptop-asus-rog-strix-g16", promoTag: "Limited Stock", hoursLeft: 12 }
];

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
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (e) {
    console.warn("Catalogue load fallback:", e);
  }
  try {
    localStorage.setItem(window.NICKS_CONFIG.storageKey, JSON.stringify(window.NICKS_DEFAULT_PRODUCTS));
  } catch (e) {}
  return [...window.NICKS_DEFAULT_PRODUCTS];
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
