/**
 * Client-Side Router
 * Handles navigation without page reloads
 */

class Router {
  constructor() {
    this.routes = {};
    this.currentPath = window.location.pathname;
    
    // Listen for popstate (back/forward)
    window.addEventListener('popstate', () => {
      this.handleRoute(window.location.pathname);
    });
    
    // Intercept link clicks
    document.addEventListener('click', (e) => {
      if (e.target.matches('[data-link]')) {
        e.preventDefault();
        this.navigateTo(e.target.getAttribute('href'));
      }
    });
  }

  /**
   * Register a route
   */
  addRoute(path, handler) {
    this.routes[path] = handler;
  }

  /**
   * Navigate to a path
   */
  navigateTo(path) {
    window.history.pushState(null, null, path);
    this.handleRoute(path);
  }

  /**
   * Handle route change
   */
  async handleRoute(path) {
    this.currentPath = path;
    
    // Update active nav link
    this.updateActiveNav(path);
    
    // Find matching route
    const handler = this.routes[path] || this.routes['/404'];
    
    if (handler) {
      try {
        await handler();
      } catch (error) {
        console.error('Route handler error:', error);
        this.handleRoute('/404');
      }
    } else {
      console.warn('No route handler found for:', path);
    }
  }

  /**
   * Update active navigation link
   */
  updateActiveNav(path) {
    const navLinks = document.querySelectorAll('[data-link]');
    navLinks.forEach(link => {
      const href = link.getAttribute('href');
      if (href === path) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });
  }

  /**
   * Initialize router
   */
  init() {
    this.handleRoute(this.currentPath);
  }
}

// Create global router instance
const router = new Router();

// Export for use in other modules
window.router = router;
