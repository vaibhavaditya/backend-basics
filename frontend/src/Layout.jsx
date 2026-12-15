import React from 'react'
import Header from './pages/Header'
import { Outlet } from 'react-router-dom'

const Layout = () => (
  <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 antialiased">
    <Header />
    <main className="flex flex-1 flex-col">
      <Outlet />
    </main>
  </div>
);

export default Layout;