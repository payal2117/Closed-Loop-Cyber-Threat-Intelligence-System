import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export const generateReport = (stats) => {
  const doc = new jsPDF();

  // brand color
  const cyberBlue = '#0ea5e9';
  const darkBg = '#0f172a';

  // Header Background
  doc.setFillColor(15, 23, 42); // cyber-900
  doc.rect(0, 0, 210, 40, 'F');

  // Title
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.text('SENTINEL.AI THREAT REPORT', 14, 25);

  // Timestamp
  doc.setFontSize(10);
  doc.setTextColor(34, 211, 238); // cyber-accent
  doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 35);

  // Summary Section
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(14);
  doc.text('Executive Summary', 14, 50);

  doc.setFontSize(11);
  doc.setTextColor(100);
  doc.text(`Total Interceptions: ${stats.total_attacks_captured}`, 14, 60);
  doc.text(`Active Sessions: 12`, 14, 66);
  doc.text(`System Health: 98%`, 14, 72);

  // Table
  const tableColumn = ["ID", "Timestamp", "Source IP", "Location", "Destination Port"];
  const tableRows = [];

  stats.recent_logs.forEach(log => {
    const logData = [
      log.eventid,
      new Date(log.ingested_at).toLocaleTimeString(),
      log.src_ip,
      log.geo ? log.geo.country : 'Unknown',
      log.dest_port || '22'
    ];
    tableRows.push(logData);
  });

  autoTable(doc, {
    head: [tableColumn],
    body: tableRows,
    startY: 80,
    theme: 'grid',
    headStyles: { fillColor: [15, 23, 42], textColor: [34, 211, 238] },
    alternateRowStyles: { fillColor: [240, 249, 255] },
  });

  // Footer
  const pageCount = doc.internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(10);
    doc.setTextColor(150);
    doc.text('CONFIDENTIAL - SENTINEL.AI GENERATED REPORT', 14, 285);
    doc.text(`Page ${i} of ${pageCount}`, 190, 285, { align: 'right' });
  }

  doc.save(`sentinel_report_${new Date().toISOString().slice(0,10)}.pdf`);
};
