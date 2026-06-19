import { Fragment, ReactNode } from 'react';
import Card from './Card';

export interface ResponsiveTableColumn<T> {
  key: string;
  header: ReactNode;
  render: (row: T) => ReactNode;
  align?: 'left' | 'right' | 'center';
  width?: string;
  /** Render this column's value without its label on mobile cards — for the column that already identifies the row (e.g. a name/title). */
  isRowTitle?: boolean;
}

export interface ResponsiveTableProps<T> {
  columns: ResponsiveTableColumn<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  emptyMessage?: string;
  /** Clicking a row toggles it; renderExpanded supplies the nested content (shown under the row on desktop, appended inside the card on mobile). */
  expandedKey?: string | null;
  onToggle?: (row: T) => void;
  renderExpanded?: (row: T) => ReactNode;
}

function alignClass(align?: 'left' | 'right' | 'center'): string {
  if (align === 'right') return 'text-right';
  if (align === 'center') return 'text-center';
  return 'text-left';
}

export default function ResponsiveTable<T>({
  columns, rows, rowKey, emptyMessage = 'Нет данных', expandedKey, onToggle, renderExpanded,
}: ResponsiveTableProps<T>) {
  if (rows.length === 0) {
    return <Card className="text-gray-500 text-sm">{emptyMessage}</Card>;
  }

  const renderCell = (col: ResponsiveTableColumn<T>, row: T) => {
    const content = col.render(row);
    if (!col.isRowTitle || !onToggle) return content;
    const isExp = expandedKey === rowKey(row);
    return (
      <span className="flex items-center gap-1.5">
        <span className="text-gray-500">{isExp ? '▾' : '▸'}</span>
        {content}
      </span>
    );
  };

  return (
    <>
      {/* Desktop / tablet */}
      <Card padding="none" className="overflow-hidden hidden md:block">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-gray-800 text-gray-500 uppercase tracking-wide">
              {columns.map((col) => (
                <th key={col.key} className={`px-3 py-2 ${col.width ?? ''} ${alignClass(col.align)}`}>
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const isExp = onToggle && expandedKey === rowKey(row);
              return (
                <Fragment key={rowKey(row)}>
                  <tr
                    onClick={onToggle ? () => onToggle(row) : undefined}
                    className={`border-b border-gray-800/40 hover:bg-gray-800/20 ${onToggle ? 'cursor-pointer' : ''}`}
                  >
                    {columns.map((col) => (
                      <td key={col.key} className={`px-3 py-2 ${alignClass(col.align)}`}>
                        {renderCell(col, row)}
                      </td>
                    ))}
                  </tr>
                  {isExp && renderExpanded && (
                    <tr className="bg-gray-800/10">
                      <td colSpan={columns.length} className="px-3 py-1.5">{renderExpanded(row)}</td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </Card>

      {/* Mobile: one card per row */}
      <div className="md:hidden space-y-2">
        {rows.map((row) => {
          const isExp = onToggle && expandedKey === rowKey(row);
          return (
            <Card
              key={rowKey(row)}
              padding="sm"
              className={`space-y-1.5 ${onToggle ? 'cursor-pointer' : ''}`}
              onClick={onToggle ? () => onToggle(row) : undefined}
            >
              {columns.map((col) =>
                col.isRowTitle ? (
                  <div key={col.key} className="font-medium text-gray-100">{renderCell(col, row)}</div>
                ) : (
                  <div key={col.key} className="flex items-center justify-between gap-3 text-sm">
                    <span className="text-gray-500 text-xs uppercase tracking-wide">{col.header}</span>
                    <span>{col.render(row)}</span>
                  </div>
                ),
              )}
              {isExp && renderExpanded && <div className="pt-1.5 border-t border-gray-800">{renderExpanded(row)}</div>}
            </Card>
          );
        })}
      </div>
    </>
  );
}
