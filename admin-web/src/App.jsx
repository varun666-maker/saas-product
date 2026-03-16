import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Sidebar from './layout/Sidebar'
import Header from './layout/Header'

// Pages
import Dashboard from './pages/Dashboard'
import Workers from './pages/Workers'
import Customers from './pages/Customers'
import Jobs from './pages/Jobs'
import Suppliers from './pages/Suppliers'
import Payments from './pages/Payments'
import Feedback from './pages/Feedback'
import Disputes from './pages/Disputes'
import ActivityLogs from './pages/ActivityLogs'

export default function App() {
  return (
    <BrowserRouter>
      <div className="flex h-screen bg-gray-50">
        <Sidebar />
        <div className="flex flex-col flex-1 overflow-hidden">
          <Header />
          <main className="flex-1 overflow-y-auto bg-gray-50 p-6">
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
          </main>
        </div>
      </div>
    </BrowserRouter>
  )
}
