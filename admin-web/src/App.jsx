import React, { useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import Sidebar from './layout/Sidebar'
import Header from './layout/Header'

// Pages
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Workers from './pages/Workers'
import Customers from './pages/Customers'
import Jobs from './pages/Jobs'
import Suppliers from './pages/Suppliers'
import Payments from './pages/Payments'
import Feedback from './pages/Feedback'
import Disputes from './pages/Disputes'
import ActivityLogs from './pages/ActivityLogs'

// Route protector layout wrapper
function ProtectedLayout({ children, isSidebarOpen, setIsSidebarOpen }) {
  const token = localStorage.getItem('admin_token');
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
      <div className="flex flex-col flex-1 overflow-hidden">
        <Header onMenuClick={() => setIsSidebarOpen(true)} />
        <main className="flex-1 overflow-y-auto bg-gray-50 p-6">
          {children}
        </main>
      </div>
    </div>
  );
}

export default function App() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <BrowserRouter>
      <Toaster position="top-center" toastOptions={{ className: 'text-sm font-semibold shadow-lg' }} />
      <Routes>
        {/* Public auth route */}
        <Route path="/login" element={<Login />} />

        {/* Guarded admin panel layout */}
        <Route path="/*" element={
          <ProtectedLayout isSidebarOpen={isSidebarOpen} setIsSidebarOpen={setIsSidebarOpen}>
            <Routes>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/workers" element={<Workers />} />
              <Route path="/customers" element={<Customers />} />
              <Route path="/jobs" element={<Jobs />} />
              <Route path="/suppliers" element={<Suppliers />} />
              <Route path="/payments" element={<Payments />} />
              <Route path="/feedback" element={<Feedback />} />
              <Route path="/disputes" element={<Disputes />} />
              <Route path="/activity" element={<ActivityLogs />} />
            </Routes>
          </ProtectedLayout>
        } />
      </Routes>
    </BrowserRouter>
  )
}
