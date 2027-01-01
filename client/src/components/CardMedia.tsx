import { useState } from "react";
import { insightImage, type PortfolioProject } from "../services/baseApi";

type MediaProps = {
  title: string;
  src?: string;
  fallback?: string;
  className?: string;
  loading?: "lazy" | "eager";
};

export function ProjectMedia({ project, ...props }: Omit<MediaProps, "title" | "src" | "fallback"> & {
  project: PortfolioProject;
}) {
  const local = project.slug === "careconnect-healthcare-platform" ? "/careconnect-project.webp" : undefined;
  return <CardMedia {...props} title={project.title} src={project.heroImage}
    fallback={local || project.processImages?.[0]} />;
}

export default function CardMedia({ src, fallback, ...props }: MediaProps) {
  return <MediaContent key={JSON.stringify([src, fallback])} src={src} fallback={fallback} {...props} />;
}

function MediaContent({ title, src, fallback, className, loading = "lazy" }: MediaProps) {
  const [attempt, setAttempt] = useState(0);
  const sources = [...new Set([src, fallback].filter(Boolean))];
  const source = sources[attempt];
  if (source) {
    return <img key={source} className={className} loading={loading} src={insightImage(source)}
      alt={title} onError={() => setAttempt(index => index + 1)} />;
  }

  const initials = title.split(/\s+/).filter(word => /[\p{L}\p{N}]/u.test(word))
    .slice(0, 2).map(word => word[0]).join("").toUpperCase();
  return (
    <svg className={className} role="img" aria-label={title} viewBox="0 0 320 180"
      width="100%" height="100%" style={{ background: "#deebff", borderRadius: 12 }}>
      <circle cx="65" cy="98" r="63" fill="#c4dbff" />
      <circle cx="246" cy="78" r="59" fill="#cbd3ff" />
      <rect x="61" y="27" width="198" height="126" rx="13" fill="white" />
      <path d="M62 48h196" stroke="#deebff" />
      <path d="M74 38h18" stroke="#7da6ff" strokeWidth="5" strokeLinecap="round" strokeDasharray="1 7" />
      <rect x="77" y="64" width="72" height="72" rx="14" fill="#315cff" />
      <text x="113" y="110" textAnchor="middle" fill="white" fontSize="28" fontWeight="800">{initials}</text>
      <path d="M166 76h64m-64 16h74m-74 13h55" stroke="#bacfff" strokeWidth="6" strokeLinecap="round" />
      <rect x="163" y="119" width="39" height="10" rx="5" fill="#699aff" />
    </svg>
  );
}
