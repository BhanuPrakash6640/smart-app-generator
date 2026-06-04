"use client";

import { useState, useMemo } from "react";
import { AppSchema } from "@/lib/schema-validator";
import { formatLabel } from "@/lib/schema-insights";

interface DynamicTableProps {
  schema: AppSchema;
  data: any[];
}

export default function DynamicTable({ schema, data }: DynamicTableProps) {
  const [search, setSearch] = useState("");
  const [sortCol, setSortCol] = useState<string | null>(null);
  const [sortDesc, setSortDesc] = useState(false);
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const targetTable = schema.tables?.[0];
  let columns: string[] = [];
  if (targetTable && targetTable.columns && targetTable.columns.length > 0) {
    columns = targetTable.columns;
  } else if (schema.fields && schema.fields.length > 0) {
    columns = schema.fields.slice(0, 5).map((field) => field.name);
  }

  const filteredData = useMemo(() => {
    if (!search.trim()) return data;
    const lowerSearch = search.toLowerCase();
    return data.filter((row) =>
      columns.some((col) => {
        const value = row[col];
        if (value == null) return false;
        return String(value).toLowerCase().includes(lowerSearch);
      })
    );
  }, [data, search, columns]);

  const sortedData = useMemo(() => {
    if (!sortCol) return filteredData;
    return [...filteredData].sort((a, b) => {
      const valA = a[sortCol];
      const valB = b[sortCol];

      if (valA === valB) return 0;
      if (valA == null) return sortDesc ? -1 : 1;
      if (valB == null) return sortDesc ? 1 : -1;

      if (typeof valA === "number" && typeof valB === "number") {
        return sortDesc ? valB - valA : valA - valB;
      }

      const strA = String(valA).toLowerCase();
      const strB = String(valB).toLowerCase();
      if (strA < strB) return sortDesc ? 1 : -1;
      if (strA > strB) return sortDesc ? -1 : 1;
      return 0;
    });
  }, [filteredData, sortCol, sortDesc]);

  const totalPages = Math.ceil(sortedData.length / pageSize) || 1;
  const currentData = sortedData.slice(
    (page - 1) * pageSize,
    page * pageSize
  );

  const handleSort = (col: string) => {
    if (sortCol === col) {
      if (sortDesc) {
        setSortCol(null);
        setSortDesc(false);
      } else {
        setSortDesc(true);
      }
    } else {
      setSortCol(col);
      setSortDesc(false);
    }
    setPage(1);
  };

  if (!columns || columns.length === 0) {
    return (
      <div className="empty-state-card no-fields">
        <h3>No columns available</h3>
        <p>Schema is being generated. Refresh the page shortly.</p>
      </div>
    );
  }

  return (
    <div className="dynamic-table-wrapper">
      <div className="table-panel-header">
        <div>
          <h2 className="dynamic-table-title">
            {targetTable?.title ?? "Records"}
          </h2>
          <p className="dashboard-subtitle">
            Search and sort records for this application.
          </p>
        </div>
        <span className="records-badge">{filteredData.length} records</span>
      </div>

      <div className="table-controls">
        <div className="search-input-wrap table-search">
          <span className="search-input-icon" aria-hidden="true">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
          </span>
          <input
            type="text"
            placeholder="Search records..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="search-input"
          />
        </div>
      </div>

      <div className="table-responsive-container">
        <table className="dynamic-table">
          <thead>
            <tr>
              {columns.map((col) => (
                <th
                  key={col}
                  onClick={() => handleSort(col)}
                  className={sortCol === col ? "sorted" : ""}
                >
                  <div className="th-content">
                    {formatLabel(col)}
                    {sortCol === col && (
                      <span className="sort-icon">{sortDesc ? "↓" : "↑"}</span>
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {currentData.length > 0 ? (
              currentData.map((row, i) => (
                <tr key={i}>
                  {columns.map((col) => {
                    let value = row[col];
                    if (typeof value === "boolean") {
                      value = value ? "Yes" : "No";
                    } else if (value == null || value === "") {
                      value = "—";
                    } else if (typeof value === "object") {
                      value = JSON.stringify(value);
                    }
                    return <td key={col}>{String(value)}</td>;
                  })}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={columns.length} className="table-empty">
                  <div className="table-empty-state">
                    <h3>No records</h3>
                    <p>Create a record using the form above.</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="pagination-controls">
        <button
          className="btn-secondary"
          disabled={page === 1}
          onClick={() => setPage(page - 1)}
        >
          Previous
        </button>
        <span>
          Page {page} of {totalPages}
        </span>
        <button
          className="btn-secondary"
          disabled={page === totalPages}
          onClick={() => setPage(page + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
}
