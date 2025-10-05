import type { JobStatus } from "../data/types";
import "./StatusBadge.css";

interface StatusBadgeProps {
  status: JobStatus;
  children?: React.ReactNode;
}

export default function StatusBadge({ status, children }: StatusBadgeProps) {
  return <span className={`status-badge ${status}`}>{children ?? status}</span>;
}
