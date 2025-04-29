
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './index.css'

// Version-based cache management
const APP_CACHE_VERSION = 'v1.0.0'; // Change this when your caching logic or app changes

// Clear stale cache data only when version changes
const clearStaleCacheData = () => {
  const currentVersion = localStorage.getItem('app_cache_version');

  if (currentVersion !== APP_CACHE_VERSION) {
    console.log("App version changed — clearing old cache...");
    
    // Only clear app-specific keys, not auth tokens
    Object.keys(localStorage).forEach(key => {
      if (key.startsWith('app_cache_') || key.startsWith('state_')) {
        localStorage.removeItem(key);
      }
    });

    // Update stored version
    localStorage.setItem('app_cache_version', APP_CACHE_VERSION);
    
    // Clear session storage if it contains app state (not auth)
    Object.keys(sessionStorage).forEach(key => {
      if (key.startsWith('app_cache_') || key.startsWith('state_')) {
        sessionStorage.removeItem(key);
      }
    });
  }
};

// Error boundary for the entire application
const renderApp = () => {
  try {
    // Clear potential stale cache data
    clearStaleCacheData();
    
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
