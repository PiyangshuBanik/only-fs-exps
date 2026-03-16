# PWA Testing Guide - Step by Step

This guide will help you test all PWA features systematically.

## 🎯 Prerequisites

### Required Browser
- Chrome 67+ or Edge 79+ (recommended)
- Firefox 62+
- Safari 11.1+

### Testing Environment
- Use Chrome DevTools for best testing experience
- Start with a fresh browser profile (optional but recommended)

---

## 📋 Test Checklist

### ✅ Part A: Manifest & Installation

#### Test 1.1: Verify Manifest
1. Open the app in Chrome
2. Press `F12` to open DevTools
3. Go to **Application** tab
4. Click **Manifest** in left sidebar
5. **Expected Results:**
   - App name: "Progressive Web App Demo - Offline Capable"
   - Short name: "PWA Demo"
   - Start URL: "/"
   - Theme color: #2196F3 (blue)
   - Display: standalone
   - Icons: 192x192 and 512x512 visible

#### Test 1.2: Check Installation Eligibility
1. In DevTools → Application → Manifest
2. Look for "Installability" section
3. **Expected Results:**
   - ✅ "Page is installable"
   - Or see specific issues to resolve

#### Test 1.3: Install Banner
1. Visit the app URL
2. Wait 3-5 seconds
3. **Expected Results:**
   - Blue banner appears at top: "Install this app for a better experience!"
   - Install and Dismiss buttons visible

#### Test 1.4: Browser Install Prompt
1. Look for install icon in browser address bar
2. **Chrome/Edge:** ⊕ icon on right side of address bar
3. Click the icon
4. **Expected Results:**
   - Installation dialog appears
   - Shows app name and icon
   - Install button available

#### Test 1.5: Complete Installation
1. Click Install button
2. Wait for installation
3. **Expected Results:**
   - App opens in new window without browser chrome
   - No address bar visible
   - Standalone window with app icon

---

### ✅ Part B: Service Worker & Static Caching

#### Test 2.1: Service Worker Registration
1. Open DevTools → Application → Service Workers
2. **Expected Results:**
   - Status: "Activated and running"
   - Source: sw.js
   - Shows registration time

#### Test 2.2: View Service Worker Source
1. In Service Workers section
2. Click on "sw.js" link
3. **Expected Results:**
   - Service worker code visible
   - Workbox imported
   - Caching strategies defined

#### Test 2.3: Static Cache Inspection
1. DevTools → Application → Cache Storage
2. Expand all cache entries
3. **Expected Results:**
   - See multiple caches:
     - `workbox-precache-v2-...` or `pwa-demo-precache-v1`
     - `pwa-demo-runtime-v1`
     - Other Workbox caches

#### Test 2.4: Verify Cached Files
1. Expand precache entry
2. **Expected Results - Cached files:**
   - / (root)
   - /index.html
   - /manifest.json
   - /css/style.css
   - /js/app.js
   - /js/router.js
   - /js/api.js
   - /js/db.js
   - /icons/icon-192x192.png
   - /icons/icon-512x512.png

#### Test 2.5: Offline Navigation
1. While online, visit all pages (Home, About, Products)
2. DevTools → Network tab
3. Check "Offline" checkbox
4. Navigate between pages using nav links
5. **Expected Results:**
   - All pages load instantly from cache
   - No error messages
   - Full functionality maintained

#### Test 2.6: Service Worker Update Detection
1. Clear update banner if visible
2. Force service worker update:
   - DevTools → Application → Service Workers
   - Click "Update" button
3. **Expected Results:**
   - Update banner appears if new version available
   - "Update Now" button visible

---

### ✅ Part C: Advanced Caching & Offline Functionality

#### Test 3.1: IndexedDB Inspection
1. DevTools → Application → IndexedDB
2. Expand "PWADatabase"
3. **Expected Results - Object Stores:**
   - `products` (with sample data)
   - `users` (empty)
   - `apiCache` (API response cache)
   - `syncQueue` (offline operations)

#### Test 3.2: View Products Data
1. In IndexedDB → PWADatabase → products
2. Click to expand
3. **Expected Results:**
   - 6 sample products visible:
     - Laptop Pro 15
     - Wireless Mouse
     - Mechanical Keyboard
     - USB-C Hub
     - External SSD 1TB
     - Webcam HD
   - Each with: id, name, description, category, price, stock, image

#### Test 3.3: API Caching Strategy
1. Go to Products page (online)
2. DevTools → Network tab
3. Reload page
4. Look for /api/products request
5. **Expected Results:**
   - First load: from network
   - Second load: (from disk cache) or faster response

#### Test 3.4: Runtime Cache Inspection
1. Visit Products page
2. DevTools → Application → Cache Storage
3. Open `pwa-demo-api-v1`
4. **Expected Results:**
   - API responses cached
   - URLs starting with /api/

#### Test 3.5: Complete Offline Mode Test
**CRITICAL TEST - Most Important**

**Step 1: Load Data While Online**
1. Make sure you're online
2. Visit Products page
3. Wait for products to load
4. Products display in grid

**Step 2: Go Offline**
1. DevTools → Network tab
2. Check "Offline" checkbox
3. Status bar should show "Offline"

**Step 3: Test Navigation Offline**
1. Click "Home" in nav
2. Click "About" in nav
3. Click "Products" in nav
4. **Expected Results:**
   - All pages load instantly
   - No errors
   - Full content visible

**Step 4: Test Products Page Offline**
1. On Products page while offline
2. **Expected Results:**
   - All 6 products visible
   - Badge shows "Cached" or "Live"
   - "Add Product" button visible

**Step 5: Add Product Offline**
1. Click "Add Product" button
2. Fill in form:
   - Name: "Test Product Offline"
   - Description: "Created while offline"
   - Category: Electronics
   - Price: 99.99
   - Stock: 10
   - Image URL: https://via.placeholder.com/300x200
3. Click "Save Product"
4. **Expected Results:**
   - Modal closes
   - New product appears in grid
   - Operation queued for sync

**Step 6: Edit Product Offline**
1. Click "Edit" on any product
2. Change name to add " - EDITED"
3. Save
4. **Expected Results:**
   - Product updated in grid
   - Changes saved to IndexedDB

**Step 7: Delete Product Offline**
1. Click "Delete" on a product
2. Confirm deletion
3. **Expected Results:**
   - Product removed from grid
   - Deletion queued for sync

**Step 8: Return Online**
1. Uncheck "Offline" in Network tab
2. Wait a few seconds
3. **Expected Results:**
   - Status bar shows "Online"
   - Console shows sync messages
   - Offline operations processed

#### Test 3.6: Background Sync Queue
1. Perform offline operations (add/edit/delete)
2. DevTools → Application → IndexedDB → syncQueue
3. **Expected Results:**
   - Pending operations visible
   - Shows: endpoint, method, timestamp
   - `synced: false` for pending items

#### Test 3.7: Network Status Detection
1. Watch status bar at top of page
2. Toggle Network offline/online in DevTools
3. **Expected Results:**
   - Real-time status updates
   - "Online" with green icon when online
   - "Offline" with red icon when offline

#### Test 3.8: Cache Performance Test
1. Visit Products page (online)
2. DevTools → Network tab
3. Note load time
4. Hard refresh (Ctrl+Shift+R)
5. Note load time again
6. **Expected Results:**
   - Second load much faster
   - Many assets from cache
   - "from disk cache" or "from service worker"

---

## 🔍 Advanced Testing

### Test 4.1: Different Caching Strategies

#### NetworkFirst (HTML)
1. DevTools → Network → Throttling: "Fast 3G"
2. Navigate to different pages
3. **Expected:** Pages load from network first, fallback to cache if slow

#### CacheFirst (Images)
1. Network → Disable cache (checkbox)
2. Reload Products page
3. Look at product images
4. **Expected:** Images load instantly from cache

#### StaleWhileRevalidate (CSS)
1. Visit any page
2. Check Network tab
3. Look for style.css
4. **Expected:** Serves cached version, updates in background

### Test 4.2: Update Notification
1. Clear browser cache completely
2. Visit app
3. Open another tab, modify sw.js version
4. Return to app tab
5. Service Worker updates
6. **Expected:** Update banner appears

### Test 4.3: Installation States
Test installation on different devices:
- ✅ Desktop Chrome
- ✅ Desktop Edge
- ✅ Android Chrome
- ✅ iOS Safari (Add to Home Screen)

### Test 4.4: Offline Fallback
1. Go offline
2. Type random URL: /xyz123
3. **Expected:** Redirects to home or shows cached home page

---

## 📊 Performance Audit

### Lighthouse PWA Audit
1. DevTools → Lighthouse tab
2. Select "Progressive Web App"
3. Click "Generate report"
4. **Expected Score: 90-100**

### Key Metrics to Check
- ✅ Installable
- ✅ Service worker registered
- ✅ Responds with 200 when offline
- ✅ Has themed address bar
- ✅ Content sized correctly
- ✅ Has valid manifest
- ✅ Uses HTTPS (in production)

---

## 🐛 Common Issues & Solutions

### Issue: Service Worker Not Registering
**Solution:**
- Check browser console for errors
- Ensure using localhost or HTTPS
- Clear browser cache
- Verify sw.js is accessible

### Issue: Install Prompt Not Showing
**Solution:**
- Visit app multiple times
- Wait 30+ seconds
- Check manifest is valid
- Ensure icons are correct size
- Use Chrome for testing

### Issue: Offline Not Working
**Solution:**
- Verify service worker is active
- Check cache storage has files
- Clear cache and reload
- Make sure you visited pages while online first

### Issue: IndexedDB Errors
**Solution:**
- Check browser compatibility
- Clear IndexedDB in DevTools
- Reload page completely
- Check console for specific errors

### Issue: Products Not Loading Offline
**Solution:**
- Load products page while ONLINE first
- This populates IndexedDB
- Then test offline mode
- Check IndexedDB has products data

---

## ✅ Success Criteria

Your PWA passes all tests if:

### Part A: Manifest & Installation ✅
- ✅ Manifest loads without errors
- ✅ App is installable
- ✅ Install prompt appears
- ✅ App installs successfully
- ✅ Runs in standalone mode

### Part B: Service Worker ✅
- ✅ Service worker registers
- ✅ Static assets cached
- ✅ Pages work offline
- ✅ Cache cleanup works
- ✅ Update detection works

### Part C: Advanced Features ✅
- ✅ IndexedDB stores data
- ✅ API responses cached
- ✅ CRUD operations work offline
- ✅ Background sync queues operations
- ✅ Network status detected
- ✅ Multiple caching strategies active

---

## 📝 Test Report Template

```
PWA TEST REPORT
================

Date: _______________
Browser: _____________
Version: _____________

PART A - MANIFEST & INSTALLATION
- [ ] Manifest valid
- [ ] Icons correct
- [ ] Installable
- [ ] Install prompt shown
- [ ] Successfully installed

PART B - SERVICE WORKER
- [ ] SW registered
- [ ] Static assets cached
- [ ] Offline navigation works
- [ ] Cache cleanup works
- [ ] Update detection works

PART C - ADVANCED FEATURES
- [ ] IndexedDB initialized
- [ ] Products load offline
- [ ] Add product offline
- [ ] Edit product offline
- [ ] Delete product offline
- [ ] Sync queue works
- [ ] Network status updates
- [ ] Multiple cache strategies

LIGHTHOUSE SCORE: ____/100

ISSUES FOUND:
_____________________
_____________________

NOTES:
_____________________
_____________________
```

---

## 🎉 Congratulations!

If all tests pass, you have successfully implemented a complete Progressive Web App with:
- ✅ Full offline functionality
- ✅ Advanced caching strategies
- ✅ Background synchronization
- ✅ Installation capability
- ✅ Production-ready features

**Your PWA is ready for deployment! 🚀**
