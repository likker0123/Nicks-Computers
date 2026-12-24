/* ==============================================================
   NICKS COMPUTERS - ADMIN DASHBOARD CONTROLLER
   Full Product Inventory & Price Increase/Decrease System
   ============================================================== */

const STORAGE_KEY = (window.NICKS_CONFIG && window.NICKS_CONFIG.storageKey) || "nicks_computers_products_v4";
const SERVICES_STORAGE_KEY = (window.NICKS_CONFIG && window.NICKS_CONFIG.servicesStorageKey) || "nicks_computers_services_v1";
const CATEGORIES_STORAGE_KEY = (window.NICKS_CONFIG && window.NICKS_CONFIG.categoriesStorageKey) || "nicks_computers_categories_v1";
const PIN_STORAGE_KEY = "nicks_admin_pin_v2";
const AUTH_STORAGE_KEY = "nicks_admin_auth_v2";
const DEFAULT_PIN = "Ayush@9450";

// Clear legacy default-PIN session keys so old browsers require the new password
try {
  localStorage.removeItem("nicks_admin_pin");
  localStorage.removeItem("nicks_admin_auth");
  sessionStorage.removeItem("nicks_admin_auth");
} catch (_) {}

// Initial Catalogue Baseline synced with catalog-data.js
const DEFAULT_PRODUCTS = (window.NICKS_DEFAULT_PRODUCTS && window.NICKS_DEFAULT_PRODUCTS.length)
  ? window.NICKS_DEFAULT_PRODUCTS
  : [];
const DEFAULT_SERVICES = (window.NICKS_SERVICES && window.NICKS_SERVICES.length)
  ? window.NICKS_SERVICES
  : [];
const DEFAULT_CATEGORIES = (window.NICKS_CATEGORIES && window.NICKS_CATEGORIES.length)
  ? window.NICKS_CATEGORIES
  : [];

/* ==============================================================
   STATE MANAGEMENT
   ============================================================== */
let products = [];
let services = [];
let categories = [];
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
    if (raw !== null) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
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

function handleCloudSyncError(err, label = "Cloud save") {
  console.warn(`Firebase ${label} skipped/blocked:`, err.code || err.message);
  if (err.code !== "permission-denied") return;
  const user = window.NICKS_FIREBASE && window.NICKS_FIREBASE.auth && window.NICKS_FIREBASE.auth.currentUser;
  const adminEmail = (window.NICKS_CONFIG && window.NICKS_CONFIG.email) || "singhayush5304@gmail.com";
  if (!user) {
    showToast(`${label} saved locally — click '🔥 Firebase Sign-In' (${adminEmail}) above to sync to Firebase.`, "error");
  } else if ((user.email || "").toLowerCase() !== adminEmail.toLowerCase()) {
    showToast(`${label} blocked — signed in as ${user.email}; sign in with ${adminEmail}.`, "error");
  } else {
    showToast(`${label} blocked by Firestore Rules — publish latest firestore.rules in Firebase Console.`, "error");
  }
}

let cloudSyncTimer = null;
function syncToFirebaseCloud(list) {
  if (!window.NICKS_FIREBASE || typeof window.NICKS_FIREBASE.syncAllProducts !== "function") return;
  if (cloudSyncTimer) clearTimeout(cloudSyncTimer);
  cloudSyncTimer = setTimeout(async () => {
    try {
      await window.NICKS_FIREBASE.syncAllProducts(list);
    } catch (err) {
      handleCloudSyncError(err, "Product cloud save");
    }
  }, 300);
}

function saveProducts(newProducts, skipCloudSync = false) {
  products = newProducts;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
  updateMetrics();
  updateCategoryDropdowns();
  renderAdminProducts();
  if (!skipCloudSync) {
    syncToFirebaseCloud(products);
  }
}

/* ==============================================================
   EXPERT SERVICES PERSISTENCE & CHARGE CONTROLLER
   ============================================================== */
function loadServices() {
  try {
    const raw = localStorage.getItem(SERVICES_STORAGE_KEY);
    if (raw !== null) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (e) {}
  localStorage.setItem(SERVICES_STORAGE_KEY, JSON.stringify(DEFAULT_SERVICES));
  return [...DEFAULT_SERVICES];
}

let serviceCloudTimer = null;
function syncServicesToFirebaseCloud(list) {
  if (!window.NICKS_FIREBASE || typeof window.NICKS_FIREBASE.syncAllServices !== "function") return;
  if (serviceCloudTimer) clearTimeout(serviceCloudTimer);
  serviceCloudTimer = setTimeout(async () => {
    try {
      await window.NICKS_FIREBASE.syncAllServices(list);
    } catch (err) {
      handleCloudSyncError(err, "Service cloud save");
    }
  }, 300);
}

function saveServices(newServices, skipCloudSync = false) {
  services = newServices;
  localStorage.setItem(SERVICES_STORAGE_KEY, JSON.stringify(services));
  renderAdminServices();
  if (!skipCloudSync) {
    syncServicesToFirebaseCloud(services);
  }
}

function adjustServiceCharge(serviceId, delta) {
  const idx = services.findIndex(s => s.id === serviceId);
  if (idx === -1) return;
  const currentNum = extractNumericPrice(services[idx].price);
  const nextNum = currentNum === null ? Math.max(100, delta) : Math.max(0, currentNum + delta);
  const formatted = formatCurrency(nextNum);
  services[idx].price = formatted;
  saveServices([...services]);
  showToast(`Updated "${services[idx].title}" charge to ${formatted}`, "success");
  setTimeout(() => {
    const rowEl = document.querySelector(`[data-service-id="${serviceId}"]`);
    if (rowEl) {
      rowEl.classList.remove("price-updated-flash");
      void rowEl.offsetWidth;
      rowEl.classList.add("price-updated-flash");
    }
  }, 10);
}

function setDirectServiceCharge(serviceId, val) {
  const idx = services.findIndex(s => s.id === serviceId);
  if (idx === -1) return;
  const clean = (val || "").trim();
  if (!clean) return;
  services[idx].price = clean;
  saveServices([...services]);
  showToast(`Updated service charge to "${clean}"`, "success");
}

function renderAdminServices() {
  const listEl = document.getElementById("adminServiceList");
  const countBadge = document.getElementById("serviceCountBadge");
  if (!listEl) return;
  if (countBadge) countBadge.textContent = `${services.length} service${services.length === 1 ? "" : "s"}`;
  listEl.replaceChildren();

  if (!services.length) {
    listEl.innerHTML = `<div class="empty-state"><p>No services configured. Click "➕ Add Service" or "↺ Reset Services".</p></div>`;
    return;
  }

  const currentStep = parseInt(priceStepInput.value, 10) || 500;

  services.forEach(srv => {
    const row = document.createElement("article");
    row.className = "admin-product-row";
    row.setAttribute("data-service-id", srv.id);

    const thumb = document.createElement("div");
    thumb.className = "row-thumb";
    if (srv.image && (srv.image.startsWith("assets/") || srv.image.startsWith("http") || srv.image.startsWith("data:"))) {
      const img = document.createElement("img");
      img.src = srv.image;
      img.alt = srv.title;
      thumb.appendChild(img);
    } else {
      thumb.textContent = "🛠️";
    }

    const info = document.createElement("div");
    info.className = "row-info";
    info.innerHTML = `
      <div class="row-badge-cat">
        <span class="row-cat">EXPERT SERVICE</span>
        <span class="row-badge">${srv.duration || "60 MINS"}</span>
      </div>
      <h4 class="row-name" title="${srv.title}">${srv.title}</h4>
      <p class="row-desc" title="${srv.desc || ""}">${srv.desc || ""}</p>
    `;

    const priceBox = document.createElement("div");
    priceBox.className = "row-price-controller";

    const stepperMain = document.createElement("div");
    stepperMain.className = "price-stepper-main";

    const minusBtn = document.createElement("button");
    minusBtn.type = "button";
    minusBtn.className = "btn-step btn-step-minus";
    minusBtn.textContent = "−";
    minusBtn.title = `Decrease charge by ₹${currentStep}`;
    minusBtn.addEventListener("click", () => adjustServiceCharge(srv.id, -currentStep));

    const priceInputWrap = document.createElement("div");
    priceInputWrap.className = "price-input-box";
    const priceInput = document.createElement("input");
    priceInput.type = "text";
    priceInput.value = srv.price || "";
    priceInput.setAttribute("aria-label", `Charge for ${srv.title}`);
    priceInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        setDirectServiceCharge(srv.id, priceInput.value);
        priceInput.blur();
      }
    });
    priceInput.addEventListener("blur", () => {
      if (priceInput.value.trim() !== srv.price) {
        setDirectServiceCharge(srv.id, priceInput.value);
      }
    });
    priceInputWrap.appendChild(priceInput);

    const plusBtn = document.createElement("button");
    plusBtn.type = "button";
    plusBtn.className = "btn-step btn-step-plus";
    plusBtn.textContent = "+";
    plusBtn.title = `Increase charge by ₹${currentStep}`;
    plusBtn.addEventListener("click", () => adjustServiceCharge(srv.id, currentStep));

    stepperMain.append(minusBtn, priceInputWrap, plusBtn);

    const chipsRow = document.createElement("div");
    chipsRow.className = "row-quick-chips";
    [
      { label: "+₹100", delta: 100 },
      { label: "+₹500", delta: 500 },
      { label: "−₹100", delta: -100 },
      { label: "−₹500", delta: -500 }
    ].forEach(cs => {
      const cBtn = document.createElement("button");
      cBtn.type = "button";
      cBtn.className = "chip-stepper-btn";
      cBtn.textContent = cs.label;
      cBtn.addEventListener("click", () => adjustServiceCharge(srv.id, cs.delta));
      chipsRow.appendChild(cBtn);
    });

    priceBox.append(stepperMain, chipsRow);

    const actions = document.createElement("div");
    actions.className = "row-actions";

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "btn-icon";
    editBtn.title = "Edit service details";
    editBtn.textContent = "✏️";
    editBtn.addEventListener("click", () => openEditServiceModal(srv.id));

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "btn-icon btn-icon-danger";
    delBtn.title = "Delete service";
    delBtn.textContent = "🗑️";
    delBtn.addEventListener("click", () => {
      if (!confirm(`Delete "${srv.title}"?`)) return;
      saveServices(services.filter(x => x.id !== srv.id));
      showToast(`Deleted "${srv.title}"`, "success");
    });

    actions.append(editBtn, delBtn);
    row.append(thumb, info, priceBox, actions);
    listEl.appendChild(row);
  });
}

const serviceModal = document.getElementById("serviceModal");
const serviceForm = document.getElementById("serviceForm");
const editServiceId = document.getElementById("editServiceId");
const formSrvTitle = document.getElementById("formSrvTitle");
const formSrvPrice = document.getElementById("formSrvPrice");
const formSrvDuration = document.getElementById("formSrvDuration");
const formSrvImage = document.getElementById("formSrvImage");
const formSrvDesc = document.getElementById("formSrvDesc");

function openAddServiceModal() {
  document.getElementById("serviceModalTitle").textContent = "Add New Service ✦";
  serviceForm.reset();
  editServiceId.value = "";
  formSrvPrice.value = "₹1,499";
  formSrvDuration.value = "60 MINS";
  formSrvImage.value = "assets/service-assembly.jpg";
  serviceModal.style.display = "flex";
}

function openEditServiceModal(serviceId) {
  const srv = services.find(s => s.id === serviceId);
  if (!srv) return;
  document.getElementById("serviceModalTitle").textContent = "Edit Service Details";
  editServiceId.value = srv.id;
  formSrvTitle.value = srv.title || "";
  formSrvPrice.value = srv.price || "";
  formSrvDuration.value = srv.duration || "60 MINS";
  formSrvImage.value = srv.image || "assets/service-assembly.jpg";
  formSrvDesc.value = srv.desc || "";
  serviceModal.style.display = "flex";
}

document.getElementById("openAddServiceModalBtn")?.addEventListener("click", openAddServiceModal);
document.getElementById("closeServiceModal")?.addEventListener("click", () => { serviceModal.style.display = "none"; });
document.getElementById("cancelServiceBtn")?.addEventListener("click", () => { serviceModal.style.display = "none"; });
document.getElementById("resetServicesBtn")?.addEventListener("click", () => {
  if (!confirm("Restore the default 5 Expert Services and charges?")) return;
  saveServices([...DEFAULT_SERVICES]);
  showToast("Restored default Expert Services", "success");
});
serviceModal?.addEventListener("click", (e) => {
  if (e.target === serviceModal) serviceModal.style.display = "none";
});

serviceForm?.addEventListener("submit", (e) => {
  e.preventDefault();
  const id = editServiceId.value.trim();
  const title = formSrvTitle.value.trim();
  const price = formSrvPrice.value.trim() || "₹1,499";
  const duration = formSrvDuration.value.trim() || "60 MINS";
  const image = formSrvImage.value.trim() || "assets/service-assembly.jpg";
  const desc = formSrvDesc.value.trim();
  if (!title) return showToast("Please enter a service title", "error");

  if (id) {
    const idx = services.findIndex(s => s.id === id);
    if (idx !== -1) {
      services[idx] = { ...services[idx], title, price, duration, image, desc };
      saveServices([...services]);
      showToast(`Updated "${title}"`, "success");
    }
  } else {
    const newId = "srv-" + title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") + "-" + Date.now().toString(36).slice(-3);
    saveServices([{ id: newId, title, price, duration, image, desc }, ...services]);
    showToast(`Added service "${title}"!`, "success");
  }
  serviceModal.style.display = "none";
});

/* ==============================================================
   SHOP BY CATEGORY IMAGE CONTROLLER
   ============================================================== */
function compressImageDataUrl(file, onReady) {
  if (!file || !file.type || !file.type.startsWith("image/")) {
    showToast("Please select a valid image file (PNG, JPG, WEBP)", "error");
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
      let dataUrl = canvas.toDataURL("image/jpeg", 0.82);
      if (dataUrl.length > 460000) {
        dataUrl = canvas.toDataURL("image/jpeg", 0.65);
      }
      onReady(dataUrl);
    };
    img.src = event.target.result;
  };
  reader.readAsDataURL(file);
}

function loadCategories() {
  if (typeof window.nicksLoadCategories === "function") {
    return window.nicksLoadCategories();
  }
  return DEFAULT_CATEGORIES.map(c => ({ ...c }));
}

let categoryCloudTimer = null;
function syncCategoriesToFirebaseCloud(list) {
  if (!window.NICKS_FIREBASE || typeof window.NICKS_FIREBASE.syncAllCategories !== "function") return;
  if (categoryCloudTimer) clearTimeout(categoryCloudTimer);
  categoryCloudTimer = setTimeout(async () => {
    try {
      await window.NICKS_FIREBASE.syncAllCategories(list);
    } catch (err) {
      handleCloudSyncError(err, "Category cloud save");
    }
  }, 300);
}

function saveCategories(newCategories, skipCloudSync = false) {
  categories = newCategories;
  localStorage.setItem(CATEGORIES_STORAGE_KEY, JSON.stringify(categories));
  renderAdminCategories();
  if (!skipCloudSync) {
    syncCategoriesToFirebaseCloud(categories);
  }
}

function updateCategoryImageValue(catId, newImgVal) {
  const idx = categories.findIndex(c => c.id === catId);
  const cleanImg = (newImgVal || "").trim();
  if (idx === -1 || !cleanImg) return;
  categories[idx].image = cleanImg;
  saveCategories([...categories]);
  showToast(`Updated "${categories[idx].title}" image!`, "success");
}

function renderAdminCategories() {
  const listEl = document.getElementById("adminCategoryList");
  const countBadge = document.getElementById("categoryCountBadge");
  if (!listEl) return;
  if (countBadge) countBadge.textContent = `${categories.length} categor${categories.length === 1 ? "y" : "ies"}`;
  listEl.replaceChildren();

  categories.forEach(cat => {
    const row = document.createElement("article");
    row.className = "admin-product-row";
    row.setAttribute("data-category-id", cat.id);

    const thumb = document.createElement("div");
    thumb.className = "row-thumb";
    const img = document.createElement("img");
    img.src = cat.image || "assets/cat-cpu.jpg";
    img.alt = cat.title;
    img.onerror = () => { img.src = "assets/cat-cpu.jpg"; };
    thumb.appendChild(img);

    const info = document.createElement("div");
    info.className = "row-info";
    info.innerHTML = `
      <div class="row-badge-cat">
        <span class="row-cat">${cat.tag || "CATEGORY"}</span>
        <span class="row-badge">${cat.id}</span>
      </div>
      <h4 class="row-name">${cat.title}</h4>
      <p class="row-desc">${cat.subtitle || ""}</p>
    `;

    const imgControl = document.createElement("div");
    imgControl.className = "row-price-controller";
    imgControl.style.gap = "8px";

    const urlRow = document.createElement("div");
    urlRow.style.display = "flex";
    urlRow.style.gap = "6px";
    urlRow.style.alignItems = "center";

    const urlInput = document.createElement("input");
    urlInput.type = "text";
    urlInput.value = cat.image || "";
    urlInput.placeholder = "assets/cat-cpu.jpg or https://...";
    urlInput.setAttribute("aria-label", `Image URL for ${cat.title}`);
    urlInput.style.cssText = "background:#0a0a0f;border:1px solid rgba(255,255,255,0.12);color:#fff;padding:7px 10px;border-radius:8px;font-size:12px;width:190px;";
    urlInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        updateCategoryImageValue(cat.id, urlInput.value);
      }
    });

    const applyBtn = document.createElement("button");
    applyBtn.type = "button";
    applyBtn.className = "chip-stepper-btn";
    applyBtn.textContent = "Save URL";
    applyBtn.addEventListener("click", () => updateCategoryImageValue(cat.id, urlInput.value));

    urlRow.append(urlInput, applyBtn);

    const quickRow = document.createElement("div");
    quickRow.className = "row-quick-chips";

    const fileInput = document.createElement("input");
    fileInput.type = "file";
    fileInput.accept = "image/*";
    fileInput.style.display = "none";
    fileInput.addEventListener("change", () => {
      if (fileInput.files && fileInput.files[0]) {
        compressImageDataUrl(fileInput.files[0], (dataUrl) => {
          updateCategoryImageValue(cat.id, dataUrl);
        });
      }
    });

    const uploadBtn = document.createElement("button");
    uploadBtn.type = "button";
    uploadBtn.className = "chip-stepper-btn";
    uploadBtn.textContent = "📷 Upload Image";
    uploadBtn.addEventListener("click", () => fileInput.click());

    quickRow.append(fileInput, uploadBtn);
    imgControl.append(urlRow, quickRow);

    const actions = document.createElement("div");
    actions.className = "row-actions";

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "btn-icon";
    editBtn.title = "Edit category card & image";
    editBtn.textContent = "✏️";
    editBtn.addEventListener("click", () => openEditCategoryModal(cat.id));

    const resetOneBtn = document.createElement("button");
    resetOneBtn.type = "button";
    resetOneBtn.className = "btn-icon";
    resetOneBtn.title = "Restore default image";
    resetOneBtn.textContent = "↺";
    resetOneBtn.addEventListener("click", () => {
      const def = DEFAULT_CATEGORIES.find(d => d.id === cat.id);
      if (def) {
        const idx = categories.findIndex(c => c.id === cat.id);
        categories[idx] = { ...def };
        saveCategories([...categories]);
        showToast(`Restored default image for "${def.title}"`, "success");
      }
    });

    actions.append(editBtn, resetOneBtn);
    row.append(thumb, info, imgControl, actions);
    listEl.appendChild(row);
  });
}

const categoryModal = document.getElementById("categoryModal");
const categoryForm = document.getElementById("categoryForm");
const editCategoryId = document.getElementById("editCategoryId");
const formCatTitle = document.getElementById("formCatTitle");
const formCatTag = document.getElementById("formCatTag");
const formCatSubtitle = document.getElementById("formCatSubtitle");
const formCatImageUrl = document.getElementById("formCatImageUrl");
const formCatImageFile = document.getElementById("formCatImageFile");
const catModalPreviewImg = document.getElementById("catModalPreviewImg");

function openEditCategoryModal(catId) {
  const cat = categories.find(c => c.id === catId);
  if (!cat || !categoryModal) return;
  document.getElementById("categoryModalTitle").textContent = `Edit "${cat.title}" Card`;
  editCategoryId.value = cat.id;
  formCatTitle.value = cat.title || "";
  formCatTag.value = cat.tag || "";
  formCatSubtitle.value = cat.subtitle || "";
  formCatImageUrl.value = cat.image || "";
  catModalPreviewImg.src = cat.image || "assets/cat-cpu.jpg";
  categoryModal.style.display = "flex";
}

formCatImageUrl?.addEventListener("input", () => {
  const v = formCatImageUrl.value.trim();
  if (v) catModalPreviewImg.src = v;
});
document.getElementById("catUploadFileBtn")?.addEventListener("click", () => formCatImageFile?.click());
formCatImageFile?.addEventListener("change", () => {
  if (formCatImageFile.files && formCatImageFile.files[0]) {
    compressImageDataUrl(formCatImageFile.files[0], (dataUrl) => {
      formCatImageUrl.value = dataUrl;
      catModalPreviewImg.src = dataUrl;
      showToast("Category image ready — click Save Category!", "info");
    });
  }
});
document.getElementById("closeCategoryModal")?.addEventListener("click", () => { categoryModal.style.display = "none"; });
document.getElementById("cancelCategoryBtn")?.addEventListener("click", () => { categoryModal.style.display = "none"; });
categoryModal?.addEventListener("click", (e) => {
  if (e.target === categoryModal) categoryModal.style.display = "none";
});
document.getElementById("resetCategoriesBtn")?.addEventListener("click", () => {
  if (!confirm("Restore default images & titles for all 17 categories?")) return;
  saveCategories(DEFAULT_CATEGORIES.map(c => ({ ...c })));
  showToast("Restored default Category Images", "success");
});

categoryForm?.addEventListener("submit", (e) => {
  e.preventDefault();
  const id = editCategoryId.value.trim();
  const idx = categories.findIndex(c => c.id === id);
  if (idx === -1) return;
  const title = formCatTitle.value.trim();
  const image = formCatImageUrl.value.trim();
  if (!title || !image) return showToast("Category title and image are required.", "error");
  categories[idx] = {
    ...categories[idx],
    title,
    tag: formCatTag.value.trim(),
    subtitle: formCatSubtitle.value.trim(),
    image
  };
  saveCategories([...categories]);
  categoryModal.style.display = "none";
  showToast(`Saved "${title}" category image!`, "success");
});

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
    if (p.symbol && (p.symbol.startsWith("http://") || p.symbol.startsWith("https://") || p.symbol.startsWith("data:") || (p.symbol.startsWith("assets/") || p.symbol.startsWith("images/")) || /\.(jpeg|jpg|png|webp|svg|gif)$/i.test(p.symbol))) {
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

  const isImage = val.startsWith("data:") || val.startsWith("http://") || val.startsWith("https://") || (val.startsWith("assets/") || val.startsWith("images/")) || /\.(jpeg|jpg|png|webp|svg|gif)$/i.test(val);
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
  if (symbolVal.startsWith("http://") || symbolVal.startsWith("https://") || symbolVal.startsWith("data:") || (symbolVal.startsWith("assets/") || symbolVal.startsWith("images/")) || /\.(jpeg|jpg|png|webp|svg|gif)$/i.test(symbolVal)) {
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
  const confirmed = confirm("Are you sure you want to reset the store to the default store catalogue?\n\nAny custom products or price changes will be restored to defaults.");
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
  renderAdminServices();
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
  if (e.key === SERVICES_STORAGE_KEY) {
    services = loadServices();
    renderAdminServices();
  }
  if (e.key === CATEGORIES_STORAGE_KEY) {
    categories = loadCategories();
    renderAdminCategories();
  }
});

// Listen to live Firebase Firestore sync & status
window.addEventListener("nicks:products-synced", (e) => {
  if (e.detail && Array.isArray(e.detail.products)) {
    products = e.detail.products;
    updateMetrics();
    updateCategoryDropdowns();
    renderAdminProducts();
  }
});

window.addEventListener("nicks:services-synced", (e) => {
  if (e.detail && Array.isArray(e.detail.services)) {
    services = e.detail.services;
    renderAdminServices();
  }
});

window.addEventListener("nicks:categories-synced", (e) => {
  if (e.detail && Array.isArray(e.detail.categories)) {
    categories = e.detail.categories;
    renderAdminCategories();
  }
});

let lastFirebaseStatus = "connecting";
let lastFirebaseDetail = "";

function updateFirebaseStatusUI(status, detail) {
  if (status) lastFirebaseStatus = status;
  if (detail !== undefined) lastFirebaseDetail = detail;

  const badge = document.getElementById("firebaseSyncBadge");
  if (!badge) return;

  const user = window.NICKS_FIREBASE && window.NICKS_FIREBASE.auth && window.NICKS_FIREBASE.auth.currentUser;
  const adminEmail = (window.NICKS_CONFIG && window.NICKS_CONFIG.email) || "singhayush5304@gmail.com";
  const isAdminSignedIn = Boolean(user && (user.email || "").toLowerCase() === adminEmail.toLowerCase());

  if (lastFirebaseStatus === "connected") {
    if (isAdminSignedIn) {
      badge.style.color = "#34d399";
      badge.style.borderColor = "rgba(16, 185, 129, 0.35)";
      badge.innerHTML = `<span class="pulse-dot"></span> Firebase Cloud Ready`;
      badge.title = `Connected & signed in as ${user.email} (${lastFirebaseDetail})`;
    } else {
      badge.style.color = "#fbbf24";
      badge.style.borderColor = "rgba(245, 158, 11, 0.4)";
      badge.innerHTML = `<span class="pulse-dot" style="background:#f59e0b;box-shadow:0 0 8px #f59e0b;"></span> Read-Only (Sign In Required)`;
      badge.title = user
        ? `Signed in as ${user.email} — cloud writes require ${adminEmail}`
        : `Click '🔥 Firebase Sign-In' (${adminEmail}) to save changes to Firebase`;
    }
  } else if (lastFirebaseStatus === "error") {
    badge.style.color = "#fbbf24";
    badge.style.borderColor = "rgba(245, 158, 11, 0.4)";
    badge.innerHTML = `<span class="pulse-dot" style="background:#f59e0b;box-shadow:0 0 8px #f59e0b;"></span> Local + Setup Rules`;
    badge.title = `Firestore listener note: ${lastFirebaseDetail}`;
  }
}

window.addEventListener("nicks:firebase-status", (e) => {
  if (e.detail) updateFirebaseStatusUI(e.detail.status, e.detail.detail);
});

const fbAdminAuthBtn = document.getElementById("firebaseAdminAuthBtn");
if (fbAdminAuthBtn) {
  fbAdminAuthBtn.addEventListener("click", async () => {
    if (!window.NICKS_FIREBASE) return showToast("Firebase SDK still loading...", "error");
    try {
      if (window.NICKS_FIREBASE.auth.currentUser) {
        await window.NICKS_FIREBASE.signOutUser();
        showToast("Signed out from Firebase Admin.", "info");
      } else {
        const u = await window.NICKS_FIREBASE.signInGoogle();
        showToast(`Firebase Admin signed in as ${u.email}`, "success");
      }
    } catch (err) {
      showToast(`Firebase Sign-In: ${err.message || err.code}`, "error");
    }
  });
}

function wireFirebaseAuthWatcher() {
  if (!window.NICKS_FIREBASE || typeof window.NICKS_FIREBASE.listenAuth !== "function") {
    setTimeout(wireFirebaseAuthWatcher, 250);
    return;
  }
  if (window.NICKS_FIREBASE.status) {
    updateFirebaseStatusUI(window.NICKS_FIREBASE.status, window.NICKS_FIREBASE.statusDetail);
  }
  window.NICKS_FIREBASE.listenAuth((user) => {
    updateFirebaseStatusUI();
    if (!fbAdminAuthBtn) return;
    if (user) {
      fbAdminAuthBtn.textContent = `🔥 ${user.email || "Firebase Connected"}`;
      fbAdminAuthBtn.title = "Click to sign out from Firebase Admin";
    } else {
      fbAdminAuthBtn.textContent = "🔥 Firebase Sign-In";
      fbAdminAuthBtn.title = "Sign in with Firebase Admin Google Account for Cloud Writes";
    }
  });
}
wireFirebaseAuthWatcher();

/* ==============================================================
   BULK ADD MULTIPLE PRODUCTS (GRID + MULTI-PHOTO + CSV PASTE)
   ============================================================== */
const bulkAddModal = document.getElementById("bulkAddModal");
const bulkGridBody = document.getElementById("bulkGridBody");
const bulkReadyCountText = document.getElementById("bulkReadyCountText");
const bulkApplyCatSelect = document.getElementById("bulkApplyCatSelect");
const bulkPasteDefaultCat = document.getElementById("bulkPasteDefaultCat");
const bulkPasteTextarea = document.getElementById("bulkPasteTextarea");
const bulkPastePreviewCount = document.getElementById("bulkPastePreviewCount");
const tabBulkGridBtn = document.getElementById("tabBulkGridBtn");
const tabBulkPasteBtn = document.getElementById("tabBulkPasteBtn");
const bulkGridPanel = document.getElementById("bulkGridPanel");
const bulkPastePanel = document.getElementById("bulkPastePanel");

const BULK_DEFAULT_CATEGORIES = [
  "PCs & Builds",
  "Processors (CPU)",
  "Graphics Cards (GPU)",
  "Motherboards",
  "RAM & Memory",
  "Storage (SSD/HDD)",
  "Power Supplies (PSU)",
  "Cabinets & Cases",
  "Cooling Solutions",
  "Accessories & Peripherals",
  "Laptops",
  "Gaming Monitors",
  "Certified Used"
];

let bulkRows = [];

function getBulkCategoryOptions() {
  const set = new Set(BULK_DEFAULT_CATEGORIES);
  products.forEach(p => { if (p.category && p.category.trim()) set.add(p.category.trim()); });
  return Array.from(set);
}

function populateBulkCategoryDropdowns() {
  const opts = getBulkCategoryOptions();
  [bulkApplyCatSelect, bulkPasteDefaultCat].forEach(sel => {
    if (!sel) return;
    const prev = sel.value;
    sel.replaceChildren();
    opts.forEach(c => {
      const o = document.createElement("option");
      o.value = c;
      o.textContent = c;
      sel.appendChild(o);
    });
    if (prev && opts.includes(prev)) sel.value = prev;
  });
}

function makeEmptyBulkRow(overrides = {}) {
  return {
    name: "",
    category: "",
    price: "",
    badge: "NEW ARRIVAL",
    description: "",
    symbol: "🖥️",
    ...overrides
  };
}

function formatBulkPrice(raw) {
  const clean = (raw || "").trim();
  if (!clean) return "Ask for price";
  if (/^\d+$/.test(clean)) {
    return formatCurrency(parseInt(clean, 10));
  }
  return clean;
}

function createUniqueProductId(name, indexOffset = 0) {
  const slug = String(name || "item").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 48) || "item";
  const rand = Math.random().toString(36).slice(2, 6);
  return `${slug}-${Date.now().toString(36)}-${indexOffset}${rand}`;
}

function updateBulkReadyCount() {
  if (!bulkReadyCountText) return;
  const ready = bulkRows.filter(r => r.name.trim() && r.category.trim()).length;
  bulkReadyCountText.textContent = `${ready} valid product${ready === 1 ? "" : "s"} ready`;
  const saveBtn = document.getElementById("saveBulkGridBtn");
  if (saveBtn) saveBtn.textContent = ready ? `Save ${ready} Product${ready === 1 ? "" : "s"} ✦` : "Save All Products ✦";
}

function renderBulkGrid() {
  if (!bulkGridBody) return;
  const catOpts = getBulkCategoryOptions();
  bulkGridBody.replaceChildren();

  bulkRows.forEach((rowData, idx) => {
    const tr = document.createElement("tr");

    // #
    const tdNum = document.createElement("td");
    tdNum.textContent = String(idx + 1);
    tdNum.style.color = "#8c889f";
    tdNum.style.textAlign = "center";

    // Photo cell
    const tdPhoto = document.createElement("td");
    const photoWrap = document.createElement("div");
    photoWrap.className = "bulk-photo-cell";

    const thumb = document.createElement("div");
    thumb.className = "bulk-row-thumb";
    const sym = (rowData.symbol || "🖥️").trim();
    if (sym.startsWith("data:") || sym.startsWith("http") || sym.startsWith("assets/") || sym.startsWith("images/")) {
      const img = document.createElement("img");
      img.src = sym;
      img.alt = "Photo";
      thumb.appendChild(img);
    } else {
      thumb.textContent = sym;
    }

    const fileIn = document.createElement("input");
    fileIn.type = "file";
    fileIn.accept = "image/*";
    fileIn.style.display = "none";
    fileIn.addEventListener("change", () => {
      if (fileIn.files && fileIn.files[0]) {
        compressImageDataUrl(fileIn.files[0], (dataUrl) => {
          bulkRows[idx].symbol = dataUrl;
          renderBulkGrid();
        });
      }
    });

    const camBtn = document.createElement("button");
    camBtn.type = "button";
    camBtn.className = "chip-btn";
    camBtn.textContent = "📷";
    camBtn.title = "Upload product image";
    camBtn.addEventListener("click", () => fileIn.click());

    photoWrap.append(thumb, fileIn, camBtn);
    tdPhoto.appendChild(photoWrap);

    // Name
    const tdName = document.createElement("td");
    const nameIn = document.createElement("input");
    nameIn.type = "text";
    nameIn.value = rowData.name;
    nameIn.placeholder = "e.g. RTX 4060 8GB OC";
    nameIn.addEventListener("input", () => {
      bulkRows[idx].name = nameIn.value;
      updateBulkReadyCount();
    });
    tdName.appendChild(nameIn);

    // Category
    const tdCat = document.createElement("td");
    const catSel = document.createElement("select");
    const blankOpt = document.createElement("option");
    blankOpt.value = "";
    blankOpt.textContent = "-- Select Category --";
    catSel.appendChild(blankOpt);
    catOpts.forEach(c => {
      const o = document.createElement("option");
      o.value = c;
      o.textContent = c;
      catSel.appendChild(o);
    });
    if (rowData.category && !catOpts.includes(rowData.category)) {
      const customO = document.createElement("option");
      customO.value = rowData.category;
      customO.textContent = rowData.category;
      catSel.appendChild(customO);
    }
    catSel.value = rowData.category || "";
    catSel.addEventListener("change", () => {
      bulkRows[idx].category = catSel.value;
      updateBulkReadyCount();
    });
    tdCat.appendChild(catSel);

    // Price
    const tdPrice = document.createElement("td");
    const priceIn = document.createElement("input");
    priceIn.type = "text";
    priceIn.value = rowData.price;
    priceIn.placeholder = "₹14,999 or 14999";
    priceIn.addEventListener("input", () => {
      bulkRows[idx].price = priceIn.value;
    });
    tdPrice.appendChild(priceIn);

    // Badge
    const tdBadge = document.createElement("td");
    const badgeIn = document.createElement("input");
    badgeIn.type = "text";
    badgeIn.value = rowData.badge;
    badgeIn.placeholder = "NEW ARRIVAL";
    badgeIn.addEventListener("input", () => {
      bulkRows[idx].badge = badgeIn.value;
    });
    tdBadge.appendChild(badgeIn);

    // Description
    const tdDesc = document.createElement("td");
    const descIn = document.createElement("input");
    descIn.type = "text";
    descIn.value = rowData.description;
    descIn.placeholder = "Key specs / warranty...";
    descIn.addEventListener("input", () => {
      bulkRows[idx].description = descIn.value;
    });
    tdDesc.appendChild(descIn);

    // Remove row
    const tdDel = document.createElement("td");
    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "chip-btn";
    delBtn.textContent = "✕";
    delBtn.title = "Remove row";
    delBtn.addEventListener("click", () => {
      bulkRows.splice(idx, 1);
      if (!bulkRows.length) bulkRows.push(makeEmptyBulkRow());
      renderBulkGrid();
    });
    tdDel.appendChild(delBtn);

    tr.append(tdNum, tdPhoto, tdName, tdCat, tdPrice, tdBadge, tdDesc, tdDel);
    bulkGridBody.appendChild(tr);
  });

  updateBulkReadyCount();
}

function splitCsvLine(line, delimiter) {
  if (delimiter !== ",") return line.split(delimiter).map(s => s.trim());
  const out = [];
  let cur = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') { cur += '"'; i++; }
      else inQuotes = !inQuotes;
    } else if (ch === "," && !inQuotes) {
      out.push(cur.trim());
      cur = "";
    } else {
      cur += ch;
    }
  }
  out.push(cur.trim());
  return out;
}

function parseBulkTextLines(rawText, defaultCat) {
  const lines = String(rawText || "").split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  const parsed = [];
  lines.forEach((line, idx) => {
    const delimiter = line.includes("|") ? "|" : line.includes("\t") ? "\t" : line.includes(";") ? ";" : ",";
    const cols = splitCsvLine(line, delimiter);
    if (idx === 0 && /^name|product/i.test(cols[0]) && (/category/i.test(cols[1] || "") || /price/i.test(cols[1] || "") || /price/i.test(cols[2] || ""))) {
      return; // Skip CSV header row
    }
    const name = (cols[0] || "").trim();
    if (!name) return;

    let category = defaultCat || "PCs & Builds";
    let price = "";
    let badge = "NEW ARRIVAL";
    let description = "";
    let symbol = "🖥️";

    // Handle 2-column format: Name | Price
    if (cols.length === 2) {
      price = cols[1];
    } else {
      category = (cols[1] || "").trim() || category;
      price = (cols[2] || "").trim();
      badge = (cols[3] || "").trim() || "NEW ARRIVAL";
      description = (cols[4] || "").trim();
      symbol = (cols[5] || "").trim() || "🖥️";
    }

    parsed.push(makeEmptyBulkRow({ name, category, price, badge, description, symbol }));
  });
  return parsed;
}

function switchBulkTab(mode) {
  const isGrid = mode === "grid";
  tabBulkGridBtn?.classList.toggle("active", isGrid);
  tabBulkPasteBtn?.classList.toggle("active", !isGrid);
  if (bulkGridPanel) bulkGridPanel.style.display = isGrid ? "block" : "none";
  if (bulkPastePanel) bulkPastePanel.style.display = isGrid ? "none" : "block";
}

function openBulkAddModal() {
  populateBulkCategoryDropdowns();
  if (!bulkRows.length) {
    bulkRows = Array.from({ length: 5 }, () => makeEmptyBulkRow());
  }
  switchBulkTab("grid");
  renderBulkGrid();
  if (bulkAddModal) bulkAddModal.style.display = "flex";
}

function commitBulkRows(rowsToSave) {
  const validRows = rowsToSave.filter(r => r.name.trim() && r.category.trim());
  if (!validRows.length) {
    showToast("Please enter at least one product with Name and Category.", "error");
    return false;
  }
  const createdProducts = validRows.map((r, i) => ({
    id: createUniqueProductId(r.name, i),
    name: r.name.trim(),
    category: r.category.trim(),
    price: formatBulkPrice(r.price),
    badge: (r.badge || "NEW ARRIVAL").trim(),
    description: (r.description || "").trim(),
    symbol: (r.symbol || "🖥️").trim()
  }));
  saveProducts([...createdProducts, ...products]);
  showToast(`Added ${createdProducts.length} product${createdProducts.length === 1 ? "" : "s"} at once!`, "success");
  return true;
}

document.getElementById("openBulkAddBtn")?.addEventListener("click", openBulkAddModal);
document.getElementById("closeBulkAddModal")?.addEventListener("click", () => { if (bulkAddModal) bulkAddModal.style.display = "none"; });
document.getElementById("cancelBulkAddBtn")?.addEventListener("click", () => { if (bulkAddModal) bulkAddModal.style.display = "none"; });
bulkAddModal?.addEventListener("click", (e) => { if (e.target === bulkAddModal) bulkAddModal.style.display = "none"; });

tabBulkGridBtn?.addEventListener("click", () => switchBulkTab("grid"));
tabBulkPasteBtn?.addEventListener("click", () => switchBulkTab("paste"));

document.getElementById("bulkAdd1RowBtn")?.addEventListener("click", () => {
  bulkRows.push(makeEmptyBulkRow());
  renderBulkGrid();
});
document.getElementById("bulkAdd5RowsBtn")?.addEventListener("click", () => {
  for (let i = 0; i < 5; i++) bulkRows.push(makeEmptyBulkRow());
  renderBulkGrid();
});
document.getElementById("bulkAdd10RowsBtn")?.addEventListener("click", () => {
  for (let i = 0; i < 10; i++) bulkRows.push(makeEmptyBulkRow());
  renderBulkGrid();
});
document.getElementById("bulkClearRowsBtn")?.addEventListener("click", () => {
  bulkRows = Array.from({ length: 5 }, () => makeEmptyBulkRow());
  renderBulkGrid();
});
document.getElementById("bulkApplyCatBtn")?.addEventListener("click", () => {
  const chosen = bulkApplyCatSelect?.value || "";
  if (!chosen) return;
  let updated = 0;
  bulkRows.forEach(r => {
    if (!r.category) {
      r.category = chosen;
      updated++;
    }
  });
  renderBulkGrid();
  showToast(updated ? `Applied "${chosen}" to ${updated} rows` : "All rows already have a category", "info");
});

const bulkMultiPhotoInput = document.getElementById("bulkMultiPhotoInput");
document.getElementById("bulkMultiPhotoBtn")?.addEventListener("click", () => bulkMultiPhotoInput?.click());
bulkMultiPhotoInput?.addEventListener("change", () => {
  const files = Array.from(bulkMultiPhotoInput.files || []);
  if (!files.length) return;
  const defaultCat = bulkApplyCatSelect?.value || "";
  // Drop untouched trailing empty rows if user uploaded photos right after opening modal
  bulkRows = bulkRows.filter(r => r.name.trim() || r.price.trim() || (r.symbol && r.symbol !== "🖥️"));
  let remaining = files.length;
  files.forEach(file => {
    const cleanTitle = file.name.replace(/\.[^/.]+$/, "").replace(/[_-]+/g, " ").replace(/\s+/g, " ").trim();
    compressImageDataUrl(file, (dataUrl) => {
      bulkRows.push(makeEmptyBulkRow({
        name: cleanTitle,
        category: defaultCat,
        symbol: dataUrl
      }));
      remaining--;
      if (remaining === 0) {
        renderBulkGrid();
        showToast(`Loaded ${files.length} photo rows! Enter prices and click Save.`, "success");
      }
    });
  });
  bulkMultiPhotoInput.value = "";
});

document.getElementById("saveBulkGridBtn")?.addEventListener("click", () => {
  if (commitBulkRows(bulkRows)) {
    bulkRows = [];
    if (bulkAddModal) bulkAddModal.style.display = "none";
  }
});

bulkPasteTextarea?.addEventListener("input", () => {
  const parsed = parseBulkTextLines(bulkPasteTextarea.value, bulkPasteDefaultCat?.value);
  if (bulkPastePreviewCount) {
    bulkPastePreviewCount.textContent = `${parsed.length} product line${parsed.length === 1 ? "" : "s"} detected`;
  }
});

const bulkCsvFileInput = document.getElementById("bulkCsvFileInput");
document.getElementById("bulkUploadCsvBtn")?.addEventListener("click", () => bulkCsvFileInput?.click());
bulkCsvFileInput?.addEventListener("change", () => {
  const file = bulkCsvFileInput.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (ev) => {
    if (bulkPasteTextarea) {
      bulkPasteTextarea.value = String(ev.target?.result || "");
      bulkPasteTextarea.dispatchEvent(new Event("input"));
      showToast(`Loaded "${file.name}"!`, "success");
    }
  };
  reader.readAsText(file);
  bulkCsvFileInput.value = "";
});

document.getElementById("downloadSampleCsvBtn")?.addEventListener("click", () => {
  const csv = [
    "Name,Category,Price,Badge,Description,Image",
    '"AMD Ryzen 5 5600X","Processors (CPU)","₹12,499","HOT 🔥","6 Cores 12 Threads AM4 Processor",""',
    '"NVIDIA RTX 4060 8GB OC","Graphics Cards (GPU)","₹28,999","NEW ARRIVAL","8GB GDDR6 Dual Fan Graphics Card",""',
    '"Corsair Vengeance 16GB DDR4","RAM & Memory","₹3,299","BESTSELLER","16GB 3200MHz CL16 Desktop RAM",""'
  ].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "nicks-bulk-products-template.csv";
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
});

document.getElementById("loadPasteToGridBtn")?.addEventListener("click", () => {
  const parsed = parseBulkTextLines(bulkPasteTextarea?.value || "", bulkPasteDefaultCat?.value);
  if (!parsed.length) return showToast("Paste at least one product line first.", "error");
  bulkRows = parsed;
  switchBulkTab("grid");
  renderBulkGrid();
  showToast(`Loaded ${parsed.length} rows into Grid — attach photos & click Save!`, "info");
});

document.getElementById("savePasteDirectBtn")?.addEventListener("click", () => {
  const parsed = parseBulkTextLines(bulkPasteTextarea?.value || "", bulkPasteDefaultCat?.value);
  if (commitBulkRows(parsed)) {
    if (bulkPasteTextarea) bulkPasteTextarea.value = "";
    if (bulkPastePreviewCount) bulkPastePreviewCount.textContent = "0 lines detected";
    if (bulkAddModal) bulkAddModal.style.display = "none";
  }
});

/* ==============================================================
   INITIALIZATION
   ============================================================== */
checkAuth();
products = loadProducts();
services = loadServices();
categories = loadCategories();
updateMetrics();
updateCategoryDropdowns();
renderAdminProducts();
renderAdminServices();
renderAdminCategories();
