import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import AppLayout from './layout/AppLayout';
import Dashboard from './pages/Dashboard';
import Assets from './pages/Assets';
import WorkOrders from './pages/WorkOrders';
import SpareParts from './pages/SpareParts';
import Users from './pages/Users';
import NotFound from './pages/NotFound';
import Login from './pages/Login';
import Classification from './pages/Classification';
import Patients from './pages/Patients';
import ClinicalHistory from './pages/ClinicalHistory';
import PersonalAutorizado from './pages/hospital/PersonalAutorizado';
import PacientesHospital from './pages/hospital/PacientesHospital';
import Admisiones from './pages/hospital/Admisiones';
import Encuentros from './pages/hospital/Encuentros';
import Citas from './pages/hospital/Citas';
import Interconsultas from './pages/hospital/Interconsultas';
import { useSession } from './context/SessionContext';

const RequireAuth = ({ children }: { children: JSX.Element }) => {
  const { token } = useSession();
  if (!token) return <Navigate to="/login" replace />;
  return children;
};

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route
          path="/"
          element={
            <RequireAuth>
              <AppLayout />
            </RequireAuth>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="activos" element={<Assets />} />
          <Route path="ots" element={<WorkOrders />} />
          <Route path="repuestos" element={<SpareParts />} />
          <Route path="pacientes" element={<Patients />} />
          <Route path="pacientes/:patientId/historia" element={<ClinicalHistory />} />
          <Route path="pacientes-hospital" element={<PacientesHospital />} />
          <Route path="personal-autorizado" element={<PersonalAutorizado />} />
          <Route path="admisiones" element={<Admisiones />} />
          <Route path="encuentros" element={<Encuentros />} />
          <Route path="citas" element={<Citas />} />
          <Route path="interconsultas" element={<Interconsultas />} />
          <Route path="clasificacion" element={<Classification />} />
          <Route path="usuarios" element={<Users />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
