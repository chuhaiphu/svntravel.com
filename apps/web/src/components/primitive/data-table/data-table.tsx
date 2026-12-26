'use client';

import type { SortOrder } from '@svntravel/contract';
import type { MouseEvent, ReactNode } from 'react';
import {
  LuArrowDown,
  LuArrowUp,
  LuArrowUpDown,
  LuChevronDown,
  LuChevronRight,
} from 'react-icons/lu';

import { LoadingRegion } from '@/components/primitive/loading-region/loading-region';
import { generateClassNames } from '@/utils/generator/generate-class-names';

import styles from './data-table.module.css';

export type DataTableXAlign = 'start' | 'center' | 'end';
export type DataTableRowTone = 'highlighted' | 'muted';

const X_ALIGN_CLASS: Record<DataTableXAlign, string | undefined> = {
  start: undefined,
  center: styles.xAlignCenter,
  end: styles.xAlignEnd,
};

const ROW_TONE_CLASS: Record<DataTableRowTone, string> = {
  highlighted: styles.highlightedRow,
  muted: styles.mutedRow,
};

const ROW_CONTROL_SELECTOR =
  'a[href], button, input, select, textarea, label, [role="checkbox"], [role="switch"]';

export interface DataTableColumn<TData> {
  key: string;
  header: ReactNode;
  xAlign?: DataTableXAlign;
  // CSS length in rem.
  // Omit to share the remaining width equally.
  width?: string;
  // The field name the server sorts by.
  // Omit and the column's header is plain text.
  sortBy?: string;
  renderCell: (data: TData) => ReactNode;
}

interface BaseDataTableRowGroup<TData> {
  getKey: (data: TData) => string;
  renderHeader: (data: TData, rowCount: number) => ReactNode;
}

export type DataTableStaticRowGroup<TData> = BaseDataTableRowGroup<TData> & {
  expandable?: false;
};

export type DataTableExpandableRowGroup<TData> = BaseDataTableRowGroup<TData> & {
  expandable: true;
  expandedKeySet: Set<string>;
  onExpandedKeySetChange: (expandedKeySet: Set<string>) => void;
};

export type DataTableRowGroup<TData> =
  DataTableStaticRowGroup<TData> | DataTableExpandableRowGroup<TData>;

export interface DataTableClassNames {
  rowGroupHeader?: string;
}

export interface DataTableProps<TData> {
  columns: DataTableColumn<TData>[];
  data: TData[];
  pinnedData?: TData[];
  getRowKey: (data: TData) => string;
  getRowTone?: (data: TData) => DataTableRowTone | undefined;
  rowGroup?: DataTableRowGroup<TData>;
  onRowClick?: (data: TData) => void;
  // One sentence, picked by the caller: only it knows whether a filter is narrowing the rows.
  emptyMessage: ReactNode;
  ariaLabel: string;
  minWidth?: string;
  isLoading?: boolean;
  classNames?: DataTableClassNames;
  sortBy?: string;
  sortOrder?: SortOrder;
  onSortChange?: (sortBy: string) => void;
}

export function DataTable<TData>({
  columns,
  data,
  pinnedData = [],
  getRowKey,
  getRowTone,
  rowGroup,
  onRowClick,
  emptyMessage,
  ariaLabel,
  minWidth = '64rem',
  isLoading,
  classNames,
  sortBy,
  sortOrder,
  onSortChange,
}: DataTableProps<TData>) {
  function handleRowClick(event: MouseEvent<HTMLTableRowElement>, row: TData) {
    const isInsideRow =
      event.target instanceof Node && event.currentTarget.contains(event.target);
    const isFromRowControl =
      event.target instanceof Element && event.target.closest(ROW_CONTROL_SELECTOR) !== null;
    const isSelectingText = window.getSelection()?.type === 'Range';
    if (!isInsideRow || isFromRowControl || isSelectingText) return;

    onRowClick?.(row);
  }

  function generateColumnClassName(column: DataTableColumn<TData>, cellClassName: string) {
    return generateClassNames(cellClassName, X_ALIGN_CLASS[column.xAlign ?? 'start']);
  }

  function renderHeaderCell(column: DataTableColumn<TData>) {
    const className = generateColumnClassName(column, styles.headerCell);

    const sortByField = column.sortBy;
    if (!sortByField || !onSortChange) {
      return (
        <th key={column.key} scope="col" className={className}>
          {column.header}
        </th>
      );
    }

    const isSorted = sortBy === sortByField;
    const isAscending = sortOrder === 'asc';
    let SortIcon = LuArrowUpDown;
    let ariaSort: 'ascending' | 'descending' | 'none' = 'none';
    if (isSorted && isAscending) {
      SortIcon = LuArrowUp;
      ariaSort = 'ascending';
    } else if (isSorted) {
      SortIcon = LuArrowDown;
      ariaSort = 'descending';
    }

    return (
      <th key={column.key} scope="col" aria-sort={ariaSort} className={className}>
        <button
          type="button"
          className={styles.sortButton}
          onClick={() => onSortChange(sortByField)}
        >
          {column.header}
          <SortIcon className={styles.sortIcon} aria-hidden />
        </button>
      </th>
    );
  }

  function renderRow(row: TData, isPinned: boolean) {
    const rowTone = getRowTone?.(row);

    return (
      <tr
        key={getRowKey(row)}
        className={generateClassNames(
          styles.row,
          isPinned ? styles.pinnedRow : undefined,
          rowTone ? ROW_TONE_CLASS[rowTone] : undefined,
          onRowClick ? styles.clickableRow : undefined,
        )}
        onClick={onRowClick ? (event) => handleRowClick(event, row) : undefined}
      >
        {columns.map((column) => (
          <td key={column.key} className={generateColumnClassName(column, styles.cell)}>
            {column.renderCell(row)}
          </td>
        ))}
      </tr>
    );
  }

  function handleRowGroupToggle(
    expandableRowGroup: DataTableExpandableRowGroup<TData>,
    key: string,
  ) {
    const nextExpandedKeySet = new Set(expandableRowGroup.expandedKeySet);
    if (nextExpandedKeySet.has(key)) nextExpandedKeySet.delete(key);
    else nextExpandedKeySet.add(key);

    expandableRowGroup.onExpandedKeySetChange(nextExpandedKeySet);
  }

  let body: ReactNode;
  if (!rowGroup || data.length === 0)
    body = (
      <tbody>
        {pinnedData.map((row) => renderRow(row, true))}
        {data.map((row) => renderRow(row, false))}
        {data.length === 0 && (
          <tr>
            <td className={styles.empty} colSpan={columns.length}>
              {emptyMessage}
            </td>
          </tr>
        )}
      </tbody>
    );
  else {
    const rowGroupList: { key: string; rowList: TData[] }[] = [];
    for (const row of data) {
      const key = rowGroup.getKey(row);
      const lastRowGroup = rowGroupList.at(-1);

      if (lastRowGroup?.key === key) lastRowGroup.rowList.push(row);
      else rowGroupList.push({ key, rowList: [row] });
    }

    const rowGroupBodyList: ReactNode[] = [];
    for (const { key, rowList } of rowGroupList) {
      const header = rowGroup.renderHeader(rowList[0], rowList.length);
      if (!rowGroup.expandable) {
        rowGroupBodyList.push(
          <tbody key={getRowKey(rowList[0])}>
            <tr>
              <th
                scope="rowgroup"
                colSpan={columns.length}
                className={generateClassNames(
                  styles.rowGroupHeader,
                  classNames?.rowGroupHeader,
                )}
              >
                {header}
              </th>
            </tr>
            {rowList.map((row) => renderRow(row, false))}
          </tbody>,
        );
        continue;
      }

      const isExpanded = rowGroup.expandedKeySet.has(key);
      const ChevronIcon = isExpanded ? LuChevronDown : LuChevronRight;
      rowGroupBodyList.push(
        <tbody key={getRowKey(rowList[0])}>
          <tr>
            <th
              scope="rowgroup"
              colSpan={columns.length}
              className={generateClassNames(
                styles.rowGroupHeader,
                styles.expandableRowGroupHeader,
                classNames?.rowGroupHeader,
              )}
            >
              <button
                type="button"
                aria-expanded={isExpanded}
                className={styles.rowGroupToggle}
                onClick={() => handleRowGroupToggle(rowGroup, key)}
              >
                <ChevronIcon className={styles.rowGroupIcon} aria-hidden />
                {header}
              </button>
            </th>
          </tr>
          {isExpanded && rowList.map((row) => renderRow(row, false))}
        </tbody>,
      );
    }

    body = (
      <>
        {pinnedData.length > 0 && (
          <tbody>{pinnedData.map((row) => renderRow(row, true))}</tbody>
        )}
        {rowGroupBodyList}
      </>
    );
  }

  return (
    <LoadingRegion isLoading={isLoading}>
      <div role="group" aria-label={ariaLabel} tabIndex={0} className={styles.scroller}>
        <table style={{ minWidth }} className={styles.table}>
          <colgroup>
            {columns.map((column) => (
              <col
                key={column.key}
                style={column.width ? { width: column.width } : undefined}
              />
            ))}
          </colgroup>

          <thead>
            <tr>{columns.map(renderHeaderCell)}</tr>
          </thead>

          {body}
        </table>
      </div>
    </LoadingRegion>
  );
}
