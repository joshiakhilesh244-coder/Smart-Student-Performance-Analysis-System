import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AcademicDataProvider } from './context/AcademicDataContext';
import Layout from './components/Layout';
import DashboardPage from './pages/DashboardPage';
import StudentsPage from './pages/StudentsPage';
import StudentDetailsPage from './pages/StudentDetailsPage';
import PerformancePage from './pages/PerformancePage';
import AttendancePage from './pages/AttendancePage';

export default function App() {
  return (
    <AcademicDataProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/students" element={<StudentsPage />} />
            <Route path="/students/:studentId" element={<StudentDetailsPage />} />
            <Route path="/performance" element={<PerformancePage />} />
            <Route path="/attendance" element={<AttendancePage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AcademicDataProvider>
  );
}
