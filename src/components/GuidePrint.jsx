const escapeHtml = (str) =>
  str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");

const GuidePrint = ({ title, sections, extraContent, children }) => {
  const handlePrint = () => {
    const sectionHTML = sections
      .map(
        (s) => `
      <div class="section">
        <h2>${escapeHtml(s.heading)}</h2>
        <p>${escapeHtml(s.content)}</p>
      </div>`
      )
      .join("");

    const html = `
      <html>
        <head>
          <title>${escapeHtml(title)} - Guide</title>
          <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body {
              font-family: 'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
              padding: 40px;
              color: #112c4e;
              -webkit-print-color-adjust: exact;
              print-color-adjust: exact;
            }
            h1 {
              color: #3b82f6;
              font-size: 24px;
              font-weight: 700;
              margin-bottom: 30px;
              padding-bottom: 12px;
              border-bottom: 2px solid #e2e8f0;
            }
            .section {
              margin-bottom: 20px;
              page-break-inside: avoid;
            }
            .section h2 {
              font-size: 15px;
              font-weight: 700;
              color: #112c4e;
              margin-bottom: 4px;
            }
            .section p {
              font-size: 12px;
              color: #1e293b;
              line-height: 1.5;
              margin: 0;
            }
            .separator {
              border: none;
              border-top: 1px solid #e2e8f0;
              margin: 16px 0;
            }
            .fees-section {
              margin-top: 16px;
            }
            .fees-section h2 {
              font-size: 15px;
              font-weight: 700;
              color: #112c4e;
              margin-bottom: 10px;
            }
            .fees-grid {
              display: grid;
              grid-template-columns: 1fr 1fr;
              gap: 12px;
            }
            .fee-item {
              margin-bottom: 4px;
            }
            .fee-label {
              font-size: 10px;
              font-weight: 700;
              color: #64748b;
              text-transform: uppercase;
              letter-spacing: 0.05em;
            }
            .fee-value {
              font-size: 11px;
              color: #1e293b;
            }
            .principal-media {
              margin-top: 8px;
              text-align: center;
            }
            .cpvc-section {
              margin-top: 16px;
            }
            .cpvc-section h2 {
              font-size: 15px;
              font-weight: 700;
              color: #112c4e;
              margin-bottom: 4px;
            }
            .cpvc-range {
              font-size: 12px;
              color: #64748b;
            }
            @media print {
              body { padding: 30px; }
              .section { break-inside: avoid; }
            }
          </style>
        </head>
        <body>
          <h1>${escapeHtml(title)}</h1>
          ${sectionHTML}
          ${extraContent || ""}
        </body>
      </html>
    `;

    const iframe = document.createElement("iframe");
    iframe.style.position = "fixed";
    iframe.style.top = "-9999px";
    iframe.style.left = "-9999px";
    iframe.style.width = "0";
    iframe.style.height = "0";
    iframe.style.border = "none";
    document.body.appendChild(iframe);

    const iframeDoc = iframe.contentWindow.document;
    iframeDoc.open();
    iframeDoc.write(html);
    iframeDoc.close();
    iframe.contentWindow.focus();

    iframe.contentWindow.onafterprint = () => {
      if (iframe.parentNode) {
        iframe.parentNode.removeChild(iframe);
      }
    };

    iframe.contentWindow.print();
  };

  return (
    <span onClick={handlePrint} style={{ display: "inline-flex", alignSelf: "center" }}>
      {children}
    </span>
  );
};

export default GuidePrint;
