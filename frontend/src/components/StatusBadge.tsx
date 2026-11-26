import { CheckCircle2, Clock, ThumbsUp, XCircle } from 'lucide-react';
import { RequestStatus } from '../types';

interface StatusBadgeProps {
  status: RequestStatus;
}

const STATUS_CONFIG: Record<
  RequestStatus,
  { label: string; classes: string; icon: typeof Clock }
> = {
  PENDIENTE: {
    label: 'PENDIENTE',
    classes: 'border-amber-200 bg-amber-50 text-amber-800',
    icon: Clock,
  },
  ACEPTADO: {
    label: 'ACEPTADO',
    classes: 'border-blue-200 bg-blue-50 text-blue-800',
    icon: ThumbsUp,
  },
  COMPLETADO: {
    label: 'COMPLETADO',
    classes: 'border-emerald-200 bg-emerald-50 text-emerald-800',
    icon: CheckCircle2,
  },
  CANCELADO: {
    label: 'CANCELADO',
    classes: 'border-slate-200 bg-slate-100 text-slate-600',
    icon: XCircle,
  },
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const config = STATUS_CONFIG[status];
  const Icon = config.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-bold tracking-wide ${config.classes}`}
    >
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      {config.label}
    </span>
  );
}
