import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './auth/AuthContext.jsx';
import { RequireRole } from './auth/RequireRole.jsx';
import { ToastProvider } from './components/ToastContext.jsx';
import { AdminLayout } from './layouts/AdminLayout.jsx';
import { PanelLayout } from './layouts/PanelLayout.jsx';
import { LoginPage } from './pages/LoginPage.jsx';
import { StudentsPage } from './pages/StudentsPage.jsx';
import { TeachersPage } from './pages/TeachersPage.jsx';
import { CoursesPage } from './pages/CoursesPage.jsx';
import { EnrollmentsPage } from './pages/EnrollmentsPage.jsx';
import { StudentPanelPage } from './pages/StudentPanelPage.jsx';
import { TeacherPanelPage } from './pages/TeacherPanelPage.jsx';

function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <HashRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />

            <Route
              path="/"
              element={
                <RequireRole roles={['ADMIN']}>
                  <AdminLayout />
                </RequireRole>
              }
            >
              <Route index element={<Navigate to="/ogrenciler" replace />} />
              <Route path="ogrenciler" element={<StudentsPage />} />
              <Route path="ogretmenler" element={<TeachersPage />} />
              <Route path="dersler" element={<CoursesPage />} />
              <Route path="kayitlar" element={<EnrollmentsPage />} />
            </Route>

            <Route
              path="/ogrenci-panel"
              element={
                <RequireRole roles={['OGRENCI']}>
                  <PanelLayout title="Öğrenci Paneli">
                    <StudentPanelPage />
                  </PanelLayout>
                </RequireRole>
              }
            />

            <Route
              path="/ogretmen-panel"
              element={
                <RequireRole roles={['OGRETMEN']}>
                  <PanelLayout title="Öğretmen Paneli">
                    <TeacherPanelPage />
                  </PanelLayout>
                </RequireRole>
              }
            />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </HashRouter>
      </ToastProvider>
    </AuthProvider>
  );
}

export default App;
