// src/App.js
import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import Dashboard from "./pages/Dashboard";
import UserManagement from "./pages/UserManagement";
import BillingCenter from "./pages/BillingCenter";
import WalletActivity from "./pages/WalletActivity";
import AddFundsDashboard from "./addfunds/AddFundsDashboard";
import ReviewTransfer from "./reviewtransfer/ReviewTransfer";
import SpotlightDashboard from "./pages/SpotlightDashboard";
import PublisherOnboarding from "./pages/PublisherOnboarding";
import QRLanding from "./pages/QRLanding";
import AccountProfile from "./pages/AccountProfile";
import Messages from "./pages/messageCenter/MessageCenter";
import SystemHealth from "./pages/systemHealth/SystemHealth";
import SystemHealthDetails from "./pages/systemHealth/SystemHealthDetails";
import PauseOpportunities from "./pages/PauseOpportunities/PauseOpportunities";
import ExecutiveSummary from "./pages/executiveSummary/ExecutiveSummary";
import Navbar from "./components/Navbar";
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";
import { QueueProvider } from "./context/QueueContext";
import "./App.css";

function App() {
  return (
    <BrowserRouter>
      <QueueProvider>
        <ToastContainer
          containerId="app-toast"
          position="top-left"
          autoClose={3000}
          newestOnTop
          closeOnClick
          pauseOnHover
          draggable
          theme="colored"
          style={{ zIndex: 999999 }}
        />
        <Routes>
          <Route path="/login" element={<Login />} />
          {/* Public signup removed — invitation-only account creation */}
          <Route path="/invite" element={<Register />} />
          <Route path="/register" element={<Navigate to="/login" replace />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />

          {/* QR Landing Page - Public, no auth required */}
          <Route path="/qr/:qrId" element={<QRLanding />} />

          {/* Performance Ledger — default landing; kept out of the sidebar on purpose */}
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <Layout>
                <Dashboard />
              </Layout>
            </ProtectedRoute>
          } />

          <Route path="/billing" element={
            <ProtectedRoute>
              <Layout>
                <BillingCenter />
              </Layout>
            </ProtectedRoute>
          } />

          <Route path="/wallet-activity" element={
            <ProtectedRoute>
              <Layout>
                <WalletActivity />
              </Layout>
            </ProtectedRoute>
          } />

          <Route path="/add-funds" element={
            <ProtectedRoute>
              <Layout>
                <AddFundsDashboard />
              </Layout>
            </ProtectedRoute>
          } />

          <Route path="/review-transfer" element={
            <ProtectedRoute>
              <Layout>
                <ReviewTransfer />
              </Layout>
            </ProtectedRoute>
          } />

          <Route path="/spotlight" element={
            <ProtectedRoute>
              <Layout>
                <SpotlightDashboard />
              </Layout>
            </ProtectedRoute>
          } />

          <Route path="/user-management" element={
            <ProtectedRoute>
              <Layout>
                <UserManagement />
              </Layout>
            </ProtectedRoute>
          } />

          <Route path="/publisher-onboarding" element={
            <ProtectedRoute>
              <Layout>
                <PublisherOnboarding />
              </Layout>
            </ProtectedRoute>
          } />

          <Route path="/pause-opportunities" element={
            <ProtectedRoute>
              <Layout>
                <PauseOpportunities />
              </Layout>
            </ProtectedRoute>
          } />

          <Route path="/verified-engagements" element={
            <ProtectedRoute>
              <Layout>
                <Dashboard />
              </Layout>
            </ProtectedRoute>
          } />

          <Route path="/queue" element={
            <ProtectedRoute>
              <Layout>
                <Dashboard />
              </Layout>
            </ProtectedRoute>
          } />

          <Route path="/executive-summary" element={
            <ProtectedRoute>
              <Layout>
                <ExecutiveSummary />
              </Layout>
            </ProtectedRoute>
          } />

          <Route path="/guide" element={
            <ProtectedRoute>
              <Layout>
                <Dashboard />
              </Layout>
            </ProtectedRoute>
          } />

          <Route path="/account-profile" element={
            <ProtectedRoute>
              <Layout>
                <AccountProfile />
              </Layout>
            </ProtectedRoute>
          } />

          <Route path="/messages" element={
            <ProtectedRoute>
              <Layout>
                <Messages />
              </Layout>
            </ProtectedRoute>
          } />

          <Route path="/system-health" element={
            <ProtectedRoute>
              <Layout>
                <SystemHealth />
              </Layout>
            </ProtectedRoute>
          } />

          <Route path="/system-health/details" element={
            <ProtectedRoute>
              <Layout>
                <SystemHealthDetails />
              </Layout>
            </ProtectedRoute>
          } />

          <Route path="/" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </QueueProvider>
    </BrowserRouter>
  );
}

export default App;
