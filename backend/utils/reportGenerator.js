const PDFDocument = require('pdfkit');

const generatePDFReport = (reportData, res) => {
  const doc = new PDFDocument({ margin: 50 });

  // Stream output directly to express response
  doc.pipe(res);

  // Header Title
  doc.rect(0, 0, 612, 100).fill('#0f172a'); // Slate 900 Background for header
  
  doc.fillColor('#38bdf8') // Light blue
     .fontSize(24)
     .font('Helvetica-Bold')
     .text('MEDISCAN AI', 50, 30);

  doc.fillColor('#ffffff')
     .fontSize(10)
     .font('Helvetica')
     .text('AI-Powered Healthcare Diagnostic Portal & Consultation Assistant', 50, 60);

  // Spacing
  doc.y = 130;

  // Metadata Section
  doc.fillColor('#1e293b').fontSize(14).font('Helvetica-Bold').text('PATIENT DIAGNOSTIC REPORT', 50, doc.y);
  doc.moveDown(0.5);

  doc.strokeColor('#e2e8f0').lineWidth(1).moveTo(50, doc.y).lineTo(562, doc.y).stroke();
  doc.moveDown(0.8);

  const startY = doc.y;
  doc.fillColor('#64748b').fontSize(10).font('Helvetica-Bold').text('Patient Name:', 50, startY);
  doc.fillColor('#0f172a').font('Helvetica').text(reportData.patientName, 130, startY);

  doc.fillColor('#64748b').font('Helvetica-Bold').text('Age / Gender:', 300, startY);
  doc.fillColor('#0f172a').font('Helvetica').text(`${reportData.age} Years / ${reportData.gender}`, 380, startY);

  const nextY = startY + 20;
  doc.fillColor('#64748b').font('Helvetica-Bold').text('Date Generated:', 50, nextY);
  doc.fillColor('#0f172a').font('Helvetica').text(new Date(reportData.createdAt).toLocaleDateString() + ' ' + new Date(reportData.createdAt).toLocaleTimeString(), 130, nextY);

  doc.fillColor('#64748b').font('Helvetica-Bold').text('Duration:', 300, nextY);
  doc.fillColor('#0f172a').font('Helvetica').text(`${reportData.duration} Days`, 380, nextY);

  doc.moveDown(2);
  doc.strokeColor('#e2e8f0').lineWidth(1).moveTo(50, doc.y).lineTo(562, doc.y).stroke();
  doc.moveDown(1);

  // Symptoms & Focus Area
  doc.fillColor('#0f172a').fontSize(12).font('Helvetica-Bold').text('SYMPTOMS ENTERED');
  doc.moveDown(0.4);
  doc.fillColor('#334155').fontSize(10).font('Helvetica').text(`Focus Body Region: ${reportData.bodyPart}`);
  doc.text(`Symptoms Reported: ${reportData.symptoms.join(', ')}`);
  
  doc.moveDown(1.5);

  // AI Diagnostic Results
  doc.fillColor('#0f172a').fontSize(12).font('Helvetica-Bold').text('AI DIAGNOSTIC PROJECTIONS');
  doc.moveDown(0.5);

  // Draw table for diagnoses
  let tableY = doc.y;
  doc.rect(50, tableY, 512, 22).fill('#f1f5f9');
  
  doc.fillColor('#475569').fontSize(9).font('Helvetica-Bold');
  doc.text('Possible Condition', 60, tableY + 7);
  doc.text('Probability', 200, tableY + 7);
  doc.text('Severity', 300, tableY + 7);
  doc.text('Recommended Specialist', 400, tableY + 7);

  let currentY = tableY + 22;

  reportData.diagnoses.forEach((diag) => {
    // Check if new page is needed
    if (currentY > 680) {
      doc.addPage();
      currentY = 50;
    }

    doc.strokeColor('#f1f5f9').lineWidth(1).moveTo(50, currentY).lineTo(562, currentY).stroke();

    doc.fillColor('#0f172a').fontSize(9).font('Helvetica-Bold').text(diag.disease, 60, currentY + 7);
    doc.fillColor('#0284c7').text(`${diag.probability}%`, 200, currentY + 7);
    
    // Severity coloring
    const sevColor = diag.severity === 'Critical' || diag.severity === 'High' ? '#ef4444' : (diag.severity === 'Medium' ? '#eab308' : '#22c55e');
    doc.fillColor(sevColor).text(diag.severity, 300, currentY + 7);
    
    doc.fillColor('#334155').font('Helvetica').text(diag.specialist, 400, currentY + 7);

    currentY += 24;
  });

  doc.moveDown(2);
  doc.y = currentY + 15;

  // Precautions & Actions
  doc.fillColor('#0f172a').fontSize(12).font('Helvetica-Bold').text('SUGGESTED ACTION PLAN & PRECAUTIONS');
  doc.moveDown(0.5);

  const topDiagnosis = reportData.diagnoses[0];
  if (topDiagnosis && topDiagnosis.precautions) {
    topDiagnosis.precautions.forEach((prec) => {
      doc.fillColor('#475569').fontSize(9.5).font('Helvetica').text(`•  ${prec}`, { indent: 10 });
      doc.moveDown(0.2);
    });
  }

  doc.moveDown(1.5);

  // Recommendations
  if (reportData.recommendations && reportData.recommendations.length > 0) {
    doc.fillColor('#0f172a').fontSize(12).font('Helvetica-Bold').text('SYSTEM CLINICAL ADVICE');
    doc.moveDown(0.5);
    reportData.recommendations.forEach((rec) => {
      // Draw alert box if emergency
      if (reportData.isEmergency) {
        doc.rect(50, doc.y, 512, 35).fill('#fee2e2');
        doc.fillColor('#ef4444').fontSize(9).font('Helvetica-Bold').text(rec, 60, doc.y + 12, { width: 490 });
        doc.moveDown(1.5);
      } else {
        doc.fillColor('#0f172a').fontSize(9.5).font('Helvetica').text(rec);
        doc.moveDown(0.4);
      }
    });
  }

  doc.moveDown(2.5);
  doc.strokeColor('#cbd5e1').lineWidth(0.5).moveTo(50, doc.y).lineTo(562, doc.y).stroke();
  doc.moveDown(1);

  // Footer Disclaimer
  doc.fillColor('#94a3b8').fontSize(7.5).font('Helvetica-Oblique').text(
    'Disclaimer: MediScan AI is an artificial intelligence diagnostic reference assistant. It does not constitute formal professional medical diagnosis or clinical prescription. For any urgent, life-threatening, or persistent symptoms, seek treatment from qualified emergency responders or medical practitioners immediately.',
    50, doc.y, { align: 'center', width: 512 }
  );

  doc.end();
};

module.exports = { generatePDFReport };
