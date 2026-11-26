import { ArrowRight, BadgeCheck, Briefcase, Clock, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ProviderListItem } from '../types';
import { formatPYG, getInitials } from '../utils/format';
import { CategoryIcon } from './CategoryIcon';
import { StarRating } from './StarRating';

interface ProviderCardProps {
  provider: ProviderListItem;
}

export function ProviderCard({ provider }: ProviderCardProps) {
  const primaryService = provider.services[0];
  const coverageNames = provider.coverageAreas.map((area) => area.neighborhood.name);

  return (
    <article className="flex h-full flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:border-brand-200 hover:shadow-md">
      <div>
        {/* Cabecera: avatar, nombre, insignia y calificación */}
        <div className="flex items-start gap-3.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-base font-bold text-brand-700 border border-brand-100">
            {getInitials(provider.user.fullName)}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <h3 className="truncate text-base font-bold text-slate-900">
                {provider.user.fullName}
              </h3>
              {provider.isVerified && (
                <span
                  className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700 border border-emerald-200"
                  title="Profesional verificado en la plataforma"
                >
                  <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  Verificado
                </span>
              )}
            </div>
            <div className="mt-1">
              <StarRating
                rating={provider.averageRating}
                totalReviews={provider.totalReviews}
                size="sm"
              />
            </div>
          </div>
        </div>

        {/* Oficios y tarifa referencial */}
        <div className="mt-4 flex flex-wrap gap-2">
          {provider.services.length > 0 ? (
            provider.services.map((srv) => (
              <span
                key={srv.id}
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700"
              >
                <CategoryIcon
                  iconName={srv.category.iconName}
                  slug={srv.category.slug}
                  className="h-3.5 w-3.5 text-brand-700"
                />
                {srv.category.name}
              </span>
            ))
          ) : (
            <span className="inline-flex items-center rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-500">
              Servicios generales
            </span>
          )}
        </div>

        {/* Biografía resumida */}
        {provider.bio && (
          <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-slate-600">{provider.bio}</p>
        )}

        {/* Metadatos: experiencia, cobertura y disponibilidad */}
        <dl className="mt-4 space-y-1.5 text-xs text-slate-600">
          <div className="flex items-center gap-2">
            <Briefcase className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
            <span>
              {provider.yearsExperience}{' '}
              {provider.yearsExperience === 1 ? 'año de experiencia' : 'años de experiencia'}
            </span>
          </div>
          {coverageNames.length > 0 && (
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
              <span className="truncate">Cobertura: {coverageNames.join(', ')}</span>
            </div>
          )}
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
            <span className="truncate">{provider.availability}</span>
          </div>
        </dl>
      </div>

      {/* Pie: tarifa destacada en Guaraníes y acción */}
      <div className="mt-5 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
        <div>
          <span className="block text-[11px] font-medium uppercase tracking-wide text-slate-500">
            Tarifa ref.
          </span>
          <span className="text-base font-bold text-slate-900">
            {formatPYG(primaryService?.referencePrice)}
          </span>
        </div>

        <Link
          to={`/prestadores/${provider.id}`}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-brand-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand-800"
        >
          Ver perfil
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
