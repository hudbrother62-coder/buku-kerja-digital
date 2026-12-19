import React, { useEffect, useState } from "react";
import { createPortal, flushSync } from "react-dom";
import { Printer } from "lucide-react";
import "./print-a4.css";

const dateFormatter = new Intl.DateTimeFormat("id-ID", { dateStyle: "long" });

export function printDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value ?? "")) return value;
  const date = new Date(value + "T12:00:00");
  return Number.isNaN(date.getTime()) ? value : dateFormatter.format(date);
}

export function PrintClassFilter({ classes, value, onChange }) {
  return (
    <label className="compact-field">
      <span>Filter kelas</span>
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        <option value="">Semua kelas</option>
        {classes.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
      </select>
    </label>
  );
}

function PrintTable({ rows }) {
  if (!rows?.length) return <p>Belum ada data untuk pilihan ini.</p>;
  const keys = Object.keys(rows[0]).filter((key) => !key.startsWith("_"));
  return (
    <table>
      <thead><tr><th scope="col">No.</th>{keys.map((key) => <th scope="col" key={key}>{key.replaceAll("_", " ")}</th>)}</tr></thead>
      <tbody>
        {rows.map((row, index) => (
          <tr key={index}><td>{index + 1}</td>{keys.map((key) => (
            <td key={key}>{row[key] === null || row[key] === undefined || row[key] === "" ? "–" : String(row[key])}</td>
          ))}</tr>
        ))}
      </tbody>
    </table>
  );
}

export function PrintA4({ title, subtitle, rows, summaryRows, summary, landscape = false }) {
  const [sheet, setSheet] = useState(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    const cleanup = () => setSheet(null);
    window.addEventListener("afterprint", cleanup);
    return () => window.removeEventListener("afterprint", cleanup);
  }, []);
  function startPrint() {
    flushSync(() => {
      setError(false);
      setSheet({ title, subtitle, rows, summaryRows, summary, landscape });
    });
    try {
      window.print();
    } catch {
      setSheet(null);
      setError(true);
    }
  }
  return (
    <>
      <button className="secondary-button" type="button" onClick={startPrint} disabled={!rows.length}>
        <Printer size={16} aria-hidden="true" /> Cetak A4
      </button>
      {error && <span role="alert">Dialog cetak tidak bisa dibuka. Coba lagi dari browser.</span>}
      {sheet && createPortal(
        <article className={"bkd-print-a4" + (sheet.landscape ? " bkd-print-a4-landscape" : "")}>
          <header>
            <p>BANTU BERES · BUKU KERJA DIGITAL</p>
            <h1>{sheet.title}</h1>
            <p>{sheet.subtitle}</p>
            <p>{sheet.rows.length} baris · {dateFormatter.format(new Date())}</p>
          </header>
          {sheet.summary && <p>{sheet.summary}</p>}
          {!!sheet.summaryRows?.length && <><h2>Rata-rata setiap siswa</h2><PrintTable rows={sheet.summaryRows} /></>}
          <h2>Data rinci</h2>
          <PrintTable rows={sheet.rows} />
        </article>,
        document.body,
      )}
    </>
  );
}
