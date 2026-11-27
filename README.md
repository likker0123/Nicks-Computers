# Nicks Computers

Responsive gaming & workstation PC catalogue website specializing in **Custom PC Builds** and **Genuine PC Components** with instant **WhatsApp & Email Enquiry Integration**.

---

## 🚀 Catalogue Features

1. **Custom PCs & Workstations**:
   - Custom Gaming Desktop PCs
   - Workstation & Creator PCs
   - Personalised Custom Build Consultations
   - Business & Office Desktops

2. **All PC Components**:
   - Processors (Intel Core & AMD Ryzen CPUs)
   - Graphics Cards (NVIDIA GeForce RTX & AMD Radeon GPUs)
   - Motherboards (Intel & AMD Platforms)
   - RAM & Memory (High-frequency DDR4 & DDR5 RGB)
   - Storage (Gen4/Gen5 NVMe M.2 SSDs & HDDs)
   - Power Supply Units (80+ Certified SMPS / PSUs)
   - Cabinets & Cases (Airflow & Dual-Chamber Tempered Glass)
   - CPU Cooling (240mm/360mm AIO Liquid Coolers & Air Coolers)

3. **Instant Direct Enquiries**:
   - **Enquire Button on Every Product**: Automatically crafts pre-filled WhatsApp enquiry messages specifying the item name, category, and quote request.
   - **Multi-channel Contact**: Support via WhatsApp, Direct Phone Call (`+91 7982179684`), and Email (`singhayush5304@gmail.com`).
   - **Live Category Filters & Instant Search**: Filter by PC builds or any component category, plus real-time text search.

---

## 🛠️ Admin Dashboard (Store Manager & Price Controller)

Manage your store live directly in the browser:

- **Direct URL**: Open `admin.html` (or click **Admin 🔒** in header/footer, or press `Alt + A`).
- **Default Password**: `admin123` *(Can be changed anytime inside the dashboard)*.
- **Key Features**:
  1. **Add New Products**: Add name, category, price, custom badge, emoji symbol or direct image URL, and specifications. Includes real-time live preview before saving.
  2. **Price Increase / Decrease System**:
     - Dedicated `[+]` and `[-]` stepper buttons next to each product.
     - Quick chips (`+₹100`, `+₹500`, `+₹1k`, `+₹5k`, `-₹500`, etc.).
     - Direct numeric or custom text price editing (e.g. `₹59,999` or `Ask for quote`).
  3. **Bulk Price Modifier**: Increase or decrease all products (or a specific category) by fixed ₹ amount or % in 1-click.
  4. **Live Synchronization**: Changes in the admin panel immediately reflect on the customer-facing `index.html` across all open tabs.
  5. **Data Backup & Code Export**: Export updated JavaScript code or download JSON backup to permanently commit changes to your repository.
  6. **Security**: Password/PIN protection with "Remember me" option.

---

## ⚙️ Configuration

Open `script.js` and configure your store details:

```javascript
const WHATSAPP_NUMBER = "917982179684";
const STORE_EMAIL = "singhayush5304@gmail.com";
```

---

## 🧪 Open Locally

Simply double-click `index.html` or `admin.html`, or run any local server:
```bash
python -m http.server 8000
```
Then visit `http://localhost:8000` (Storefront) or `http://localhost:8000/admin.html` (Admin Dashboard).
