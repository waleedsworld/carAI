
import { createRoot } from 'react-dom/client';
import { Toaster } from 'sonner';
import App from './App.tsx';
import { initABAnalytics } from './lib/ab-analytics';
import './index.css';

// Bridge A/B exposures/conversions into the page's analytics layer (if any).
initABAnalytics();

createRoot(document.getElementById("root")!).render(
  <>
    <App />
    <Toaster richColors position="top-center" />
  </>
);
