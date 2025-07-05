/* eslint-disable no-unused-vars */
import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';

function Layout() {
  return (
    <div className="flex min-h-screen bg-blue-900">
      <Sidebar />
      {/* Main content area with proper margins for sidebar */}
      <div className="flex-1 md:ml-64 min-h-screen">
        <main className="w-full min-h-screen">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default Layout;