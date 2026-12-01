import { getCategoryMeta } from '../utils/analytics';

export default function CategoryBadge({ category }) {
  const meta = getCategoryMeta(category);

  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ${meta.badgeClass}`}
    >
      {meta.label}
    </span>
  );
}
