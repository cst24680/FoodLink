import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import { ThemeProvider as AppThemeProvider } from './context/ThemeContext';
import Login from './pages/Login';
import Register from './pages/Register';
import DonorRoutes from './donor/routes/donorRoutes';
import ReceiverRoutes from './receiver/routes/receiverRoutes';
import VolunteerRoutes from './volunteer/routes/volunteerRoutes';
import AdminRoutes from './admin/routes/adminRoutes';
import LandingPage from './landing/LandingPage';
import { CssBaseline } from '@mui/material';
import ProtectedRoute from './components/shared/ProtectedRoute';

function App() {
  return (
    <AppThemeProvider>
      <AuthProvider>
        <SocketProvider>
        <Router>
          <CssBaseline />
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Protected Dashboard Routes */}
            <Route element={<ProtectedRoute allowedRoles={['donor']} />}>
              <Route path="/donor/*" element={<DonorRoutes />} />
            </Route>

            <Route element={<ProtectedRoute allowedRoles={['receiver']} />}>
              <Route path="/receiver/*" element={<ReceiverRoutes />} />
            </Route>

            <Route element={<ProtectedRoute allowedRoles={['volunteer']} />}>
              <Route path="/volunteer/*" element={<VolunteerRoutes />} />
            </Route>

            <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
              <Route path="/admin/*" element={<AdminRoutes />} />
            </Route>

            <Route path="/" element={<LandingPage />} />

            {/* Catch all for dashboard sub-routes if needed later */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Router>
        </SocketProvider>
      </AuthProvider>
    </AppThemeProvider>
  );
}

export default App;
