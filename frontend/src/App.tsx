import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import { DashboardPage } from './pages/provider/DashboardPage';
import { EditProfilePage } from './pages/provider/EditProfilePage';
import { HomePage } from './pages/public/HomePage';
import { LoginPage } from './pages/public/LoginPage';
import { ProviderDetailPage } from './pages/public/ProviderDetailPage';
import { RegisterPage } from './pages/public/RegisterPage';
import { SearchPage } from './pages/public/SearchPage';
import { MyRequestsPage } from './pages/resident/MyRequestsPage';

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <div className="flex min-h-screen flex-col bg-slate-50">
          <Navbar />
          <main className="flex-1">
            <Routes>
              {/* Rutas públicas */}
              <Route path="/" element={<HomePage />} />
              <Route path="/buscar" element={<SearchPage />} />
              <Route path="/prestadores/:id" element={<ProviderDetailPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/registro" element={<RegisterPage />} />

              {/* Panel Residente (Población A) */}
              <Route element={<ProtectedRoute allowedRoles={['RESIDENTE', 'ADMIN']} />}>
                <Route path="/mis-solicitudes" element={<MyRequestsPage />} />
              </Route>

              {/* Panel Prestador (Población B) */}
              <Route element={<ProtectedRoute allowedRoles={['PRESTADOR', 'ADMIN']} />}>
                <Route path="/panel-prestador" element={<DashboardPage />} />
              </Route>
              <Route element={<ProtectedRoute allowedRoles={['PRESTADOR']} />}>
                <Route path="/panel-prestador/perfil" element={<EditProfilePage />} />
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
