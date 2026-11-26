import { AlertCircle, Calendar, Loader2, Send, X } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { createServiceRequest } from '../services/requests.service';
import { ProviderDetail } from '../types';
import { extractErrorMessage, formatPYG } from '../utils/format';

interface ServiceRequestModalProps {
  isOpen: boolean;
  provider: ProviderDetail;
  defaultNeighborhoodId?: string;
  onClose: () => void;
  onSuccess: () => void;
}

export function ServiceRequestModal({
  isOpen,
  provider,
  defaultNeighborhoodId,
  onClose,
  onSuccess,
}: ServiceRequestModalProps) {
  const [categoryId, setCategoryId] = useState<string>('');
  const [neighborhoodId, setNeighborhoodId] = useState<string>('');
  const [scheduledDate, setScheduledDate] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  useEffect(() => {
    if (!isOpen) return;
    setErrorMessage(null);
    setDescription('');
    setScheduledDate('');

    if (provider.services[0]) {
      setCategoryId(provider.services[0].category.id);
    }

    if (provider.coverageAreas[0]) {
      const preferred = provider.coverageAreas.find(
        (area) => area.neighborhood.id === defaultNeighborhoodId,
      );
      setNeighborhoodId(
        preferred?.neighborhood.id ?? provider.coverageAreas[0].neighborhood.id,
      );
    }
  }, [isOpen, provider, defaultNeighborhoodId]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isSubmitting) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isSubmitting, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);

    if (!categoryId) {
      setErrorMessage('Seleccioná el oficio que necesitás.');
      return;
    }
    if (!neighborhoodId) {
      setErrorMessage('Seleccioná el barrio donde se realizará el servicio.');
      return;
    }
    if (description.trim().length < 10) {
      setErrorMessage('Describí tu problema doméstico con al menos 10 caracteres.');
      return;
    }

    setIsSubmitting(true);
    try {
      await createServiceRequest({
        providerProfileId: provider.id,
        categoryId,
        neighborhoodId,
        description: description.trim(),
        scheduledDate: scheduledDate ? new Date(scheduledDate).toISOString() : undefined,
      });
      onSuccess();
      onClose();
    } catch (err: unknown) {
      setErrorMessage(extractErrorMessage(err, 'No se pudo registrar la solicitud.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="request-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isSubmitting) onClose();
      }}
    >
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="text-xs font-bold uppercase tracking-wide text-brand-700">
              Nueva solicitud de servicio
            </span>
            <h2 id="request-modal-title" className="mt-1 text-xl font-extrabold text-slate-900">
              Solicitar a {provider.user.fullName}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Cerrar ventana"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-40"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-2 text-sm text-slate-600">
          Contanos el problema doméstico para que el profesional evalúe el trabajo y coordine la
          visita.
        </p>

        {errorMessage && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-800"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="modal-category" className="mb-1 block text-sm font-semibold text-slate-700">
              Oficio / servicio requerido *
            </label>
            <select
              id="modal-category"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              required
              className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            >
              {provider.services.map((srv) => (
                <option key={srv.category.id} value={srv.category.id}>
                  {srv.category.name} — Ref. {formatPYG(srv.referencePrice)}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="modal-neighborhood"
                className="mb-1 block text-sm font-semibold text-slate-700"
              >
                Barrio del domicilio *
              </label>
              <select
                id="modal-neighborhood"
                value={neighborhoodId}
                onChange={(e) => setNeighborhoodId(e.target.value)}
                required
                className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              >
                {provider.coverageAreas.map((area) => (
                  <option key={area.neighborhood.id} value={area.neighborhood.id}>
                    {area.neighborhood.name} ({area.neighborhood.city})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="modal-date"
                className="mb-1 flex items-center gap-1 text-sm font-semibold text-slate-700"
              >
                <Calendar className="h-4 w-4 text-slate-400" aria-hidden="true" />
                Fecha preferida (opcional)
              </label>
              <input
                id="modal-date"
                type="datetime-local"
                value={scheduledDate}
                onChange={(e) => setScheduledDate(e.target.value)}
                className="h-11 w-full rounded-xl border border-slate-300 px-3 text-sm text-slate-900 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="modal-description"
              className="mb-1 block text-sm font-semibold text-slate-700"
            >
              Descripción del problema doméstico *
            </label>
            <textarea
              id="modal-description"
              rows={4}
              minLength={10}
              maxLength={1000}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ej.: Salta la llave térmica de la cocina al encender el microondas. Estoy disponible a partir de las 15:00..."
              className="w-full rounded-xl border border-slate-300 p-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            />
            <p className="mt-1 text-xs text-slate-500">
              Mínimo 10 caracteres ({description.trim().length}/1000).
            </p>
          </div>

          <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="h-11 rounded-xl border border-slate-300 px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-brand-700 px-5 text-sm font-bold text-white shadow-sm hover:bg-brand-800 disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Enviando...
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" aria-hidden="true" />
                  Confirmar solicitud
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
