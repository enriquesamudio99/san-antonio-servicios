import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Loader2,
  MapPin,
  PlusCircle,
  Save,
  Wrench,
} from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CategoryIcon } from '../../components/CategoryIcon';
import { useAuth } from '../../context/AuthContext';
import { fetchCategories, fetchNeighborhoods } from '../../services/catalog.service';
import {
  updateMyProviderProfile,
  upsertMyProviderService,
} from '../../services/providers.service';
import { Category, Neighborhood, ProviderServiceItem } from '../../types';
import { extractErrorMessage, formatPYG } from '../../utils/format';

export function EditProfilePage() {
  const { user, refreshUser } = useAuth();

  const [neighborhoods, setNeighborhoods] = useState<Neighborhood[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loadingCatalog, setLoadingCatalog] = useState<boolean>(true);

  // Estado formulario de perfil
  const [bio, setBio] = useState<string>('');
  const [yearsExperience, setYearsExperience] = useState<string>('0');
  const [availability, setAvailability] = useState<string>('');
  const [selectedCoverageIds, setSelectedCoverageIds] = useState<string[]>([]);

  const [savingProfile, setSavingProfile] = useState<boolean>(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [profileSuccess, setProfileSuccess] = useState<string | null>(null);

  // Estado formulario de servicios / tarifas en PYG
  const [categoryId, setCategoryId] = useState<string>('');
  const [referencePrice, setReferencePrice] = useState<string>('');
  const [priceDescription, setPriceDescription] = useState<string>('');
  const [savingService, setSavingService] = useState<boolean>(false);
  const [serviceError, setServiceError] = useState<string | null>(null);
  const [serviceSuccess, setServiceSuccess] = useState<string | null>(null);

  // Cargar catálogos
  useEffect(() => {
    let active = true;
    Promise.all([fetchNeighborhoods(), fetchCategories()])
      .then(([neighborhoodList, categoryList]) => {
        if (!active) return;
        setNeighborhoods(neighborhoodList);
        setCategories(categoryList);
        if (categoryList[0] && !categoryId) {
          setCategoryId(categoryList[0].id);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setProfileError(extractErrorMessage(err, 'No se pudieron cargar los catálogos.'));
        }
      })
      .finally(() => {
        if (active) setLoadingCatalog(false);
      });

    return () => {
      active = false;
    };
    // Solo carga inicial
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sincronizar campos con el perfil actual del usuario
  useEffect(() => {
    const profile = user?.providerProfile;
    if (!profile) return;

    setBio(profile.bio ?? '');
    setYearsExperience(String(profile.yearsExperience ?? 0));
    setAvailability(profile.availability ?? '');
    setSelectedCoverageIds(profile.coverageAreas.map((area) => area.neighborhood.id));
  }, [user]);

  const toggleNeighborhood = (id: string) => {
    setSelectedCoverageIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleSaveProfile = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setProfileError(null);
    setProfileSuccess(null);

    const years = Number(yearsExperience);
    if (!Number.isInteger(years) || years < 0 || years > 70) {
      setProfileError('Los años de experiencia deben ser un número entero entre 0 y 70.');
      return;
    }

    if (availability.trim().length < 3) {
      setProfileError('Indicá tu horario o disponibilidad de atención (mínimo 3 caracteres).');
      return;
    }

    if (selectedCoverageIds.length === 0) {
      setProfileError('Seleccioná al menos un barrio de cobertura.');
      return;
    }

    setSavingProfile(true);
    try {
      await updateMyProviderProfile({
        bio: bio.trim() || null,
        yearsExperience: years,
        availability: availability.trim(),
        coverageAreas: selectedCoverageIds,
      });
      await refreshUser();
      setProfileSuccess('Perfil profesional y barrios de cobertura actualizados correctamente.');
    } catch (err: unknown) {
      setProfileError(extractErrorMessage(err, 'No se pudo actualizar tu perfil.'));
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSelectExistingService = (service: ProviderServiceItem) => {
    setCategoryId(service.category.id);
    setReferencePrice(
      service.referencePrice !== null && service.referencePrice !== undefined
        ? String(service.referencePrice)
        : '',
    );
    setPriceDescription(service.priceDescription ?? '');
    setServiceError(null);
    setServiceSuccess(null);
  };

  const handleSaveService = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setServiceError(null);
    setServiceSuccess(null);

    if (!categoryId) {
      setServiceError('Seleccioná una categoría de oficio.');
      return;
    }

    let parsedPrice: number | null = null;
    if (referencePrice.trim() !== '') {
      const numeric = Number(referencePrice);
      if (!Number.isInteger(numeric) || numeric < 0) {
        setServiceError('La tarifa en Guaraníes debe ser un número entero positivo.');
        return;
      }
      parsedPrice = numeric;
    }

    setSavingService(true);
    try {
      await upsertMyProviderService({
        categoryId,
        referencePrice: parsedPrice,
        priceDescription: priceDescription.trim() || null,
      });
      await refreshUser();
      setServiceSuccess('Oficio y tarifa referencial guardados correctamente.');
    } catch (err: unknown) {
      setServiceError(extractErrorMessage(err, 'No se pudo guardar el servicio.'));
    } finally {
      setSavingService(false);
    }
  };

  const currentServices = user?.providerProfile?.services ?? [];
  const pricePreview =
    referencePrice.trim() !== '' && Number.isFinite(Number(referencePrice))
      ? formatPYG(Number(referencePrice))
      : 'A convenir';

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10">
      <Link
        to="/panel-prestador"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 transition-colors hover:text-brand-700"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Volver al Panel Profesional
      </Link>

      <div className="mt-4">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          Mi Perfil Profesional y Tarifas
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Mantené actualizada tu presentación, horarios, cobertura territorial y tarifas
          referenciales en Guaraníes.
        </p>
      </div>

      {loadingCatalog ? (
        <div className="mt-8 flex min-h-[240px] items-center justify-center rounded-2xl border border-slate-200 bg-white">
          <Loader2 className="h-7 w-7 animate-spin text-brand-700" />
        </div>
      ) : (
        <div className="mt-6 space-y-6">
          {/* Sección 1: Datos del perfil y cobertura */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">
              1. Información profesional y barrios de cobertura
            </h2>

            {profileSuccess && (
              <div
                role="status"
                className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-emerald-900"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                <span>{profileSuccess}</span>
              </div>
            )}

            {profileError && (
              <div
                role="alert"
                className="mt-4 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-800"
              >
                <AlertCircle className="h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
                <span>{profileError}</span>
              </div>
            )}

            <form onSubmit={handleSaveProfile} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="prof-bio"
                  className="mb-1 block text-sm font-semibold text-slate-700"
                >
                  Biografía / presentación técnica
                </label>
                <textarea
                  id="prof-bio"
                  rows={3}
                  maxLength={1000}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Describí tu especialidad, herramientas, certificaciones o tipo de trabajos domiciliarios que realizás..."
                  className="w-full rounded-xl border border-slate-300 p-3 text-sm focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="prof-years"
                    className="mb-1 block text-sm font-semibold text-slate-700"
                  >
                    Años de experiencia *
                  </label>
                  <input
                    id="prof-years"
                    type="number"
                    min={0}
                    max={70}
                    required
                    value={yearsExperience}
                    onChange={(e) => setYearsExperience(e.target.value)}
                    className="h-11 w-full rounded-xl border border-slate-300 px-3.5 text-sm focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                  />
                </div>

                <div>
                  <label
                    htmlFor="prof-availability"
                    className="mb-1 block text-sm font-semibold text-slate-700"
                  >
                    Horarios de atención *
                  </label>
                  <input
                    id="prof-availability"
                    type="text"
                    required
                    maxLength={200}
                    value={availability}
                    onChange={(e) => setAvailability(e.target.value)}
                    placeholder="Ej.: Lunes a Sábado de 08:00 a 19:00"
                    className="h-11 w-full rounded-xl border border-slate-300 px-3.5 text-sm focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                  />
                </div>
              </div>

              {/* Barrios de cobertura */}
              <div>
                <span className="mb-2 block text-sm font-semibold text-slate-700">
                  Barrios de cobertura *
                </span>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {neighborhoods.map((neighborhood) => {
                    const checked = selectedCoverageIds.includes(neighborhood.id);
                    return (
                      <label
                        key={neighborhood.id}
                        className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3.5 transition-colors ${
                          checked
                            ? 'border-brand-600 bg-brand-50/70 text-brand-900'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleNeighborhood(neighborhood.id)}
                          className="h-4 w-4 rounded border-slate-300 text-brand-700 focus:ring-brand-500"
                        />
                        <MapPin className="h-4 w-4 shrink-0 text-brand-700" aria-hidden="true" />
                        <span className="text-sm font-semibold">
                          {neighborhood.name}{' '}
                          <span className="font-normal text-slate-500">({neighborhood.city})</span>
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-brand-700 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-brand-800 disabled:opacity-60"
                >
                  {savingProfile ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Guardando...
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4" aria-hidden="true" />
                      Guardar perfil y cobertura
                    </>
                  )}
                </button>
              </div>
            </form>
          </section>

          {/* Sección 2: Oficios y tarifas en Guaraníes */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2">
              <Wrench className="h-5 w-5 text-brand-700" aria-hidden="true" />
              <h2 className="text-lg font-bold text-slate-900">
                2. Mis oficios y tarifas referenciales (Guaraníes)
              </h2>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Agregá un nuevo rubro o seleccioná uno existente para actualizar su precio referencial.
            </p>

            {/* Listado actual de servicios */}
            {currentServices.length > 0 && (
              <div className="mt-4 space-y-2.5">
                {currentServices.map((srv) => (
                  <div
                    key={srv.id}
                    className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 sm:flex-row sm:items-center"
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-brand-700 border border-slate-200">
                        <CategoryIcon
                          iconName={srv.category.iconName}
                          slug={srv.category.slug}
                          className="h-4 w-4"
                        />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-900">{srv.category.name}</p>
                        {srv.priceDescription && (
                          <p className="text-xs text-slate-600">{srv.priceDescription}</p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="rounded-lg bg-slate-900 px-3 py-1 text-xs font-bold text-white">
                        {formatPYG(srv.referencePrice)}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleSelectExistingService(srv)}
                        className="text-xs font-bold text-brand-700 hover:text-brand-800 underline"
                      >
                        Editar
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {serviceSuccess && (
              <div
                role="status"
                className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-emerald-900"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                <span>{serviceSuccess}</span>
              </div>
            )}

            {serviceError && (
              <div
                role="alert"
                className="mt-4 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-800"
              >
                <AlertCircle className="h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
                <span>{serviceError}</span>
              </div>
            )}

            <form
              onSubmit={handleSaveService}
              className="mt-5 space-y-4 border-t border-slate-100 pt-5"
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="srv-category"
                    className="mb-1 block text-sm font-semibold text-slate-700"
                  >
                    Categoría de oficio *
                  </label>
                  <select
                    id="srv-category"
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    required
                    className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="srv-price"
                    className="mb-1 flex items-center justify-between text-sm font-semibold text-slate-700"
                  >
                    <span>Tarifa referencial (PYG)</span>
                    <span className="text-xs font-bold text-brand-700">{pricePreview}</span>
                  </label>
                  <input
                    id="srv-price"
                    type="number"
                    min={0}
                    step={5000}
                    value={referencePrice}
                    onChange={(e) => setReferencePrice(e.target.value)}
                    placeholder="Ej.: 120000 (vacío = A convenir)"
                    className="h-11 w-full rounded-xl border border-slate-300 px-3.5 text-sm focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="srv-desc"
                  className="mb-1 block text-sm font-semibold text-slate-700"
                >
                  Detalle de la tarifa (opcional)
                </label>
                <input
                  id="srv-desc"
                  type="text"
                  maxLength={255}
                  value={priceDescription}
                  onChange={(e) => setPriceDescription(e.target.value)}
                  placeholder="Ej.: Visita técnica y diagnóstico eléctrico domiciliario"
                  className="h-11 w-full rounded-xl border border-slate-300 px-3.5 text-sm focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                />
              </div>

              <button
                type="submit"
                disabled={savingService}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-slate-800 disabled:opacity-60"
              >
                {savingService ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Guardando...
                  </>
                ) : (
                  <>
                    <PlusCircle className="h-4 w-4" aria-hidden="true" />
                    Agregar / Actualizar oficio
                  </>
                )}
              </button>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}
