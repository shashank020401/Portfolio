export type InternshipStatus = "Completed" | "Ongoing";

export type WorkMode = "Remote" | "On-site" | "Hybrid";

export interface Internship {
  id: string;
  organization: string;
  role: string;
  duration: string;
  workMode: WorkMode;
  status: InternshipStatus;
  logo: string;
  responsibilities: string[];
  skills: string[];
  certificate: string;
  credentialUrl: string;
}

export const INTERNSHIP_STORAGE_KEY =
  "shashank-portfolio-internships-v1";

export const initialInternships: Internship[] = [
  {
    id: "inamigos-foundation",

    organization: "InAmigos Foundation (IAF)",

    role: "Web Developer Intern",

    duration: "October 2026 (3 Weeks)",

    workMode: "Remote",

    status: "Completed",

    logo: "/internships/inamigos.webp",

    responsibilities: [
      "Contributed to web development projects by building responsive and user-friendly web interfaces.",

      "Developed frontend features using React.js, JavaScript, HTML5, CSS3, and API integration.",

      "Assisted with debugging, testing, application development, and improving overall user experience.",
    ],

    skills: [
      "React.js",
      "JavaScript",
      "HTML5",
      "CSS3",
      "API Integration",
      "Responsive Web Design",
      "Debugging",
      "Testing",
    ],

    certificate: "",

    credentialUrl: "",
  },
];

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

export function isValidImage(value: string): boolean {
  if (!value.trim()) return true;

  return (
    (value.startsWith("/") && !value.startsWith("//")) ||
    /^data:image\/(png|jpeg|webp);base64,/.test(value) ||
    isValidUrl(value)
  );
}

function isInternship(value: unknown): value is Internship {
  if (!value || typeof value !== "object") {
    return false;
  }

  const item = value as Internship;

  const fields = [
    "id",
    "organization",
    "role",
    "duration",
    "logo",
    "certificate",
    "credentialUrl",
  ] as const;

  return (
    fields.every(
      (field) => typeof item[field] === "string",
    ) &&
    item.id.length > 0 &&
    ["Completed", "Ongoing"].includes(item.status) &&
    ["Remote", "On-site", "Hybrid"].includes(item.workMode) &&
    Array.isArray(item.responsibilities) &&
    item.responsibilities.every(
      (entry) => typeof entry === "string",
    ) &&
    Array.isArray(item.skills) &&
    item.skills.every(
      (entry) => typeof entry === "string",
    ) &&
    isValidUrl(item.credentialUrl) &&
    isValidImage(item.logo) &&
    isValidImage(item.certificate)
  );
}

export function loadInternships(): Internship[] {
  if (typeof window === "undefined") {
    return initialInternships;
  }

  try {
    const stored = localStorage.getItem(
      INTERNSHIP_STORAGE_KEY,
    );

    if (!stored) return initialInternships;

    const parsed: unknown = JSON.parse(stored);

    if (
      Array.isArray(parsed) &&
      parsed.every(isInternship) &&
      new Set(parsed.map((item) => item.id)).size ===
        parsed.length
    ) {
      return parsed;
    }

    return initialInternships;
  } catch {
    return initialInternships;
  }
}

export function saveInternships(
  internships: Internship[],
) {
  localStorage.setItem(
    INTERNSHIP_STORAGE_KEY,
    JSON.stringify(internships),
  );

  window.dispatchEvent(
    new Event("portfolio-internships-updated"),
  );
}
