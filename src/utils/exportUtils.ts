import type { ScanResult, ScanIssue } from '../components/results/ResultsPage';

/**
 * Export scan results to CSV format
 */
export async function exportToCSV(scanResult: ScanResult): Promise<void> {
  // Create CSV headers
  const headers = [
    'Severity',
    'WCAG Code',
    'WCAG Level',
    'Title',
    'Description',
    'Element',
    'CSS Selector',
    'Page',
    'Line Number',
    'Status',
    'Impact',
    'Recommendation',
  ];

  // Create CSV rows
  const rows = scanResult.issues.map((issue: ScanIssue) => [
    issue.severity,
    issue.code,
    issue.wcagLevel,
    issue.title,
    issue.description,
    issue.element,
    issue.selector,
    issue.page,
    issue.lineNumber || '',
    issue.status,
    issue.impact,
    issue.recommendation,
  ]);

  // Combine headers and rows
  const csvContent = [
    headers.join(','),
    ...rows.map(row => 
      row.map(cell => {
        // Escape quotes and wrap in quotes if contains comma, quote, or newline
        const cellStr = String(cell);
        if (cellStr.includes(',') || cellStr.includes('"') || cellStr.includes('\n')) {
          return `"${cellStr.replace(/"/g, '""')}"`;
        }
        return cellStr;
      }).join(',')
    ),
  ].join('\n');

  // Create blob and download
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  
  const filename = `scan-results-${scanResult.scanId}-${new Date().toISOString().split('T')[0]}.csv`;
  
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  
  // Clean up
  URL.revokeObjectURL(url);
  
  // Simulate async operation
  return new Promise(resolve => setTimeout(resolve, 500));
}

/**
 * Generate a PDF report (simplified HTML-to-PDF approach)
 * In production, you'd use a library like jsPDF or pdfmake
 */
export async function generatePDFReport(scanResult: ScanResult): Promise<void> {
  // Create a printable HTML document
  const printWindow = window.open('', '_blank');
  
  if (!printWindow) {
    throw new Error('Could not open print window');
  }

  const formattedDate = new Date(scanResult.timestamp).toLocaleString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>Accessibility Scan Report - ${scanResult.scanId}</title>
      <style>
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
          line-height: 1.6;
          color: #333;
          padding: 40px;
          max-width: 1200px;
          margin: 0 auto;
        }
        .header {
          border-bottom: 3px solid #0891B2;
          padding-bottom: 20px;
          margin-bottom: 30px;
        }
        .logo {
          color: #0891B2;
          font-size: 24px;
          font-weight: bold;
          margin-bottom: 10px;
        }
        h1 {
          font-size: 32px;
          color: #1e3a8a;
          margin-bottom: 10px;
        }
        .metadata {
          display: flex;
          gap: 20px;
          font-size: 14px;
          color: #666;
          flex-wrap: wrap;
        }
        .summary {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 20px;
          margin: 30px 0;
        }
        .summary-card {
          border: 1px solid #e5e7eb;
          border-radius: 8px;
          padding: 20px;
          background: #f9fafb;
        }
        .summary-card h3 {
          font-size: 14px;
          color: #6b7280;
          margin-bottom: 8px;
        }
        .summary-card .value {
          font-size: 32px;
          font-weight: bold;
          color: #1f2937;
        }
        .summary-card.score {
          background: #ecfdf5;
          border-color: #10b981;
        }
        .summary-card.critical {
          background: #fef2f2;
          border-color: #ef4444;
        }
        .summary-card.high {
          background: #fff7ed;
          border-color: #f97316;
        }
        table {
          width: 100%;
          border-collapse: collapse;
          margin: 30px 0;
          font-size: 13px;
        }
        th {
          background: #f3f4f6;
          padding: 12px;
          text-align: left;
          font-weight: 600;
          border-bottom: 2px solid #e5e7eb;
        }
        td {
          padding: 12px;
          border-bottom: 1px solid #e5e7eb;
        }
        .severity-badge {
          display: inline-block;
          padding: 4px 8px;
          border-radius: 4px;
          font-size: 11px;
          font-weight: 600;
          text-transform: uppercase;
        }
        .severity-critical {
          background: #fecaca;
          color: #991b1b;
        }
        .severity-high {
          background: #fed7aa;
          color: #9a3412;
        }
        .severity-medium {
          background: #fef08a;
          color: #854d0e;
        }
        .severity-low {
          background: #bfdbfe;
          color: #1e40af;
        }
        .footer {
          margin-top: 50px;
          padding-top: 20px;
          border-top: 1px solid #e5e7eb;
          font-size: 12px;
          color: #6b7280;
          text-align: center;
        }
        @media print {
          body {
            padding: 20px;
          }
          .no-print {
            display: none;
          }
        }
      </style>
    </head>
    <body>
      <div class="header">
        <div class="logo">🔍 Ablefield Accessibility Checker</div>
        <h1>Accessibility Scan Report</h1>
        <div class="metadata">
          <span><strong>URL:</strong> ${scanResult.url}</span>
          <span><strong>Scan ID:</strong> ${scanResult.scanId}</span>
          <span><strong>Date:</strong> ${formattedDate}</span>
        </div>
      </div>

      <div class="summary">
        <div class="summary-card score">
          <h3>Overall Score</h3>
          <div class="value">${scanResult.overallScore}/100</div>
        </div>
        <div class="summary-card critical">
          <h3>Critical Issues</h3>
          <div class="value">${scanResult.criticalIssues}</div>
        </div>
        <div class="summary-card high">
          <h3>High Priority</h3>
          <div class="value">${scanResult.highIssues}</div>
        </div>
        <div class="summary-card">
          <h3>Medium & Low</h3>
          <div class="value">${scanResult.mediumIssues + scanResult.lowIssues}</div>
        </div>
        <div class="summary-card">
          <h3>Passed Checks</h3>
          <div class="value">${scanResult.passedChecks}</div>
        </div>
      </div>

      <h2 style="margin-top: 40px; margin-bottom: 20px; color: #1e3a8a;">Issues Found</h2>
      
      <table>
        <thead>
          <tr>
            <th>Severity</th>
            <th>Code</th>
            <th>Issue</th>
            <th>Element</th>
            <th>Page</th>
          </tr>
        </thead>
        <tbody>
          ${scanResult.issues.map(issue => `
            <tr>
              <td>
                <span class="severity-badge severity-${issue.severity}">
                  ${issue.severity}
                </span>
              </td>
              <td><code>${issue.code}</code></td>
              <td>
                <strong>${issue.title}</strong><br>
                <span style="color: #6b7280; font-size: 12px;">${issue.description}</span>
              </td>
              <td><code>${issue.element}</code></td>
              <td>${issue.page}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>

      <div class="footer">
        <p>Generated by Ablefield Web Accessibility Checker</p>
        <p>This report contains ${scanResult.totalIssues} accessibility issues found during automated scanning.</p>
        <p style="margin-top: 10px;">For more information, visit www.ablefield.com</p>
      </div>

      <div class="no-print" style="text-align: center; margin-top: 30px;">
        <button onclick="window.print()" style="padding: 12px 24px; background: #0891B2; color: white; border: none; border-radius: 6px; font-size: 14px; cursor: pointer;">
          Print / Save as PDF
        </button>
        <button onclick="window.close()" style="padding: 12px 24px; background: #6b7280; color: white; border: none; border-radius: 6px; font-size: 14px; cursor: pointer; margin-left: 10px;">
          Close
        </button>
      </div>
    </body>
    </html>
  `;

  printWindow.document.write(htmlContent);
  printWindow.document.close();
  
  // Wait for content to load before triggering print
  printWindow.onload = () => {
    setTimeout(() => {
      printWindow.focus();
    }, 250);
  };

  // Simulate async operation
  return new Promise(resolve => setTimeout(resolve, 500));
}

/**
 * Generate shareable link for scan results
 */
export function generateShareableLink(scanId: string): string {
  const baseUrl = window.location.origin;
  return `${baseUrl}/results/${scanId}`;
}
