import { Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/AppShell';
import { useAuth } from './services/auth';
import Login from './pages/Login';
import WorkOrders from './pages/WorkOrders';
import WorkOrderDetail from './pages/WorkOrderDetail';
import QRScanner from './pages/QRScanner';
import AssetDetail from './pages/AssetDetail';
import OfflineQueue from './pages/OfflineQueue';

const RequireAuth = ({ children }: { children: JSX.Element }) => {
  const { token } = useAuth();
  if (!token) return <Navigate to="/login" replace />;
  return children;
};

const App = () => (
  <Routes>
    <Route path="/login" element={<Login />} />
    <Route
      path="/"
      element={
        <RequireAuth>
          <AppShell>
            <WorkOrders />
          </AppShell>
        </RequireAuth>
      }
    />
    <Route
      path="/work-orders/:id"
      element={
        <RequireAuth>
          <AppShell>
            <WorkOrderDetail />
          </AppShell>
        </RequireAuth>
      }
    />
    <Route
      path="/scan"
      element={
        <RequireAuth>
          <AppShell>
            <QRScanner />
          </AppShell>
        </RequireAuth>
      }
    />
    <Route
      path="/assets/:id"
      element={
        <RequireAuth>
          <AppShell>
            <AssetDetail />
          </AppShell>
        </RequireAuth>
      }
    />
    <Route
      path="/offline"
      element={
        <RequireAuth>
          <AppShell>
            <OfflineQueue />
          </AppShell>
        </RequireAuth>
      }
    />
  </Routes>
);

export default App;
