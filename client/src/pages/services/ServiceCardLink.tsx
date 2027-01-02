import { type ReactNode } from "react";
import { Link } from "react-router-dom";
import { topicSlug } from "./serviceTopics";

export default function ServiceCardLink({ title, className, children }: {
  title: string;
  className: string;
  children: ReactNode;
}) {
  return (
    <Link className={className + " service-topic-link"} to={topicSlug(title)}
      aria-label={title}
    >
      {children}
    </Link>
  );
}
