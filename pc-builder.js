/* ==============================================================
   NICKS COMPUTERS - CUSTOM PC BUILDER ENGINE
   9-Step Interactive Configurator with Live Compatibility,
   Wattage Calculator, Build Health Score & FPS Estimates.
   ============================================================== */

(function () {
  const CFG = window.NICKS_CONFIG;
  const BUILD_STEPS = [
    { key: "cpu", title: "PROCESSOR", required: true, matchCategories: ["cpu", "processors"] },
    { key: "motherboard", title: "MOTHERBOARD", required: true, matchCategories: ["motherboard", "motherboards"] },
    { key: "cooler", title: "CPU COOLER", required: false, matchCategories: ["cooling"] },
    { key: "ram", title: "MEMORY (RAM)", required: true, matchCategories: ["ram"] },
    { key: "gpu", title: "GRAPHICS CARD", required: true, matchCategories: ["gpu", "pre-owned"] },
    { key: "storage", title: "STORAGE (SSD/HDD)", required: true, matchCategories: ["storage"] },
    { key: "psu", title: "POWER SUPPLY", required: true, matchCategories: ["psu"] },
    { key: "cabinet", title: "CABINET", required: true, matchCategories: ["cabinet"] },
    { key: "peripherals", title: "PERIPHERALS & ACCESSORIES", required: false, matchCategories: ["monitor", "keyboard", "mouse", "case-fan", "gpu-sag-bracket", "cables", "peripherals"] }
  ];

  let allProducts = window.nicksLoadProducts();
  let selectedBuild = {}; // { cpu: productObj, motherboard: productObj, ... }
  let currentPickerStep = null;
  let activeBrandFilter = "All";
  let currentFpsRes = "1080p";

  function showToast(msg) {
    const c = document.getElementById("toastContainer");
    if (!c) return;
    const t = document.createElement("div");
    t.className = "toast";
    t.textContent = msg;
    c.appendChild(t);
    setTimeout(() => t.remove(), 2600);
  }

  function getPartsForStep(step) {
    return allProducts.filter(p => {
      if (p.builderPart === step.key) return true;
      const ck = (p.categoryKey || "").toLowerCase();
      const cat = (p.category || "").toLowerCase();
      if (step.key === "gpu" && p.builderPart && p.builderPart !== "gpu") return false;
      return step.matchCategories.some(m => ck === m || cat.includes(m));
    });
  }

  function checkCompatibility(stepKey, item) {
    const cpu = selectedBuild.cpu;
    const mobo = selectedBuild.motherboard;
    const ram = selectedBuild.ram;

    if (stepKey === "motherboard" && cpu && cpu.socket && item.socket) {
      if (cpu.socket !== item.socket) {
        return { ok: false, reason: `Needs ${cpu.socket} socket (board is ${item.socket})` };
      }
      return { ok: true, reason: `Compatible with CPU (${item.socket})` };
    }

    if (stepKey === "cpu" && mobo && mobo.socket && item.socket) {
      if (mobo.socket !== item.socket) {
        return { ok: false, reason: `Needs ${mobo.socket} CPU` };
      }
      return { ok: true, reason: `Compatible with Motherboard` };
    }

    if (stepKey === "ram" && mobo && mobo.ramType && item.ramType) {
      if (mobo.ramType !== item.ramType) {
        return { ok: false, reason: `Board requires ${mobo.ramType}` };
      }
      return { ok: true, reason: `Compatible with ${mobo.ramType} board` };
    }

    if (stepKey === "psu" && item.wattage) {
      const estDraw = calculateTotalWattage().recommended;
      if (item.wattage < estDraw) {
        return { ok: false, reason: `Below recommended ${estDraw}W` };
      }
      return { ok: true, reason: `${item.wattage}W meets build load` };
    }

    return { ok: true, reason: "Compatible" };
  }

  function calculateTotalWattage() {
    let baseDraw = 60; // Board + fans + drives baseline
    Object.values(selectedBuild).forEach(part => {
      if (part && part.tdp) baseDraw += Number(part.tdp);
    });
    if (!selectedBuild.gpu) baseDraw += 0;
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
        const thumbHtml = picked.symbol && (picked.symbol.startsWith("assets/") || picked.symbol.startsWith("http"))
          ? `<img src="${picked.symbol}" alt="${picked.name}">`
          : `<div style="width:44px;height:44px;display:grid;place-items:center;background:#0a0a0d;border-radius:8px;font-size:22px;">${picked.symbol || "🖥️"}</div>`;

        pickedBox.innerHTML = `
          <div class="picked-info">
            ${thumbHtml}
            <div style="min-width:0;">
              <div class="picked-name" title="${picked.name}">${picked.name}</div>
              <div class="picked-price">
                ${picked.mrp && picked.mrp !== picked.price ? `<span class="prod-mrp" style="margin-right:6px;">${picked.mrp}</span>` : ""}
                ${picked.price}
              </div>
            </div>
          </div>
          <div class="picked-actions">
            <button type="button" class="btn btn-dark btn-sm" data-rem-step="${step.key}" style="padding:6px 10px;">🗑️</button>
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
    barFill.style.background = selectedBuild.psu && selectedBuild.psu.wattage < wattInfo.recommended ? "#f20d0d" : "#10b981";

    // Build Health Score
    const reqSteps = BUILD_STEPS.filter(s => s.required);
    const pickedReqCount = reqSteps.filter(s => selectedBuild[s.key]).length;
    let health = Math.round((pickedReqCount / reqSteps.length) * 85);
    if (selectedBuild.cooler) health += 10;
    if (selectedBuild.peripherals) health += 5;
    if (selectedBuild.cpu && selectedBuild.motherboard && !checkCompatibility("motherboard", selectedBuild.motherboard).ok) health -= 25;
    if (selectedBuild.ram && selectedBuild.motherboard && !checkCompatibility("ram", selectedBuild.ram).ok) health -= 20;
    health = Math.max(0, Math.min(100, health));

    document.getElementById("buildHealthScore").textContent = health;
    const hBadge = document.getElementById("buildHealthBadge");
    if (health === 0) {
      hBadge.textContent = "Empty";
      hBadge.className = "prod-stock-badge badge-sold";
    } else if (health < 65) {
      hBadge.textContent = "Needs Work";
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
    } else {
      alerts.push(`<div class="alert-green">✓ All 7 core parts selected! Estimated dispatch: 2–4 Days after stress testing.</div>`);
    }

    if (selectedBuild.cpu && selectedBuild.cpu.hasIgpu === false && !selectedBuild.gpu) {
      alerts.push(`<div class="alert-amber">⚠ Selected CPU has no integrated graphics. A dedicated GPU is required for display output.</div>`);
    }

    if (selectedBuild.motherboard && selectedBuild.ram && !checkCompatibility("ram", selectedBuild.ram).ok) {
      alerts.push(`<div class="alert-amber">⚠ RAM Type Mismatch: Motherboard requires ${selectedBuild.motherboard.ramType}.</div>`);
    }

    if (selectedBuild.psu && selectedBuild.psu.wattage && selectedBuild.psu.wattage < wattInfo.recommended) {
      alerts.push(`<div class="alert-amber">⚠ PSU Wattage Low: Recommended ${wattInfo.recommended}W+ for stability.</div>`);
    }

    alertsBox.innerHTML = alerts.join("");

    // Gaming FPS Preview
    renderFpsPreview();
  }

  function renderFpsPreview() {
    const fpsList = document.getElementById("fpsList");
    const gpu = selectedBuild.gpu;
    const cpu = selectedBuild.cpu;

    if (!gpu) {
      fpsList.innerHTML = `Select a <strong>Graphics Card</strong> to preview estimated FPS at ${currentFpsRes}.`;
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
      const qOk = !q || p.name.toLowerCase().includes(q) || (p.description || "").toLowerCase().includes(q);
      return bOk && qOk;
    });

    const sort = pickerSort.value;
    if (sort === "price-asc") list.sort((a, b) => window.nicksParsePrice(a.price) - window.nicksParsePrice(b.price));
    if (sort === "price-desc") list.sort((a, b) => window.nicksParsePrice(b.price) - window.nicksParsePrice(a.price));

    let compatCount = 0;
    let incompatCount = 0;

    pickerGrid.replaceChildren();
    list.forEach(p => {
      const compat = checkCompatibility(currentPickerStep.key, p);
      if (compat.ok) compatCount++;
      else incompatCount++;

      const card = document.createElement("div");
      card.className = `part-select-card${compat.ok ? "" : " incompatible"}`;
      const imgHtml = p.symbol && (p.symbol.startsWith("assets/") || p.symbol.startsWith("http"))
        ? `<img src="${p.symbol}" alt="${p.name}" style="width:100%;height:130px;object-fit:cover;border-radius:8px;background:#050507;">`
        : `<div style="height:130px;display:grid;place-items:center;font-size:44px;background:#050507;border-radius:8px;">${p.symbol || "🖥️"}</div>`;

      const meta = [p.socket ? `Socket: ${p.socket}` : "", p.ramType || "", p.tdp ? `${p.tdp}W` : "", p.wattage ? `${p.wattage}W` : ""].filter(Boolean).join(" · ");

      card.innerHTML = `
        ${imgHtml}
        <div style="font-size:12px;font-weight:700;line-height:1.3;min-height:32px;">${p.name}</div>
        <span class="compat-badge ${compat.ok ? "compat-ok" : "compat-bad"}">${compat.ok ? "✓" : "✕"} ${compat.reason}</span>
        ${meta ? `<div style="font-size:10px;color:var(--text-dim);">${meta}</div>` : ""}
        <div style="margin-top:auto;font-family:'Outfit',sans-serif;font-weight:800;font-size:16px;">
          ${p.mrp && p.mrp !== p.price ? `<span class="prod-mrp" style="font-size:11px;margin-right:6px;">${p.mrp}</span>` : ""}
          ${p.price}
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
    selectedBuild = {};
    BUILD_STEPS.forEach(step => {
      if (!step.required && step.key !== "cooler") return;
      const candidates = getPartsForStep(step).filter(p => checkCompatibility(step.key, p).ok && !(p.stock || "").includes("SOLD"));
      if (candidates.length) selectedBuild[step.key] = candidates[0];
    });
    renderAll();
    showToast("Auto-built a balanced compatible PC!");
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
  }

  window.addEventListener("storage", (e) => {
    if (e.key === CFG.storageKey) {
      allProducts = window.nicksLoadProducts();
      renderAll();
    }
  });

  window.addEventListener("nicks:products-synced", (e) => {
    allProducts = (e.detail && Array.isArray(e.detail.products)) ? e.detail.products : window.nicksLoadProducts();
    renderAll();
  });

  renderAll();
})();
