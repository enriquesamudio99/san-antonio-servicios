import {
  AlertCircle,
  BadgeCheck,
  Calendar,
  CheckCircle2,
  ClipboardList,
  ExternalLink,
  Loader2,
  MapPin,
  MessageSquare,
  Phone,
  Search,
  Star,
  XCircle,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CategoryIcon } from '../../components/CategoryIcon';
import { ReviewModal } from '../../components/ReviewModal';
import { StarRating } from '../../components/StarRating';
import { StatusBadge } from '../../components/StatusBadge';
import {
  fetchMyServiceRequests,
  updateServiceRequestStatus,
} from '../../services/requests.service';
import { RequestStatus, ServiceRequestItem } from '../../types';
import {
  buildWhatsAppUrl,
  extractErrorMessage,
  formatDatePY,
  formatDateTimePY,
} from '../../utils/format';

const STATUS_TABS: { value: RequestStatus | 'ALL'; label: string }[] = [
  { value: 'ALL', label: 'Todas' },
  { value: 'PENDIENTE', label: 'Pendientes' },
  { value: 'ACEPTADO', label: 'Aceptadas' },
  { value: 'COMPLETADO', label: 'Completadas' },
  { value: 'CANCELADO', label: 'Canceladas' },
];

export function MyRequestsPage() {
  const [requests, setRequests] = useState<ServiceRequestItem[]>([]);
  const [statusFilter, setStatusFilter] = useState<RequestStatus | 'ALL'>('ALL');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [actionBanner, setActionBanner] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const [reviewTarget, setReviewTarget] = useState<ServiceRequestItem | null>(null);

  const loadRequests = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const result = await fetchMyServiceRequests({
        status: statusFilter === 'ALL' ? undefined : statusFilter,
        limit: 50,
      });
      setRequests(result.requests);
    } catch (err: unknown) {
      setErrorMessage(extractErrorMessage(err, 'No se pudieron cargar tus solicitudes.'));
    } finally {
      setIsLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    void loadRequests();
  }, [loadRequests]);

  const handleCancelRequest = async (requestId: string) => {
    const confirmed = window.confirm('¿Confirmás que deseás cancelar esta solicitud de servicio?');
    if (!confirmed) return;

    setUpdatingId(requestId);
    setErrorMessage(null);
    setActionBanner(null);

    try {
      await updateServiceRequestStatus(requestId, 'CANCELADO');
      setActionBanner('La solicitud fue cancelada correctamente.');
      await loadRequests();
    } catch (err: unknown) {
      setErrorMessage(extractErrorMessage(err, 'No se pudo cancelar la solicitud.'));
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
      {/* Encabezado */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-brand-700">
            <ClipboardList className="h-3.5 w-3.5" aria-hidden="true" />
            Panel del Vecino
          </span>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Mis Solicitudes de Servicio
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Seguí el estado de tus pedidos y calificá a los profesionales al finalizar cada trabajo.
          </p>
        </div>

        <Link
          to="/buscar"
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-brand-700 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-brand-800"
        >
          <Search className="h-4 w-4" aria-hidden="true" />
          Buscar otro profesional
        </Link>
      </div>

      {/* Filtros por estado */}
      <div
        role="tablist"
        aria-label="Filtrar solicitudes por estado"
        className="mt-6 flex flex-wrap gap-2"
      >
        {STATUS_TABS.map((tab) => {
          const active = statusFilter === tab.value;
          return (
            <button
              key={tab.value}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setStatusFilter(tab.value)}
              className={`rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${
                active
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Mensajes de estado */}
      {actionBanner && (
        <div
          role="status"
          className="mt-5 flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-emerald-900"
        >
          <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" aria-hidden="true" />
          <span>{actionBanner}</span>
        </div>
      )}

      {errorMessage && (
        <div
          role="alert"
          className="mt-5 flex flex-col items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800 sm:flex-row sm:items-center"
        >
          <div className="flex items-center gap-2.5">
            <AlertCircle className="h-5 w-5 shrink-0 text-red-600" aria-hidden="true" />
            <span>{errorMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => void loadRequests()}
            className="rounded-lg bg-red-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-800"
          >
            Reintentar
          </button>
        </div>
      )}

      {/* Listado */}
      <section className="mt-6 space-y-4">
        {isLoading ? (
          <div className="flex min-h-[240px] items-center justify-center rounded-2xl border border-slate-200 bg-white">
            <div className="flex flex-col items-center gap-2 text-slate-500">
              <Loader2 className="h-7 w-7 animate-spin text-brand-700" />
              <span className="text-sm font-medium">Cargando solicitudes...</span>
            </div>
          </div>
        ) : requests.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
            <ClipboardList className="mx-auto h-10 w-10 text-slate-300" aria-hidden="true" />
            <h2 className="mt-3 text-lg font-bold text-slate-900">
              {statusFilter === 'ALL'
                ? 'Todavía no realizaste ninguna solicitud'
                : `No tenés solicitudes en estado ${statusFilter}`}
            </h2>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-600">
              Explorá el directorio de profesionales verificados del Barrio San Antonio y solicitá
              tu primer servicio.
            </p>
            <Link
              to="/buscar"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-brand-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-800"
            >
              <Search className="h-4 w-4" />
              Explorar profesionales
            </Link>
          </div>
        ) : (
          requests.map((item) => {
            const canReview = item.status === 'COMPLETADO' && !item.review;
            const canCancel = item.status === 'PENDIENTE' || item.status === 'ACEPTADO';
            const whatsappHref = buildWhatsAppUrl(
              item.providerProfile.user.phone,
              `Hola ${item.providerProfile.user.fullName}, te escribo por mi solicitud de ${item.category.name} en Barrio ${item.neighborhood.name}.`,
            );

            return (
              <article
                key={item.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                      <CategoryIcon
                        iconName={item.category.iconName}
                        slug={item.category.slug}
                        className="h-5 w-5"
                      />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-base font-bold text-slate-900">
                          {item.category.name}
                        </h2>
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                          <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                          Barrio {item.neighborhood.name}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-slate-500">
                        Solicitado el {formatDatePY(item.createdAt)}
                        {item.scheduledDate
                          ? ` · Fecha preferida: ${formatDateTimePY(item.scheduledDate)}`
                          : ''}
                        {item.completedAt
                          ? ` · Completado: ${formatDatePY(item.completedAt)}`
                          : ''}
                      </p>
                    </div>
                  </div>

                  <StatusBadge status={item.status} />
                </div>

                {/* Descripción del trabajo */}
                <p className="mt-4 rounded-xl bg-slate-50 p-3.5 text-sm leading-relaxed text-slate-700">
                  {item.description}
                </p>

                {/* Datos del técnico y acciones */}
                <div className="mt-4 flex flex-col justify-between gap-4 border-t border-slate-100 pt-4 sm:flex-row sm:items-center">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                        Técnico:
                      </span>
                      <Link
                        to={`/prestadores/${item.providerProfile.id}`}
                        className="inline-flex items-center gap-1 text-sm font-bold text-slate-900 hover:text-brand-700"
                      >
                        {item.providerProfile.user.fullName}
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                      {item.providerProfile.isVerified && (
                        <BadgeCheck
                          className="h-4 w-4 text-emerald-600"
                          aria-label="Verificado"
                        />
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-slate-600">
                      <a
                        href={`tel:${item.providerProfile.user.phone.replace(/[^\d+]/g, '')}`}
                        className="inline-flex items-center gap-1 hover:text-brand-700"
                      >
                        <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                        {item.providerProfile.user.phone}
                      </a>
                      <a
                        href={whatsappHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-emerald-700 hover:text-emerald-800"
                      >
                        <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                        WhatsApp
                      </a>
                      {item.scheduledDate && (
                        <span className="inline-flex items-center gap-1 text-slate-500">
                          <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                          {formatDatePY(item.scheduledDate)}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Botones contextuales */}
                  <div className="flex flex-wrap items-center gap-2">
                    {canReview && (
                      <button
                        type="button"
                        onClick={() => setReviewTarget(item)}
                        className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-amber-500 px-4 py-2 text-sm font-bold text-slate-950 shadow-sm transition-colors hover:bg-amber-400"
                      >
                        <Star className="h-4 w-4 fill-slate-950" aria-hidden="true" />
                        Calificar Servicio
                      </button>
                    )}

                    {canCancel && (
                      <button
                        type="button"
                        disabled={updatingId === item.id}
                        onClick={() => void handleCancelRequest(item.id)}
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-red-200 bg-white px-3.5 py-2 text-xs font-semibold text-red-700 transition-colors hover:bg-red-50 disabled:opacity-50"
                      >
                        {updatingId === item.id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        Cancelar
                      </button>
                    )}
                  </div>
                </div>

                {/* Reseña ya registrada */}
                {item.review && (
                  <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold uppercase tracking-wide text-emerald-800">
                        Tu calificación enviada
                      </span>
                      <StarRating rating={item.review.rating} size="sm" showNumeric />
                    </div>
                    {item.review.comment && (
                      <p className="mt-1.5 text-sm text-emerald-950">“{item.review.comment}”</p>
                    )}
                  </div>
                )}
              </article>
            );
          })
        )}
      </section>

      {/* Modal de calificación */}
      <ReviewModal
        isOpen={Boolean(reviewTarget)}
        request={reviewTarget}
        onClose={() => setReviewTarget(null)}
        onSuccess={() => {
          setActionBanner(
            '¡Gracias por tu valoración! La calificación promedio del profesional se actualizó automáticamente.',
          );
          void loadRequests();
        }}
      />
    </div>
  );
}
