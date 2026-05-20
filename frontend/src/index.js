/**
 * index.js — React App Entry Point
 *
 * Mounts the React application into the #root div in public/index.html.
 * React.StrictMode enables additional development warnings.
 * This is the first file executed by the React bundler.
 */
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<React.StrictMode><App /></React.StrictMode>);
