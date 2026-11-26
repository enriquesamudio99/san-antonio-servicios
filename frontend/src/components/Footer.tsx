import { MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-700 text-white">
            <MapPin className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-900">
              San Antonio Servicios · Asunción, Paraguay
            </p>
            <p className="text-xs text-slate-500">
              Conectando vecinos con técnicos domiciliarios verificados de confianza.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-600">
          <Link to="/buscar" className="hover:text-brand-700">
            Directorio de profesionales
          </Link>
          <Link to="/registro" className="hover:text-brand-700">
            Ofrecer servicios
          </Link>
          <span className="text-slate-400">Proyecto de Tesis · 2026</span>
        </div>
      </div>
    </footer>
  );
}
