import { FiChevronRight } from "react-icons/fi";
import { Link } from "react-router-dom";

export interface BreadcrumbItem {
  label: string;
  to?: string;
}

const Breadcrumb = ({ items }: { items: BreadcrumbItem[] }) => (
  <nav aria-label="Breadcrumb" className="text-xs font-semibold">
    <ol className="flex flex-wrap items-center gap-1.5 text-slate-600 dark:text-slate-300">
      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        return (
          <li key={`${item.label}-${index}`} className="inline-flex items-center gap-1.5">
            {index > 0 ? (
              <FiChevronRight
                aria-hidden="true"
                className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500"
              />
            ) : null}
            {item.to && !isLast ? (
              <Link
                to={item.to}
                className="rounded px-1 py-0.5 text-blue-700 underline-offset-2 hover:underline dark:text-blue-300"
              >
                {item.label}
              </Link>
            ) : (
              <span
                aria-current={isLast ? "page" : undefined}
                className="text-slate-800 dark:text-slate-100"
              >
                {item.label}
              </span>
            )}
          </li>
        );
      })}
    </ol>
  </nav>
);

export default Breadcrumb;
