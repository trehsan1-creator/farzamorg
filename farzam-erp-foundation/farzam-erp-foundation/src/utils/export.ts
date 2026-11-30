/**
 * CSV (UTF-8 BOM for Persian Excel) & Excel SpreadsheetML (.xls / Excel-compatible XML) exporter.
 * Zero external dependencies and 100% CSP-safe.
 */

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function exportRowsToCsv(
  headers: string[],
  rows: (string | number | null | undefined)[][],
  filename: string
): void {
  const lines = [headers, ...rows].map((row) =>
    row
      .map((cell) => {
        const text = cell === null || cell === undefined ? '' : String(cell);
        // Prevent CSV formula injection (=, +, -, @)
        const safe = /^[=+\-@]/.test(text) ? `'${text}` : text;
        return `"${safe.replace(/"/g, '""')}"`;
      })
      .join(',')
  );
  const blob = new Blob(['\ufeff' + lines.join('\r\n')], {
    type: 'text/csv;charset=utf-8',
  });
  triggerDownload(blob, filename.endsWith('.csv') ? filename : `${filename}.csv`);
}

/**
 * Generates an RTL-aware Excel workbook (SpreadsheetML XML) that opens cleanly in Microsoft Excel
 * and LibreOffice Calc with Persian UTF-8 support, styled header row, and right-to-left sheet view.
 */
export function exportRowsToExcel(
  sheetName: string,
  headers: string[],
  rows: (string | number | null | undefined)[][],
  filename: string
): void {
  const safeSheet = escapeXml(sheetName.slice(0, 31));
  const headerXml = headers
    .map(
      (h) =>
        `<Cell ss:StyleID="Header"><Data ss:Type="String">${escapeXml(h)}</Data></Cell>`
    )
    .join('');

  const bodyXml = rows
    .map((row) => {
      const cells = row
        .map((cell) => {
          if (typeof cell === 'number' && Number.isFinite(cell)) {
            return `<Cell ss:StyleID="Num"><Data ss:Type="Number">${cell}</Data></Cell>`;
          }
          const str = cell === null || cell === undefined ? '' : String(cell);
          const safe = /^[=+\-@]/.test(str) ? `'${str}` : str;
          return `<Cell><Data ss:Type="String">${escapeXml(safe)}</Data></Cell>`;
        })
        .join('');
      return `<Row>${cells}</Row>`;
    })
    .join('');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
  xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"
  xmlns:x="urn:schemas-microsoft-com:office:excel">
  <Styles>
    <Style ss:ID="Default"><Font ss:FontName="Tahoma" ss:Size="10"/></Style>
    <Style ss:ID="Header">
      <Font ss:FontName="Tahoma" ss:Size="10" ss:Bold="1" ss:Color="#FFFFFF"/>
      <Interior ss:Color="#102333" ss:Pattern="Solid"/>
    </Style>
    <Style ss:ID="Num"><NumberFormat ss:Format="#,##0"/></Style>
  </Styles>
  <Worksheet ss:Name="${safeSheet}" ss:RightToLeft="1">
    <Table>
      <Row>${headerXml}</Row>
      ${bodyXml}
    </Table>
    <WorksheetOptions xmlns="urn:schemas-microsoft-com:office:excel">
      <DisplayRightToLeft/>
    </WorksheetOptions>
  </Worksheet>
</Workbook>`;

  const blob = new Blob([xml], {
    type: 'application/vnd.ms-excel;charset=utf-8',
  });
  triggerDownload(blob, filename.endsWith('.xls') ? filename : `${filename}.xls`);
}
