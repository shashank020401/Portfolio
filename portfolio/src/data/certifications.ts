export interface Certification {
  id: string;
  title: string;
  issuer: string;
  category: string;
  description: string;
  credentialUrl: string;
  image: string;
  date: string;
}

export const STORAGE_KEY = "shashank-certifications-v2";

const initialCertifications: Certification[] = [
  {
    id: "ibm-ai",
    title: "AI Fundamentals",
    issuer: "IBM",
    category: "Artificial Intelligence",
    description: "Foundational training in AI and Generative AI concepts.",
    credentialUrl:
      "https://www.credly.com/badges/7f936c90-13e6-4162-9d58-57aba5bbe565/linked_in_profile",
    image: "/certifications/ibm-ai.png",
    date: "2026-07-12",
  },
  {
    id: "google-analytics",
    title: "Google Cloud Data Analytics",
    issuer: "Google Cloud",
    category: "Data Analytics",
    description: "Foundational knowledge of BigQuery and data analysis.",
    credentialUrl:
      "https://www.credly.com/badges/7564be60-ef88-4682-8cc9-609b811d1098/linked_in_profile",
    image: "/certifications/google-analytics.png",
    date: "2026-06-05",
  },
  {
    id: "aws-academy",
    title: "AWS Academy - Cloud Foundations",
    issuer: "Amazon Web Services",
    category: "Cloud Computing",
    description: "Cloud computing fundamentals and core AWS services.",
    credentialUrl:
      "https://www.credly.com/badges/decacc85-e394-442c-9a4e-3f590e124dd2/public_url",
    image: "/certifications/aws-academy.png",
    date: "2026-03-06",
  },
  {
    id: "java-fullstack",
    title: "Java Full Stack",
    issuer: "EduSkills Academy",
    category: "Full Stack Development",
    description: "Training in Java-based full-stack development.",
    credentialUrl: "https://lmsapi.eduskills.academy/verify/2026-5C325DAF75",
    image: "/certifications/java-fullstack.png",
    date: "2026-03-03",
  },
  {
    id: "aws-cloud-security",
    title: "AWS Academy - Cloud Security Foundations",
    issuer: "Amazon Web Services",
    category: "Cloud Computing",
    description:
      "Understanding cloud infrastructure and AWS security services.",
    credentialUrl:
      "https://www.credly.com/badges/975e1c9b-eba9-48e1-8671-48595fae8648/public_url",
    image: "/certifications/aws-academy-cloud.png",
    date: "2026-10-02",
  },
  {
    id: "workshop",
    title: "AI Tools Workshop",
    issuer: "be10x",
    category: "Artificial Intelligence",
    description:
      "Practical AI tools, ChatGPT, productivity and automation skills.",
    credentialUrl:
      "https://certx.in/certificate/0270772f-3809-4400-b29b-1e1c61cd09971215834",
    image: "/certifications/ai-tools.png",
    date: "2026-04-12",
  },
];

function isCertification(value: unknown): value is Certification {
  if (!value || typeof value !== "object") {
    return false;
  }

  const item = value as Record<string, unknown>;

  return [
    "id",
    "title",
    "issuer",
    "category",
    "description",
    "credentialUrl",
    "image",
    "date",
  ].every((key) => typeof item[key] === "string");
}

export function loadCertifications(): Certification[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);

    if (!stored) return initialCertifications;

    const parsed: unknown = JSON.parse(stored);

    if (
      Array.isArray(parsed) &&
      parsed.every(isCertification) &&
      new Set(parsed.map((item) => item.id)).size === parsed.length
    ) {
      return parsed;
    }

    return initialCertifications;
  } catch {
    return initialCertifications;
  }
}
