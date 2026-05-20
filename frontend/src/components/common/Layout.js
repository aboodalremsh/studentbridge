/**
 * Layout.js — Public Page Layout Wrapper
 *
 * Wraps public pages with PublicNav at the top and Footer at the bottom.
 * Used by Home, About, and Contact pages.
 */
import React from 'react';
import Sidebar from './Sidebar';

export default function Layout({ children }) {
  return (
    <div className="app-shell">
      <Sidebar />
      <main className="main-content">
        {children}
      </main>
    </div>
  );
}
