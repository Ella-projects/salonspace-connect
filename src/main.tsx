import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './index.css'

// Clear any stale cache data that might be causing issues
const clearStaleCacheData = () => {
  // This helps with dev mode where cache issues commonly occur
  if (process.env.NODE_ENV === 'development') {
    console.log("Development mode: clearing potential stale cache data");
    // Use sessionStorage to track page refreshes
    const refreshCount = sessionStorage.getItem('app_refresh_count') || '0';
    const count = parseInt(refreshCount, 10) + 1;
    sessionStorage.setItem('app_refresh_count', count.toString());
    
    // If we've refreshed multiple times in a row, clear localStorage cache
    // This helps break potential bad state cycles
    if (count > 3) {
      console.log("Multiple refreshes detected: clearing localStorage");
      // Only clear app-specific keys, not auth tokens
      Object.keys(localStorage).forEach(key => {
        if (key.startsWith('app_cache_') || key.startsWith('state_')) {
          localStorage.removeItem(key);
        }
      });
      sessionStorage.setItem('app_refresh_count', '0');
    }
  }
};

// Block unnecessary network requests that cause 404s
const blockUnnecessaryRequests = () => {
  // Add a global error handler for failed resource loads
  window.addEventListener('error', (event) => {
    if (event.target && 'src' in event.target) {
      const src = (event.target as HTMLImageElement | HTMLScriptElement).src;
      if (src && src.includes('prisma-innovation.com/meta.json')) {
        console.log('Blocked resource error:', src);
        event.preventDefault();
        return true;
      }
    }
    return false;
  }, true);
};

// Error boundary for the entire application
const renderApp = () => {
  try {
    // Clear potential stale cache data
    clearStaleCacheData();
    
    // Block unnecessary requests
    blockUnnecessaryRequests();
    
    // Get the root element and render the App
    const rootElement = document.getElementById("root");
    if (!rootElement) {
      console.error("Failed to find the root element");
    } else {
      createRoot(rootElement).render(<App />);
    }
  } catch (error) {
    console.error("Failed to render the application:", error);
    
    // Display a fallback UI when the app fails to render
    const rootElement = document.getElementById("root");
    if (rootElement) {
      rootElement.innerHTML = `
        <div style="font-family: system-ui; padding: 2rem; text-align: center;">
          <h1 style="color: #ef4444;">Application Error</h1>
          <p>Something went wrong while loading the application.</p>
          <p>Please check the console for more details or try again later.</p>
          <button id="clearCacheBtn" style="padding: 0.5rem 1rem; background-color: #3b82f6; color: white; border: none; border-radius: 0.25rem; margin-top: 1rem; cursor: pointer;">
            Clear Cache and Reload
          </button>
        </div>
      `;
      
      // Add event listener to the clear cache button
      document.getElementById("clearCacheBtn")?.addEventListener("click", () => {
        // Clear localStorage and sessionStorage
        localStorage.clear();
        sessionStorage.clear();
        // Reload the page
        window.location.reload();
      });
    }
  }
};

// Add a global error handler
window.addEventListener('error', (event) => {
  console.error('Global error caught:', event.error);
  return false;
});

// Add unhandled promise rejection handler
window.addEventListener('unhandledrejection', (event) => {
  console.error('Unhandled promise rejection:', event.reason);
  return false;
});

// Initialize the app
renderApp();
