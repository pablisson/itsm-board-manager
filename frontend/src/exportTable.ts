/** Exportação de tabelas: CSV (separador ";" e BOM, para o Excel em português) e XLSX. */
export type Cell = string | number | null | undefined

function download(blob: Blob, name: string) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 0)
}

export function exportCsv(name: string, head: string[], rows: Cell[][]) {
  const esc = (s: Cell) => `"${String(s ?? '').replace(/"/g, '""')}"`
  const lines = [head, ...rows].map(r => r.map(esc).join(';'))
  download(new Blob(['﻿' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' }), `${name}.csv`)
}

/** A biblioteca só é carregada na hora de exportar. */
export async function exportXlsx(name: string, sheet: string, head: string[], rows: Cell[][]) {
  const XLSX = await import('xlsx')
  const ws = XLSX.utils.aoa_to_sheet([head, ...rows.map(r => r.map(c => c ?? ''))])
  ws['!cols'] = head.map((h, i) => ({ wch: Math.min(60, Math.max(h.length, ...rows.map(r => String(r[i] ?? '').length)) + 2) }))
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, sheet.replace(/[:\\/?*[\]]/g, '-').slice(0, 31) || 'Planilha')
  XLSX.writeFile(wb, `${name}.xlsx`)
}
