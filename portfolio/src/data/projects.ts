// ============================================================
// PROJECT TYPES
// ============================================================

export type ProjectCategory =
  | "Full Stack"
  | "Artificial Intelligence"
  | "Frontend"
  | "Backend"
  | "Other";

export type ProjectStatus =
  | "Completed"
  | "In Development";

export interface Project {
  id: string;
  slug: string;
  name: string;
  title: string;
  category: ProjectCategory;
  description: string;
  overview: string;
  technologies: string[];
  features: string[];
  image: string;
  liveUrl: string;
  githubUrl: string;
  year: string;
  status: ProjectStatus;
}

// ============================================================
// STORAGE CONFIGURATION
// ============================================================

export const PROJECT_STORAGE_KEY =
  "shashank-portfolio-projects-v1";

// ============================================================
// PROJECT CATEGORIES
// ============================================================

export const projectCategories: ProjectCategory[] = [
  "Full Stack",
  "Artificial Intelligence",
  "Frontend",
  "Backend",
  "Other",
];

// ============================================================
// INITIAL PROJECTS
// ============================================================

export const initialProjects: Project[] = [
  // ==========================================================
  // PROJECT 01 — TOKENWISE
  // ==========================================================

  {
    id: "tokenwise",
    slug: "tokenwise",
    name: "TokenWise",
    title: "LLM Cost Optimizer",
    category: "Artificial Intelligence",

    description:
      "An AI-powered platform for estimating LLM costs, comparing models, and recommending cost-effective solutions.",

    overview:
      "TokenWise is a full-stack LLM cost optimization platform designed to help developers and businesses reduce AI expenses. It provides workload analysis, token usage estimation, multi-provider pricing comparisons, interactive cost dashboards, and AI-powered model recommendations to support informed decision-making.",

    technologies: [
      "React.js",
      "TypeScript",
      "Tailwind CSS",
      "Node.js",
      "Express.js",
      "AI",
    ],

    features: [
      "LLM token usage estimation",
      "Multi-provider AI model comparison",
      "AI-powered cost optimization",
      "Interactive cost analysis dashboard",
      "Intelligent model recommendations",
      "Custom workload analysis",
    ],

    image: "/projects/tokenwise.png",

    liveUrl:
      "https://tokenwise-khaki.vercel.app/",

    githubUrl: "",

    year: "2026",

    status: "Completed",
  },

  // ==========================================================
  // PROJECT 02 — AUREVO
  // ==========================================================

  {
    id: "aurevo",
    slug: "aurevo",
    name: "Aurevo",
    title: "AI Website Builder",
    category: "Artificial Intelligence",

    description:
      "An AI-powered website builder that transforms natural language prompts into responsive website layouts using Google Gemini API.",

    overview:
      "Aurevo is a full-stack AI website builder developed using the MERN stack and Google Gemini API. It enables users to generate responsive website layouts through natural language instructions.",

    technologies: [
      "React.js",
      "Tailwind CSS",
      "Node.js",
      "Express.js",
      "MongoDB",
      "Google Gemini API",
      "JWT",
    ],

    features: [
      "AI-powered website generation",
      "Natural language prompt integration",
      "Responsive website layouts",
      "JWT-based authentication",
      "Website project management",
      "CRUD operations",
    ],

    image: "/projects/aurevo.webp",

    liveUrl:
      "https://aurevo-aibuild.vercel.app/",

    githubUrl: "",

    year: "2026",

    status: "Completed",
  },

  // ==========================================================
  // PROJECT 03 — CURATO
  // ==========================================================

  {
    id: "curato",
    slug: "curato",
    name: "Curato",
    title: "Grocery Delivery Application",
    category: "Full Stack",

    description:
      "A full-stack grocery delivery application featuring product browsing, category navigation, shopping cart and order management.",

    overview:
      "Curato is a grocery delivery web application developed using the MERN stack. It provides a responsive shopping experience with reusable React components and integrated backend services.",

    technologies: [
      "React.js",
      "Tailwind CSS",
      "Node.js",
      "Express.js",
      "MongoDB",
    ],

    features: [
      "Product browsing",
      "Category-based navigation",
      "Shopping cart management",
      "Order management",
      "Responsive user interface",
      "Reusable React components",
    ],

    image: "/projects/curato.webp",

    liveUrl:
      "https://curato-theta.vercel.app/",

    githubUrl: "",

    year: "2026",

    status: "Completed",
  },
];

// ============================================================
// URL VALIDATION
// ============================================================

export function isValidUrl(value: string): boolean {
  if (!value.trim()) return true;

  try {
    const url = new URL(value);

    return (
      url.protocol === "https:" ||
      url.protocol === "http:"
    );
  } catch {
    return false;
  }
}

// ============================================================
// SLUG GENERATOR
// ============================================================

export function createSlug(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// ============================================================
// PROJECT VALIDATION
// ============================================================

function isProject(value: unknown): value is Project {
  if (!value || typeof value !== "object") {
    return false;
  }

  const project = value as Project;

  const stringFields = [
    "id",
    "slug",
    "name",
    "title",
    "description",
    "overview",
    "image",
    "liveUrl",
    "githubUrl",
    "year",
  ] as const;

  return (
    stringFields.every(
      (field) => typeof project[field] === "string",
    ) &&

    project.id.length > 0 &&

    project.slug.length > 0 &&

    projectCategories.includes(project.category) &&

    ["Completed", "In Development"].includes(
      project.status,
    ) &&

    Array.isArray(project.technologies) &&

    project.technologies.every(
      (item) => typeof item === "string",
    ) &&

    Array.isArray(project.features) &&

    project.features.every(
      (item) => typeof item === "string",
    ) &&

    isValidUrl(project.liveUrl) &&

    isValidUrl(project.githubUrl)
  );
}

// ============================================================
// LOAD PROJECTS
// Automatically merge new default projects with saved projects
// ============================================================

export function loadProjects(): Project[] {
  // Server-side safety

  if (typeof window === "undefined") {
    return initialProjects;
  }

  try {
    // Retrieve saved projects

    const stored = localStorage.getItem(
      PROJECT_STORAGE_KEY,
    );

    // Return defaults when no saved projects exist

    if (!stored) {
      return initialProjects;
    }

    // Parse stored project data

    const parsed: unknown = JSON.parse(stored);

    // Validate stored projects

    if (
      Array.isArray(parsed) &&

      parsed.every(isProject) &&

      new Set(parsed.map((item) => item.id)).size ===
        parsed.length &&

      new Set(parsed.map((item) => item.slug)).size ===
        parsed.length
    ) {
      // Find default projects missing from localStorage

      const newProjects = initialProjects.filter(
        (project) =>
          !parsed.some(
            (savedProject) =>
              savedProject.id === project.id ||
              savedProject.slug === project.slug,
          ),
      );

      // Merge new default projects with saved projects
      // Existing edits and manually added projects are preserved

      return [
        ...newProjects,
        ...parsed,
      ];
    }

    // Fallback for invalid stored data

    return initialProjects;
  } catch {
    // Fallback for storage or JSON parsing errors

    return initialProjects;
  }
}

// ============================================================
// SAVE PROJECTS
// ============================================================

export function saveProjects(projects: Project[]) {
  if (typeof window === "undefined") {
    return;
  }

  localStorage.setItem(
    PROJECT_STORAGE_KEY,
    JSON.stringify(projects),
  );

  // Synchronize project components

  window.dispatchEvent(
    new Event("portfolio-projects-updated"),
  );
}