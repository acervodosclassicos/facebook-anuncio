/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";

// Public Pages
import AdDetails from "./pages/AdDetails";
import PublicRouteRedirect from "./components/PublicRouteRedirect";

// Admin Pages
import AdminLogin from "./pages/admin/Login";
import AdminDashboard from "./pages/admin/Dashboard";
import AdminAdsList from "./pages/admin/AdsList";
import AdminNewAd from "./pages/admin/NewAd";
import AdminCategories from "./pages/admin/Categories";
import AdminStats from "./pages/admin/Stats";
import AdminSettings from "./pages/admin/Settings";

// Layouts
import PublicLayout from "./components/PublicLayout";
import AdminLayout from "./components/AdminLayout";

export default function App() {
  return (
    <HelmetProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<PublicLayout />}>
            <Route index element={<PublicRouteRedirect />} />
            <Route path="anuncio/:slug" element={<AdDetails />} />
            <Route path="*" element={<PublicRouteRedirect />} />
          </Route>

          {/* Admin Routes */}
          <Route path="/admin/login" element={<AdminLogin />} />
          
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="ads" element={<AdminAdsList />} />
            <Route path="ads/new" element={<AdminNewAd />} />
            <Route path="categories" element={<AdminCategories />} />
            <Route path="stats" element={<AdminStats />} />
            <Route path="settings" element={<AdminSettings />} />
          </Route>

          {/* Removed global catch-all to let nested catch-all handle public paths */}
        </Routes>
      </BrowserRouter>
    </HelmetProvider>
  );
}
