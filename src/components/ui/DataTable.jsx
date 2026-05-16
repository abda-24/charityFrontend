import { useMemo, useState } from 'react';
import { Search, ChevronRight, ChevronLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '../../utils/cn';
import Skeleton from './Skeleton';
import EmptyState from './EmptyState';

/**
 * columns: [{ key, header, render?(row), className?, headerClassName? }]
 * Client-side search + pagination. Server-side paging is a future slice.
 */
const DataTable = ({
  columns = [],
  data = [],
  loading = false,
  searchable = true,
  searchKeys,
  searchPlaceholder,
  pageSize = 8,
  emptyTitle,
  emptyDescription,
  rowKey = (row, i) => row.id ?? i,
  onRowClick,
}) => {
  const { t } = useTranslation();
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(0);

  const keys = searchKeys ?? columns.map((c) => c.key);

  const filtered = useMemo(() => {
    if (!query.trim()) return data;
    const q = query.trim().toLowerCase();
    return data.filter((row) =>
      keys.some((k) => String(row?.[k] ?? '').toLowerCase().includes(q)),
    );
  }, [data, query, keys]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, pageCount - 1);
  const pageRows = filtered.slice(
    safePage * pageSize,
    safePage * pageSize + pageSize,
  );

  const handleSearch = (e) => {
    setQuery(e.target.value);
    setPage(0);
  };

  return (
    <div className="flex flex-col">
      {searchable && (
        <div className="p-4 sm:p-6 border-b border-outline-variant/30">
          <div className="relative max-w-sm">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-outline pointer-events-none" />
            <input
              value={query}
              onChange={handleSearch}
              placeholder={searchPlaceholder ?? t('ui.dataTable.search')}
              className="w-full bg-surface-container-lowest border border-outline-variant rounded-xl py-2.5 pr-10 pl-4 text-body-md outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-colors"
            />
          </div>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-right border-collapse">
          <thead className="bg-surface-container-low text-on-surface-variant">
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={cn(
                    'px-6 py-4 font-bold text-sm whitespace-nowrap',
                    col.headerClassName,
                  )}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant/60">
            {loading ? (
              Array.from({ length: 5 }).map((_, r) => (
                <tr key={r}>
                  {columns.map((col) => (
                    <td key={col.key} className="px-6 py-5">
                      <Skeleton className="h-5 w-full max-w-[140px]" />
                    </td>
                  ))}
                </tr>
              ))
            ) : pageRows.length > 0 ? (
              pageRows.map((row, i) => (
                <tr
                  key={rowKey(row, i)}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  className={cn(
                    'transition-colors',
                    onRowClick
                      ? 'cursor-pointer hover:bg-surface-container-low'
                      : 'hover:bg-surface-container-low',
                  )}
                >
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={cn(
                        'px-6 py-5 text-body-md text-on-surface',
                        col.className,
                      )}
                    >
                      {col.render ? col.render(row) : row?.[col.key]}
                    </td>
                  ))}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={columns.length}>
                  <EmptyState
                    title={emptyTitle ?? t('ui.dataTable.noData')}
                    description={emptyDescription}
                  />
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {!loading && filtered.length > pageSize && (
        <div className="flex items-center justify-between gap-4 p-4 sm:p-6 border-t border-outline-variant/30">
          <p className="text-sm text-on-surface-variant">
            {t('ui.dataTable.page')} {safePage + 1} {t('ui.dataTable.of')} {pageCount}
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              disabled={safePage === 0}
              className="p-2 rounded-lg border border-outline-variant text-on-surface-variant disabled:opacity-40 hover:bg-surface-container-low transition-colors"
              aria-label={t('ui.dataTable.prev')}
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => setPage((p) => Math.min(pageCount - 1, p + 1))}
              disabled={safePage >= pageCount - 1}
              className="p-2 rounded-lg border border-outline-variant text-on-surface-variant disabled:opacity-40 hover:bg-surface-container-low transition-colors"
              aria-label={t('ui.dataTable.next')}
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default DataTable;
