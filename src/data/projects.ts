export type ProjectOrigin = 'client' | 'practice' | 'product' | 'open-source';

export type ProjectDiscipline =
  | 'frontend'
  | 'fullstack'
  | 'backend'
  | 'ui-ux';

export interface ProjectOriginMeta {
  id: ProjectOrigin;
  label: string;
  pluralLabel: string;
  filterLabel: string;
  description: string;
  indicator: 'solid' | 'ring';
}

export interface ProjectInput {
  slug: string;
  origin: ProjectOrigin;
  discipline: ProjectDiscipline;
  role?: string;
  title: string;
  shortTitle: string;
  category: string;
  /** Specific truthful context (e.g. "Client Work", "Team Practice Build", "Practice Build") */
  engagement: string;
  /** Ultra-concise 1-line description (under 10 words) for sky showcase */
  shortCaption: string;
  liveUrl: string;
  screenshotPath: string;
  summary: string;
  narrativeRole: string;
  highlights: string[];
  technologies: string[];
}

export interface Project extends ProjectInput {
  /** Auto-generated 2-digit index ("01", "02", ...) so reordering or adding projects never requires manual renumbering */
  index: string;
  role: string;
}

export const PROJECT_ORIGIN_META: Record<ProjectOrigin, ProjectOriginMeta> = {
  client: {
    id: 'client',
    label: 'Client Work',
    pluralLabel: 'Client Work',
    filterLabel: 'Client Work',
    description:
      'Production platforms and corporate websites built and shipped for real clients.',
    indicator: 'solid',
  },
  practice: {
    id: 'practice',
    label: 'Practice Build',
    pluralLabel: 'Practice Builds',
    filterLabel: 'Practice Builds',
    description:
      'Collaborative and self-directed engineering builds developed during structured training.',
    indicator: 'ring',
  },
  product: {
    id: 'product',
    label: 'Product',
    pluralLabel: 'Products',
    filterLabel: 'Products',
    description: 'Independent software products designed and built end-to-end.',
    indicator: 'solid',
  },
  'open-source': {
    id: 'open-source',
    label: 'Open Source',
    pluralLabel: 'Open Source',
    filterLabel: 'Open Source',
    description: 'Public tools, libraries, and open-source contributions.',
    indicator: 'ring',
  },
};

/**
 * Single source of truth for all portfolio projects.
 * Adding, removing, or reordering entries automatically updates:
 * - Sky 3D semicircle count, angles, and scroll pacing
 * - Auto-numbered indices ("01", "02", ...)
 * - Work index dynamic origin filters & counts
 * - Next Case Study links
 */
const RAW_PROJECTS: ProjectInput[] = [
  {
    slug: 'solution-group',
    origin: 'client',
    discipline: 'frontend',
    role: 'Frontend Developer',
    title: 'Solution Group Website',
    shortTitle: 'Solution Group',
    category: 'Architectural & Engineering Office',
    engagement: 'Client Work',
    shortCaption:
      'Corporate website for an architectural and engineering office.',
    liveUrl: 'https://www.sgsbe.com/',
    screenshotPath: '/images/projects/solution-group.webp',
    summary:
      'A responsive corporate website for an architectural and engineering office featuring a project showcase slider, smooth on-scroll transitions, and direct EmailJS inquiry handling.',
    narrativeRole:
      'Structured to showcase engineering capabilities and built projects in a calm, accessible layout.',
    highlights: [
      'Responsive multi-section corporate layout adapted across mobile, tablet, and desktop.',
      'Interactive project carousel paired with restrained scroll-triggered reveals.',
      'Functional contact workflow integrated directly via EmailJS.',
    ],
    technologies: [
      'HTML5',
      'CSS3',
      'JavaScript',
      'Bootstrap',
      'Owl Carousel',
      'AOS',
      'EmailJS',
    ],
  },
  {
    slug: 'makkah-lab',
    origin: 'client',
    discipline: 'frontend',
    role: 'Frontend Developer',
    title: 'Makkah Lab — Laboratory Information System (LIS)',
    shortTitle: 'Makkah Lab (LIS)',
    category: 'Clinical Healthcare System',
    engagement: 'Client Work',
    shortCaption:
      'Clinical lab platform for workflows, validation, and reports.',
    liveUrl: 'https://makka-lab.vercel.app/',
    screenshotPath: '/images/projects/makkah-lab.webp',
    summary:
      'An end-to-end Laboratory Information System engineered to streamline clinical workflows, specimen tracking, automated result validation, financial billing, and WhatsApp patient delivery.',
    narrativeRole:
      'Built to replace fragmented manual lab procedures with a single auditable clinical interface across four user roles.',
    highlights: [
      'Patient intake with National ID search, automated barcode label generation, and full medical history tracking.',
      'Dynamic result validation flagging abnormal values (High, Low, Critical) tailored to patient age and gender reference ranges.',
      'Multi-tier pricing, corporate/insurance co-pay splitting, and real-time treasury cash flow logging.',
      'Instant PDF diagnostic reports with digital doctor signatures, QR/barcodes, and an automated WhatsApp notification microservice.',
      'Four-role access control (Admin, Doctor, Technician, Receptionist) with activity audit trails, bilingual RTL/LTR support, and analytics.',
    ],
    technologies: [
      'React 19',
      'JavaScript (ES6+)',
      'Vite',
      'Tailwind CSS v4',
      'React Router v7',
      'TanStack Query',
      'Zustand',
      'React Hook Form',
      'Zod',
      'Recharts',
      'Lucide React',
      'jsPDF',
      'JsBarcode',
      'react-to-print',
      'Supabase (PostgreSQL, Auth, RLS, Realtime)',
      'Node.js',
      'Express.js',
      'WebSockets',
      'whatsapp-web.js',
    ],
  },
  {
    slug: 'patron-medical-group',
    origin: 'client',
    discipline: 'frontend',
    role: 'Frontend Developer',
    title: 'Patron Medical Group',
    shortTitle: 'Patron Medical Group',
    category: 'Enterprise Corporate Platform',
    engagement: 'Client Work',
    shortCaption:
      'Bilingual Arabic/English platform for a medical equipment distributor.',
    liveUrl: 'https://patronmg.com/',
    screenshotPath: '/images/projects/patron-medical-group.webp',
    summary:
      'A bilingual (Arabic/English) corporate platform for a medical technology and equipment distributor, built with Next.js App Router and Static Site Generation for near-instant load times.',
    narrativeRole:
      'Designed to present medical catalogs and regional presence clearly across both RTL Arabic and LTR English layouts.',
    highlights: [
      'Full native Arabic (RTL) and English (LTR) localization with custom typography and localized routing.',
      'Interactive medical equipment catalog filterable by clinical specialties and global brand partners.',
      'Custom vector world map built with D3.js (d3-geo) and TopoJSON illustrating regional branches and reach.',
      'Pre-rendered static export with CSS Modules, dynamic sitemap, JSON-LD structured SEO, and Playwright end-to-end tests.',
    ],
    technologies: [
      'Next.js 16',
      'React 19',
      'TypeScript',
      'CSS Modules',
      'D3.js (d3-geo)',
      'TopoJSON',
      'Playwright',
      'ESLint',
      'Lucide React',
    ],
  },
  {
    slug: 'mahmoud-fayed-architect',
    origin: 'client',
    discipline: 'frontend',
    role: 'Frontend Developer',
    title: 'Architect Portfolio',
    shortTitle: 'Architect Portfolio',
    category: 'Architectural Portfolio',
    engagement: 'Client Work',
    shortCaption:
      'Lightweight visual portfolio showcasing an architect’s built work.',
    liveUrl: 'https://mahmoud-fayed-portfolio.vercel.app/',
    screenshotPath: '/images/projects/mahmoud-fayed-architect.webp',
    summary:
      'A responsive personal portfolio showcasing an architect’s selected projects and design background with a lightweight, mobile-friendly gallery.',
    narrativeRole:
      'Focused on keeping architectural photography and project context uncrowded and fast to browse.',
    highlights: [
      'Lightweight responsive gallery structured around visual clarity on mobile and desktop.',
      'Clean presentation of architectural background, project imagery, and contact details.',
    ],
    technologies: ['HTML5', 'CSS3', 'Bootstrap'],
  },
  {
    slug: 'exclusive-ecommerce',
    origin: 'practice',
    discipline: 'frontend',
    role: 'Frontend Developer',
    title: 'Exclusive Multi-Actor E-commerce',
    shortTitle: 'Exclusive E-commerce',
    category: 'Multi-Role Web Application',
    engagement: 'Team Practice Build',
    shortCaption:
      'Multi-role storefront and admin dashboard in pure JavaScript.',
    liveUrl: 'https://e-commerce-website-pure-js.vercel.app/',
    screenshotPath: '/images/projects/exclusive-ecommerce.webp',
    summary:
      'A multi-role e-commerce web application supporting customer and admin workflows, persistent client-side cart management, role dashboards, and Chart.js sales analytics.',
    narrativeRole:
      'Engineered in pure JavaScript and reusable Web Components to handle state, dashboards, and analytics without framework overhead.',
    highlights: [
      'Distinct customer shopping flows and admin management dashboards within one cohesive application.',
      'Reusable custom Web Components for modular storefront and dashboard UI blocks.',
      'Persistent cart state via Local Storage paired with interactive Chart.js sales visualizations.',
    ],
    technologies: [
      'HTML5',
      'CSS3',
      'JavaScript (ES6)',
      'Bootstrap',
      'Web Components',
      'Chart.js',
      'Local Storage',
      'Typed.js',
      'SweetAlert',
    ],
  },
  {
    slug: 'weather-app',
    origin: 'practice',
    discipline: 'frontend',
    role: 'Frontend Developer',
    title: 'Weather App',
    shortTitle: 'Weather App',
    category: 'Atmospheric Forecast Interface',
    engagement: 'Practice Build',
    shortCaption:
      'Real-time location weather forecast interface with live API.',
    liveUrl: 'https://ahmed-3amer.github.io/weather-app/',
    screenshotPath: '/images/projects/weather-app.webp',
    summary:
      'A real-time weather forecast interface driven by location search, presenting atmospheric data through a custom visual layout.',
    narrativeRole:
      'Focuses on live atmospheric forecast data and fast location-driven lookups in a clean responsive layout.',
    highlights: [
      'Instant location-based search fetching real-time multi-day weather forecasts.',
      'Custom visual forecast layout designed for quick readability across screen sizes.',
    ],
    technologies: [
      'HTML5',
      'CSS3',
      'JavaScript',
      'Bootstrap',
      'Weather API',
    ],
  },
];

export function formatProjectCount(count: number): string {
  return String(count).padStart(2, '0');
}

export const PROJECTS: Project[] = RAW_PROJECTS.map((project, idx) => ({
  ...project,
  index: formatProjectCount(idx + 1),
  role: project.role ?? 'Frontend Developer',
}));

export const PROJECT_COUNT = PROJECTS.length;
export const FORMATTED_PROJECT_COUNT = formatProjectCount(PROJECT_COUNT);

export interface OriginSummary {
  meta: ProjectOriginMeta;
  count: number;
  formattedCount: string;
}

/**
 * Returns only origins that currently exist in PROJECTS, preserving canonical display order.
 * Automatically scales as new project types (e.g., product, open-source) are added.
 */
export function getActiveProjectOrigins(): OriginSummary[] {
  const order: ProjectOrigin[] = ['client', 'practice', 'product', 'open-source'];
  return order
    .map((originId) => {
      const count = PROJECTS.filter((p) => p.origin === originId).length;
      return {
        meta: PROJECT_ORIGIN_META[originId],
        count,
        formattedCount: formatProjectCount(count),
      };
    })
    .filter((entry) => entry.count > 0);
}

export function getProjectBySlug(slug: string): Project | undefined {
  return PROJECTS.find((project) => project.slug === slug);
}

export function getNextProject(currentSlug: string): Project {
  const idx = PROJECTS.findIndex((project) => project.slug === currentSlug);
  if (idx === -1) return PROJECTS[0];
  return PROJECTS[(idx + 1) % PROJECTS.length];
}
