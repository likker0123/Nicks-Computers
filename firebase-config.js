/* ==============================================================
   NICKS COMPUTERS - FIREBASE CLOUD SDK INTEGRATION (v11.1.0 Modular CDN)
   Project: nicks-computers-da269
   Provides: Firebase App, Analytics, Cloud Firestore Live Sync, & Auth
   ============================================================== */

import { initializeApp } from "https://www.gstatic.com/firebasejs/11.1.0/firebase-app.js";
import { getAnalytics, isSupported as isAnalyticsSupported } from "https://www.gstatic.com/firebasejs/11.1.0/firebase-analytics.js";
import {
  getFirestore,
  collection,
  doc,
  getDocs,
  setDoc,
  deleteDoc,
  onSnapshot,
  query,
  where,
  writeBatch
} from "https://www.gstatic.com/firebasejs/11.1.0/firebase-firestore.js";
import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  onAuthStateChanged,
  updateProfile
} from "https://www.gstatic.com/firebasejs/11.1.0/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyA8SGS3nu19Sq-r7vstaXLK-aVr5fCWciE",
  authDomain: "nicks-computers-da269.firebaseapp.com",
  projectId: "nicks-computers-da269",
  storageBucket: "nicks-computers-da269.firebasestorage.app",
  messagingSenderId: "448690687219",
  appId: "1:448690687219:web:148114b0ce602e603cbb86",
  measurementId: "G-CHG1XXDZBJ"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

let analytics = null;
isAnalyticsSupported()
  .then((ok) => {
    if (ok) analytics = getAnalytics(app);
  })
  .catch(() => {});

const STORAGE_KEY = (window.NICKS_CONFIG && window.NICKS_CONFIG.storageKey) || "nicks_computers_products_v4";
const SERVICES_STORAGE_KEY = (window.NICKS_CONFIG && window.NICKS_CONFIG.servicesStorageKey) || "nicks_computers_services_v1";
const CATEGORIES_STORAGE_KEY = (window.NICKS_CONFIG && window.NICKS_CONFIG.categoriesStorageKey) || "nicks_computers_categories_v1";

function dispatchCategoriesUpdated(categories) {
  try {
    localStorage.setItem(CATEGORIES_STORAGE_KEY, JSON.stringify(categories));
  } catch (e) {}
  window.dispatchEvent(new CustomEvent("nicks:categories-synced", { detail: { categories } }));
}

function dispatchServicesUpdated(services) {
  try {
    localStorage.setItem(SERVICES_STORAGE_KEY, JSON.stringify(services));
  } catch (e) {}
  window.dispatchEvent(new CustomEvent("nicks:services-synced", { detail: { services } }));
}

function dispatchProductsUpdated(products) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
  } catch (e) {}
  window.dispatchEvent(new CustomEvent("nicks:products-synced", { detail: { products } }));
}

function dispatchStatus(status, detail = "") {
  window.NICKS_FIREBASE.status = status;
  window.NICKS_FIREBASE.statusDetail = detail;
  window.dispatchEvent(new CustomEvent("nicks:firebase-status", { detail: { status, detail } }));
}

/* ==============================================================
   FIRESTORE PRODUCTS SYNC
   ============================================================== */
let unsubscribeProducts = null;

function subscribeProducts(onUpdate) {
  if (unsubscribeProducts) unsubscribeProducts();
  const colRef = collection(db, "products");
  unsubscribeProducts = onSnapshot(
    colRef,
    (snapshot) => {
      const list = [];
      snapshot.forEach((docSnap) => {
        list.push({ id: docSnap.id, ...docSnap.data() });
      });
      // Sort newest updated/created first if timestamps exist
      list.sort((a, b) => (b.updatedAt || b.createdAt || 0) - (a.updatedAt || a.createdAt || 0));
      dispatchProductsUpdated(list);
      dispatchStatus("connected", `${list.length} products live`);
      if (typeof onUpdate === "function") onUpdate(list);
    },
    (error) => {
      console.warn("Firestore products listener:", error.code || error.message);
      dispatchStatus("error", error.code || error.message);
    }
  );
  return unsubscribeProducts;
}

async function upsertProduct(product) {
  if (!product || !product.id) return false;
  const payload = {
    ...product,
    updatedAt: Date.now(),
    createdAt: product.createdAt || Date.now()
  };
  await setDoc(doc(db, "products", product.id), payload, { merge: true });
  return true;
}

async function removeProduct(productId) {
  if (!productId) return false;
  await deleteDoc(doc(db, "products", productId));
  return true;
}

async function syncAllProducts(productsList) {
  const colRef = collection(db, "products");
  const existingSnap = await getDocs(colRef);
  const existingCreatedAt = new Map();
  const nextIds = new Set(productsList.map((p) => p.id));

  const ops = [];
  existingSnap.forEach((docSnap) => {
    const data = docSnap.data();
    if (data && data.createdAt !== undefined) {
      existingCreatedAt.set(docSnap.id, data.createdAt);
    }
    if (!nextIds.has(docSnap.id)) {
      ops.push({ type: "delete", ref: docSnap.ref });
    }
  });

  const now = Date.now();
  productsList.forEach((p, idx) => {
    const preservedCreatedAt = existingCreatedAt.has(p.id)
      ? existingCreatedAt.get(p.id)
      : (p.createdAt !== undefined ? p.createdAt : (now - idx));
    ops.push({
      type: "set",
      ref: doc(db, "products", p.id),
      data: {
        ...p,
        updatedAt: now - idx,
        createdAt: preservedCreatedAt
      }
    });
  });

  for (let i = 0; i < ops.length; i += 400) {
    const batch = writeBatch(db);
    ops.slice(i, i + 400).forEach((op) => {
      if (op.type === "delete") batch.delete(op.ref);
      else batch.set(op.ref, op.data);
    });
    await batch.commit();
  }
  return true;
}

/* ==============================================================
   FIRESTORE SERVICES SYNC
   ============================================================== */
let unsubscribeServices = null;

function subscribeServices(onUpdate) {
  if (unsubscribeServices) unsubscribeServices();
  const colRef = collection(db, "services");
  unsubscribeServices = onSnapshot(
    colRef,
    (snapshot) => {
      if (snapshot.empty) return;
      const list = [];
      snapshot.forEach((docSnap) => {
        list.push({ id: docSnap.id, ...docSnap.data() });
      });
      list.sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
      dispatchServicesUpdated(list);
      if (typeof onUpdate === "function") onUpdate(list);
    },
    (error) => {
      console.warn("Firestore services listener:", error.code || error.message);
    }
  );
  return unsubscribeServices;
}

async function syncAllServices(servicesList) {
  const colRef = collection(db, "services");
  const existingSnap = await getDocs(colRef);
  const existingCreatedAt = new Map();
  const batch = writeBatch(db);
  const nextIds = new Set(servicesList.map((s) => s.id));

  existingSnap.forEach((docSnap) => {
    const data = docSnap.data();
    if (data && data.createdAt !== undefined) {
      existingCreatedAt.set(docSnap.id, data.createdAt);
    }
    if (!nextIds.has(docSnap.id)) {
      batch.delete(docSnap.ref);
    }
  });

  const now = Date.now();
  servicesList.forEach((s, idx) => {
    const { orderIndex, ...cleanService } = s;
    const preservedCreatedAt = existingCreatedAt.has(s.id)
      ? existingCreatedAt.get(s.id)
      : (cleanService.createdAt !== undefined ? cleanService.createdAt : (now + idx));
    batch.set(doc(db, "services", s.id), {
      ...cleanService,
      updatedAt: now,
      createdAt: preservedCreatedAt
    });
  });

  await batch.commit();
  return true;
}

/* ==============================================================
   FIRESTORE CATEGORIES SYNC
   ============================================================== */
let unsubscribeCategories = null;

function subscribeCategories(onUpdate) {
  if (unsubscribeCategories) unsubscribeCategories();
  const colRef = collection(db, "categories");
  unsubscribeCategories = onSnapshot(
    colRef,
    (snapshot) => {
      if (snapshot.empty) return;
      const defaults = window.NICKS_CATEGORIES || [];
      const byId = new Map();
      snapshot.forEach((docSnap) => {
        byId.set(docSnap.id, { id: docSnap.id, ...docSnap.data() });
      });
      const merged = defaults.length
        ? defaults.map(def => (byId.has(def.id) ? { ...def, ...byId.get(def.id) } : { ...def }))
        : Array.from(byId.values());
      dispatchCategoriesUpdated(merged);
      if (typeof onUpdate === "function") onUpdate(merged);
    },
    (error) => {
      console.warn("Firestore categories listener:", error.code || error.message);
    }
  );
  return unsubscribeCategories;
}

async function syncAllCategories(categoriesList) {
  const colRef = collection(db, "categories");
  const existingSnap = await getDocs(colRef);
  const existingCreatedAt = new Map();
  const batch = writeBatch(db);
  const nextIds = new Set(categoriesList.map((c) => c.id));

  existingSnap.forEach((docSnap) => {
    const data = docSnap.data();
    if (data && data.createdAt !== undefined) {
      existingCreatedAt.set(docSnap.id, data.createdAt);
    }
    if (!nextIds.has(docSnap.id)) {
      batch.delete(docSnap.ref);
    }
  });

  const now = Date.now();
  categoriesList.forEach((c, idx) => {
    const preservedCreatedAt = existingCreatedAt.has(c.id)
      ? existingCreatedAt.get(c.id)
      : (c.createdAt !== undefined ? c.createdAt : (now + idx));
    batch.set(doc(db, "categories", c.id), {
      id: c.id,
      tag: c.tag || "",
      title: c.title || c.id,
      subtitle: c.subtitle || "",
      icon: c.icon || "category",
      image: c.image || "",
      updatedAt: now,
      createdAt: preservedCreatedAt
    });
  });

  await batch.commit();
  return true;
}

/* ==============================================================
   FIRESTORE ORDERS & ADDRESSES
   ============================================================== */
async function saveOrder(order) {
  if (!order || !order.orderId) return false;
  const uid = auth.currentUser ? auth.currentUser.uid : null;
  await setDoc(doc(db, "orders", order.orderId), {
    ...order,
    uid,
    createdAt: Date.now()
  });
  return true;
}

async function fetchOrders(email, orderIdSearch = "") {
  const colRef = collection(db, "orders");
  if (orderIdSearch) {
    const q = query(colRef, where("orderId", "==", orderIdSearch.trim()));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data());
  }
  if (email) {
    const q = query(colRef, where("customerEmail", "==", email.toLowerCase()));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data()).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  }
  return [];
}

async function saveAddress(addr) {
  if (!addr || !addr.id) return false;
  const uid = auth.currentUser ? auth.currentUser.uid : null;
  await setDoc(doc(db, "addresses", addr.id), { ...addr, uid, updatedAt: Date.now() }, { merge: true });
  return true;
}

async function removeAddress(addrId) {
  if (!addrId) return false;
  await deleteDoc(doc(db, "addresses", addrId));
  return true;
}

/* ==============================================================
   FIREBASE AUTHENTICATION HELPERS
   ============================================================== */
async function signInEmail(email, password) {
  const cred = await signInWithEmailAndPassword(auth, email, password);
  return cred.user;
}

async function registerEmail(name, email, password, phone = "", address = "") {
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  if (name) {
    await updateProfile(cred.user, { displayName: name });
  }
  await setDoc(doc(db, "users", cred.user.uid), {
    uid: cred.user.uid,
    name,
    email: email.toLowerCase(),
    phone,
    address,
    createdAt: Date.now()
  }, { merge: true });
  return cred.user;
}

async function signInGoogle() {
  const provider = new GoogleAuthProvider();
  const result = await signInWithPopup(auth, provider);
  const u = result.user;
  await setDoc(doc(db, "users", u.uid), {
    uid: u.uid,
    name: u.displayName || (u.email ? u.email.split("@")[0] : "Customer"),
    email: (u.email || "").toLowerCase(),
    picture: u.photoURL || "",
    provider: "google",
    lastLoginAt: Date.now()
  }, { merge: true });
  return u;
}

async function signOutUser() {
  await signOut(auth);
}

function listenAuth(cb) {
  return onAuthStateChanged(auth, cb);
}

window.NICKS_FIREBASE = {
  config: firebaseConfig,
  app,
  db,
  auth,
  analytics,
  status: "connecting",
  statusDetail: "",
  subscribeProducts,
  upsertProduct,
  removeProduct,
  syncAllProducts,
  subscribeServices,
  syncAllServices,
  subscribeCategories,
  syncAllCategories,
  saveOrder,
  fetchOrders,
  saveAddress,
  removeAddress,
  signInEmail,
  registerEmail,
  signInGoogle,
  signOutUser,
  listenAuth
};

// Auto-start real-time product, service & category sync on storefront & builder pages
subscribeProducts();
subscribeServices();
subscribeCategories();
