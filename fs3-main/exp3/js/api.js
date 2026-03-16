/**
 * Mock API Layer
 * Simulates backend API calls with network delays
 * Falls back to IndexedDB when offline
 */

class MockAPI {
  constructor() {
    this.baseURL = '/api';
    this.networkDelay = 500; // Simulate network delay in milliseconds
    this.simulateErrors = false; // Set to true to test error handling
  }

  /**
   * Check if online
   */
  isOnline() {
    return navigator.onLine;
  }

  /**
   * Simulate network request with delay
   */
  async simulateNetworkRequest(callback) {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, this.networkDelay));
    
    // Simulate random errors if enabled
    if (this.simulateErrors && Math.random() < 0.1) {
      throw new Error('Network error: Request failed');
    }
    
    return callback();
  }

  /**
   * Generic API request handler
   */
  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    
    console.log(`API: ${options.method || 'GET'} ${url}`, options.body || '');
    
    try {
      if (!this.isOnline()) {
        console.warn('API: Offline - Using IndexedDB fallback');
        return await this.handleOfflineRequest(endpoint, options);
      }
      
      // Simulate network request
      return await this.simulateNetworkRequest(() => {
        return this.handleOnlineRequest(endpoint, options);
      });
      
    } catch (error) {
      console.error('API: Request failed:', error);
      
      // Fallback to IndexedDB if available
      if (window.dbManager) {
        console.log('API: Falling back to IndexedDB');
        return await this.handleOfflineRequest(endpoint, options);
      }
      
      throw error;
    }
  }

  /**
   * Handle online requests (simulated)
   */
  async handleOnlineRequest(endpoint, options) {
    const method = options.method || 'GET';
    
    // Parse endpoint to determine resource
    const [_, resource, id] = endpoint.split('/');
    
    switch (resource) {
      case 'products':
        return this.handleProductsRequest(method, id, options.body);
      
      case 'users':
        return this.handleUsersRequest(method, id, options.body);
      
      default:
        throw new Error(`Unknown resource: ${resource}`);
    }
  }

  /**
   * Handle offline requests using IndexedDB
   */
  async handleOfflineRequest(endpoint, options) {
    const method = options.method || 'GET';
    const [_, resource, id] = endpoint.split('/');
    
    if (!window.dbManager) {
      throw new Error('IndexedDB not available');
    }
    
    // For mutations (POST, PUT, DELETE), add to sync queue
    if (['POST', 'PUT', 'DELETE'].includes(method)) {
      await dbManager.addToSyncQueue({
        endpoint,
        method,
        body: options.body,
        type: resource
      });
      console.log('API: Operation queued for sync when online');
    }
    
    // Handle offline data access
    switch (resource) {
      case 'products':
        return this.handleProductsOffline(method, id, options.body);
      
      case 'users':
        return this.handleUsersOffline(method, id, options.body);
      
      default:
        throw new Error(`Unknown resource: ${resource}`);
    }
  }

  // =====================================
  // Products API Methods
  // =====================================
  
  async handleProductsRequest(method, id, body) {
    switch (method) {
      case 'GET':
        if (id) {
          return await this.getProduct(id);
        }
        return await this.getAllProducts();
      
      case 'POST':
        return await this.createProduct(JSON.parse(body));
      
      case 'PUT':
        return await this.updateProduct(id, JSON.parse(body));
      
      case 'DELETE':
        return await this.deleteProduct(id);
      
      default:
        throw new Error(`Unsupported method: ${method}`);
    }
  }

  async handleProductsOffline(method, id, body) {
    switch (method) {
      case 'GET':
        if (id) {
          return await dbManager.get('products', parseInt(id));
        }
        return await dbManager.getAll('products');
      
      case 'POST':
        const newProduct = JSON.parse(body);
        const newId = await dbManager.add('products', newProduct);
        return { ...newProduct, id: newId };
      
      case 'PUT':
        const updatedProduct = JSON.parse(body);
        await dbManager.update('products', { ...updatedProduct, id: parseInt(id) });
        return updatedProduct;
      
      case 'DELETE':
        await dbManager.delete('products', parseInt(id));
        return { success: true };
      
      default:
        throw new Error(`Unsupported method: ${method}`);
    }
  }

  async getAllProducts() {
    const products = await dbManager.getAll('products');
    return {
      success: true,
      data: products,
      count: products.length,
      source: 'api'
    };
  }

  async getProduct(id) {
    const product = await dbManager.get('products', parseInt(id));
    if (!product) {
      throw new Error('Product not found');
    }
    return {
      success: true,
      data: product,
      source: 'api'
    };
  }

  async createProduct(productData) {
    const newProduct = {
      ...productData,
      createdAt: Date.now(),
      updatedAt: Date.now()
    };
    
    const id = await dbManager.add('products', newProduct);
    
    return {
      success: true,
      data: { ...newProduct, id },
      message: 'Product created successfully',
      source: 'api'
    };
  }

  async updateProduct(id, productData) {
    const existing = await dbManager.get('products', parseInt(id));
    if (!existing) {
      throw new Error('Product not found');
    }
    
    const updated = {
      ...existing,
      ...productData,
      id: parseInt(id),
      updatedAt: Date.now()
    };
    
    await dbManager.update('products', updated);
    
    return {
      success: true,
      data: updated,
      message: 'Product updated successfully',
      source: 'api'
    };
  }

  async deleteProduct(id) {
    await dbManager.delete('products', parseInt(id));
    
    return {
      success: true,
      message: 'Product deleted successfully',
      source: 'api'
    };
  }

  // =====================================
  // Users API Methods (for demo)
  // =====================================
  
  async handleUsersRequest(method, id, body) {
    // Similar implementation for users
    // Simplified for demo
    return {
      success: true,
      data: [],
      message: 'Users endpoint not fully implemented',
      source: 'api'
    };
  }

  async handleUsersOffline(method, id, body) {
    return {
      success: true,
      data: [],
      message: 'Users endpoint - offline mode',
      source: 'indexeddb'
    };
  }

  // =====================================
  // Convenience Methods
  // =====================================
  
  async get(endpoint) {
    return this.request(endpoint, { method: 'GET' });
  }

  async post(endpoint, data) {
    return this.request(endpoint, {
      method: 'POST',
      body: JSON.stringify(data),
      headers: {
        'Content-Type': 'application/json'
      }
    });
  }

  async put(endpoint, data) {
    return this.request(endpoint, {
      method: 'PUT',
      body: JSON.stringify(data),
      headers: {
        'Content-Type': 'application/json'
      }
    });
  }

  async delete(endpoint) {
    return this.request(endpoint, { method: 'DELETE' });
  }

  // =====================================
  // Sync Queue Processing
  // =====================================
  
  async processSyncQueue() {
    if (!this.isOnline()) {
      console.log('API: Cannot process sync queue - offline');
      return { processed: 0, failed: 0 };
    }
    
    const pendingOperations = await dbManager.getPendingSyncOperations();
    console.log(`API: Processing ${pendingOperations.length} pending operations`);
    
    let processed = 0;
    let failed = 0;
    
    for (const operation of pendingOperations) {
      try {
        await this.request(operation.endpoint, {
          method: operation.method,
          body: operation.body
        });
        
        await dbManager.markSyncCompleted(operation.id);
        processed++;
        console.log('API: Synced operation:', operation.id);
        
      } catch (error) {
        console.error('API: Failed to sync operation:', operation.id, error);
        failed++;
      }
    }
    
    console.log(`API: Sync complete - Processed: ${processed}, Failed: ${failed}`);
    return { processed, failed };
  }

  // =====================================
  // Cache Management
  // =====================================
  
  async getCached(endpoint, ttl = 3600000) {
    const cached = await dbManager.getCachedAPIResponse(endpoint);
    if (cached) {
      return {
        success: true,
        data: cached,
        source: 'cache'
      };
    }
    return null;
  }

  async setCached(endpoint, data, ttl = 3600000) {
    await dbManager.cacheAPIResponse(endpoint, data, ttl);
  }
}

// Create global API instance
const api = new MockAPI();

// Export for use in other modules
window.api = api;

// Automatically process sync queue when coming back online
window.addEventListener('online', async () => {
  console.log('🌐 Network: Back online - processing sync queue');
  try {
    const result = await api.processSyncQueue();
    if (result.processed > 0) {
      // Notify user
      console.log(`✅ Synced ${result.processed} offline operations`);
    }
  } catch (error) {
    console.error('Failed to process sync queue:', error);
  }
});

// Log network status changes
window.addEventListener('offline', () => {
  console.log('📴 Network: Gone offline - operations will be queued');
});

console.log('✅ Mock API initialized');
