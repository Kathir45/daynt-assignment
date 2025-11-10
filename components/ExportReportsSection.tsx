'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  FileDown, FileSpreadsheet, Award, Printer, Share2, 
  Calendar, Download, Mail, FileText, CheckCircle
} from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import html2canvas from 'html2canvas';

interface RunRecord {
  id: string;
  date: string;
  person: string;
  miles: number;
}

interface MetricsData {
  overall: {
    average: number;
    min: number;
    max: number;
    total: number;
    count: number;
  };
  perPerson: {
    person: string;
    average: number;
    min: number;
    max: number;
    total: number;
    count: number;
  }[];
}

interface ExportReportsProps {
  records: RunRecord[];
  metrics: MetricsData | null;
}

export default function ExportReportsSection({ records, metrics }: ExportReportsProps) {
  const [isExporting, setIsExporting] = useState(false);
  const [exportStatus, setExportStatus] = useState<string | null>(null);

  // Generate PDF Report with Charts
  const generatePDFReport = async () => {
    setIsExporting(true);
    setExportStatus('Generating PDF...');

    try {
      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.getWidth();
      
      // Header
      doc.setFillColor(59, 130, 246); // Blue
      doc.rect(0, 0, pageWidth, 40, 'F');
      
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(24);
      doc.setFont('helvetica', 'bold');
      doc.text('Running Dashboard Report', pageWidth / 2, 20, { align: 'center' });
      
      doc.setFontSize(12);
      doc.setFont('helvetica', 'normal');
      doc.text(`Generated on ${new Date().toLocaleDateString()}`, pageWidth / 2, 30, { align: 'center' });

      // Reset text color
      doc.setTextColor(0, 0, 0);
      
      let yPos = 50;

      // Overall Metrics Section
      if (metrics) {
        doc.setFontSize(16);
        doc.setFont('helvetica', 'bold');
        doc.text('📊 Overall Statistics', 14, yPos);
        yPos += 10;

        const overallData = [
          ['Total Runs', metrics.overall.count.toString()],
          ['Total Miles', metrics.overall.total.toFixed(2)],
          ['Average Miles/Run', metrics.overall.average.toFixed(2)],
          ['Longest Run', metrics.overall.max.toFixed(2) + ' miles'],
          ['Shortest Run', metrics.overall.min.toFixed(2) + ' miles']
        ];

        autoTable(doc, {
          startY: yPos,
          head: [['Metric', 'Value']],
          body: overallData,
          theme: 'grid',
          headStyles: { fillColor: [59, 130, 246] },
          margin: { left: 14 }
        });

        yPos = (doc as any).lastAutoTable.finalY + 15;
      }

      // Per Person Statistics
      if (metrics && metrics.perPerson.length > 0) {
        doc.setFontSize(16);
        doc.setFont('helvetica', 'bold');
        doc.text('👥 Per Person Statistics', 14, yPos);
        yPos += 10;

        const perPersonData = metrics.perPerson.map((p, idx) => [
          idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `${idx + 1}`,
          p.person,
          p.total.toFixed(2),
          p.count.toString(),
          p.average.toFixed(2),
          p.max.toFixed(2)
        ]);

        autoTable(doc, {
          startY: yPos,
          head: [['Rank', 'Runner', 'Total Miles', 'Runs', 'Avg', 'Best']],
          body: perPersonData,
          theme: 'striped',
          headStyles: { fillColor: [99, 102, 241] },
          margin: { left: 14 }
        });

        yPos = (doc as any).lastAutoTable.finalY + 15;
      }

      // Recent Activity
      if (records.length > 0) {
        if (yPos > 250) {
          doc.addPage();
          yPos = 20;
        }

        doc.setFontSize(16);
        doc.setFont('helvetica', 'bold');
        doc.text('📅 Recent Activity (Last 10 Runs)', 14, yPos);
        yPos += 10;

        const recentData = records.slice(-10).reverse().map(r => [
          new Date(r.date).toLocaleDateString(),
          r.person,
          r.miles.toFixed(2) + ' mi'
        ]);

        autoTable(doc, {
          startY: yPos,
          head: [['Date', 'Runner', 'Distance']],
          body: recentData,
          theme: 'grid',
          headStyles: { fillColor: [16, 185, 129] },
          margin: { left: 14 }
        });
      }

      // Footer
      const totalPages = doc.getNumberOfPages();
      for (let i = 1; i <= totalPages; i++) {
        doc.setPage(i);
        doc.setFontSize(10);
        doc.setTextColor(128, 128, 128);
        doc.text(
          `Page ${i} of ${totalPages}`,
          pageWidth / 2,
          doc.internal.pageSize.getHeight() - 10,
          { align: 'center' }
        );
      }

      doc.save(`running-report-${new Date().toISOString().split('T')[0]}.pdf`);
      setExportStatus('✓ PDF downloaded successfully!');
      
    } catch (error) {
      console.error('PDF generation error:', error);
      setExportStatus('✗ Failed to generate PDF');
    } finally {
      setIsExporting(false);
      setTimeout(() => setExportStatus(null), 3000);
    }
  };

  // Generate Excel Report with Multiple Sheets
  const generateExcelReport = async () => {
    setIsExporting(true);
    setExportStatus('Generating Excel...');

    try {
      const wb = XLSX.utils.book_new();

      // Sheet 1: All Records
      const recordsData = records.map(r => ({
        Date: new Date(r.date).toLocaleDateString(),
        Runner: r.person,
        Miles: r.miles
      }));
      const ws1 = XLSX.utils.json_to_sheet(recordsData);
      XLSX.utils.book_append_sheet(wb, ws1, 'All Runs');

      // Sheet 2: Overall Summary
      if (metrics) {
        const summaryData = [
          { Metric: 'Total Runs', Value: metrics.overall.count },
          { Metric: 'Total Miles', Value: metrics.overall.total.toFixed(2) },
          { Metric: 'Average Miles/Run', Value: metrics.overall.average.toFixed(2) },
          { Metric: 'Longest Run', Value: metrics.overall.max.toFixed(2) },
          { Metric: 'Shortest Run', Value: metrics.overall.min.toFixed(2) }
        ];
        const ws2 = XLSX.utils.json_to_sheet(summaryData);
        XLSX.utils.book_append_sheet(wb, ws2, 'Summary');
      }

      // Sheet 3: Per Person Statistics
      if (metrics && metrics.perPerson.length > 0) {
        const perPersonData = metrics.perPerson.map((p, idx) => ({
          Rank: idx + 1,
          Runner: p.person,
          'Total Miles': p.total.toFixed(2),
          'Total Runs': p.count,
          'Average Miles': p.average.toFixed(2),
          'Best Run': p.max.toFixed(2),
          'Worst Run': p.min.toFixed(2)
        }));
        const ws3 = XLSX.utils.json_to_sheet(perPersonData);
        XLSX.utils.book_append_sheet(wb, ws3, 'Per Person');
      }

      // Sheet 4: Monthly Summary
      const monthlyData = records.reduce((acc, r) => {
        const month = new Date(r.date).toLocaleDateString('en-US', { year: 'numeric', month: 'long' });
        if (!acc[month]) {
          acc[month] = { month, runs: 0, miles: 0 };
        }
        acc[month].runs++;
        acc[month].miles += r.miles;
        return acc;
      }, {} as Record<string, { month: string; runs: number; miles: number }>);

      const monthlyArray = Object.values(monthlyData).map(m => ({
        Month: m.month,
        Runs: m.runs,
        'Total Miles': m.miles.toFixed(2),
        'Average Miles': (m.miles / m.runs).toFixed(2)
      }));

      if (monthlyArray.length > 0) {
        const ws4 = XLSX.utils.json_to_sheet(monthlyArray);
        XLSX.utils.book_append_sheet(wb, ws4, 'Monthly');
      }

      XLSX.writeFile(wb, `running-data-${new Date().toISOString().split('T')[0]}.xlsx`);
      setExportStatus('✓ Excel downloaded successfully!');
      
    } catch (error) {
      console.error('Excel generation error:', error);
      setExportStatus('✗ Failed to generate Excel');
    } finally {
      setIsExporting(false);
      setTimeout(() => setExportStatus(null), 3000);
    }
  };

  // Generate Runner Certificate
  const generateCertificate = async () => {
    setIsExporting(true);
    setExportStatus('Creating certificate...');

    try {
      if (!metrics || metrics.perPerson.length === 0) {
        setExportStatus('✗ No data available for certificate');
        setIsExporting(false);
        return;
      }

      const topRunner = metrics.perPerson[0];
      const doc = new jsPDF('landscape');
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();

      // Border
      doc.setLineWidth(2);
      doc.setDrawColor(212, 175, 55); // Gold
      doc.rect(10, 10, pageWidth - 20, pageHeight - 20);
      
      doc.setLineWidth(1);
      doc.rect(15, 15, pageWidth - 30, pageHeight - 30);

      // Title
      doc.setFontSize(40);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(59, 130, 246);
      doc.text('CERTIFICATE OF ACHIEVEMENT', pageWidth / 2, 50, { align: 'center' });

      // Decorative line
      doc.setLineWidth(0.5);
      doc.setDrawColor(59, 130, 246);
      doc.line(60, 60, pageWidth - 60, 60);

      // Body text
      doc.setFontSize(16);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(0, 0, 0);
      doc.text('This certifies that', pageWidth / 2, 85, { align: 'center' });

      doc.setFontSize(32);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(212, 175, 55);
      doc.text(topRunner.person, pageWidth / 2, 105, { align: 'center' });

      doc.setFontSize(16);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(0, 0, 0);
      doc.text('has successfully completed', pageWidth / 2, 125, { align: 'center' });

      doc.setFontSize(28);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(16, 185, 129);
      doc.text(`${topRunner.total.toFixed(1)} MILES`, pageWidth / 2, 145, { align: 'center' });

      doc.setFontSize(14);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(0, 0, 0);
      doc.text(`across ${topRunner.count} runs with an average of ${topRunner.average.toFixed(1)} miles per run`, pageWidth / 2, 160, { align: 'center' });

      // Award details
      doc.setFontSize(12);
      doc.text(`Best Run: ${topRunner.max.toFixed(1)} miles`, pageWidth / 2, 175, { align: 'center' });

      // Date and signature
      doc.setFontSize(12);
      doc.text(`Awarded on ${new Date().toLocaleDateString()}`, 40, pageHeight - 30);
      
      doc.setLineWidth(0.5);
      doc.line(pageWidth - 120, pageHeight - 35, pageWidth - 40, pageHeight - 35);
      doc.text('Running Dashboard Authority', pageWidth - 80, pageHeight - 25, { align: 'center' });

      doc.save(`${topRunner.person}-running-certificate.pdf`);
      setExportStatus('✓ Certificate downloaded!');
      
    } catch (error) {
      console.error('Certificate generation error:', error);
      setExportStatus('✗ Failed to generate certificate');
    } finally {
      setIsExporting(false);
      setTimeout(() => setExportStatus(null), 3000);
    }
  };

  // Export as CSV
  const exportCSV = () => {
    setIsExporting(true);
    setExportStatus('Exporting CSV...');

    try {
      const csvContent = [
        ['Date', 'Runner', 'Miles'].join(','),
        ...records.map(r => [
          new Date(r.date).toLocaleDateString(),
          r.person,
          r.miles
        ].join(','))
      ].join('\n');

      const blob = new Blob([csvContent], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `running-data-${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
      window.URL.revokeObjectURL(url);

      setExportStatus('✓ CSV downloaded!');
    } catch (error) {
      console.error('CSV export error:', error);
      setExportStatus('✗ Failed to export CSV');
    } finally {
      setIsExporting(false);
      setTimeout(() => setExportStatus(null), 3000);
    }
  };

  // Print current view
  const printReport = () => {
    window.print();
  };

  return (
    <Card className="relative overflow-hidden group shadow-lg hover:shadow-xl transition-all duration-300 animate-slide-up">
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 via-purple-500/10 to-pink-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></div>
      
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
            <FileDown className="w-5 h-5 text-white" />
          </div>
          <CardTitle className="text-xl bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
            Export & Reports
          </CardTitle>
        </div>
        {exportStatus && (
          <Badge 
            variant={exportStatus.includes('✓') ? 'default' : 'destructive'}
            className="animate-fade-in"
          >
            {exportStatus}
          </Badge>
        )}
      </CardHeader>

      <CardContent className="relative space-y-4">
        {/* Professional Reports */}
        <div>
          <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
            <FileText className="w-4 h-4 text-indigo-600" />
            Professional Reports
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <Button
              onClick={generatePDFReport}
              disabled={isExporting || records.length === 0}
              className="bg-gradient-to-r from-red-600 to-pink-600 hover:from-red-700 hover:to-pink-700 h-auto py-4"
            >
              <div className="flex flex-col items-center gap-2 w-full">
                <FileText className="w-6 h-6" />
                <div className="text-center">
                  <p className="font-semibold">PDF Report</p>
                  <p className="text-xs opacity-90">Complete analytics with charts</p>
                </div>
              </div>
            </Button>

            <Button
              onClick={generateExcelReport}
              disabled={isExporting || records.length === 0}
              className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 h-auto py-4"
            >
              <div className="flex flex-col items-center gap-2 w-full">
                <FileSpreadsheet className="w-6 h-6" />
                <div className="text-center">
                  <p className="font-semibold">Excel Export</p>
                  <p className="text-xs opacity-90">Multi-sheet workbook</p>
                </div>
              </div>
            </Button>
          </div>
        </div>

        {/* Quick Exports */}
        <div>
          <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
            <Download className="w-4 h-4 text-purple-600" />
            Quick Exports
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            <Button
              onClick={exportCSV}
              disabled={isExporting || records.length === 0}
              variant="outline"
              size="sm"
              className="h-auto py-3"
            >
              <div className="flex flex-col items-center gap-1">
                <FileDown className="w-5 h-5" />
                <span className="text-xs">CSV</span>
              </div>
            </Button>

            <Button
              onClick={printReport}
              disabled={records.length === 0}
              variant="outline"
              size="sm"
              className="h-auto py-3"
            >
              <div className="flex flex-col items-center gap-1">
                <Printer className="w-5 h-5" />
                <span className="text-xs">Print</span>
              </div>
            </Button>

            <Button
              onClick={() => {
                if (navigator.share) {
                  navigator.share({
                    title: 'Running Dashboard',
                    text: `Check out my running stats: ${metrics?.overall.total.toFixed(1)} miles across ${metrics?.overall.count} runs!`,
                  });
                }
              }}
              disabled={!navigator.share || !metrics}
              variant="outline"
              size="sm"
              className="h-auto py-3"
            >
              <div className="flex flex-col items-center gap-1">
                <Share2 className="w-5 h-5" />
                <span className="text-xs">Share</span>
              </div>
            </Button>
          </div>
        </div>

        {/* Certificates */}
        <div>
          <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
            <Award className="w-4 h-4 text-yellow-600" />
            Achievement Certificates
          </h3>
          <Button
            onClick={generateCertificate}
            disabled={isExporting || !metrics || metrics.perPerson.length === 0}
            className="w-full bg-gradient-to-r from-yellow-600 to-orange-600 hover:from-yellow-700 hover:to-orange-700 h-auto py-4"
          >
            <div className="flex items-center gap-3">
              <Award className="w-6 h-6" />
              <div className="text-left">
                <p className="font-semibold">Generate Certificate</p>
                <p className="text-xs opacity-90">
                  {metrics && metrics.perPerson.length > 0 
                    ? `For top runner: ${metrics.perPerson[0].person}`
                    : 'No data available'}
                </p>
              </div>
            </div>
          </Button>
        </div>

        {/* Info */}
        <div className="pt-4 border-t">
          <p className="text-xs text-muted-foreground text-center">
            📊 {records.length} runs • {metrics?.overall.total.toFixed(1) || 0} miles • {metrics?.perPerson.length || 0} runners
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
