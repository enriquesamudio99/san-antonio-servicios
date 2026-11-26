import {
  AlertCircle,
  Briefcase,
  Eye,
  EyeOff,
  Home,
  Loader2,
  UserPlus,
} from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { fetchNeighborhoods } from '../../services/catalog.service';
import { Neighborhood } from '../../types';
import { extractErrorMessage } from '../../utils/format';

type RegistrationRole = 'RESIDENTE' | 'PRESTADOR';

interface FormErrors {
  fullName?: string;
  documentId?: string;
  phone?: string;
  email?: string;
  neighborhoodId?: string;
  password?: string;
  confirmPassword?: string;
  yearsExperience?: string;
}

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const initialRole: RegistrationRole =
    searchParams.get('rol')?.toUpperCase() === 'PRESTADOR' ? 'PRESTADOR' : 'RESIDENTE';

  const [role, setRole] = useState<RegistrationRole>(initialRole);
  const [neighborhoods, setNeighborhoods] = useState<Neighborhood[]>([]);
  const [loadingNeighborhoods, setLoadingNeighborhoods] = useState(true);

  const [fullName, setFullName] = useState('');
  const [documentId, setDocumentId] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [neighborhoodId, setNeighborhoodId] = useState('');
  const [addressDetails, setAddressDetails] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Campos opcionales para perfil de prestador
  const [yearsExperience, setYearsExperience] = useState('0');
  const [availability, setAvailability] = useState('Lunes a Sábado de 08:00 a 18:00');
  const [bio, setBio] = useState('');

  const [fieldErrors, setFieldErrors] = useState<FormErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    fetchNeighborhoods()
      .then((list) => {
        if (!active) return;
        setNeighborhoods(list);
        const sanAntonio = list.find((n) => n.name.toLowerCase() === 'san antonio');
        if (sanAntonio) {
          setNeighborhoodId(sanAntonio.id);
        } else if (list[0]) {
          setNeighborhoodId(list[0].id);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setServerError(
            extractErrorMessage(err, 'No se pudieron cargar los barrios disponibles.'),
          );
        }
      })
      .finally(() => {
        if (active) setLoadingNeighborhoods(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const validateForm = (): boolean => {
    const errors: FormErrors = {};

    if (fullName.trim().length < 3) {
      errors.fullName = 'Ingresá tu nombre y apellido completo (mínimo 3 caracteres).';
    }
    if (documentId.trim().length < 5) {
      errors.documentId = 'Ingresá un número de Cédula de Identidad válido.';
    }
    if (phone.trim().length < 6) {
      errors.phone = 'Ingresá un número de teléfono o WhatsApp válido.';
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = 'Ingresá un correo electrónico válido.';
    }
    if (!neighborhoodId) {
      errors.neighborhoodId = 'Seleccioná tu barrio.';
    }
    if (password.length < 8) {
      errors.password = 'La contraseña debe tener al menos 8 caracteres.';
    }
    if (password !== confirmPassword) {
      errors.confirmPassword = 'Las contraseñas no coinciden.';
    }
    if (role === 'PRESTADOR') {
      const years = Number(yearsExperience);
      if (!Number.isInteger(years) || years < 0 || years > 70) {
        errors.yearsExperience = 'Ingresá un valor entre 0 y 70 años.';
      }
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setServerError(null);

    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      const createdUser = await register({
        fullName: fullName.trim(),
        documentId: documentId.trim(),
        phone: phone.trim(),
        email: email.trim().toLowerCase(),
        neighborhoodId,
        addressDetails: addressDetails.trim() || undefined,
        password,
        role,
        ...(role === 'PRESTADOR'
          ? {
              yearsExperience: Number(yearsExperience) || 0,
              availability: availability.trim() || 'A convenir',
              bio: bio.trim() || undefined,
            }
          : {}),
      });

      navigate(createdUser.role === 'PRESTADOR' ? '/panel-prestador' : '/buscar', {
        replace: true,
      });
    } catch (err: unknown) {
      setServerError(extractErrorMessage(err, 'No se pudo completar el registro.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="text-center">
          <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">Crear tu cuenta</h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Elegí cómo vas a participar en la red vecinal del Barrio San Antonio.
          </p>
        </div>

        {/* Selector de rol por pestañas */}
        <div
          role="tablist"
          aria-label="Tipo de cuenta"
          className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2"
        >
          <button
            type="button"
            role="tab"
            aria-selected={role === 'RESIDENTE'}
            onClick={() => setRole('RESIDENTE')}
            className={`flex items-start gap-3 rounded-2xl border-2 p-4 text-left transition-all ${
              role === 'RESIDENTE'
                ? 'border-brand-700 bg-brand-50/70 shadow-sm'
                : 'border-slate-200 bg-white hover:border-slate-300'
            }`}
          >
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                role === 'RESIDENTE'
                  ? 'bg-brand-700 text-white'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              <Home className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <span className="block text-sm font-bold text-slate-900">Soy Vecino</span>
              <span className="mt-0.5 block text-xs text-slate-600">Busco servicios</span>
            </div>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={role === 'PRESTADOR'}
            onClick={() => setRole('PRESTADOR')}
            className={`flex items-start gap-3 rounded-2xl border-2 p-4 text-left transition-all ${
              role === 'PRESTADOR'
                ? 'border-brand-700 bg-brand-50/70 shadow-sm'
                : 'border-slate-200 bg-white hover:border-slate-300'
            }`}
          >
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                role === 'PRESTADOR'
                  ? 'bg-brand-700 text-white'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              <Briefcase className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <span className="block text-sm font-bold text-slate-900">
                Soy Profesional / Técnico
              </span>
              <span className="mt-0.5 block text-xs text-slate-600">Ofrezco servicios</span>
            </div>
          </button>
        </div>

        {serverError && (
          <div
            role="alert"
            className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-800"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
            <span>{serverError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* Nombre completo */}
            <div className="sm:col-span-2">
              <label htmlFor="reg-name" className="mb-1 block text-sm font-semibold text-slate-700">
                Nombre y apellido *
              </label>
              <input
                id="reg-name"
                type="text"
                autoComplete="name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Ej.: María José Benítez"
                className={`h-11 w-full rounded-xl border px-3.5 text-sm focus:outline-none focus:ring-2 ${
                  fieldErrors.fullName
                    ? 'border-red-400 focus:ring-red-500/20'
                    : 'border-slate-300 focus:border-brand-600 focus:ring-brand-500/20'
                }`}
              />
              {fieldErrors.fullName && (
                <p className="mt-1 text-xs font-medium text-red-600">{fieldErrors.fullName}</p>
              )}
            </div>

            {/* Cédula de Identidad */}
            <div>
              <label htmlFor="reg-ci" className="mb-1 block text-sm font-semibold text-slate-700">
                Cédula de Identidad (CI) *
              </label>
              <input
                id="reg-ci"
                type="text"
                inputMode="numeric"
                value={documentId}
                onChange={(e) => setDocumentId(e.target.value)}
                placeholder="Ej.: 4123456"
                className={`h-11 w-full rounded-xl border px-3.5 text-sm focus:outline-none focus:ring-2 ${
                  fieldErrors.documentId
                    ? 'border-red-400 focus:ring-red-500/20'
                    : 'border-slate-300 focus:border-brand-600 focus:ring-brand-500/20'
                }`}
              />
              {fieldErrors.documentId && (
                <p className="mt-1 text-xs font-medium text-red-600">{fieldErrors.documentId}</p>
              )}
            </div>

            {/* Teléfono */}
            <div>
              <label htmlFor="reg-phone" className="mb-1 block text-sm font-semibold text-slate-700">
                Teléfono / WhatsApp *
              </label>
              <input
                id="reg-phone"
                type="tel"
                autoComplete="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Ej.: +595 981 123 456"
                className={`h-11 w-full rounded-xl border px-3.5 text-sm focus:outline-none focus:ring-2 ${
                  fieldErrors.phone
                    ? 'border-red-400 focus:ring-red-500/20'
                    : 'border-slate-300 focus:border-brand-600 focus:ring-brand-500/20'
                }`}
              />
              {fieldErrors.phone && (
                <p className="mt-1 text-xs font-medium text-red-600">{fieldErrors.phone}</p>
              )}
            </div>

            {/* Correo electrónico */}
            <div>
              <label htmlFor="reg-email" className="mb-1 block text-sm font-semibold text-slate-700">
                Correo electrónico *
              </label>
              <input
                id="reg-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="correo@ejemplo.com.py"
                className={`h-11 w-full rounded-xl border px-3.5 text-sm focus:outline-none focus:ring-2 ${
                  fieldErrors.email
                    ? 'border-red-400 focus:ring-red-500/20'
                    : 'border-slate-300 focus:border-brand-600 focus:ring-brand-500/20'
                }`}
              />
              {fieldErrors.email && (
                <p className="mt-1 text-xs font-medium text-red-600">{fieldErrors.email}</p>
              )}
            </div>

            {/* Barrio */}
            <div>
              <label
                htmlFor="reg-neighborhood"
                className="mb-1 block text-sm font-semibold text-slate-700"
              >
                Barrio *
              </label>
              <select
                id="reg-neighborhood"
                value={neighborhoodId}
                disabled={loadingNeighborhoods}
                onChange={(e) => setNeighborhoodId(e.target.value)}
                className={`h-11 w-full rounded-xl border bg-white px-3 text-sm focus:outline-none focus:ring-2 ${
                  fieldErrors.neighborhoodId
                    ? 'border-red-400 focus:ring-red-500/20'
                    : 'border-slate-300 focus:border-brand-600 focus:ring-brand-500/20'
                }`}
              >
                {loadingNeighborhoods ? (
                  <option value="">Cargando barrios...</option>
                ) : (
                  <>
                    <option value="">Seleccioná tu barrio</option>
                    {neighborhoods.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name} ({item.city})
                      </option>
                    ))}
                  </>
                )}
              </select>
              {fieldErrors.neighborhoodId && (
                <p className="mt-1 text-xs font-medium text-red-600">
                  {fieldErrors.neighborhoodId}
                </p>
              )}
            </div>

            {/* Dirección / referencia */}
            <div className="sm:col-span-2">
              <label
                htmlFor="reg-address"
                className="mb-1 block text-sm font-semibold text-slate-700"
              >
                Dirección o referencia (opcional)
              </label>
              <input
                id="reg-address"
                type="text"
                value={addressDetails}
                onChange={(e) => setAddressDetails(e.target.value)}
                placeholder="Ej.: Av. Carlos Antonio López casi Testanova"
                className="h-11 w-full rounded-xl border border-slate-300 px-3.5 text-sm focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              />
            </div>

            {/* Sección adicional para PRESTADOR */}
            {role === 'PRESTADOR' && (
              <div className="space-y-4 rounded-2xl border border-brand-100 bg-brand-50/50 p-4 sm:col-span-2">
                <p className="text-xs font-bold uppercase tracking-wide text-brand-800">
                  Datos iniciales de tu perfil profesional
                </p>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="reg-exp"
                      className="mb-1 block text-xs font-semibold text-slate-700"
                    >
                      Años de experiencia
                    </label>
                    <input
                      id="reg-exp"
                      type="number"
                      min={0}
                      max={70}
                      value={yearsExperience}
                      onChange={(e) => setYearsExperience(e.target.value)}
                      className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                    />
                    {fieldErrors.yearsExperience && (
                      <p className="mt-1 text-xs font-medium text-red-600">
                        {fieldErrors.yearsExperience}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="reg-availability"
                      className="mb-1 block text-xs font-semibold text-slate-700"
                    >
                      Disponibilidad horaria
                    </label>
                    <input
                      id="reg-availability"
                      type="text"
                      value={availability}
                      onChange={(e) => setAvailability(e.target.value)}
                      placeholder="Ej.: Lun a Sáb de 08:00 a 18:00"
                      className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="reg-bio"
                    className="mb-1 block text-xs font-semibold text-slate-700"
                  >
                    Presentación breve (opcional)
                  </label>
                  <textarea
                    id="reg-bio"
                    rows={2}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Contá brevemente tu especialidad y el tipo de trabajos que realizás..."
                    className="w-full rounded-xl border border-slate-300 bg-white p-3 text-sm focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                  />
                </div>
              </div>
            )}

            {/* Contraseña */}
            <div>
              <label
                htmlFor="reg-password"
                className="mb-1 block text-sm font-semibold text-slate-700"
              >
                Contraseña *
              </label>
              <div className="relative">
                <input
                  id="reg-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Mínimo 8 caracteres"
                  className={`h-11 w-full rounded-xl border pl-3.5 pr-10 text-sm focus:outline-none focus:ring-2 ${
                    fieldErrors.password
                      ? 'border-red-400 focus:ring-red-500/20'
                      : 'border-slate-300 focus:border-brand-600 focus:ring-brand-500/20'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                  aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {fieldErrors.password && (
                <p className="mt-1 text-xs font-medium text-red-600">{fieldErrors.password}</p>
              )}
            </div>

            {/* Confirmar contraseña */}
            <div>
              <label
                htmlFor="reg-confirm-password"
                className="mb-1 block text-sm font-semibold text-slate-700"
              >
                Confirmar contraseña *
              </label>
              <input
                id="reg-confirm-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repetí tu contraseña"
                className={`h-11 w-full rounded-xl border px-3.5 text-sm focus:outline-none focus:ring-2 ${
                  fieldErrors.confirmPassword
                    ? 'border-red-400 focus:ring-red-500/20'
                    : 'border-slate-300 focus:border-brand-600 focus:ring-brand-500/20'
                }`}
              />
              {fieldErrors.confirmPassword && (
                <p className="mt-1 text-xs font-medium text-red-600">
                  {fieldErrors.confirmPassword}
                </p>
              )}
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-2 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand-700 px-4 text-sm font-bold text-white shadow-sm transition-colors hover:bg-brand-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Creando cuenta...
              </>
            ) : (
              <>
                <UserPlus className="h-4 w-4" aria-hidden="true" />
                {role === 'PRESTADOR' ? 'Registrarme como profesional' : 'Registrarme como vecino'}
              </>
            )}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          ¿Ya tenés una cuenta?{' '}
          <Link to="/login" className="font-bold text-brand-700 hover:text-brand-800">
            Iniciá sesión
          </Link>
        </p>
      </div>
    </div>
  );
}
