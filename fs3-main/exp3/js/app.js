/**
 * Main Application JavaScript
 * Handles PWA features, routing, and UI interactions
 */

// =====================================
// PWA Installation
// =====================================

let deferredPrompt;

window.addEventListener('beforeinstallprompt', (e) => {
  console.log('PWA: Install prompt available');
  // Prevent the mini-infobar from appearing
  e.preventDefault();
  // Store the event for later use
  deferredPrompt = e;
  // Show custom install banner
  showInstallBanner();
});

function showInstallBanner() {
  const banner = document.getElementById('installBanner');
  if (banner) {
    banner.style.display = 'block';
  }
}

function hideInstallBanner() {
  const banner = document.getElementById('installBanner');
  if (banner) {
    banner.style.display = 'none';
  }
}

// Install button click
document.addEventListener('DOMContentLoaded', () => {
  const installButton = document.getElementById('installButton');
  const dismissButton = document.getElementById('dismissInstall');
  
  if (installButton) {
    installButton.addEventListener('click', async () => {
      if (deferredPrompt) {
        // Show the install prompt
        deferredPrompt.prompt();
        // Wait for the user's response
        const { outcome } = await deferredPrompt.userChoice;
        console.log(`PWA: Install prompt outcome: ${outcome}`);
        
        if (outcome === 'accepted') {
          console.log('PWA: User accepted installation');
        } else {
          console.log('PWA: User dismissed installation');
        }
        
        // Clear the deferred prompt
        deferredPrompt = null;
        hideInstallBanner();
      }
    });
  }
  
  if (dismissButton) {
    dismissButton.addEventListener('click', () => {
      hideInstallBanner();
    });
  }
});

// App installed event
window.addEventListener('appinstalled', () => {
  console.log('PWA: App installed successfully! 🎉');
  hideInstallBanner();
  deferredPrompt = null;
});

// =====================================
// Network Status Monitoring
// =====================================

function updateNetworkStatus() {
  const indicator = document.getElementById('networkStatus');
  const statusText = document.getElementById('networkStatusText');
  
  if (navigator.onLine) {
    if (indicator) indicator.classList.remove('status-offline');
    if (indicator) indicator.classList.add('status-online');
    if (statusText) statusText.textContent = 'Online';
    console.log('🌐 Network: Online');
  } else {
    if (indicator) indicator.classList.remove('status-online');
    if (indicator) indicator.classList.add('status-offline');
    if (statusText) statusText.textContent = 'Offline';
    console.log('📴 Network: Offline');
  }
}

window.addEventListener('online', updateNetworkStatus);
window.addEventListener('offline', updateNetworkStatus);
window.addEventListener('load', updateNetworkStatus);

// =====================================
// Cache Status
// =====================================

async function updateCacheStatus() {
  const statusText = document.getElementById('cacheStatusText');
  
  try {
    if ('caches' in window) {
      const cacheNames = await caches.keys();
      const totalCaches = cacheNames.length;
      
      if (statusText) {
        statusText.textContent = `${totalCaches} caches active`;
      }
      
      console.log('Cache Status:', cacheNames);
    } else {
      if (statusText) {
        statusText.textContent = 'Cache not supported';
      }
    }
  } catch (error) {
    console.error('Failed to get cache status:', error);
    if (statusText) {
      statusText.textContent = 'Cache check failed';
    }
  }
}

// Update cache status periodically
setInterval(updateCacheStatus, 5000);
window.addEventListener('load', updateCacheStatus);

// =====================================
// Page Rendering Functions
// =====================================

function renderHomePage() {
  const mainContent = document.getElementById('mainContent');
  
  mainContent.innerHTML = `
    <section class="hero">
      <div class="container">
        <div class="hero-content">
          <h1 class="hero-title">Welcome to PWA Demo</h1>
          <p class="hero-subtitle">
            A fully functional Progressive Web App with offline capabilities, 
            service workers, and advanced caching strategies using Workbox.
          </p>
          <div class="hero-features">
            <div class="feature-card">
              <i class="fas fa-bolt feature-icon"></i>
              <h3>Lightning Fast</h3>
              <p>Cached assets load instantly</p>
            </div>
            <div class="feature-card">
              <i class="fas fa-wifi-slash feature-icon"></i>
              <h3>Works Offline</h3>
              <p>Full functionality without internet</p>
            </div>
            <div class="feature-card">
              <i class="fas fa-mobile-alt feature-icon"></i>
              <h3>Installable</h3>
              <p>Add to home screen like a native app</p>
            </div>
            <div class="feature-card">
              <i class="fas fa-sync feature-icon"></i>
              <h3>Auto-Sync</h3>
              <p>Data syncs when back online</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <h2 class="section-title">PWA Features Implemented</h2>
        <div class="feature-list">
          <div class="feature-item">
            <i class="fas fa-check-circle"></i>
            <div>
              <h4>Manifest.json Configuration</h4>
              <p>Complete PWA manifest with icons, theme colors, and display settings</p>
            </div>
          </div>
          <div class="feature-item">
            <i class="fas fa-check-circle"></i>
            <div>
              <h4>Service Worker Registration</h4>
              <p>Basic service worker with static asset caching and lifecycle management</p>
            </div>
          </div>
          <div class="feature-item">
            <i class="fas fa-check-circle"></i>
            <div>
              <h4>Workbox Integration</h4>
              <p>Advanced caching strategies (NetworkFirst, CacheFirst, StaleWhileRevalidate)</p>
            </div>
          </div>
          <div class="feature-item">
            <i class="fas fa-check-circle"></i>
            <div>
              <h4>Runtime API Caching</h4>
              <p>API responses cached with NetworkFirst strategy for offline access</p>
            </div>
          </div>
          <div class="feature-item">
            <i class="fas fa-check-circle"></i>
            <div>
              <h4>IndexedDB Storage</h4>
              <p>Structured data storage for offline CRUD operations</p>
            </div>
          </div>
          <div class="feature-item">
            <i class="fas fa-check-circle"></i>
            <div>
              <h4>Offline Detection</h4>
              <p>Real-time network status monitoring and visual feedback</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="section section-alt">
      <div class="container">
        <h2 class="section-title">How to Test</h2>
        <div class="instructions">
          <div class="instruction-card">
            <div class="instruction-number">1</div>
            <div class="instruction-content">
              <h4>Check PWA Status</h4>
              <p>Open DevTools → Application → Manifest to verify PWA configuration</p>
            </div>
          </div>
          <div class="instruction-card">
            <div class="instruction-number">2</div>
            <div class="instruction-content">
              <h4>Test Service Worker</h4>
              <p>DevTools → Application → Service Workers to see active worker</p>
            </div>
          </div>
          <div class="instruction-card">
            <div class="instruction-number">3</div>
            <div class="instruction-content">
              <h4>View Cached Assets</h4>
              <p>DevTools → Application → Cache Storage to see cached files</p>
            </div>
          </div>
          <div class="instruction-card">
            <div class="instruction-number">4</div>
            <div class="instruction-content">
              <h4>Test Offline Mode</h4>
              <p>DevTools → Network → Toggle "Offline" to test offline functionality</p>
            </div>
          </div>
          <div class="instruction-card">
            <div class="instruction-number">5</div>
            <div class="instruction-content">
              <h4>Install the App</h4>
              <p>Click the install banner or browser's install prompt</p>
            </div>
          </div>
          <div class="instruction-card">
            <div class="instruction-number">6</div>
            <div class="instruction-content">
              <h4>Test Products Page</h4>
              <p>Visit Products page, go offline, and see cached data still works</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;
}

function renderAboutPage() {
  const mainContent = document.getElementById('mainContent');
  
  mainContent.innerHTML = `
    <section class="section">
      <div class="container">
        <h1 class="page-title">About This PWA</h1>
        
        <div class="about-content">
          <div class="about-section">
            <h2><i class="fas fa-info-circle"></i> What is a Progressive Web App?</h2>
            <p>
              Progressive Web Apps (PWAs) are web applications that use modern web capabilities 
              to deliver app-like experiences to users. They work for every user, regardless of 
              browser choice, and are responsive, connectivity-independent, app-like, fresh, 
              safe, discoverable, re-engageable, installable, and linkable.
            </p>
          </div>

          <div class="about-section">
            <h2><i class="fas fa-rocket"></i> Features of This Demo</h2>
            <ul class="feature-checklist">
              <li><i class="fas fa-check"></i> <strong>Offline Capability:</strong> Works without internet connection</li>
              <li><i class="fas fa-check"></i> <strong>Service Workers:</strong> Background scripts for caching and sync</li>
              <li><i class="fas fa-check"></i> <strong>Workbox Integration:</strong> Advanced caching strategies</li>
              <li><i class="fas fa-check"></i> <strong>IndexedDB:</strong> Client-side structured data storage</li>
              <li><i class="fas fa-check"></i> <strong>Background Sync:</strong> Queue operations when offline</li>
              <li><i class="fas fa-check"></i> <strong>Installable:</strong> Add to home screen</li>
              <li><i class="fas fa-check"></i> <strong>Responsive Design:</strong> Works on all devices</li>
              <li><i class="fas fa-check"></i> <strong>Manifest.json:</strong> App metadata and configuration</li>
            </ul>
          </div>

          <div class="about-section">
            <h2><i class="fas fa-code"></i> Technology Stack</h2>
            <div class="tech-grid">
              <div class="tech-item">
                <i class="fas fa-laptop-code"></i>
                <h4>Frontend</h4>
                <p>HTML5, CSS3, Vanilla JavaScript</p>
              </div>
              <div class="tech-item">
                <i class="fas fa-cogs"></i>
                <h4>Service Worker</h4>
                <p>Workbox 7.0 for caching</p>
              </div>
              <div class="tech-item">
                <i class="fas fa-database"></i>
                <h4>Storage</h4>
                <p>IndexedDB for offline data</p>
              </div>
              <div class="tech-item">
                <i class="fas fa-mobile-alt"></i>
                <h4>PWA</h4>
                <p>Web App Manifest, Icons</p>
              </div>
            </div>
          </div>

          <div class="about-section">
            <h2><i class="fas fa-graduation-cap"></i> Educational Purpose</h2>
            <p>
              This project was created as <strong>Experiment No. 3</strong> to demonstrate how to 
              convert a web application into a Progressive Web App with comprehensive offline 
              capabilities. It includes:
            </p>
            <ul>
              <li><strong>Part A:</strong> Manifest.json with app metadata and icons</li>
              <li><strong>Part B:</strong> Basic service worker with static asset caching</li>
              <li><strong>Part C:</strong> Advanced runtime caching with Workbox and API response caching</li>
            </ul>
          </div>

          <div class="about-section cta-section">
            <h2><i class="fas fa-box"></i> Try the Products Page</h2>
            <p>
              Visit the Products page to see CRUD operations that work completely offline. 
              Data is stored in IndexedDB and syncs when you're back online.
            </p>
            <button class="btn btn-primary" onclick="router.navigateTo('/products')">
              <i class="fas fa-arrow-right"></i> Go to Products
            </button>
          </div>
        </div>
      </div>
    </section>
  `;
}

async function renderProductsPage() {
  const mainContent = document.getElementById('mainContent');
  
  // Show loading state
  mainContent.innerHTML = `
    <section class="section">
      <div class="container">
        <h1 class="page-title">Products</h1>
        <div class="loading-spinner">
          <i class="fas fa-spinner fa-spin"></i>
          <p>Loading products...</p>
        </div>
      </div>
    </section>
  `;
  
  try {
    // Fetch products from API (falls back to IndexedDB if offline)
    const response = await api.get('/api/products');
    const products = response.data;
    
    // Render products
    mainContent.innerHTML = `
      <section class="section">
        <div class="container">
          <div class="page-header">
            <div>
              <h1 class="page-title">Products</h1>
              <p class="page-subtitle">
                ${products.length} products available 
                <span class="badge ${response.source === 'cache' ? 'badge-warning' : 'badge-success'}">
                  ${response.source === 'cache' ? 'Cached' : 'Live'}
                </span>
              </p>
            </div>
            <button class="btn btn-primary" id="addProductBtn">
              <i class="fas fa-plus"></i> Add Product
            </button>
          </div>

          <div class="products-grid" id="productsGrid">
            ${products.map(product => `
              <div class="product-card" data-product-id="${product.id}">
                <img src="${product.image}" alt="${product.name}" class="product-image">
                <div class="product-content">
                  <h3 class="product-name">${product.name}</h3>
                  <p class="product-category">
                    <i class="fas fa-tag"></i> ${product.category}
                  </p>
                  <p class="product-description">${product.description}</p>
                  <div class="product-footer">
                    <div class="product-price">$${product.price.toFixed(2)}</div>
                    <div class="product-stock">
                      <i class="fas fa-box"></i> ${product.stock} in stock
                    </div>
                  </div>
                  <div class="product-actions">
                    <button class="btn btn-sm btn-secondary" onclick="editProduct(${product.id})">
                      <i class="fas fa-edit"></i> Edit
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="deleteProduct(${product.id})">
                      <i class="fas fa-trash"></i> Delete
                    </button>
                  </div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </section>
      
      <!-- Add/Edit Product Modal -->
      <div class="modal" id="productModal" style="display: none;">
        <div class="modal-content">
          <div class="modal-header">
            <h2 id="modalTitle">Add Product</h2>
            <button class="modal-close" onclick="closeProductModal()">
              <i class="fas fa-times"></i>
            </button>
          </div>
          <form id="productForm">
            <input type="hidden" id="productId">
            <div class="form-group">
              <label>Product Name</label>
              <input type="text" id="productName" required>
            </div>
            <div class="form-group">
              <label>Description</label>
              <textarea id="productDescription" required></textarea>
            </div>
            <div class="form-group">
              <label>Category</label>
              <select id="productCategory" required>
                <option value="">Select category...</option>
                <option value="Electronics">Electronics</option>
                <option value="Accessories">Accessories</option>
                <option value="Storage">Storage</option>
                <option value="Peripherals">Peripherals</option>
              </select>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label>Price ($)</label>
                <input type="number" id="productPrice" step="0.01" required>
              </div>
              <div class="form-group">
                <label>Stock</label>
                <input type="number" id="productStock" required>
              </div>
            </div>
            <div class="form-group">
              <label>Image URL</label>
              <input type="url" id="productImage" required>
            </div>
            <div class="form-actions">
              <button type="button" class="btn btn-secondary" onclick="closeProductModal()">Cancel</button>
              <button type="submit" class="btn btn-primary">
                <i class="fas fa-save"></i> Save Product
              </button>
            </div>
          </form>
        </div>
      </div>
    `;
    
    // Attach event listeners
    document.getElementById('addProductBtn').addEventListener('click', openAddProductModal);
    document.getElementById('productForm').addEventListener('submit', handleProductFormSubmit);
    
  } catch (error) {
    console.error('Failed to load products:', error);
    mainContent.innerHTML = `
      <section class="section">
        <div class="container">
          <h1 class="page-title">Products</h1>
          <div class="error-message">
            <i class="fas fa-exclamation-triangle"></i>
            <p>Failed to load products. Please try again.</p>
            <button class="btn btn-primary" onclick="router.navigateTo('/products')">
              <i class="fas fa-redo"></i> Retry
            </button>
          </div>
        </div>
      </section>
    `;
  }
}

// =====================================
// Product Management Functions
// =====================================

function openAddProductModal() {
  const modal = document.getElementById('productModal');
  const form = document.getElementById('productForm');
  
  document.getElementById('modalTitle').textContent = 'Add Product';
  form.reset();
  document.getElementById('productId').value = '';
  
  modal.style.display = 'flex';
}

async function editProduct(id) {
  try {
    const response = await api.get(`/api/products/${id}`);
    const product = response.data;
    
    const modal = document.getElementById('productModal');
    document.getElementById('modalTitle').textContent = 'Edit Product';
    
    document.getElementById('productId').value = product.id;
    document.getElementById('productName').value = product.name;
    document.getElementById('productDescription').value = product.description;
    document.getElementById('productCategory').value = product.category;
    document.getElementById('productPrice').value = product.price;
    document.getElementById('productStock').value = product.stock;
    document.getElementById('productImage').value = product.image;
    
    modal.style.display = 'flex';
  } catch (error) {
    alert('Failed to load product for editing');
    console.error(error);
  }
}

async function deleteProduct(id) {
  if (!confirm('Are you sure you want to delete this product?')) {
    return;
  }
  
  try {
    await api.delete(`/api/products/${id}`);
    console.log('Product deleted:', id);
    
    // Reload products page
    await renderProductsPage();
  } catch (error) {
    alert('Failed to delete product');
    console.error(error);
  }
}

function closeProductModal() {
  const modal = document.getElementById('productModal');
  modal.style.display = 'none';
}

async function handleProductFormSubmit(e) {
  e.preventDefault();
  
  const productData = {
    name: document.getElementById('productName').value,
    description: document.getElementById('productDescription').value,
    category: document.getElementById('productCategory').value,
    price: parseFloat(document.getElementById('productPrice').value),
    stock: parseInt(document.getElementById('productStock').value),
    image: document.getElementById('productImage').value
  };
  
  const productId = document.getElementById('productId').value;
  
  try {
    if (productId) {
      // Update existing product
      await api.put(`/api/products/${productId}`, productData);
      console.log('Product updated:', productId);
    } else {
      // Create new product
      await api.post('/api/products', productData);
      console.log('Product created');
    }
    
    closeProductModal();
    await renderProductsPage();
    
  } catch (error) {
    alert('Failed to save product');
    console.error(error);
  }
}

// Make functions globally available
window.editProduct = editProduct;
window.deleteProduct = deleteProduct;
window.closeProductModal = closeProductModal;

// =====================================
// Router Configuration
// =====================================

router.addRoute('/', renderHomePage);
router.addRoute('/about', renderAboutPage);
router.addRoute('/products', renderProductsPage);
router.addRoute('/404', () => {
  const mainContent = document.getElementById('mainContent');
  mainContent.innerHTML = `
    <section class="section">
      <div class="container">
        <div class="error-404">
          <h1>404</h1>
          <p>Page not found</p>
          <button class="btn btn-primary" onclick="router.navigateTo('/')">
            <i class="fas fa-home"></i> Go Home
          </button>
        </div>
      </div>
    </section>
  `;
});

// =====================================
// Initialize App
// =====================================

document.addEventListener('DOMContentLoaded', () => {
  console.log('🚀 PWA App initializing...');
  
  // Initialize router
  router.init();
  
  // Check for updates periodically
  setInterval(() => {
    if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
      navigator.serviceWorker.controller.postMessage({ type: 'CHECK_UPDATE' });
    }
  }, 60000); // Check every minute
  
  console.log('✅ PWA App initialized successfully');
});

// Handle service worker updates
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    console.log('Service Worker updated, page will reload');
    window.location.reload();
  });
}

console.log('✅ App.js loaded');
