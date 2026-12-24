/* ==============================================================
   NICKS COMPUTERS - CUSTOM PC BUILDER ENGINE
   9-Step Interactive Configurator with Smart Spec Inference,
   Live Compatibility, Wattage Calculator, Build Health & FPS.
   ============================================================== */

(function () {
  const CFG = window.NICKS_CONFIG;
  const BUILD_STEPS = [
    { key: "cpu", title: "PROCESSOR", required: true, matchCategories: ["cpu", "processor"] },
    { key: "motherboard", title: "MOTHERBOARD", required: true, matchCategories: ["motherboard", "mobo"] },
    { key: "cooler", title: "CPU COOLER", required: false, matchCategories: ["cooling", "cooler"] },
    { key: "ram", title: "MEMORY (RAM)", required: true, matchCategories: ["ram", "memory"] },
    { key: "gpu", title: "GRAPHICS CARD", required: true, matchCategories: ["gpu", "graphics card", "pre-owned"] },
    { key: "storage", title: "STORAGE (SSD/HDD)", required: true, matchCategories: ["storage", "ssd", "hdd", "nvme"] },
    { key: "psu", title: "POWER SUPPLY", required: true, matchCategories: ["psu", "power supply", "power supplies"] },
    { key: "cabinet", title: "CABINET", required: true, matchCategories: ["cabinet", "pc case", "cases"] },
    { key: "peripherals", title: "PERIPHERALS & ACCESSORIES", required: false, matchCategories: ["monitor", "keyboard", "mouse", "mice", "fan", "bracket", "cable", "peripheral", "accessor"] }
  ];

  const KNOWN_BRANDS = [
    { match: /\bamd\b|ryzen|athlon|radeon/i, label: "AMD" },
    { match: /\bintel\b|core\s*ultra|\bi[3579][-\s]*\d{4}/i, label: "Intel" },
    { match: /\bnvidia\b|\brtx\b|\bgtx\b/i, label: "NVIDIA" },
    { match: /\basus\b|\brog\b|\btuf\b/i, label: "ASUS" },
    { match: /\bmsi\b/i, label: "MSI" },
    { match: /\bgigabyte\b|\baorus\b/i, label: "Gigabyte" },
    { match: /\basrock\b/i, label: "ASRock" },
    { match: /\bkingston\b|\bfury\b/i, label: "Kingston" },
    { match: /\bcorsair\b|\bvengeance\b/i, label: "Corsair" },
    { match: /g\.?\s*skill|\btrident\b|\bripjaws\b/i, label: "G.SKILL" },
    { match: /\bt-?force\b|\bteam\s*group\b/i, label: "T-Force" },
    { match: /\bcrucial\b/i, label: "Crucial" },
    { match: /\bwd\b|western\s*digital/i, label: "WD" },
    { match: /\badata\b|\bxpg\b/i, label: "ADATA" },
    { match: /\bsamsung\b/i, label: "Samsung" },
    { match: /\bevm\b/i, label: "EVM" },
    { match: /cooler\s*master/i, label: "Cooler Master" },
    { match: /\bdeepcool\b/i, label: "DeepCool" },
    { match: /ant\s*esports/i, label: "Ant Esports" },
    { match: /\bzebronics\b/i, label: "Zebronics" },
    { match: /\bnzxt\b/i, label: "NZXT" },
    { match: /lian\s*li/i, label: "Lian Li" },
    { match: /\bthermaltake\b/i, label: "Thermaltake" },
    { match: /\bzotac\b/i, label: "Zotac" },
    { match: /\bgalax\b/i, label: "Galax" },
    { match: /\binno3d\b/i, label: "Inno3D" },
    { match: /\bsapphire\b/i, label: "Sapphire" },
    { match: /\blogitech\b/i, label: "Logitech" },
    { match: /\brazer\b/i, label: "Razer" },
    { match: /\bbenq\b/i, label: "BenQ" },
    { match: /\blg\b/i, label: "LG" },
    { match: /\bacer\b/i, label: "Acer" }
  ];

  let allProducts = [];
  let selectedBuild = {};
  let currentPickerStep = null;
  let activeBrandFilter = "All";
  let currentFpsRes = "1080p";

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function isImageMedia(val) {
    if (!val || typeof val !== "string") return false;
    const s = val.trim();
    return s.startsWith("assets/") ||
      s.startsWith("images/") ||
      s.startsWith("http://") ||
      s.startsWith("https://") ||
      s.startsWith("data:image/") ||
      /\.(png|jpe?g|webp|svg|gif)$/i.test(s);
  }

  function buildThumbHtml(symbol, altText, boxClass, fallbackEmoji = "🖥️") {
    const clean = (symbol || "").trim();
    if (isImageMedia(clean)) {
      return `
        <div class="${boxClass}">
          <img src="${escapeHtml(clean)}" alt="${escapeHtml(altText)}" loading="lazy"
               onerror="this.style.display='none';if(this.nextElementSibling)this.nextElementSibling.style.display='grid';">
          <span style="display:none;place-items:center;width:100%;height:100%;">${fallbackEmoji}</span>
        </div>
      `;
    }
    const safeEmoji = clean && clean.length <= 16 ? escapeHtml(clean) : fallbackEmoji;
    return `<div class="${boxClass}">${safeEmoji}</div>`;
  }

  function inferBrand(p) {
    if (p.brand && String(p.brand).trim()) return String(p.brand).trim();
    const text = `${p.name || ""} ${p.description || ""}`;
    for (const b of KNOWN_BRANDS) {
      if (b.match.test(text)) return b.label;
    }
    return "";
  }

  function inferSocket(p) {
    if (p.socket && String(p.socket).trim()) return String(p.socket).trim().toUpperCase().replace(/\s+/g, "");
    const text = `${p.name || ""} ${p.description || ""}`;
    if (/\bam5\b|b650|x670|a620|b850|x870|ryzen\s*[579]?\s*(7\d{3}|8\d{3}|9\d{3})/i.test(text)) return "AM5";
    if (/\bam4\b|a320|a520|b450|b550|x470|x570|athlon\s*3\d{3}|ryzen\s*[3579]?\s*(1\d{3}|2\d{3}|3\d{3}|4\d{3}|5\d{3})/i.test(text)) return "AM4";
    if (/lga\s*1851|socket\s*1851|core\s*ultra|z890|b860|h810|\b2(?:25f|45kf?|65kf?|85k)\b/i.test(text)) return "LGA1851";
    if (/lga\s*1700|socket\s*1700|1[234]th\s*gen|i[3579][-\s]*(12|13|14)\d{2,3}|h610|b660|b760|z690|z790/i.test(text)) return "LGA1700";
    if (/lga\s*1200|socket\s*1200|1[01]th\s*gen|i[3579][-\s]*(10|11)\d{2,3}|h410|h510|b460|b560/i.test(text)) return "LGA1200";
    return "";
  }

  function inferRamType(p, socket) {
    if (p.ramType && String(p.ramType).trim()) return String(p.ramType).trim().toUpperCase();
    const text = `${p.name || ""} ${p.description || ""}`;
    if (/\bddr5\b|\bd5\b/i.test(text)) return "DDR5";
    if (/\bddr4\b|\bd4\b/i.test(text)) return "DDR4";
    if (/\bddr3\b/i.test(text)) return "DDR3";
    if (socket === "AM5" || socket === "LGA1851") return "DDR5";
    if (socket === "AM4" || socket === "LGA1200") return "DDR4";
    return "";
  }

  function inferWattage(p) {
    if (p.wattage && Number(p.wattage) > 0) return Number(p.wattage);
    const text = `${p.name || ""} ${p.description || ""}`;
    const explicit = text.match(/\b(\d{3,4})\s*w(?:att|atts)?\b/i) || text.match(/\b(?:mwe|cv|cx|rm|pk|vs|smps|psu)[-\s]*(\d{3,4})\b/i);
    if (explicit) {
      const watts = parseInt(explicit[1], 10);
      if (watts >= 350 && watts <= 1600) return watts;
    }
    return 0;
  }

  function inferStepKeyForProduct(p) {
    if (p.builderPart) return p.builderPart;
    const ck = (p.categoryKey || "").toLowerCase();
    const cat = (p.category || "").toLowerCase();
    const name = (p.name || "").toLowerCase();
    for (const s of BUILD_STEPS) {
      if (s.key === "gpu" && ck === "pre-owned") {
        if (/rtx|gtx|radeon|rx\s*\d|gpu|graphics/i.test(name)) return "gpu";
        continue;
      }
      if (s.matchCategories.some(m => ck === m || cat.includes(m))) return s.key;
    }
    return "";
  }

  function inferTdp(p, stepKey) {
    if (p.tdp && Number(p.tdp) > 0) return Number(p.tdp);
    const text = `${p.name || ""} ${p.description || ""}`;
    const tdpMatch = text.match(/\b(\d{2,3})\s*w\s*tdp\b/i);
    if (tdpMatch) return parseInt(tdpMatch[1], 10);

    if (stepKey === "cpu") {
      if (/athlon/i.test(text)) return 35;
      if (/ryzen\s*9|core\s*ultra\s*9|i9|\b\d{3,5}k\b/i.test(text)) return 125;
      if (/ryzen\s*7|core\s*ultra\s*7|i7|\b\d{4}x\b/i.test(text)) return 95;
      return 65;
    }
    if (stepKey === "gpu") {
      if (/4090/i.test(text)) return 450;
      if (/4080/i.test(text)) return 320;
      if (/4070\s*(ti|super)?/i.test(text)) return 220;
      if (/7800\s*xt/i.test(text)) return 263;
      if (/7700\s*xt/i.test(text)) return 245;
      if (/3060|7600/i.test(text)) return 170;
      if (/4060|3050|6600/i.test(text)) return 130;
      return 150;
    }
    if (stepKey === "motherboard") return 25;
    if (stepKey === "cooler") return 15;
    if (stepKey === "ram") return 5;
    if (stepKey === "storage") return 5;
    if (stepKey === "cabinet") return 10;
    return 0;
  }

  function inferHasIgpu(p, stepKey) {
    if (typeof p.hasIgpu === "boolean") return p.hasIgpu;
    if (stepKey !== "cpu") return true;
    const text = `${p.name || ""} ${p.description || ""}`;
    if (/\b\d{3,5}k?f\b/i.test(text)) return false;
    if (/ryzen\s*[3579]?\s*(3500|3600|4500|5500|5600x?|5700x?|5800x?|5900x?)\b/i.test(text) && !/\d{4}g[te]?\b/i.test(text)) {
      return false;
    }
    return true;
  }

  function enrichProducts(rawList) {
    return (rawList || []).map(p => {
      const stepKey = inferStepKeyForProduct(p);
      const socket = inferSocket(p);
      const ramType = inferRamType(p, socket);
      const brand = inferBrand(p);
      const wattage = stepKey === "psu" ? inferWattage(p) : (p.wattage || 0);
      const tdp = inferTdp(p, stepKey);
      const hasIgpu = inferHasIgpu(p, stepKey);
      return { ...p, _stepKey: stepKey, brand, socket, ramType, wattage, tdp, hasIgpu };
    });
  }

  function reloadProducts() {
    allProducts = enrichProducts(window.nicksLoadProducts());
  }

  function showToast(msg) {
    const c = document.getElementById("toastContainer");
    if (!c) return;
    const t = document.createElement("div");
    t.className = "toast";
    t.textContent = msg;
    c.appendChild(t);
    setTimeout(() => t.remove(), 2600);
  }

  function updateCartBadge() {
    const badge = document.getElementById("builderCartBadge");
    if (!badge) return;
    let totalQty = 0;
    try {
      const cart = JSON.parse(localStorage.getItem(CFG.cartStorageKey) || "[]");
      if (Array.isArray(cart)) totalQty = cart.reduce((sum, i) => sum + (Number(i.qty) || 1), 0);
    } catch (e) {}
    badge.textContent = totalQty;
    badge.style.display = totalQty > 0 ? "flex" : "none";
  }

  function getPartsForStep(step) {
    return allProducts.filter(p => {
      if (p.builderPart) return p.builderPart === step.key;
      const ck = (p.categoryKey || "").toLowerCase();
      const cat = (p.category || "").toLowerCase();
      const name = (p.name || "").toLowerCase();
      if (step.key === "gpu" && (ck === "pre-owned" || cat.includes("used"))) {
        return /rtx|gtx|radeon|rx\s*\d|gpu|graphics/i.test(name);
      }
      return step.matchCategories.some(m => ck === m || cat.includes(m));
    });
  }

  function checkCompatibility(stepKey, item, buildRef = selectedBuild) {
    const cpu = buildRef.cpu;
    const mobo = buildRef.motherboard;
    const ram = buildRef.ram;

    if (stepKey === "motherboard") {
      if (cpu && cpu.socket && item.socket && cpu.socket !== item.socket) {
        return { ok: false, reason: `Needs ${cpu.socket} socket (board is ${item.socket})` };
      }
      if (ram && ram.ramType && item.ramType && ram.ramType !== item.ramType) {
        return { ok: false, reason: `Board uses ${item.ramType}, selected RAM is ${ram.ramType}` };
      }
      if (cpu && cpu.socket && item.socket && cpu.socket === item.socket) {
        return { ok: true, reason: `Matches CPU (${item.socket})` };
      }
    }

    if (stepKey === "cpu") {
      if (mobo && mobo.socket && item.socket && mobo.socket !== item.socket) {
        return { ok: false, reason: `Needs ${mobo.socket} CPU (this is ${item.socket})` };
      }
      if (ram && ram.ramType && item.ramType && ram.ramType !== item.ramType) {
        return { ok: false, reason: `${item.socket || "CPU"} needs ${item.ramType} RAM (picked ${ram.ramType})` };
      }
      if (mobo && mobo.socket && item.socket && mobo.socket === item.socket) {
        return { ok: true, reason: `Matches Motherboard (${item.socket})` };
      }
    }

    if (stepKey === "ram") {
      if (mobo && mobo.ramType && item.ramType && mobo.ramType !== item.ramType) {
        return { ok: false, reason: `Board requires ${mobo.ramType}` };
      }
      if (!mobo && cpu && cpu.ramType && item.ramType && cpu.ramType !== item.ramType) {
        return { ok: false, reason: `${cpu.socket} CPU requires ${cpu.ramType}` };
      }
      if (mobo && mobo.ramType && item.ramType && mobo.ramType === item.ramType) {
        return { ok: true, reason: `Compatible (${item.ramType})` };
      }
    }

    if (stepKey === "psu" && item.wattage) {
      const estDraw = calculateTotalWattage(buildRef).recommended;
      if (item.wattage < estDraw) {
        return { ok: false, reason: `Below recommended ${estDraw}W` };
      }
      return { ok: true, reason: `${item.wattage}W meets build load` };
    }

    return { ok: true, reason: "Compatible" };
  }

  function calculateTotalWattage(buildRef = selectedBuild) {
    let baseDraw = 60;
    Object.values(buildRef).forEach(part => {
      if (part && part.tdp) baseDraw += Number(part.tdp);
    });
    const recommended = Math.ceil((baseDraw * 1.25) / 50) * 50;
    return { draw: baseDraw, recommended: Math.max(450, recommended) };
  }

  function renderSteps() {
    const col = document.getElementById("builderStepsColumn");
    col.replaceChildren();

    const nextRequired = BUILD_STEPS.find(s => s.required && !selectedBuild[s.key]);

    BUILD_STEPS.forEach((step, idx) => {
      const picked = selectedBuild[step.key];
      const isNext = nextRequired && nextRequired.key === step.key;

      const card = document.createElement("div");
      card.className = `builder-step${picked ? " completed" : isNext ? " active-required" : ""}`;

      const topRow = document.createElement("div");
      topRow.className = "step-top-row";

      const left = document.createElement("div");
      left.className = "step-left";
      left.innerHTML = `
        <div class="step-num-circle">${picked ? "✓" : idx + 1}</div>
        <div>
          <div class="step-label">${step.title} ${step.required ? "" : '<span style="font-size:10px;color:var(--text-dim);font-weight:500;">(Optional)</span>'}</div>
          ${picked ? "" : `<div class="step-sub">Not selected</div>`}
        </div>
      `;

      const chooseBtn = document.createElement("button");
      chooseBtn.type = "button";
      chooseBtn.className = "choose-btn";
      chooseBtn.textContent = picked ? "Change" : "Choose";
      chooseBtn.addEventListener("click", () => openPicker(step));

      topRow.append(left, chooseBtn);
      card.appendChild(topRow);

      if (picked) {
        const pickedBox = document.createElement("div");
        pickedBox.className = "picked-box";
        const thumbHtml = buildThumbHtml(picked.symbol, picked.name, "picked-thumb-box");

        pickedBox.innerHTML = `
          <div class="picked-info">
            ${thumbHtml}
            <div style="min-width:0;flex:1;">
              <div class="picked-name" title="${escapeHtml(picked.name)}">${escapeHtml(picked.name)}</div>
              <div class="picked-price">
                ${picked.mrp && picked.mrp !== picked.price ? `<span class="prod-mrp" style="margin-right:6px;">${escapeHtml(picked.mrp)}</span>` : ""}
                ${escapeHtml(picked.price)}
              </div>
            </div>
          </div>
          <div class="picked-actions">
            <button type="button" class="btn btn-dark btn-sm" data-rem-step="${step.key}" aria-label="Remove ${escapeHtml(step.title)}" style="padding:6px 10px;">🗑️</button>
          </div>
        `;
        pickedBox.querySelector(`[data-rem-step="${step.key}"]`).addEventListener("click", () => {
          delete selectedBuild[step.key];
          renderAll();
        });
        card.appendChild(pickedBox);
      }

      col.appendChild(card);
    });
  }

  function renderSummary() {
    let totalCost = 0;
    Object.values(selectedBuild).forEach(part => {
      totalCost += window.nicksParsePrice(part.price);
    });

    document.getElementById("sumComponentCost").textContent = window.nicksFormatINR(totalCost);
    document.getElementById("sumTotalCost").textContent = window.nicksFormatINR(totalCost);

    const wattInfo = calculateTotalWattage();
    document.getElementById("sumWattage").textContent = `${wattInfo.draw}W`;
    document.getElementById("sumRecPsu").textContent = `${wattInfo.recommended}W`;
    const pct = Math.min(100, Math.round((wattInfo.draw / Math.max(wattInfo.recommended, 1)) * 100));
    const barFill = document.getElementById("wattBarFill");
    barFill.style.width = `${pct}%`;
    barFill.style.background = selectedBuild.psu && selectedBuild.psu.wattage && selectedBuild.psu.wattage < wattInfo.recommended ? "#f20d0d" : "#10b981";

    // Build Health Score
    const reqSteps = BUILD_STEPS.filter(s => s.required);
    const pickedReqCount = reqSteps.filter(s => selectedBuild[s.key]).length;
    let health = Math.round((pickedReqCount / reqSteps.length) * 85);
    if (selectedBuild.cooler) health += 10;
    if (selectedBuild.peripherals) health += 5;

    const moboCompat = selectedBuild.cpu && selectedBuild.motherboard
      ? checkCompatibility("motherboard", selectedBuild.motherboard)
      : { ok: true };
    const ramCompat = selectedBuild.ram && (selectedBuild.motherboard || selectedBuild.cpu)
      ? checkCompatibility("ram", selectedBuild.ram)
      : { ok: true };
    const psuCompat = selectedBuild.psu
      ? checkCompatibility("psu", selectedBuild.psu)
      : { ok: true };

    if (!moboCompat.ok) health -= 25;
    if (!ramCompat.ok) health -= 20;
    if (!psuCompat.ok) health -= 15;
    health = Math.max(0, Math.min(100, health));

    document.getElementById("buildHealthScore").textContent = health;
    const hBadge = document.getElementById("buildHealthBadge");
    if (health === 0) {
      hBadge.textContent = "Empty";
      hBadge.className = "prod-stock-badge badge-sold";
    } else if (health < 65 || !moboCompat.ok || !ramCompat.ok) {
      hBadge.textContent = !moboCompat.ok || !ramCompat.ok ? "Mismatch" : "Needs Work";
      hBadge.className = "prod-stock-badge badge-low";
    } else if (health < 90) {
      hBadge.textContent = "Good";
      hBadge.className = "prod-stock-badge badge-in";
    } else {
      hBadge.textContent = "Ready to Ship";
      hBadge.className = "prod-stock-badge badge-in";
    }

    // Alerts
    const alertsBox = document.getElementById("builderAlertsBox");
    const alerts = [];
    const missing = reqSteps.filter(s => !selectedBuild[s.key]).map(s => s.title);
    if (missing.length) {
      alerts.push(`<div class="alert-amber"><strong>Missing Required Parts (${missing.length}):</strong><br>${missing.join(", ")}</div>`);
    } else if (moboCompat.ok && ramCompat.ok && psuCompat.ok) {
      alerts.push(`<div class="alert-green">✓ All 7 core parts selected &amp; compatible! Estimated dispatch: 2–4 Days after stress testing.</div>`);
    }

    if (!moboCompat.ok) {
      alerts.push(`<div class="alert-amber">⚠ Socket Mismatch: ${escapeHtml(moboCompat.reason)}.</div>`);
    }
    if (!ramCompat.ok) {
      alerts.push(`<div class="alert-amber">⚠ RAM Type Mismatch: ${escapeHtml(ramCompat.reason)}.</div>`);
    }
    if (selectedBuild.cpu && selectedBuild.cpu.hasIgpu === false && !selectedBuild.gpu) {
      alerts.push(`<div class="alert-amber">⚠ Selected CPU has no integrated graphics. A dedicated GPU is required for display output.</div>`);
    }
    if (!psuCompat.ok) {
      alerts.push(`<div class="alert-amber">⚠ PSU Wattage Low: Recommended ${wattInfo.recommended}W+ for stability.</div>`);
    }

    alertsBox.innerHTML = alerts.join("");
    renderFpsPreview();
  }

  function renderFpsPreview() {
    const fpsList = document.getElementById("fpsList");
    const gpu = selectedBuild.gpu;
    const cpu = selectedBuild.cpu;
    const resLabel = currentFpsRes === "4k" ? "4K" : currentFpsRes;

    if (!gpu) {
      fpsList.innerHTML = `Select a <strong>Graphics Card</strong> to preview estimated FPS at ${resLabel}.`;
      return;
    }

    const gpuScore = gpu.perfScore || 75;
    const cpuScore = cpu ? (cpu.perfScore || 80) : 78;
    const baseFactor = (gpuScore * 0.72 + cpuScore * 0.28) / 100;
    const resMult = currentFpsRes === "1080p" ? 1 : currentFpsRes === "1440p" ? 0.76 : 0.48;

    const games = [
      { name: "Valorant (High)", base: 420 },
      { name: "GTA V Enhanced (Very High)", base: 175 },
      { name: "Call of Duty: Warzone", base: 155 },
      { name: "Cyberpunk 2077 (Ultra)", base: 115 }
    ];

    fpsList.innerHTML = games.map(g => {
      const fps = Math.max(30, Math.round(g.base * baseFactor * resMult));
      return `<div style="display:flex;justify-content:space-between;padding:4px 0;border-bottom:1px solid rgba(255,255,255,0.05);">
        <span>${g.name}</span>
        <strong style="color:#6ee7b7;">${fps} FPS</strong>
      </div>`;
    }).join("");
  }

  document.querySelectorAll(".fps-tab").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".fps-tab").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      currentFpsRes = btn.dataset.res;
      renderFpsPreview();
    });
  });

  /* ==============================================================
     PICKER MODAL LOGIC
     ============================================================== */
  const partPickerModal = document.getElementById("partPickerModal");
  const pickerSearch = document.getElementById("pickerSearch");
  const pickerSort = document.getElementById("pickerSort");
  const pickerBrandChips = document.getElementById("pickerBrandChips");
  const pickerGrid = document.getElementById("pickerGrid");

  function openPicker(step) {
    currentPickerStep = step;
    activeBrandFilter = "All";
    pickerSearch.value = "";
    pickerSort.value = "recommended";
    document.getElementById("pickerModalTitle").textContent = `Select ${step.title}`;
    partPickerModal.classList.add("open");
    renderPickerContents();
  }

  function closePicker() {
    partPickerModal.classList.remove("open");
  }

  function renderPickerContents() {
    if (!currentPickerStep) return;
    const parts = getPartsForStep(currentPickerStep);
    const brands = ["All", ...new Set(parts.map(p => p.brand).filter(Boolean))];

    pickerBrandChips.replaceChildren();
    brands.forEach(b => {
      const count = b === "All" ? parts.length : parts.filter(p => p.brand === b).length;
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = `filter-chip${activeBrandFilter === b ? " active" : ""}`;
      chip.textContent = b === "All" ? `All Brands (${count})` : `${b} (${count})`;
      chip.addEventListener("click", () => {
        activeBrandFilter = b;
        renderPickerContents();
      });
      pickerBrandChips.appendChild(chip);
    });

    const q = pickerSearch.value.trim().toLowerCase();
    let list = parts.filter(p => {
      const bOk = activeBrandFilter === "All" || p.brand === activeBrandFilter;
      const qOk = !q || p.name.toLowerCase().includes(q) || (p.description || "").toLowerCase().includes(q) || (p.brand || "").toLowerCase().includes(q);
      return bOk && qOk;
    });

    const sort = pickerSort.value;
    if (sort === "price-asc") list.sort((a, b) => window.nicksParsePrice(a.price) - window.nicksParsePrice(b.price));
    if (sort === "price-desc") list.sort((a, b) => window.nicksParsePrice(b.price) - window.nicksParsePrice(a.price));

    let compatCount = 0;
    let incompatCount = 0;

    pickerGrid.replaceChildren();
    if (!list.length) {
      const isFiltered = Boolean(q || activeBrandFilter !== "All");
      const emptyBox = document.createElement("div");
      emptyBox.className = "part-empty-box";
      emptyBox.innerHTML = `
        <div style="font-size:32px;">🔍</div>
        <strong style="color:#fff;font-size:15px;">${isFiltered ? "No matching components found" : `No ${escapeHtml(currentPickerStep.title)} in live inventory yet`}</strong>
        <span style="font-size:12px;max-width:420px;">${isFiltered ? "Try clearing your search or brand filter." : "Ask our team on WhatsApp for today's live stock & custom build price, or add parts in Admin Panel."}</span>
        <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin-top:4px;">
          ${isFiltered ? `<button type="button" class="btn btn-dark btn-sm" id="resetPickerFilterBtn">Clear Filters</button>` : ""}
          <a href="${window.nicksWhatsappUrl(`Hi Nicks Computers! I need a ${currentPickerStep.title} for my Custom PC Build.`)}" target="_blank" rel="noopener" class="btn btn-red btn-sm">Ask on WhatsApp ↗</a>
        </div>
      `;
      pickerGrid.appendChild(emptyBox);
      emptyBox.querySelector("#resetPickerFilterBtn")?.addEventListener("click", () => {
        pickerSearch.value = "";
        activeBrandFilter = "All";
        renderPickerContents();
      });
      document.getElementById("pickerCompatFooter").textContent = "0 compatible · 0 incompatible";
      return;
    }

    list.forEach(p => {
      const compat = checkCompatibility(currentPickerStep.key, p);
      if (compat.ok) compatCount++;
      else incompatCount++;

      const card = document.createElement("div");
      card.className = `part-select-card${compat.ok ? "" : " incompatible"}`;
      const imgHtml = buildThumbHtml(p.symbol, p.name, "part-thumb-box");
      const meta = [p.brand || "", p.socket ? `Socket: ${p.socket}` : "", p.ramType || "", p.tdp && currentPickerStep.key === "cpu" ? `${p.tdp}W` : "", p.wattage ? `${p.wattage}W` : ""].filter(Boolean).join(" · ");

      card.innerHTML = `
        ${imgHtml}
        <div style="font-size:12px;font-weight:700;line-height:1.3;min-height:32px;">${escapeHtml(p.name)}</div>
        <span class="compat-badge ${compat.ok ? "compat-ok" : "compat-bad"}">${compat.ok ? "✓" : "✕"} ${escapeHtml(compat.reason)}</span>
        ${meta ? `<div style="font-size:10px;color:var(--text-dim);">${escapeHtml(meta)}</div>` : ""}
        <div style="margin-top:auto;font-family:'Outfit',sans-serif;font-weight:800;font-size:16px;">
          ${p.mrp && p.mrp !== p.price ? `<span class="prod-mrp" style="font-size:11px;margin-right:6px;">${escapeHtml(p.mrp)}</span>` : ""}
          ${escapeHtml(p.price)}
        </div>
      `;
      card.addEventListener("click", () => {
        selectedBuild[currentPickerStep.key] = p;
        closePicker();
        renderAll();
        showToast(`Selected ${p.name}`);
      });
      pickerGrid.appendChild(card);
    });

    document.getElementById("pickerCompatFooter").textContent = `${compatCount} compatible · ${incompatCount} incompatible`;
  }

  document.getElementById("modalAutoPickBtn")?.addEventListener("click", () => {
    if (!currentPickerStep) return;
    const parts = getPartsForStep(currentPickerStep).filter(p => checkCompatibility(currentPickerStep.key, p).ok && !(p.stock || "").includes("SOLD"));
    if (!parts.length) return showToast("No compatible in-stock part found.");
    selectedBuild[currentPickerStep.key] = parts[0];
    closePicker();
    renderAll();
    showToast(`Auto-picked ${parts[0].name}`);
  });

  document.getElementById("autoPickFullBuildBtn")?.addEventListener("click", () => {
    const nextBuild = {};
    const cpus = getPartsForStep(BUILD_STEPS[0]).filter(p => !(p.stock || "").includes("SOLD"));
    const mobos = getPartsForStep(BUILD_STEPS[1]).filter(p => !(p.stock || "").includes("SOLD"));
    const rams = getPartsForStep(BUILD_STEPS[3]).filter(p => !(p.stock || "").includes("SOLD"));

    let chosenCombo = null;
    for (const c of cpus) {
      for (const m of mobos) {
        if (!checkCompatibility("motherboard", m, { cpu: c }).ok) continue;
        const matchingRam = rams.find(r => checkCompatibility("ram", r, { cpu: c, motherboard: m }).ok);
        if (matchingRam || !rams.length) {
          chosenCombo = { cpu: c, motherboard: m, ram: matchingRam };
          break;
        }
      }
      if (chosenCombo) break;
    }

    if (chosenCombo) {
      nextBuild.cpu = chosenCombo.cpu;
      nextBuild.motherboard = chosenCombo.motherboard;
      if (chosenCombo.ram) nextBuild.ram = chosenCombo.ram;
    } else if (cpus.length) {
      nextBuild.cpu = cpus[0];
      const compatMobo = mobos.find(m => checkCompatibility("motherboard", m, nextBuild).ok);
      if (compatMobo) nextBuild.motherboard = compatMobo;
      const compatRam = rams.find(r => checkCompatibility("ram", r, nextBuild).ok);
      if (compatRam) nextBuild.ram = compatRam;
    }

    ["cooler", "gpu", "storage", "psu", "cabinet"].forEach(key => {
      const step = BUILD_STEPS.find(s => s.key === key);
      if (!step) return;
      const candidates = getPartsForStep(step).filter(p => checkCompatibility(key, p, nextBuild).ok && !(p.stock || "").includes("SOLD"));
      if (candidates.length) nextBuild[key] = candidates[0];
    });

    const count = Object.keys(nextBuild).length;
    if (!count) {
      return showToast("No components in inventory yet — add parts in Admin Panel.");
    }
    selectedBuild = nextBuild;
    renderAll();
    showToast(`Auto-built ${count} compatible components!`);
  });

  document.getElementById("resetBuildBtn")?.addEventListener("click", () => {
    selectedBuild = {};
    renderAll();
    showToast("Build cleared");
  });

  document.getElementById("shareBuildBtn")?.addEventListener("click", () => {
    const ids = Object.entries(selectedBuild).map(([k, v]) => `${k}:${v.id}`).join(",");
    const url = `${window.location.origin}${window.location.pathname}?build=${encodeURIComponent(ids)}`;
    navigator.clipboard?.writeText(url).then(() => showToast("Build link copied to clipboard!")).catch(() => showToast("Ready to share!"));
  });

  document.getElementById("addBuildToCartBtn")?.addEventListener("click", () => {
    const picked = Object.values(selectedBuild);
    if (!picked.length) return showToast("Select at least one component first!");
    let cart = [];
    try { cart = JSON.parse(localStorage.getItem(CFG.cartStorageKey) || "[]"); } catch (e) {}
    picked.forEach(p => {
      const ex = cart.find(i => i.id === p.id);
      if (ex) ex.qty += 1;
      else cart.push({ id: p.id, name: p.name, price: p.price, symbol: p.symbol, qty: 1 });
    });
    localStorage.setItem(CFG.cartStorageKey, JSON.stringify(cart));
    updateCartBadge();
    showToast(`Added ${picked.length} build components to Cart!`);
  });

  document.getElementById("finalizeWhatsappBtn")?.addEventListener("click", () => {
    const pickedEntries = BUILD_STEPS.filter(s => selectedBuild[s.key]).map(s => `• ${s.title}: ${selectedBuild[s.key].name} (${selectedBuild[s.key].price})`);
    if (!pickedEntries.length) return showToast("Please pick components first!");
    const total = Object.values(selectedBuild).reduce((sum, p) => sum + window.nicksParsePrice(p.price), 0);
    const watt = calculateTotalWattage();
    const msg = `Hi Nicks Computers! Here is my Custom PC Build from your PC Builder:\n\n${pickedEntries.join("\n")}\n\nEstimated Wattage: ${watt.draw}W (Rec PSU: ${watt.recommended}W)\nTotal Component Cost: ${window.nicksFormatINR(total)}\n\nPlease confirm final pricing & assembly timeline.`;
    window.open(window.nicksWhatsappUrl(msg), "_blank", "noopener");
  });

  pickerSearch?.addEventListener("input", renderPickerContents);
  pickerSort?.addEventListener("change", renderPickerContents);
  document.getElementById("closePickerModal")?.addEventListener("click", closePicker);
  document.getElementById("pickerCancelBtn")?.addEventListener("click", closePicker);
  partPickerModal?.addEventListener("click", (e) => { if (e.target === partPickerModal) closePicker(); });

  // Mobile Menu Toggle
  const mobileMenuBtn = document.getElementById("builderMobileMenuBtn");
  const mainNav = document.getElementById("builderMainNav");
  if (mobileMenuBtn && mainNav) {
    mobileMenuBtn.addEventListener("click", () => {
      const open = mainNav.classList.toggle("open");
      mobileMenuBtn.setAttribute("aria-expanded", String(open));
    });
  }

  reloadProducts();

  // Restore shared build from URL if present
  const params = new URLSearchParams(window.location.search);
  const shared = params.get("build");
  if (shared) {
    shared.split(",").forEach(pair => {
      const [k, id] = pair.split(":");
      const found = allProducts.find(p => p.id === id);
      if (k && found) selectedBuild[k] = found;
    });
  }

  function renderAll() {
    renderSteps();
    renderSummary();
    updateCartBadge();
  }

  window.addEventListener("storage", (e) => {
    if (e.key === CFG.storageKey) {
      reloadProducts();
      renderAll();
      if (partPickerModal?.classList.contains("open")) renderPickerContents();
    }
    if (e.key === CFG.cartStorageKey) {
      updateCartBadge();
    }
  });

  window.addEventListener("nicks:products-synced", (e) => {
    allProducts = enrichProducts((e.detail && Array.isArray(e.detail.products)) ? e.detail.products : window.nicksLoadProducts());
    renderAll();
    if (partPickerModal?.classList.contains("open")) renderPickerContents();
  });

  renderAll();
})();
