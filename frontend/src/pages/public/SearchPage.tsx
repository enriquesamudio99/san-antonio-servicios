import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Filter,
  MapPin,
  RotateCcw,
  Search,
  Star,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ProviderCard } from '../../components/ProviderCard';
import { fetchCategories, fetchNeighborhoods } from '../../services/catalog.service';
import { searchProviders } from '../../services/providers.service';
import { Category, Neighborhood, Pagination, ProviderListItem } from '../../types';
import { extractErrorMessage } from '../../utils/format';

const ALL_NEIGHBORHOODS_VALUE = 'all';

export function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [neighborhoods, setNeighborhoods] = useState<Neighborhood[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [catalogReady, setCatalogReady] = useState(false);

  const [neighborhoodId, setNeighborhoodId] = useState<string>(
    () => searchParams.get('neighborhoodId') ?? '',
  );
  const [categorySlug, setCategorySlug] = useState<string>(
    () => searchParams.get('categorySlug') ?? '',
  );
  const [minRating, setMinRating] = useState<string>(() => searchParams.get('minRating') ?? '');
  const [searchInput, setSearchInput] = useState<string>(() => searchParams.get('search') ?? '');
  const [debouncedSearch, setDebouncedSearch] = useState<string>(
    () => searchParams.get('search') ?? '',
  );
  const [page, setPage] = useState<number>(() => {
    const rawPage = Number(searchParams.get('page') ?? '1');
    return Number.isInteger(rawPage) && rawPage >= 1 ? rawPage : 1;
  });

  const [providers, setProviders] = useState<ProviderListItem[]>([]);
  const [pagination, setPagination] = useState<Pagination>({
    total: 0,
    page: 1,
    limit: 12,
    totalPages: 0,
  });
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Cargar catálogos y preseleccionar "San Antonio" por defecto si no hay barrio en URL
  useEffect(() => {
    let active = true;

    Promise.all([fetchNeighborhoods(), fetchCategories()])
      .then(([neighborhoodList, categoryList]) => {
        if (!active) return;
        setNeighborhoods(neighborhoodList);
        setCategories(categoryList);

        const paramNeighborhood = searchParams.get('neighborhoodId');
        if (!paramNeighborhood) {
          const sanAntonio = neighborhoodList.find(
            (item) => item.name.toLowerCase() === 'san antonio',
          );
          if (sanAntonio) {
            setNeighborhoodId(sanAntonio.id);
          }
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setErrorMessage(extractErrorMessage(err, 'No se pudieron cargar los filtros.'));
        }
      })
      .finally(() => {
        if (active) {
          setCatalogReady(true);
        }
      });

    return () => {
      active = false;
    };
    // Solo al montar inicialmente
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Debounce para búsqueda por texto en tiempo real
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 300);

    return () => window.clearTimeout(timer);
  }, [searchInput]);

  // Sincronizar URL con filtros actuales
  useEffect(() => {
    if (!catalogReady) return;

    const nextParams = new URLSearchParams();
    if (neighborhoodId) nextParams.set('neighborhoodId', neighborhoodId);
    if (categorySlug) nextParams.set('categorySlug', categorySlug);
    if (minRating) nextParams.set('minRating', minRating);
    if (debouncedSearch) nextParams.set('search', debouncedSearch);
    if (page > 1) nextParams.set('page', String(page));

    setSearchParams(nextParams, { replace: true });
  }, [catalogReady, neighborhoodId, categorySlug, minRating, debouncedSearch, page, setSearchParams]);

  const loadProviders = useCallback(async () => {
    if (!catalogReady) return;

    setIsLoading(true);
    setErrorMessage(null);

    try {
      const result = await searchProviders({
        neighborhoodId:
          neighborhoodId && neighborhoodId !== ALL_NEIGHBORHOODS_VALUE
            ? neighborhoodId
            : undefined,
        categorySlug: categorySlug || undefined,
        minRating: minRating ? Number(minRating) : undefined,
        search: debouncedSearch || undefined,
        page,
        limit: 12,
      });

      setProviders(result.providers);
      setPagination(result.pagination);
    } catch (err: unknown) {
      setErrorMessage(extractErrorMessage(err, 'No se pudieron cargar los prestadores.'));
    } finally {
      setIsLoading(false);
    }
  }, [catalogReady, neighborhoodId, categorySlug, minRating, debouncedSearch, page]);

  useEffect(() => {
    void loadProviders();
  }, [loadProviders]);

  const handleResetFilters = () => {
    const sanAntonio = neighborhoods.find((item) => item.name.toLowerCase() === 'san antonio');
    setNeighborhoodId(sanAntonio ? sanAntonio.id : ALL_NEIGHBORHOODS_VALUE);
    setCategorySlug('');
    setMinRating('');
    setSearchInput('');
    setDebouncedSearch('');
    setPage(1);
  };

  const selectedNeighborhood = neighborhoods.find((n) => n.id === neighborhoodId);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      {/* Encabezado */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-brand-700">
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
            {selectedNeighborhood
              ? `Barrio ${selectedNeighborhood.name} · ${selectedNeighborhood.city}`
              : 'Todos los barrios · Asunción'}
          </span>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Directorio de Profesionales
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Ordenados por mejor calificación promedio y reseñas verificadas de vecinos.
          </p>
        </div>

        <p className="text-sm font-medium text-slate-600">
          {!isLoading && (
            <>
              <span className="font-bold text-slate-900">{pagination.total}</span>{' '}
              {pagination.total === 1 ? 'profesional encontrado' : 'profesionales encontrados'}
            </>
          )}
        </p>
      </div>

      {/* Panel de filtros combinables */}
      <section
        aria-label="Filtros de búsqueda"
        className="mt-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
      >
        <div className="mb-3 flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-800">
            <Filter className="h-4 w-4 text-brand-700" aria-hidden="true" />
            Filtros de búsqueda
          </span>
          <button
            type="button"
            onClick={handleResetFilters}
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Restablecer
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {/* Búsqueda por texto */}
          <div>
            <label htmlFor="search-text" className="mb-1 block text-xs font-semibold text-slate-700">
              Buscar por nombre o especialidad
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="search-text"
                type="text"
                value={searchInput}
                onChange={(e) => {
                  setSearchInput(e.target.value);
                  setPage(1);
                }}
                placeholder="Ej.: Carlos, tablero, fugas..."
                className="h-11 w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              />
            </div>
          </div>

          {/* Barrio */}
          <div>
            <label
              htmlFor="filter-neighborhood"
              className="mb-1 block text-xs font-semibold text-slate-700"
            >
              Barrio
            </label>
            <select
              id="filter-neighborhood"
              value={neighborhoodId || ALL_NEIGHBORHOODS_VALUE}
              onChange={(e) => {
                setNeighborhoodId(e.target.value);
                setPage(1);
              }}
              className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            >
              <option value={ALL_NEIGHBORHOODS_VALUE}>Todos los barrios</option>
              {neighborhoods.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name} ({item.city})
                </option>
              ))}
            </select>
          </div>

          {/* Categoría de oficio */}
          <div>
            <label
              htmlFor="filter-category"
              className="mb-1 block text-xs font-semibold text-slate-700"
            >
              Categoría de oficio
            </label>
            <select
              id="filter-category"
              value={categorySlug}
              onChange={(e) => {
                setCategorySlug(e.target.value);
                setPage(1);
              }}
              className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            >
              <option value="">Todas las categorías</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.slug}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          {/* Calificación mínima */}
          <div>
            <label
              htmlFor="filter-rating"
              className="mb-1 block text-xs font-semibold text-slate-700"
            >
              Calificación mínima
            </label>
            <div className="relative">
              <Star
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-amber-400 fill-amber-400"
                aria-hidden="true"
              />
              <select
                id="filter-rating"
                value={minRating}
                onChange={(e) => {
                  setMinRating(e.target.value);
                  setPage(1);
                }}
                className="h-11 w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 text-sm text-slate-900 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              >
                <option value="">Cualquier calificación</option>
                <option value="4.5">4.5 estrellas o más</option>
                <option value="4">4.0 estrellas o más</option>
                <option value="3">3.0 estrellas o más</option>
              </select>
            </div>
          </div>
        </div>
      </section>

      {/* Error */}
      {errorMessage && (
        <div
          role="alert"
          className="mt-6 flex flex-col items-start justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800 sm:flex-row sm:items-center"
        >
          <div className="flex items-center gap-2.5">
            <AlertCircle className="h-5 w-5 shrink-0 text-red-600" aria-hidden="true" />
            <span>{errorMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => void loadProviders()}
            className="rounded-lg bg-red-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-red-800"
          >
            Reintentar
          </button>
        </div>
      )}

      {/* Resultados */}
      <section className="mt-7" aria-live="polite">
        {isLoading ? (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((placeholder) => (
              <div
                key={placeholder}
                className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-white p-5"
              >
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-xl bg-slate-200" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 w-2/3 rounded bg-slate-200" />
                    <div className="h-3 w-1/2 rounded bg-slate-200" />
                  </div>
                </div>
                <div className="mt-5 space-y-2.5">
                  <div className="h-3 w-full rounded bg-slate-100" />
                  <div className="h-3 w-5/6 rounded bg-slate-100" />
                  <div className="h-3 w-2/3 rounded bg-slate-100" />
                </div>
              </div>
            ))}
          </div>
        ) : providers.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
            <Search className="mx-auto h-10 w-10 text-slate-300" aria-hidden="true" />
            <h2 className="mt-4 text-lg font-bold text-slate-900">
              No encontramos profesionales con estos filtros
            </h2>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-600">
              Probá ampliando la búsqueda a otros barrios o reduciendo la calificación mínima.
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-brand-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-800"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Limpiar filtros
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {providers.map((provider) => (
                <ProviderCard key={provider.id} provider={provider} />
              ))}
            </div>

            {/* Paginación */}
            {pagination.totalPages > 1 && (
              <div className="mt-8 flex items-center justify-center gap-3">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                  className="inline-flex h-10 items-center gap-1 rounded-xl border border-slate-300 bg-white px-3.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  Anterior
                </button>
                <span className="text-sm font-medium text-slate-600">
                  Página <strong className="text-slate-900">{pagination.page}</strong> de{' '}
                  <strong className="text-slate-900">{pagination.totalPages}</strong>
                </span>
                <button
                  type="button"
                  disabled={page >= pagination.totalPages}
                  onClick={() => setPage((prev) => Math.min(pagination.totalPages, prev + 1))}
                  className="inline-flex h-10 items-center gap-1 rounded-xl border border-slate-300 bg-white px-3.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Siguiente
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
