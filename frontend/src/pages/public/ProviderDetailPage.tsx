import {
  AlertCircle,
  ArrowLeft,
  BadgeCheck,
  Briefcase,
  CheckCircle2,
  ClipboardList,
  Clock,
  Loader2,
  MapPin,
  MessageSquare,
  Phone,
  Send,
  Star,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { CategoryIcon } from '../../components/CategoryIcon';
import { ServiceRequestModal } from '../../components/ServiceRequestModal';
import { StarRating } from '../../components/StarRating';
import { useAuth } from '../../context/AuthContext';
import { fetchProviderById } from '../../services/providers.service';
import { ProviderDetail } from '../../types';
import {
  buildWhatsAppUrl,
  extractErrorMessage,
  formatDatePY,
  formatPYG,
  getInitials,
} from '../../utils/format';

export function ProviderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated } = useAuth();

  const [provider, setProvider] = useState<ProviderDetail | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
  const [requestSuccess, setRequestSuccess] = useState(false);

  useEffect(() => {
    if (!id) return;
    let active = true;
    setIsLoading(true);
    setErrorMessage(null);

    fetchProviderById(id)
      .then((data) => {
        if (active) setProvider(data);
      })
      .catch((err: unknown) => {
        if (active) {
          setErrorMessage(extractErrorMessage(err, 'No se pudo cargar el perfil del prestador.'));
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  const handleOpenRequestModal = () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: location } });
      return;
    }
    setRequestSuccess(false);
    setIsRequestModalOpen(true);
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center px-4">
        <div className="flex flex-col items-center gap-3 text-slate-600">
          <Loader2 className="h-8 w-8 animate-spin text-brand-700" />
          <p className="text-sm font-medium">Cargando ficha del profesional...</p>
        </div>
      </div>
    );
  }

  if (errorMessage || !provider) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <div className="rounded-2xl border border-red-200 bg-white p-8 shadow-sm">
          <AlertCircle className="mx-auto h-10 w-10 text-red-500" />
          <h1 className="mt-3 text-xl font-bold text-slate-900">Perfil no disponible</h1>
          <p className="mt-2 text-sm text-slate-600">
            {errorMessage ?? 'No encontramos el prestador solicitado.'}
          </p>
          <Link
            to="/buscar"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-brand-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-800"
          >
            <ArrowLeft className="h-4 w-4" />
            Volver al directorio
          </Link>
        </div>
      </div>
    );
  }

  const sanitizedPhone = provider.user.phone.replace(/[^\d+]/g, '');
  const whatsappUrl = buildWhatsAppUrl(
    provider.user.phone,
    `Hola ${provider.user.fullName}, te contacto desde San Antonio Servicios para consultar por un trabajo.`,
  );

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
      <Link
        to="/buscar"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 transition-colors hover:text-brand-700"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Volver al buscador
      </Link>

      <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Columna principal: Ficha técnica, servicios y reseñas */}
        <div className="space-y-6 lg:col-span-2">
          {/* Tarjeta principal del prestador */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-brand-700 text-xl font-bold text-white shadow-sm">
                {getInitials(provider.user.fullName)}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl font-extrabold text-slate-900">
                    {provider.user.fullName}
                  </h1>
                  {provider.isVerified && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                      <BadgeCheck className="h-4 w-4" aria-hidden="true" />
                      Profesional Verificado
                    </span>
                  )}
                </div>

                <div className="mt-2">
                  <StarRating
                    rating={provider.averageRating}
                    totalReviews={provider.totalReviews}
                    size="md"
                  />
                </div>

                <div className="mt-4 grid grid-cols-1 gap-2.5 text-sm text-slate-600 sm:grid-cols-2">
                  <div className="flex items-center gap-2">
                    <Briefcase className="h-4 w-4 shrink-0 text-brand-700" aria-hidden="true" />
                    <span>
                      <strong>{provider.yearsExperience}</strong>{' '}
                      {provider.yearsExperience === 1
                        ? 'año de experiencia'
                        : 'años de experiencia'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 shrink-0 text-brand-700" aria-hidden="true" />
                    <span>{provider.availability}</span>
                  </div>
                </div>
              </div>
            </div>

            {provider.bio && (
              <div className="mt-5 border-t border-slate-100 pt-5">
                <h2 className="text-sm font-bold uppercase tracking-wide text-slate-500">
                  Sobre el profesional
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-700 sm:text-base">
                  {provider.bio}
                </p>
              </div>
            )}

            {/* Zonas de cobertura */}
            <div className="mt-5 border-t border-slate-100 pt-5">
              <h2 className="text-sm font-bold uppercase tracking-wide text-slate-500">
                Barrios de cobertura
              </h2>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {provider.coverageAreas.map((area) => (
                  <span
                    key={area.neighborhood.id}
                    className="inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-800"
                  >
                    <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                    {area.neighborhood.name}, {area.neighborhood.city}
                  </span>
                ))}
              </div>
            </div>
          </section>

          {/* Servicios y tarifas en Guaraníes */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">
              Servicios y tarifas referenciales (PYG)
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Los valores son referenciales y pueden ajustarse según materiales o complejidad del
              trabajo.
            </p>

            {provider.services.length === 0 ? (
              <p className="mt-4 text-sm text-slate-500">
                Este profesional aún no cargó tarifas específicas.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-slate-100">
                {provider.services.map((service) => (
                  <li
                    key={service.id}
                    className="flex flex-col justify-between gap-3 py-4 first:pt-1 last:pb-0 sm:flex-row sm:items-center"
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-brand-700">
                        <CategoryIcon
                          iconName={service.category.iconName}
                          slug={service.category.slug}
                          className="h-5 w-5"
                        />
                      </div>
                      <div>
                        <p className="text-base font-bold text-slate-900">
                          {service.category.name}
                        </p>
                        {service.priceDescription && (
                          <p className="mt-0.5 text-sm text-slate-600">
                            {service.priceDescription}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="sm:text-right">
                      <span className="inline-block rounded-xl bg-slate-900 px-3.5 py-1.5 text-sm font-bold text-white">
                        {formatPYG(service.referencePrice)}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Valoraciones y comentarios verificados */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Valoraciones verificadas de vecinos
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Solo residentes con servicios completados pueden calificar.
                </p>
              </div>
              <div className="flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-3 py-1.5">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" aria-hidden="true" />
                <span className="text-sm font-bold text-slate-900">
                  {provider.averageRating.toFixed(1)}
                </span>
                <span className="text-xs text-slate-600">/ 5</span>
              </div>
            </div>

            {provider.reviewsReceived.length === 0 ? (
              <div className="mt-5 rounded-xl bg-slate-50 p-6 text-center">
                <MessageSquare className="mx-auto h-8 w-8 text-slate-300" aria-hidden="true" />
                <p className="mt-2 text-sm font-medium text-slate-600">
                  Aún no hay reseñas publicadas para este profesional.
                </p>
              </div>
            ) : (
              <div className="mt-5 space-y-4">
                {provider.reviewsReceived.map((review) => (
                  <article
                    key={review.id}
                    className="rounded-xl border border-slate-100 bg-slate-50 p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold text-slate-900">
                          {review.resident.fullName}
                        </p>
                        <p className="text-xs text-slate-500">
                          Servicio: {review.serviceRequest.category.name} ·{' '}
                          {formatDatePY(review.createdAt)}
                        </p>
                      </div>
                      <StarRating rating={review.rating} size="sm" showNumeric={false} />
                    </div>
                    {review.comment && (
                      <p className="mt-2.5 text-sm leading-relaxed text-slate-700">
                        “{review.comment}”
                      </p>
                    )}
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Columna lateral: Contacto y Solicitar Servicio */}
        <aside className="space-y-4">
          <div className="sticky top-24 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">Contratar servicio</h2>
            <p className="mt-1 text-sm text-slate-600">
              Solicitá el trabajo desde la plataforma para contar con historial y calificación
              verificada.
            </p>

            {requestSuccess && (
              <div
                role="status"
                className="mt-4 space-y-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-emerald-900"
              >
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>
                    ¡Solicitud enviada! El profesional podrá revisarla y aceptarla a la brevedad.
                  </span>
                </div>
                <Link
                  to="/mis-solicitudes"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800 underline hover:text-emerald-950"
                >
                  <ClipboardList className="h-3.5 w-3.5" />
                  Ver en Mis Solicitudes
                </Link>
              </div>
            )}

            <div className="mt-5 space-y-3">
              {(!isAuthenticated || user?.role === 'RESIDENTE') && (
                <button
                  type="button"
                  onClick={handleOpenRequestModal}
                  disabled={provider.services.length === 0 || provider.coverageAreas.length === 0}
                  className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-brand-700 px-4 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-brand-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  Solicitar Servicio
                </button>
              )}

              {isAuthenticated && user?.role === 'PRESTADOR' && (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-600">
                  Ingresaste con una cuenta de <strong>Profesional</strong>. Las solicitudes de
                  servicio se realizan desde una cuenta de Vecino.
                </div>
              )}

              <a
                href={`tel:${sanitizedPhone}`}
                className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50"
              >
                <Phone className="h-4 w-4 text-brand-700" aria-hidden="true" />
                Llamar: {provider.user.phone}
              </a>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-800 transition-colors hover:bg-emerald-100"
              >
                <MessageSquare className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                Escribir por WhatsApp
              </a>
            </div>
          </div>
        </aside>
      </div>

      {/* Modal para crear solicitud de servicio */}
      <ServiceRequestModal
        isOpen={isRequestModalOpen}
        provider={provider}
        defaultNeighborhoodId={user?.neighborhoodId}
        onClose={() => setIsRequestModalOpen(false)}
        onSuccess={() => setRequestSuccess(true)}
      />
    </div>
  );
}
