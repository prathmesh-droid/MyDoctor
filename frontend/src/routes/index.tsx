import { lazy, Suspense } from 'react';
import { createBrowserRouter } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout';
import ProtectedRoute from '../components/ProtectedRoute';

// Lazy loaded pages
const HomePage = lazy(() => import('../pages/HomePage'));
const LoginPage = lazy(() => import('../pages/LoginPage'));
const RegisterPage = lazy(() => import('../pages/RegisterPage'));
const DoctorSearchPage = lazy(() => import('../pages/DoctorSearchPage'));
const DoctorProfilePage = lazy(() => import('../pages/DoctorProfilePage'));
const AdminDashboard = lazy(() => import('../pages/admin/AdminDashboard'));
const DoctorManagement = lazy(() => import('../pages/admin/DoctorManagement'));
const DoctorDashboard = lazy(() => import('../pages/doctor/DoctorDashboard'));
const SlotManagement = lazy(() => import('../pages/doctor/SlotManagement'));
const PatientDashboard = lazy(() => import('../pages/patient/PatientDashboard'));

// Loading fallback
const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center bg-gray-50">
    <div className="text-center">
      <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-4" />
      <p className="text-gray-500 text-sm">Loading...</p>
    </div>
  </div>
);

const wrap = (Component: React.LazyExoticComponent<React.ComponentType>) => (
  <Suspense fallback={<PageLoader />}>
    <Component />
  </Suspense>
);

export const router = createBrowserRouter([
  {
    element: <MainLayout />,
    children: [
      // Public Routes
      { path: '/', element: wrap(HomePage) },
      { path: '/login', element: wrap(LoginPage) },
      { path: '/register', element: wrap(RegisterPage) },
      { path: '/doctors', element: wrap(DoctorSearchPage) },
      { path: '/doctors/:id', element: wrap(DoctorProfilePage) },

      // Admin Routes
      {
        path: '/admin/dashboard',
        element: (
          <ProtectedRoute requiredRole="ADMIN">
            <Suspense fallback={<PageLoader />}><AdminDashboard /></Suspense>
          </ProtectedRoute>
        ),
      },
      {
        path: '/admin/doctors',
        element: (
          <ProtectedRoute requiredRole="ADMIN">
            <Suspense fallback={<PageLoader />}><DoctorManagement /></Suspense>
          </ProtectedRoute>
        ),
      },

      // Doctor Routes
      {
        path: '/doctor/dashboard',
        element: (
          <ProtectedRoute requiredRole="DOCTOR">
            <Suspense fallback={<PageLoader />}><DoctorDashboard /></Suspense>
          </ProtectedRoute>
        ),
      },
      {
        path: '/doctor/slots',
        element: (
          <ProtectedRoute requiredRole="DOCTOR">
            <Suspense fallback={<PageLoader />}><SlotManagement /></Suspense>
          </ProtectedRoute>
        ),
      },
      {
        path: '/doctor/appointments',
        element: (
          <ProtectedRoute requiredRole="DOCTOR">
            <Suspense fallback={<PageLoader />}><DoctorDashboard /></Suspense>
          </ProtectedRoute>
        ),
      },

      // Patient Routes
      {
        path: '/patient/dashboard',
        element: (
          <ProtectedRoute requiredRole="PATIENT">
            <Suspense fallback={<PageLoader />}><PatientDashboard /></Suspense>
          </ProtectedRoute>
        ),
      },
      {
        path: '/patient/appointments',
        element: (
          <ProtectedRoute requiredRole="PATIENT">
            <Suspense fallback={<PageLoader />}><PatientDashboard /></Suspense>
          </ProtectedRoute>
        ),
      },
    ],
  },
]);
