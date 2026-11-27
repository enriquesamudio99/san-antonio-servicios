import {
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  MapPin,
  Search,
  ShieldCheck,
  Star,
  Wrench,
} from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CategoryIcon } from '../../components/CategoryIcon';
import { fetchCategories } from '../../services/catalog.service';
import { Category } from '../../types';

const FALLBACK_CATEGORIES: Category[] = [
  {
    id: 'electricidad',
    name: 'Electricidad',
    slug: 'electricidad',
    description: 'Tableros, tomas, cortocircuitos e instalaciones domiciliarias.',
    iconName: 'zap',
  },
  {
    id: 'plomeria',
    name: 'Plomería',
    slug: 'plomeria',
    description: 'Pérdidas de agua, cañerías, sanitarios y termocalefones.',
    iconName: 'droplets',
  },
  {
    id: 'cerrajeria',
    name: 'Cerrajería',
    slug: 'cerrajeria',
    description: 'Apertura de puertas, cambio de cerraduras y llaves de seguridad.',
    iconName: 'key',
  },
  {
    id: 'refrigeracion',
    name: 'Refrigeración',
    slug: 'refrigeracion',
    description: 'Aires acondicionados, mantenimiento, carga de gas y heladeras.',
    iconName: 'snowflake',
  },
  {
    id: 'mecanica',
    name: 'Mecánica',
    slug: 'mecanica',
    description: 'Auxilio mecánico a domicilio, frenos, baterías y mantenimiento automotor.',
    iconName: 'car',
  },
  {
    id: 'jardineria',
    name: 'Jardinería',
    slug: 'jardineria',
    description: 'Corte de césped, poda de árboles, paisajismo y limpieza de patios.',
    iconName: 'trees',
  },
  {
    id: 'peluqueria',
    name: 'Peluquería',
    slug: 'peluqueria',
    description: 'Cortes a domicilio, barbería, peinados y coloración familiar.',
    iconName: 'scissors',
  },
  {
    id: 'albanileria',
    name: 'Albañilería',
    slug: 'albanileria',
    description: 'Refacciones, revoques, pisos, muros, techos e impermeabilización.',
    iconName: 'hammer',
  },
  {
    id: 'pintura',
    name: 'Pintura',
    slug: 'pintura',
    description: 'Pintura interior y exterior, enduido, antihumedad y barnizado.',
    iconName: 'paintbrush',
  },
];

export function HomePage() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [categories, setCategories] = useState<Category[]>(FALLBACK_CATEGORIES);

  useEffect(() => {
    let active = true;
    fetchCategories()
      .then((data) => {
        if (active && data.length > 0) {
          setCategories(data);
        }
      })
      .catch(() => {
        // Mantiene categorías por defecto si el backend aún no está levantado
      });

    return () => {
      active = false;
    };
  }, []);

  const handleQuickSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const params = new URLSearchParams();
    if (searchTerm.trim()) params.set('search', searchTerm.trim());
    if (selectedCategory) params.set('categorySlug', selectedCategory);
    const queryString = params.toString();
    navigate(queryString ? `/buscar?${queryString}` : '/buscar');
  };

  return (
    <div>
      {/* Hero enfocado en el Barrio San Antonio */}
      <section className="relative overflow-hidden bg-gradient-to-br from-brand-900 via-brand-800 to-brand-700 text-white">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-blue-100 backdrop-blur-sm">
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              Barrio San Antonio · Asunción, Paraguay
            </span>

            <h1 className="mt-5 text-3xl font-extrabold tracking-tight sm:text-5xl sm:leading-tight">
              Encontrá técnicos de confianza en tu barrio, sin complicaciones.
            </h1>

            <p className="mt-4 text-base leading-relaxed text-blue-100 sm:text-lg">
              Conectamos a vecinos del Barrio San Antonio con electricistas, plomeros, cerrajeros y
              especialistas en refrigeración con tarifas claras en Guaraníes y reseñas reales.
            </p>

            {/* Buscador rápido */}
            <form
              onSubmit={handleQuickSearch}
              className="mt-8 rounded-2xl bg-white p-2.5 shadow-xl sm:flex sm:items-center sm:gap-2"
            >
              <div className="relative flex-1">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="¿Qué necesitás reparar? Ej.: tablero, pérdida, cerradura..."
                  aria-label="Buscar servicio o profesional"
                  className="h-12 w-full rounded-xl bg-slate-50 pl-11 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>

              <div className="mt-2 sm:mt-0 sm:w-48">
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  aria-label="Seleccionar categoría"
                  className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-medium text-slate-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
                >
                  <option value="">Todos los oficios</option>
                  {categories.map((cat) => (
                    <option key={cat.slug} value={cat.slug}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                className="mt-2 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand-700 px-6 text-sm font-bold text-white shadow-sm transition-colors hover:bg-brand-800 sm:mt-0 sm:w-auto"
              >
                <Search className="h-4 w-4" aria-hidden="true" />
                Buscar
              </button>
            </form>

            {/* Indicadores de confianza */}
            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-xs font-medium text-blue-100 sm:text-sm">
              <span className="inline-flex items-center gap-1.5">
                <BadgeCheck className="h-4 w-4 text-emerald-300" aria-hidden="true" />
                Prestadores con identidad registrada
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Star className="h-4 w-4 text-amber-300" aria-hidden="true" />
                Reseñas de trabajos completados
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-blue-200" aria-hidden="true" />
                Precios referenciales en Guaraníes
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Accesos directos a categorías principales */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Categorías principales
            </h2>
            <p className="mt-1 text-sm text-slate-600 sm:text-base">
              Elegí un oficio para ver los técnicos disponibles en el Barrio San Antonio.
            </p>
          </div>
          <Link
            to="/buscar"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:text-brand-800"
          >
            Ver directorio completo
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => (
            <Link
              key={category.slug}
              to={`/buscar?categorySlug=${encodeURIComponent(category.slug)}`}
              className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-md"
            >
              <div>
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-700 transition-colors group-hover:bg-brand-700 group-hover:text-white">
                  <CategoryIcon
                    iconName={category.iconName}
                    slug={category.slug}
                    className="h-6 w-6"
                  />
                </div>
                <h3 className="mt-4 text-lg font-bold text-slate-900">{category.name}</h3>
                {category.description && (
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                    {category.description}
                  </p>
                )}
              </div>

              <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-700 group-hover:gap-2 transition-all">
                Explorar técnicos
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Cómo funciona */}
      <section className="border-y border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              ¿Cómo funciona?
            </h2>
            <p className="mt-2 text-sm text-slate-600 sm:text-base">
              Tres pasos simples para resolver reparaciones del hogar con seguridad.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {[
              {
                step: '1',
                title: 'Buscá por oficio y barrio',
                description:
                  'Filtrá por Barrio San Antonio u otros barrios de Asunción, compará tarifas referenciales en Guaraníes y revisá la experiencia.',
              },
              {
                step: '2',
                title: 'Solicitá el servicio',
                description:
                  'Enviá tu solicitud describiendo el problema y coordiná el horario directamente con el profesional.',
              },
              {
                step: '3',
                title: 'Calificá el trabajo',
                description:
                  'Una vez completado el servicio, dejá tu valoración para ayudar a otros vecinos del barrio a elegir con confianza.',
              },
            ].map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-slate-200 bg-slate-50 p-6"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-700 text-base font-bold text-white">
                  {item.step}
                </span>
                <h3 className="mt-4 text-lg font-bold text-slate-900">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA para prestadores locales */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-slate-900 p-8 text-white shadow-lg sm:flex-row sm:items-center sm:p-10">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-300">
              <Wrench className="h-3.5 w-3.5" aria-hidden="true" />
              Para profesionales y técnicos del barrio
            </span>
            <h2 className="mt-3 text-2xl font-bold sm:text-3xl">
              ¿Ofrecés servicios domésticos en San Antonio o alrededores?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300 sm:text-base">
              Creá tu perfil profesional gratuito, definí tus zonas de cobertura y construí tu
              reputación con reseñas verificadas de vecinos.
            </p>
            <div className="mt-4 flex flex-wrap gap-4 text-xs text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" /> Registro sin costo
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" /> Tarifas transparentes en PYG
              </span>
            </div>
          </div>

          <Link
            to="/registro?rol=PRESTADOR"
            className="inline-flex min-h-[48px] shrink-0 items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold text-slate-900 shadow-sm transition-colors hover:bg-slate-100"
          >
            Registrarme como profesional
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </div>
  );
}
