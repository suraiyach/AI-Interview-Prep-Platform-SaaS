import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { RoleType, RoleConfig, HiringVerdict } from "./types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const ROLE_CONFIGS: Record<RoleType, RoleConfig> = {
  FRONTEND: {
    id: "FRONTEND",
    title: "Frontend Engineering",
    shortDesc: "React, Next.js, Web Vitals, CSS architecture, browser rendering & modern JS/TS.",
    icon: "Layout",
    badge: "Most Popular",
    popularTechnologies: ["React", "TypeScript", "Next.js", "Tailwind CSS", "Redux", "Web Workers"],
    sampleQuestionsCount: 45,
  },
  BACKEND: {
    id: "BACKEND",
    title: "Backend Engineering",
    shortDesc: "Microservices, distributed systems, REST/GraphQL APIs, relational & NoSQL databases.",
    icon: "Server",
    badge: "High Demand",
    popularTechnologies: ["Node.js", "Go", "PostgreSQL", "Redis", "Kafka", "Docker"],
    sampleQuestionsCount: 52,
  },
  FULLSTACK: {
    id: "FULLSTACK",
    title: "Fullstack Engineering",
    shortDesc: "End-to-end web architecture, scalable APIs, database schema modeling and UI performance.",
    icon: "Layers",
    badge: "Versatile",
    popularTechnologies: ["Next.js", "TypeScript", "PostgreSQL", "Prisma", "Tailwind", "REST APIs"],
    sampleQuestionsCount: 40,
  },
  SYSTEM_DESIGN: {
    id: "SYSTEM_DESIGN",
    title: "System Design & Architecture",
    shortDesc: "High-throughput services, caching, CDN, sharding, consensus, CAP theorem & rate limiting.",
    icon: "Network",
    badge: "Senior / Lead",
    popularTechnologies: ["Microservices", "Load Balancing", "Redis", "Kafka", "Cassandra", "CDN"],
    sampleQuestionsCount: 38,
  },
  DATA_ENGINEERING: {
    id: "DATA_ENGINEERING",
    title: "Data Engineering",
    shortDesc: "ETL pipelines, Spark, Snowflake, SQL query optimization, data warehousing & streaming.",
    icon: "Database",
    badge: "Data Track",
    popularTechnologies: ["Python", "SQL", "Apache Spark", "Airflow", "Snowflake", "Kafka"],
    sampleQuestionsCount: 34,
  },
  DEVOPS_CLOUD: {
    id: "DEVOPS_CLOUD",
    title: "DevOps & Cloud Infrastructure",
    shortDesc: "Kubernetes, CI/CD pipelines, Terraform, observability, AWS/GCP architecture & SRE.",
    icon: "Cloud",
    badge: "Infra Track",
    popularTechnologies: ["Kubernetes", "Terraform", "AWS", "Docker", "GitHub Actions", "Prometheus"],
    sampleQuestionsCount: 30,
  },
  BEHAVIORAL: {
    id: "BEHAVIORAL",
    title: "Behavioral & Leadership (STAR)",
    shortDesc: "Conflict resolution, managing ambiguity, technical leadership, cross-functional delivery.",
    icon: "Users",
    badge: "Essential",
    popularTechnologies: ["STAR Method", "Stakeholder Management", "Conflict Resolution", "Mentorship"],
    sampleQuestionsCount: 42,
  },
  PRODUCT_MANAGEMENT: {
    id: "PRODUCT_MANAGEMENT",
    title: "Product Management (Tech PM)",
    shortDesc: "Product discovery, roadmapping, feature metrics, A/B testing, engineering collaboration.",
    icon: "Compass",
    badge: "Product Track",
    popularTechnologies: ["Product Sense", "Execution Metrics", "A/B Testing", "Go-To-Market", "PRDs"],
    sampleQuestionsCount: 28,
  },
};

export function getVerdictDetails(verdict?: HiringVerdict) {
  switch (verdict) {
    case "STRONG_HIRE":
      return {
        label: "Strong Hire",
        color: "text-emerald-500 bg-emerald-500/10 border-emerald-500/30",
        badgeBg: "bg-emerald-500",
        description: "Exceptional mastery of core concepts, clear communication, and production-grade mindset.",
      };
    case "HIRE":
      return {
        label: "Hire",
        color: "text-green-500 bg-green-500/10 border-green-500/30",
        badgeBg: "bg-green-500",
        description: "Solid technical performance with well-structured answers and relevant trade-off awareness.",
      };
    case "LEAN_HIRE":
      return {
        label: "Lean Hire",
        color: "text-amber-500 bg-amber-500/10 border-amber-500/30",
        badgeBg: "bg-amber-500",
        description: "Demonstrated core understanding, with minor gaps in depth or concrete optimization details.",
      };
    case "LEAN_NO_HIRE":
      return {
        label: "Lean No Hire",
        color: "text-orange-500 bg-orange-500/10 border-orange-500/30",
        badgeBg: "bg-orange-500",
        description: "Familiarity present but needs more hands-on depth, edge-case coverage, and clarity.",
      };
    case "NO_HIRE":
    default:
      return {
        label: "Needs Improvement",
        color: "text-rose-500 bg-rose-500/10 border-rose-500/30",
        badgeBg: "bg-rose-500",
        description: "Significant conceptual gaps or unstructured responses. Review model answers and practice again.",
      };
  }
}

export function formatSeconds(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
}
