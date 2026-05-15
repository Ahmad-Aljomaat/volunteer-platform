const PDFDocument = require('pdfkit');

const generateCertificate = (
  res,
  volunteerName,
  opportunityTitle,
  organizationName,
  hours
) => {

  const doc = new PDFDocument({
    size: 'A4',
    layout: 'landscape'
  });

  // Response headers
  res.setHeader(
    'Content-Type',
    'application/pdf'
  );

  res.setHeader(
    'Content-Disposition',
    `attachment; filename=certificate.pdf`
  );

  doc.pipe(res);

  // Title
  doc
    .fontSize(30)
    .text(
      'Certificate of Participation',
      {
        align: 'center'
      }
    );

  doc.moveDown(2);

  // Volunteer name
  doc
    .fontSize(22)
    .text(
      `This certificate is proudly presented to`,
      {
        align: 'center'
      }
    );

  doc.moveDown();

  doc
    .fontSize(28)
    .text(
      volunteerName,
      {
        align: 'center'
      }
    );

  doc.moveDown(2);

  // Participation details
  doc
    .fontSize(18)
    .text(
      `For participating in "${opportunityTitle}"`,
      {
        align: 'center'
      }
    );

  doc.moveDown();

  doc
    .fontSize(18)
    .text(
      `Organized by ${organizationName}`,
      {
        align: 'center'
      }
    );

  doc.moveDown();

  doc
    .fontSize(18)
    .text(
      `Volunteer Hours: ${hours}`,
      {
        align: 'center'
      }
    );

  doc.moveDown(3);

  doc
    .fontSize(16)
    .text(
      `Issued on: ${new Date().toDateString()}`,
      {
        align: 'center'
      }
    );

  doc.end();
};

module.exports = generateCertificate;