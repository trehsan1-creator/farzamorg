import React, { useMemo, useState } from 'react';
import { useApp } from '@/context/AppContext';
import { exportRowsToCsv, exportRowsToExcel } from '@/utils/export';
import { comparePersian, normalizePersian, toPersianDigits } from '@/utils/persian';
import { Button } from './Button';
import { EmptyState } from './EmptyState';
import { Icon } from './Icon';
import { Select, type SelectOption } from './Select';
import { Skeleton } from './Skeleton';

export interface DataTableColumn<T> {
  key: string;
  header: string;
  align?: 'start' | 'end' | 'center';
  sortable?: boolean;
  defaultHidden?: boolean;
  sortValue?: (row: T) => string | number;
  exportValue?: (row: T) => string | number | null;
  render: (row: T) => React.ReactNode;
}

export interface BulkAction<T> {
  id: string;
  label: string;
  variant?: 'primary' | 'secondary' | 'danger';
  onClick: (selectedRows: T[]) => void;
}

export interface DataTableProps<T extends { id: string }> {
  title: string;
  subtitle?: string;
  caption: string;
  rows: T[];
  columns: DataTableColumn<T>[];
  searchPlaceholder?: string;
  searchText?: (row: T) => string;
  filterLabel?: string;
  filterOptions?: SelectOption[];
  filterMatch?: (row: T, filterValue: string) => boolean;
  bulkActions?: BulkAction<T>[];
  exportFilename?: string;
  pageSize?: number;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  footerSummary?: (filteredRows: T[]) => React.ReactNode;
}

export function DataTable<T extends { id: string }>({
  title,
  subtitle,
  caption,
  rows,
  columns,
  searchPlaceholder = 'جستجو در جدول...',
  searchText,
  filterLabel = 'فیلتر وضعیت',
  filterOptions,
  filterMatch,
  bulkActions = [],
  exportFilename = 'farzam-export',
  pageSize = 6,
  loading = false,
  error = null,
  onRetry,
  footerSummary,
}: DataTableProps<T>) {
  const { pushToast, announce } = useApp();
  const [query, setQuery] = useState('');
  const [filterVal, setFilterVal] = useState('');
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [colMenuOpen, setColMenuOpen] = useState(false);
  const [hiddenCols, setHiddenCols] = useState<Set<string>>(
    () => new Set(columns.filter((c) => c.defaultHidden).map((c) => c.key))
  );

  const visibleColumns = useMemo(
    () => columns.filter((c) => !hiddenCols.has(c.key)),
    [columns, hiddenCols]
  );

  const filteredRows = useMemo(() => {
    const normQ = normalizePersian(query);
    return rows.filter((row) => {
      if (filterVal && filterMatch && !filterMatch(row, filterVal)) return false;
      if (!normQ) return true;
      const haystack = searchText
        ? searchText(row)
        : Object.values(row as Record<string, unknown>).join(' ');
      return normalizePersian(haystack).includes(normQ);
    });
  }, [rows, query, filterVal, filterMatch, searchText]);

  const sortedRows = useMemo(() => {
    if (!sortKey) return filteredRows;
    const col = columns.find((c) => c.key === sortKey);
    if (!col?.sortValue) return filteredRows;
    const copy = [...filteredRows];
    copy.sort((a, b) => {
      const va = col.sortValue!(a);
      const vb = col.sortValue!(b);
      let cmp = 0;
      if (typeof va === 'number' && typeof vb === 'number') {
        cmp = va - vb;
      } else {
        cmp = comparePersian(String(va), String(vb));
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });
    return copy;
  }, [filteredRows, sortKey, sortDir, columns]);

  const totalPages = Math.max(1, Math.ceil(sortedRows.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pagedRows = useMemo(
    () => sortedRows.slice((safePage - 1) * pageSize, safePage * pageSize),
    [sortedRows, safePage, pageSize]
  );

  const selectedRows = useMemo(
    () => rows.filter((r) => selectedIds.has(r.id)),
    [rows, selectedIds]
  );

  const allPageSelected =
    pagedRows.length > 0 && pagedRows.every((r) => selectedIds.has(r.id));

  const toggleSort = (key: string) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
    setPage(1);
    announce(`مرتب‌سازی جدول بر اساس ستون تغییر یافت`);
  };

  const toggleSelectAllPage = () => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (allPageSelected) {
        pagedRows.forEach((r) => next.delete(r.id));
      } else {
        pagedRows.forEach((r) => next.add(r.id));
      }
      return next;
    });
  };

  const toggleRow = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleExport = (format: 'csv' | 'excel') => {
    const exportCols = visibleColumns.filter((c) => c.exportValue);
    const headers = exportCols.map((c) => c.header);
    const targetRows = selectedRows.length > 0 ? selectedRows : sortedRows;
    const data = targetRows.map((r) => exportCols.map((c) => c.exportValue!(r)));
    if (format === 'csv') {
      exportRowsToCsv(headers, data, `${exportFilename}.csv`);
    } else {
      exportRowsToExcel(title, headers, data, `${exportFilename}.xls`);
    }
    pushToast({
      variant: 'success',
      title: format === 'csv' ? 'فایل CSV آماده شد' : 'فایل اکسل آماده شد',
      description: `${toPersianDigits(targetRows.length)} ردیف با کدگذاری استاندارد فارسی خروجی گرفته شد.`,
    });
  };

  return (
    <section className="rounded-xl border border-[var(--border-default)] bg-[var(--surface-base)] shadow-[var(--shadow-xs)] overflow-hidden">
      {/* Toolbar */}
      <div className="p-5 border-b border-[var(--border-subtle)] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-[var(--text-strong)]">{title}</h2>
          {subtitle && <p className="text-xs text-[var(--text-muted)] mt-0.5">{subtitle}</p>}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Persian-normalized search */}
          <div className="relative flex-1 sm:flex-initial min-w-[200px]">
            <span className="pointer-events-none absolute inset-y-0 start-3 flex items-center text-[var(--text-muted)]">
              <Icon name="search" size={15} />
            </span>
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              aria-label={searchPlaceholder}
              placeholder={searchPlaceholder}
              className="h-9 w-full ps-9 pe-3 rounded-lg border border-[var(--border-default)] bg-[var(--surface-canvas)] text-xs text-[var(--text-strong)] placeholder:text-[var(--text-muted)]"
            />
          </div>

          {filterOptions && filterOptions.length > 0 && (
            <Select
              ariaLabel={filterLabel}
              value={filterVal}
              options={filterOptions}
              onChange={(val) => {
                setFilterVal(val);
                setPage(1);
              }}
            />
          )}

          {/* Column visibility toggle */}
          <div className="relative">
            <Button
              size="sm"
              variant="secondary"
              icon="columns"
              aria-expanded={colMenuOpen}
              onClick={() => setColMenuOpen((o) => !o)}
            >
              ستون‌ها
            </Button>
            {colMenuOpen && (
              <div className="absolute top-11 inset-inline-end-0 z-[var(--z-popover)] w-52 rounded-xl border border-[var(--border-default)] bg-[var(--surface-base)] shadow-[var(--shadow-md)] p-2 space-y-1">
                {columns.map((col) => {
                  const checked = !hiddenCols.has(col.key);
                  return (
                    <label
                      key={col.key}
                      className="flex items-center gap-2 px-2 py-1.5 rounded-md hover:bg-[var(--surface-subtle)] text-xs cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => {
                          setHiddenCols((prev) => {
                            const next = new Set(prev);
                            if (next.has(col.key)) next.delete(col.key);
                            else if (columns.length - next.size > 2) next.add(col.key);
                            return next;
                          });
                        }}
                      />
                      <span className="text-[var(--text-strong)]">{col.header}</span>
                    </label>
                  );
                })}
              </div>
            )}
          </div>

          <Button size="sm" variant="secondary" icon="download" onClick={() => handleExport('csv')}>
            CSV
          </Button>
          <Button size="sm" variant="secondary" icon="download" onClick={() => handleExport('excel')}>
            اکسل
          </Button>
        </div>
      </div>

      {/* Bulk Actions Bar */}
      {selectedRows.length > 0 && (
        <div className="px-5 py-2.5 bg-[var(--accent-soft-bg)] border-b border-[var(--accent-soft-border)] flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-bold text-[var(--text-accent)] num-tabular">
            {toPersianDigits(selectedRows.length)} ردیف انتخاب شده است
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {bulkActions.map((act) => (
              <Button
                key={act.id}
                size="sm"
                variant={act.variant ?? 'secondary'}
                onClick={() => {
                  act.onClick(selectedRows);
                  setSelectedIds(new Set());
                }}
              >
                {act.label}
              </Button>
            ))}
            <Button size="sm" variant="ghost" onClick={() => setSelectedIds(new Set())}>
              لغو انتخاب
            </Button>
          </div>
        </div>
      )}

      {/* Body States */}
      {loading ? (
        <div className="p-5 space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-10 w-full" />
          ))}
        </div>
      ) : error ? (
        <div className="p-5">
          <EmptyState
            tone="error"
            title="خطا در بارگذاری داده‌های جدول"
            description={error}
            actionLabel={onRetry ? 'تلاش مجدد' : undefined}
            onAction={onRetry}
          />
        </div>
      ) : sortedRows.length === 0 ? (
        <div className="p-5">
          <EmptyState
            title="رکوردی مطابق جستجو یافت نشد"
            description="عبارت جستجو یا فیلتر وضعیت را تغییر دهید تا اسناد نمایش داده شوند."
            actionLabel={query || filterVal ? 'پاک‌سازی فیلترها' : undefined}
            onAction={() => {
              setQuery('');
              setFilterVal('');
            }}
          />
        </div>
      ) : (
        <div className="w-full overflow-x-auto max-h-[540px]">
          <table className="erp-responsive-table w-full text-start border-collapse text-xs">
            <caption className="sr-only">{caption}</caption>
            <thead className="sticky top-0 z-10 bg-[var(--surface-subtle)] border-b border-[var(--border-default)]">
              <tr className="text-[var(--text-muted)] font-semibold select-none">
                <th scope="col" className="py-3 px-4 w-10 text-center">
                  <input
                    type="checkbox"
                    aria-label="انتخاب همه ردیف‌های این صفحه"
                    checked={allPageSelected}
                    onChange={toggleSelectAllPage}
                  />
                </th>
                {visibleColumns.map((col) => {
                  const isSorted = sortKey === col.key;
                  const alignCls =
                    col.align === 'end'
                      ? 'text-end'
                      : col.align === 'center'
                      ? 'text-center'
                      : 'text-start';
                  return (
                    <th
                      key={col.key}
                      scope="col"
                      aria-sort={
                        isSorted ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none'
                      }
                      className={`py-3 px-4 whitespace-nowrap ${alignCls}`}
                    >
                      {col.sortable && col.sortValue ? (
                        <button
                          type="button"
                          onClick={() => toggleSort(col.key)}
                          className="inline-flex items-center gap-1 hover:text-[var(--text-strong)] cursor-pointer font-semibold"
                        >
                          <span>{col.header}</span>
                          <Icon
                            name="sort"
                            size={13}
                            className={isSorted ? 'text-[var(--text-accent)]' : 'opacity-50'}
                          />
                        </button>
                      ) : (
                        col.header
                      )}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)] text-[var(--text-strong)]">
              {pagedRows.map((row) => {
                const selected = selectedIds.has(row.id);
                return (
                  <tr
                    key={row.id}
                    className={`transition-colors ${
                      selected
                        ? 'bg-[var(--accent-soft-bg)]'
                        : 'hover:bg-[var(--surface-subtle)]/65'
                    }`}
                  >
                    <td data-label="انتخاب" className="py-3.5 px-4 text-center">
                      <input
                        type="checkbox"
                        aria-label={`انتخاب ردیف ${row.id}`}
                        checked={selected}
                        onChange={() => toggleRow(row.id)}
                      />
                    </td>
                    {visibleColumns.map((col) => {
                      const alignCls =
                        col.align === 'end'
                          ? 'text-end'
                          : col.align === 'center'
                          ? 'text-center'
                          : 'text-start';
                      return (
                        <td
                          key={col.key}
                          data-label={col.header}
                          className={`py-3.5 px-4 ${alignCls}`}
                        >
                          {col.render(row)}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Footer Summary & Pagination */}
      {!loading && !error && sortedRows.length > 0 && (
        <div className="px-5 py-3.5 bg-[var(--surface-subtle)]/70 border-t border-[var(--border-default)] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="text-[var(--text-strong)] font-semibold">
            {footerSummary ? (
              footerSummary(sortedRows)
            ) : (
              <span className="text-[var(--text-muted)] num-tabular">
                مجموع {toPersianDigits(sortedRows.length)} رکورد
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[var(--text-muted)] num-tabular">
              صفحه {toPersianDigits(safePage)} از {toPersianDigits(totalPages)}
            </span>
            <Button
              size="sm"
              variant="secondary"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              قبلی
            </Button>
            <Button
              size="sm"
              variant="secondary"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              بعدی
            </Button>
          </div>
        </div>
      )}
    </section>
  );
}
