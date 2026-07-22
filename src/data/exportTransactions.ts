import Papa from 'papaparse';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { Transaction, Account } from '../types';
import { categoryLabels } from './mockTransactions';

interface ExportRow {
  Date: string;
  Type: string;
  Category: string;
  Account: string;
  Note: string;
  Amount: string;
}

function toRows(transactions: Transaction[], accounts: Account[]): ExportRow[] {
  return transactions.map((t) => ({
    Date: new Date(t.date).toLocaleDateString(),
    Type: t.type,
    Category: categoryLabels[t.category],
    Account: accounts.find((a) => a.id === t.accountId)?.name ?? 'Unknown',
    Note: t.note,
    Amount: `${t.type === 'income' ? '+' : '-'}${t.amount.toFixed(2)}`,
  }));
}

export function exportToCSV(transactions: Transaction[], accounts: Account[]) {
  const rows = toRows(transactions, accounts);
  const csv = Papa.unparse(rows);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `transactions-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

export function exportToPDF(transactions: Transaction[], accounts: Account[]) {
  const rows = toRows(transactions, accounts);
  const doc = new jsPDF();

  doc.setFontSize(16);
  doc.text('Transaction Summary', 14, 18);
  doc.setFontSize(10);
  doc.setTextColor(120);
  doc.text(`Generated ${new Date().toLocaleDateString()}`, 14, 24);

  autoTable(doc, {
    startY: 30,
    head: [['Date', 'Type', 'Category', 'Account', 'Note', 'Amount']],
    body: rows.map((r) => [r.Date, r.Type, r.Category, r.Account, r.Note, r.Amount]),
    headStyles: { fillColor: [16, 25, 46] },
    styles: { fontSize: 9 },
  });

  doc.save(`transactions-${new Date().toISOString().slice(0, 10)}.pdf`);
}
