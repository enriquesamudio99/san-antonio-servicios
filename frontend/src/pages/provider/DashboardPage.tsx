import {
  AlertCircle,
  BadgeCheck,
  Briefcase,
  Calendar,
  CheckCircle2,
  Clock,
  Loader2,
  MapPin,
  MessageSquare,
  Phone,
  Settings,
  Star,
  ThumbsUp,
  User as UserIcon,
  XCircle,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CategoryIcon } from '../../components/CategoryIcon';
import { StarRating } from '../../components/StarRating';
import { StatusBadge } from '../../components/StatusBadge';
import { useAuth } from '../../context/AuthContext';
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
  { value: 'ACEPTADO', label: 'En curso' },
  { value: 'COMPLETADO', label: 'Completados' },
  { value: 'CANCELADO', label: 'Cancelados' },
];

export function DashboardPage() {
  const { user, refreshUser } = useAuth();
  const [requests, setRequests] = useState<ServiceRequestItem[]>([]);
  const [statusFilter, setStatusFilter] = useState<RequestStatus | 'ALL'>('ALL');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [actionBanner, setActionBanner] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const loadInbox = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const result = await fetchMyServiceRequests({ limit: 50 });
      setRequests(result.requests);
    } catch (err: unknown) {
      setErrorMessage(extractErrorMessage(err, 'No se pudo cargar tu bandeja de trabajos.'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadInbox();
    void refreshUser();
  }, [loadInbox, refreshUser]);

  const metrics = useMemo(() => {
    const completedCount = requests.filter((r) => r.status === 'COMPLETADO').length;
    const pendingCount = requests.filter((r) => r.status === 'PENDIENTE').length;
    return {
      averageRating: user?.providerProfile?.averageRating ?? 0,
      totalReviews: user?.providerProfile?.totalReviews ?? 0,
      completedCount,
      pendingCount,
    };
  }, [requests, user?.providerProfile]);

  const filteredRequests = useMemo(() => {
    if (statusFilter === 'ALL') return requests;
    return requests.filter((item) => item.status === statusFilter);
  }, [requests, statusFilter]);

  const handleStatusChange = async (
    requestId: string,
    nextStatus: 'ACEPTADO' | 'COMPLETADO' | 'CANCELADO',
  ) => {
    if (nextStatus === 'CANCELADO') {
      const ok = window.confirm('¿Confirmás que deseás cancelar esta solicitud?');
      if (!ok) return;
    }

    setUpdatingId(requestId);
    setErrorMessage(null);
    setActionBanner(null);

    try {
      await updateServiceRequestStatus(requestId, nextStatus);
      const labelMap = {
        ACEPTADO: 'Trabajo aceptado. Ya podés coordinar directamente con el vecino.',
        COMPLETADO: 'Trabajo marcado como completado. El vecino ya puede dejarte una reseña.',
        CANCELADO: 'Solicitud cancelada.',
      };
      setActionBanner(labelMap[nextStatus]);
      await loadInbox();
    } catch (err: unknown) {
      setErrorMessage(extractErrorMessage(err, 'No se pudo actualizar el estado del trabajo.'));
    } finally {
      setUpdatingId(null);
    }
  };

  const hasNoServices = (user?.providerProfile?.services.length ?? 0) === 0;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      {/* Cabecera */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-brand-700">
              <Briefcase className="h-3.5 w-3.5" aria-hidden="true" />
              Panel del Profesional
            </span>
            {user?.providerProfile?.isVerified && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 border border-emerald-200">
                <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
                Perfil Verificado
              </span>
            )}
          </div>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Hola, {user?.fullName}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Gestioná las solicitudes recibidas de los vecinos y mantené actualizadas tus tarifas.
          </p>
        </div>

        <Link
          to="/panel-prestador/perfil"
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-brand-700 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-brand-800"
        >
          <Settings className="h-4 w-4" aria-hidden="true" />
          Editar perfil y tarifas
        </Link>
      </div>

      {/* Aviso si aún no cargó oficios */}
      {hasNoServices && (
        <div className="mt-5 flex flex-col items-start justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 sm:flex-row sm:items-center">
          <div>
            <p className="font-bold">Completá tus oficios y tarifas en Guaraníes</p>
            <p className="mt-0.5 text-xs text-amber-800">
              Para recibir solicitudes de los vecinos del Barrio San Antonio, agregá al menos una
              categoría de oficio en tu perfil.
            </p>
          </div>
          <Link
            to="/panel-prestador/perfil"
            className="shrink-0 rounded-xl bg-amber-600 px-4 py-2 text-xs font-bold text-white hover:bg-amber-700"
          >
            Configurar ahora
          </Link>
        </div>
      )}

      {/* Métricas rápidas */}
      <section aria-label="Métricas del profesional" className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Calificación
            </span>
            <Star className="h-5 w-5 fill-amber-400 text-amber-400" aria-hidden="true" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-slate-900">
            {metrics.averageRating.toFixed(1)}
          </p>
          <p className="mt-1 text-xs text-slate-500">Promedio sobre 5.0</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Reseñas
            </span>
            <MessageSquare className="h-5 w-5 text-brand-600" aria-hidden="true" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-slate-900">{metrics.totalReviews}</p>
          <p className="mt-1 text-xs text-slate-500">Valoraciones verificadas</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Completados
            </span>
            <CheckCircle2 className="h-5 w-5 text-emerald-600" aria-hidden="true" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-slate-900">{metrics.completedCount}</p>
          <p className="mt-1 text-xs text-slate-500">Trabajos finalizados</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Pendientes
            </span>
            <Clock className="h-5 w-5 text-amber-600" aria-hidden="true" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-slate-900">{metrics.pendingCount}</p>
          <p className="mt-1 text-xs text-slate-500">Esperando respuesta</p>
        </div>
      </section>

      {/* Bandeja de solicitudes */}
      <section className="mt-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-xl font-bold text-slate-900">Bandeja de Solicitudes de Vecinos</h2>
          <div role="tablist" aria-label="Filtrar trabajos" className="flex flex-wrap gap-1.5">
            {STATUS_TABS.map((tab) => {
              const active = statusFilter === tab.value;
              return (
                <button
                  key={tab.value}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setStatusFilter(tab.value)}
                  className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition-colors ${
                    active
                      ? 'bg-slate-900 text-white'
                      : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {actionBanner && (
          <div
            role="status"
            className="mt-4 flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-emerald-900"
          >
            <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" aria-hidden="true" />
            <span>{actionBanner}</span>
          </div>
        )}

        {errorMessage && (
          <div
            role="alert"
            className="mt-4 flex flex-col items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800 sm:flex-row sm:items-center"
          >
            <div className="flex items-center gap-2.5">
              <AlertCircle className="h-5 w-5 shrink-0 text-red-600" aria-hidden="true" />
              <span>{errorMessage}</span>
            </div>
            <button
              type="button"
              onClick={() => void loadInbox()}
              className="rounded-lg bg-red-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-800"
            >
              Reintentar
            </button>
          </div>
        )}

        <div className="mt-5 space-y-4">
          {isLoading ? (
            <div className="flex min-h-[220px] items-center justify-center rounded-2xl border border-slate-200 bg-white">
              <div className="flex flex-col items-center gap-2 text-slate-500">
                <Loader2 className="h-7 w-7 animate-spin text-brand-700" />
                <span className="text-sm font-medium">Cargando bandeja...</span>
              </div>
            </div>
          ) : filteredRequests.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
              <Briefcase className="mx-auto h-10 w-10 text-slate-300" aria-hidden="true" />
              <h3 className="mt-3 text-base font-bold text-slate-900">
                No hay solicitudes en esta categoría
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                Cuando un vecino del barrio solicite tus servicios, aparecerán aquí para que puedas
                gestionarlas.
              </p>
            </div>
          ) : (
            filteredRequests.map((item) => {
              const isBusy = updatingId === item.id;
              const sanitizedPhone = item.resident.phone.replace(/[^\d+]/g, '');
              const whatsappUrl = buildWhatsAppUrl(
                item.resident.phone,
                `Hola ${item.resident.fullName}, soy ${user?.fullName ?? 'tu técnico'} de San Antonio Servicios. Recibí tu solicitud de ${item.category.name}.`,
              );

              return (
                <article
                  key={item.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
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
                        <h3 className="text-base font-bold text-slate-900">
                          {item.category.name}
                        </h3>
                        <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                          <span className="inline-flex items-center gap-1 font-semibold text-slate-700">
                            <UserIcon className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                            {item.resident.fullName}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                            Barrio {item.neighborhood.name}
                          </span>
                          <span>Recibido: {formatDatePY(item.createdAt)}</span>
                        </div>
                      </div>
                    </div>

                    <StatusBadge status={item.status} />
                  </div>

                  {/* Dirección y fecha preferida */}
                  {(item.resident.addressDetails || item.scheduledDate) && (
                    <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-slate-600">
                      {item.resident.addressDetails && (
                        <span>
                          <strong>Dirección:</strong> {item.resident.addressDetails}
                        </span>
                      )}
                      {item.scheduledDate && (
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5 text-brand-600" aria-hidden="true" />
                          <strong>Fecha preferida:</strong> {formatDateTimePY(item.scheduledDate)}
                        </span>
                      )}
                    </div>
                  )}

                  {/* Descripción del problema */}
                  <p className="mt-3 rounded-xl bg-slate-50 p-3.5 text-sm leading-relaxed text-slate-700">
                    {item.description}
                  </p>

                  {/* Contacto del vecino + botones de acción */}
                  <div className="mt-4 flex flex-col justify-between gap-3 border-t border-slate-100 pt-4 md:flex-row md:items-center">
                    <div className="flex flex-wrap items-center gap-2">
                      <a
                        href={`tel:${sanitizedPhone}`}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                      >
                        <Phone className="h-3.5 w-3.5 text-brand-700" aria-hidden="true" />
                        {item.resident.phone}
                      </a>
                      <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
                      >
                        <MessageSquare className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                        WhatsApp al vecino
                      </a>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {item.status === 'PENDIENTE' && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleStatusChange(item.id, 'ACEPTADO')}
                          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-brand-700 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-brand-800 disabled:opacity-50"
                        >
                          {isBusy ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <ThumbsUp className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                          Aceptar Trabajo
                        </button>
                      )}

                      {item.status === 'ACEPTADO' && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleStatusChange(item.id, 'COMPLETADO')}
                          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-50"
                        >
                          {isBusy ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                          Marcar como Completado
                        </button>
                      )}

                      {(item.status === 'PENDIENTE' || item.status === 'ACEPTADO') && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleStatusChange(item.id, 'CANCELADO')}
                          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-red-200 bg-white px-3.5 py-2 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
                        >
                          <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                          Cancelar
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Reseña recibida por este trabajo */}
                  {item.review && (
                    <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50/70 p-3.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-bold uppercase tracking-wide text-amber-800">
                          Valoración del vecino
                        </span>
                        <StarRating rating={item.review.rating} size="sm" showNumeric />
                      </div>
                      {item.review.comment && (
                        <p className="mt-1.5 text-sm text-slate-800">“{item.review.comment}”</p>
                      )}
                    </div>
                  )}
                </article>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
}
