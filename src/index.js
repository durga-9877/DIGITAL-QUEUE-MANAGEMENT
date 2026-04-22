import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import reportWebVitals from './reportWebVitals';
import "bootstrap/dist/css/bootstrap.min.css";

// Suppress harmless "Range Not Satisfiable" errors from dev server
// Note: This only suppresses client-side console errors.
// Server-side errors in the terminal are from React dev server and are harmless.
if (process.env.NODE_ENV === 'development') {
  const originalError = console.error;
  const originalWarn = console.warn;
  
  console.error = (...args) => {
    const errorStr = args.join(' ');
    if (errorStr.includes('RangeNotSatisfiableError') || 
        errorStr.includes('Range Not Satisfiable')) {
      // Suppress these harmless errors
      return;
    }
    originalError.apply(console, args);
  };
  
  console.warn = (...args) => {
    const warnStr = args.join(' ');
    if (warnStr.includes('RangeNotSatisfiableError') || 
        warnStr.includes('Range Not Satisfiable')) {
      // Suppress these harmless warnings
      return;
    }
    originalWarn.apply(console, args);
  };
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
