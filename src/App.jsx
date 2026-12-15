import { Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './hooks/useAuth.jsx';
import { ContestsProvider } from './hooks/useContests.jsx';
import { ToastProvider } from './components/common/Toast.jsx';
import ProtectedRoute from './routes/ProtectedRoute.jsx';
import AppShell from './components/layout/AppShell.jsx';
import Login from './pages/Login.jsx';
import Signup from './pages/Signup.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Contests from './pages/Contests.jsx';
import ContestEditor from './pages/ContestEditor.jsx';
import Calendar from './pages/Calendar.jsx';
import Settings from './pages/Settings.jsx';

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <ContestsProvider>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route element={<ProtectedRoute />}>
              <Route element={<AppShell />}>
                <Route index element={<Dashboard />} />
                <Route path="contests" element={<Contests />} />
                <Route path="contests/new" element={<ContestEditor />} />
                <Route path="contests/:id/edit" element={<ContestEditor />} />
                <Route path="calendar" element={<Calendar />} />
                <Route path="settings" element={<Settings />} />
              </Route>
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </ContestsProvider>
      </AuthProvider>
    </ToastProvider>
  );
}
