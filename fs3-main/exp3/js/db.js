/**
 * IndexedDB Manager for Offline Data Storage
 * Provides a simple interface for CRUD operations with IndexedDB
 */

class IndexedDBManager {
  constructor(dbName = 'PWADatabase', version = 1) {
    this.dbName = dbName;
    this.version = version;
    this.db = null;
  }

  /**
   * Initialize the database with object stores
   */
  async init() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.version);

      request.onerror = () => {
        console.error('IndexedDB: Failed to open database', request.error);
        reject(request.error);
      };

      request.onsuccess = () => {
        this.db = request.result;
        console.log('✅ IndexedDB: Database opened successfully');
        resolve(this.db);
      };

      request.onupgradeneeded = (event) => {
        const db = event.target.result;
        console.log('IndexedDB: Upgrading database schema...');

        // Create object stores if they don't exist
        
        // Products store
        if (!db.objectStoreNames.contains('products')) {
          const productsStore = db.createObjectStore('products', { 
            keyPath: 'id', 
            autoIncrement: true 
          });
          productsStore.createIndex('name', 'name', { unique: false });
          productsStore.createIndex('category', 'category', { unique: false });
          productsStore.createIndex('price', 'price', { unique: false });
          console.log('IndexedDB: Created "products" object store');
        }

        // Users store (for demo purposes)
        if (!db.objectStoreNames.contains('users')) {
          const usersStore = db.createObjectStore('users', { 
            keyPath: 'id', 
            autoIncrement: true 
          });
          usersStore.createIndex('email', 'email', { unique: true });
          usersStore.createIndex('name', 'name', { unique: false });
          console.log('IndexedDB: Created "users" object store');
        }

        // API Cache store for storing API responses
        if (!db.objectStoreNames.contains('apiCache')) {
          const apiCacheStore = db.createObjectStore('apiCache', { 
            keyPath: 'url' 
          });
          apiCacheStore.createIndex('timestamp', 'timestamp', { unique: false });
          console.log('IndexedDB: Created "apiCache" object store');
        }

        // Sync Queue for offline operations
        if (!db.objectStoreNames.contains('syncQueue')) {
          const syncQueueStore = db.createObjectStore('syncQueue', { 
            keyPath: 'id', 
            autoIncrement: true 
          });
          syncQueueStore.createIndex('timestamp', 'timestamp', { unique: false });
          syncQueueStore.createIndex('type', 'type', { unique: false });
          console.log('IndexedDB: Created "syncQueue" object store');
        }
      };
    });
  }

  /**
   * Generic method to add data to a store
   */
  async add(storeName, data) {
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([storeName], 'readwrite');
      const store = transaction.objectStore(storeName);
      const request = store.add(data);

      request.onsuccess = () => {
        console.log(`IndexedDB: Added to ${storeName}:`, data);
        resolve(request.result);
      };

      request.onerror = () => {
        console.error(`IndexedDB: Failed to add to ${storeName}`, request.error);
        reject(request.error);
      };
    });
  }

  /**
   * Generic method to get data by key
   */
  async get(storeName, key) {
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([storeName], 'readonly');
      const store = transaction.objectStore(storeName);
      const request = store.get(key);

      request.onsuccess = () => {
        resolve(request.result);
      };

      request.onerror = () => {
        console.error(`IndexedDB: Failed to get from ${storeName}`, request.error);
        reject(request.error);
      };
    });
  }

  /**
   * Generic method to get all data from a store
   */
  async getAll(storeName) {
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([storeName], 'readonly');
      const store = transaction.objectStore(storeName);
      const request = store.getAll();

      request.onsuccess = () => {
        resolve(request.result);
      };

      request.onerror = () => {
        console.error(`IndexedDB: Failed to get all from ${storeName}`, request.error);
        reject(request.error);
      };
    });
  }

  /**
   * Generic method to update data
   */
  async update(storeName, data) {
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([storeName], 'readwrite');
      const store = transaction.objectStore(storeName);
      const request = store.put(data);

      request.onsuccess = () => {
        console.log(`IndexedDB: Updated in ${storeName}:`, data);
        resolve(request.result);
      };

      request.onerror = () => {
        console.error(`IndexedDB: Failed to update in ${storeName}`, request.error);
        reject(request.error);
      };
    });
  }

  /**
   * Generic method to delete data by key
   */
  async delete(storeName, key) {
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([storeName], 'readwrite');
      const store = transaction.objectStore(storeName);
      const request = store.delete(key);

      request.onsuccess = () => {
        console.log(`IndexedDB: Deleted from ${storeName}, key:`, key);
        resolve();
      };

      request.onerror = () => {
        console.error(`IndexedDB: Failed to delete from ${storeName}`, request.error);
        reject(request.error);
      };
    });
  }

  /**
   * Clear all data from a store
   */
  async clear(storeName) {
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([storeName], 'readwrite');
      const store = transaction.objectStore(storeName);
      const request = store.clear();

      request.onsuccess = () => {
        console.log(`IndexedDB: Cleared ${storeName}`);
        resolve();
      };

      request.onerror = () => {
        console.error(`IndexedDB: Failed to clear ${storeName}`, request.error);
        reject(request.error);
      };
    });
  }

  /**
   * Query by index
   */
  async queryByIndex(storeName, indexName, value) {
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([storeName], 'readonly');
      const store = transaction.objectStore(storeName);
      const index = store.index(indexName);
      const request = index.getAll(value);

      request.onsuccess = () => {
        resolve(request.result);
      };

      request.onerror = () => {
        console.error(`IndexedDB: Failed to query ${storeName} by ${indexName}`, request.error);
        reject(request.error);
      };
    });
  }

  /**
   * Count items in a store
   */
  async count(storeName) {
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([storeName], 'readonly');
      const store = transaction.objectStore(storeName);
      const request = store.count();

      request.onsuccess = () => {
        resolve(request.result);
      };

      request.onerror = () => {
        reject(request.error);
      };
    });
  }

  /**
   * Cache API response
   */
  async cacheAPIResponse(url, data, ttl = 3600000) {
    const cacheEntry = {
      url,
      data,
      timestamp: Date.now(),
      expires: Date.now() + ttl
    };
    return this.update('apiCache', cacheEntry);
  }

  /**
   * Get cached API response if not expired
   */
  async getCachedAPIResponse(url) {
    const cached = await this.get('apiCache', url);
    if (cached && cached.expires > Date.now()) {
      console.log('IndexedDB: Returning cached API response for:', url);
      return cached.data;
    }
    if (cached) {
      console.log('IndexedDB: Cached API response expired for:', url);
      await this.delete('apiCache', url);
    }
    return null;
  }

  /**
   * Add operation to sync queue
   */
  async addToSyncQueue(operation) {
    const queueItem = {
      ...operation,
      timestamp: Date.now(),
      synced: false
    };
    return this.add('syncQueue', queueItem);
  }

  /**
   * Get pending sync operations
   */
  async getPendingSyncOperations() {
    const allItems = await this.getAll('syncQueue');
    return allItems.filter(item => !item.synced);
  }

  /**
   * Mark sync operation as completed
   */
  async markSyncCompleted(id) {
    const item = await this.get('syncQueue', id);
    if (item) {
      item.synced = true;
      item.syncedAt = Date.now();
      await this.update('syncQueue', item);
    }
  }

  /**
   * Close database connection
   */
  close() {
    if (this.db) {
      this.db.close();
      console.log('IndexedDB: Database connection closed');
    }
  }
}

// Create global instance
const dbManager = new IndexedDBManager('PWADatabase', 1);

// Initialize database on load
dbManager.init()
  .then(() => {
    console.log('✅ IndexedDB Manager initialized successfully');
    // Seed initial data if needed
    return seedInitialData();
  })
  .catch(error => {
    console.error('❌ Failed to initialize IndexedDB:', error);
  });

/**
 * Seed initial data for demonstration
 */
async function seedInitialData() {
  try {
    const productsCount = await dbManager.count('products');
    
    if (productsCount === 0) {
      console.log('IndexedDB: Seeding initial products...');
      
      const initialProducts = [
        {
          name: 'Laptop Pro 15',
          description: 'High-performance laptop for professionals',
          category: 'Electronics',
          price: 1299.99,
          stock: 25,
          image: 'https://via.placeholder.com/300x200/2196F3/ffffff?text=Laptop+Pro',
          createdAt: Date.now()
        },
        {
          name: 'Wireless Mouse',
          description: 'Ergonomic wireless mouse with precision tracking',
          category: 'Accessories',
          price: 29.99,
          stock: 150,
          image: 'https://via.placeholder.com/300x200/4CAF50/ffffff?text=Wireless+Mouse',
          createdAt: Date.now()
        },
        {
          name: 'Mechanical Keyboard',
          description: 'RGB mechanical keyboard with tactile switches',
          category: 'Accessories',
          price: 149.99,
          stock: 75,
          image: 'https://via.placeholder.com/300x200/FF9800/ffffff?text=Keyboard',
          createdAt: Date.now()
        },
        {
          name: 'USB-C Hub',
          description: 'Multi-port USB-C hub with HDMI and ethernet',
          category: 'Accessories',
          price: 59.99,
          stock: 100,
          image: 'https://via.placeholder.com/300x200/9C27B0/ffffff?text=USB-C+Hub',
          createdAt: Date.now()
        },
        {
          name: 'External SSD 1TB',
          description: 'Fast portable SSD with USB 3.2 Gen 2',
          category: 'Storage',
          price: 129.99,
          stock: 50,
          image: 'https://via.placeholder.com/300x200/F44336/ffffff?text=SSD+1TB',
          createdAt: Date.now()
        },
        {
          name: 'Webcam HD',
          description: '1080p webcam with built-in microphone',
          category: 'Electronics',
          price: 79.99,
          stock: 60,
          image: 'https://via.placeholder.com/300x200/00BCD4/ffffff?text=Webcam+HD',
          createdAt: Date.now()
        }
      ];

      for (const product of initialProducts) {
        await dbManager.add('products', product);
      }

      console.log('✅ IndexedDB: Seeded', initialProducts.length, 'products');
    }
  } catch (error) {
    console.error('Failed to seed initial data:', error);
  }
}

// Export for use in other modules
window.dbManager = dbManager;
