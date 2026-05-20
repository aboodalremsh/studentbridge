/**
 * DashboardLayout.js — Shared Dashboard Shell
 *
 * Wraps all authenticated pages with the sidebar navigation and main content area.
 * Reads the user role from AuthContext and passes it to Sidebar for role-aware navigation.
 * Applies .app-shell + .main-content CSS classes from global.css.
 */
import React from 'react';
import Sidebar from './Sidebar';

export default function DashboardLayout({ children }) {
  return (
    <div className="app-shell">
      <Sidebar />
      <main className="main-content">
        {children}
      </main>
    </div>
  );
}
