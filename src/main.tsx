
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './index.css'

// Error boundary for the entire application
const renderApp = () => {
  try {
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
        </div>
      `;
    }
  }
};

// Initialize the app
renderApp();
