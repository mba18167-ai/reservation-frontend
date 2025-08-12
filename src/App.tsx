import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Header from './components/Header';
import HomePage from './pages/HomePage';
import SearchPage from './pages/SearchPage';
import HotelsPage from './pages/HotelsPage';
import ApartmentsPage from './pages/ApartmentsPage';
import HotelDetailPage from './pages/HotelDetailPage';
import ApartmentDetailPage from './pages/ApartmentDetailPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ProfilePage from './pages/ProfilePage';
import PaymentPage from './pages/PaymentPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import AdminUsersPage from './pages/AdminUsersPage';
import AdminAddUserPage from './pages/AdminAddUserPage';
import AdminHotelsPage from './pages/AdminHotelsPage';
import AdminApartmentsPage from './pages/AdminApartmentsPage';
import AdminReservationsPage from './pages/AdminReservationsPage';
import AdminReviewsPage from './pages/AdminReviewsPage';
import AdminSettingsPage from './pages/AdminSettingsPage';
import AdminAddHotelPage from './pages/AdminAddHotelPage';
import AdminAddApartmentPage from './pages/AdminAddApartmentPage';
import AdminEditHotelPage from './pages/AdminEditHotelPage';
import AdminEditApartmentPage from './pages/AdminEditApartmentPage';
import AdminHotelDetailPage from './pages/AdminHotelDetailPage';
import AdminApartmentDetailPage from './pages/AdminApartmentDetailPage';
import AdminUserDetailPage from './pages/AdminUserDetailPage';
import AdminEditUserPage from './pages/AdminEditUserPage';

import './index.css';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Router>
          <div className="App">
            <Header />
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<HomePage />} />
              <Route path="/search" element={<SearchPage />} />
              <Route path="/hotels" element={<HotelsPage />} />
              <Route path="/hotels/:id" element={<HotelDetailPage />} />
              <Route path="/apartments" element={<ApartmentsPage />} />
              <Route path="/apartments/:id" element={<ApartmentDetailPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              
              {/* Protected User Routes */}
              <Route path="/profile" element={
                <ProtectedRoute>
                  <ProfilePage />
                </ProtectedRoute>
              } />
              <Route path="/payment/:reservationId" element={
                <ProtectedRoute>
                  <PaymentPage />
                </ProtectedRoute>
              } />
              
              {/* Admin Routes */}
              <Route path="/admin/dashboard" element={
                <ProtectedRoute requireAdmin>
                  <AdminDashboardPage />
                </ProtectedRoute>
              } />
              <Route path="/admin/users" element={
                <ProtectedRoute requireAdmin>
                  <AdminUsersPage />
                </ProtectedRoute>
              } />
              <Route path="/admin/users/add" element={
                <ProtectedRoute requireAdmin>
                  <AdminAddUserPage />
                </ProtectedRoute>
              } />
              <Route path="/admin/users/:id" element={
                <ProtectedRoute requireAdmin>
                  <AdminUserDetailPage />
                </ProtectedRoute>
              } />
              <Route path="/admin/users/:id/edit" element={
                <ProtectedRoute requireAdmin>
                  <AdminEditUserPage />
                </ProtectedRoute>
              } />
              <Route path="/admin/hotels" element={
                <ProtectedRoute requireAdmin>
                  <AdminHotelsPage />
                </ProtectedRoute>
              } />
              <Route path="/admin/hotels/add" element={
                <ProtectedRoute requireAdmin>
                  <AdminAddHotelPage />
                </ProtectedRoute>
              } />
              <Route path="/admin/hotels/:id/edit" element={
                <ProtectedRoute requireAdmin>
                  <AdminEditHotelPage />
                </ProtectedRoute>
              } />
              <Route path="/admin/hotels/:id" element={
                <ProtectedRoute requireAdmin>
                  <AdminHotelDetailPage />
                </ProtectedRoute>
              } />
              <Route path="/admin/apartments" element={
                <ProtectedRoute requireAdmin>
                  <AdminApartmentsPage />
                </ProtectedRoute>
              } />
              <Route path="/admin/apartments/add" element={
                <ProtectedRoute requireAdmin>
                  <AdminAddApartmentPage />
                </ProtectedRoute>
              } />
              <Route path="/admin/apartments/:id/edit" element={
                <ProtectedRoute requireAdmin>
                  <AdminEditApartmentPage />
                </ProtectedRoute>
              } />
              <Route path="/admin/apartments/:id" element={
                <ProtectedRoute requireAdmin>
                  <AdminApartmentDetailPage />
                </ProtectedRoute>
              } />
              <Route path="/admin/reservations" element={
                <ProtectedRoute requireAdmin>
                  <AdminReservationsPage />
                </ProtectedRoute>
              } />
              <Route path="/admin/reviews" element={
                <ProtectedRoute requireAdmin>
                  <AdminReviewsPage />
                </ProtectedRoute>
              } />
              <Route path="/admin/settings" element={
                <ProtectedRoute requireAdmin>
                  <AdminSettingsPage />
                </ProtectedRoute>
              } />
            </Routes>
            <Toaster 
              position="top-right"
              toastOptions={{
                duration: 4000,
                style: {
                  background: '#363636',
                  color: '#fff',
                },
              }}
            />
          </div>
        </Router>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
