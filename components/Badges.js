import { CATEGORY, PRIORITY, STATUS } from '@/lib/labels';

export function StatusBadge({ status }) {
  return <span className={`badge rounded-pill ${STATUS[status]?.badge ?? 'text-bg-light'}`}>{STATUS[status]?.label ?? status}</span>;
}

export function PriorityBadge({ priority }) {
  return <span className={`badge badge-priority priority-${priority}`}>{PRIORITY[priority]?.label ?? priority}</span>;
}

export function categoryLabel(category) {
  return CATEGORY[category]?.label ?? category;
}
