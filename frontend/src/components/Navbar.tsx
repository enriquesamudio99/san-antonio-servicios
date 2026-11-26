import {
  Briefcase,
  ClipboardList,
  Home,
  LogIn,
  LogOut,
  MapPin,
  Menu,
  Search,
  Settings,
  UserPlus,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getInitials } from '../utils/format';

export function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setMobileMenuOpen(false);
    navigate('/');
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-brand-50 text-brand-700'
        : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
    }`;

  const mobileLinkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-base font-medium transition-colors ${
      isActive
        ? 'bg-brand-50 text-brand-700'
        : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
    }`;

  const roleLabel =
    user?.role === 'PRESTADOR'
      ? 'Profesional'
      : user?.role === 'ADMIN'
        ? 'Administrador'
        : 'Vecino';

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <nav
        className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6"
        aria-label="Navegación principal"
      >
        <Link
          to="/"
          onClick={() => setMobileMenuOpen(false)}
          className="flex items-center gap-2.5 focus:outline-none focus:ring-2 focus:ring-brand-500 rounded-lg"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-700 text-white shadow-sm">
            <MapPin className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="leading-tight">
            <span className="block text-base font-bold tracking-tight text-slate-900">
              San Antonio
            </span>
            <span className="block text-xs font-medium text-slate-500">
              Servicios · Asunción
            </span>
          </div>
        </Link>

        {/* Navegación Desktop */}
        <div className="hidden items-center gap-1 md:flex">
          <NavLink to="/" end className={navLinkClass}>
            <Home className="h-4 w-4" aria-hidden="true" />
            Inicio
          </NavLink>
          <NavLink to="/buscar" className={navLinkClass}>
            <Search className="h-4 w-4" aria-hidden="true" />
            Buscar Profesionales
          </NavLink>

          {isAuthenticated && user?.role === 'RESIDENTE' && (
            <NavLink to="/mis-solicitudes" className={navLinkClass}>
              <ClipboardList className="h-4 w-4" aria-hidden="true" />
              Mis Solicitudes
            </NavLink>
          )}

          {isAuthenticated && user?.role === 'PRESTADOR' && (
            <>
              <NavLink to="/panel-prestador" end className={navLinkClass}>
                <Briefcase className="h-4 w-4" aria-hidden="true" />
                Panel Profesional
              </NavLink>
              <NavLink to="/panel-prestador/perfil" className={navLinkClass}>
                <Settings className="h-4 w-4" aria-hidden="true" />
                Mi Perfil
              </NavLink>
            </>
          )}

          {isAuthenticated && user?.role === 'ADMIN' && (
            <NavLink to="/mis-solicitudes" className={navLinkClass}>
              <ClipboardList className="h-4 w-4" aria-hidden="true" />
              Gestión
            </NavLink>
          )}
        </div>

        {/* Acciones de sesión Desktop */}
        <div className="hidden items-center gap-2 md:flex">
          {isAuthenticated && user ? (
            <>
              <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 py-1 pl-1.5 pr-3">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-700 text-xs font-semibold text-white">
                  {getInitials(user.fullName)}
                </span>
                <div className="leading-tight">
                  <p className="max-w-[140px] truncate text-xs font-semibold text-slate-800">
                    {user.fullName}
                  </p>
                  <p className="text-[11px] text-slate-500">{roleLabel}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-red-50 hover:border-red-200 hover:text-red-700"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Salir
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-100"
              >
                <LogIn className="h-4 w-4" aria-hidden="true" />
                Ingresar
              </Link>
              <Link
                to="/registro"
                className="inline-flex items-center gap-1.5 rounded-lg bg-brand-700 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-800"
              >
                <UserPlus className="h-4 w-4" aria-hidden="true" />
                Registrarse
              </Link>
            </>
          )}
        </div>

        {/* Botón menú móvil */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 md:hidden"
          aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      {/* Menú desplegable móvil */}
      {mobileMenuOpen && (
        <div className="border-t border-slate-200 bg-white px-4 pb-5 pt-3 shadow-lg md:hidden">
          {isAuthenticated && user && (
            <div className="mb-3 flex items-center gap-3 rounded-xl bg-slate-50 p-3 border border-slate-200">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-700 text-sm font-semibold text-white">
                {getInitials(user.fullName)}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-900">{user.fullName}</p>
                <p className="text-xs text-slate-500">
                  {roleLabel} · Barrio {user.neighborhood?.name}
                </p>
              </div>
            </div>
          )}

          <div className="space-y-1">
            <NavLink
              to="/"
              end
              className={mobileLinkClass}
              onClick={() => setMobileMenuOpen(false)}
            >
              <Home className="h-5 w-5" aria-hidden="true" />
              Inicio
            </NavLink>
            <NavLink
              to="/buscar"
              className={mobileLinkClass}
              onClick={() => setMobileMenuOpen(false)}
            >
              <Search className="h-5 w-5" aria-hidden="true" />
              Buscar Profesionales
            </NavLink>

            {isAuthenticated && user?.role === 'RESIDENTE' && (
              <NavLink
                to="/mis-solicitudes"
                className={mobileLinkClass}
                onClick={() => setMobileMenuOpen(false)}
              >
                <ClipboardList className="h-5 w-5" aria-hidden="true" />
                Mis Solicitudes
              </NavLink>
            )}

            {isAuthenticated && user?.role === 'PRESTADOR' && (
              <>
                <NavLink
                  to="/panel-prestador"
                  end
                  className={mobileLinkClass}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <Briefcase className="h-5 w-5" aria-hidden="true" />
                  Panel Profesional
                </NavLink>
                <NavLink
                  to="/panel-prestador/perfil"
                  className={mobileLinkClass}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <Settings className="h-5 w-5" aria-hidden="true" />
                  Mi Perfil y Tarifas
                </NavLink>
              </>
            )}
          </div>

          <div className="mt-4 border-t border-slate-200 pt-3">
            {isAuthenticated ? (
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-100"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Cerrar sesión
              </button>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <LogIn className="h-4 w-4" aria-hidden="true" />
                  Ingresar
                </Link>
                <Link
                  to="/registro"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center gap-1.5 rounded-xl bg-brand-700 px-3 py-2.5 text-sm font-semibold text-white hover:bg-brand-800"
                >
                  <UserPlus className="h-4 w-4" aria-hidden="true" />
                  Registrarse
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
