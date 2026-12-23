import React, { useState } from 'react';
import type { Bill, BusinessSettings } from '../types';
import { formatCurrency, formatDateTime } from '../storage';

interface ThermalReceiptCardProps {
  bill: Bill;
  settings: BusinessSettings;
}

export const ThermalReceiptCard: React.FC<ThermalReceiptCardProps> = ({
  bill,
  settings,
}) => {
  return (
    <div
      id="thermal-receipt-print-area"
      className="receipt-print"
      style={{
        width: settings.thermal80mm ? '302px' : '100%',
        maxWidth: '100%',
        margin: '0 auto',
        backgroundColor: '#FFFFFF',
        color: '#18181B',
        padding: '18px 16px',
        borderRadius: '10px',
        border: '1px dashed #CBD5E1',
        fontFamily: "'Inter', system-ui, sans-serif",
        boxSizing: 'border-box',
      }}
    >
      <div style={{ textAlign: 'center', marginBottom: '12px' }}>
        {settings.showLogoOnReceipt && settings.logoDataUrl && (
          <img
            src={settings.logoDataUrl}
            alt={settings.businessName}
            style={{
              width: '52px',
              height: '52px',
              objectFit: 'contain',
              margin: '0 auto 8px',
              display: 'block',
              borderRadius: '6px',
            }}
          />
        )}
        <div
          className="font-heading"
          style={{
            fontSize: '18px',
            fontWeight: 800,
            color: '#18181B',
            lineHeight: 1.25,
          }}
        >
          {settings.businessName || 'KadaiFlow Kitchen'}
        </div>
        {settings.address && (
          <div
            style={{
              fontSize: '12px',
              color: '#52525B',
              marginTop: '4px',
              lineHeight: 1.4,
            }}
          >
            {settings.address}
          </div>
        )}
        {settings.phone && (
          <div
            className="tabular-nums"
            style={{ fontSize: '12px', color: '#52525B', marginTop: '2px' }}
          >
            Ph: {settings.phone}
          </div>
        )}
      </div>

      <div
        style={{
          borderTop: '1px dashed #A1A1AA',
          borderBottom: '1px dashed #A1A1AA',
          padding: '8px 0',
          marginBottom: '10px',
          fontSize: '12px',
          display: 'flex',
          flexDirection: 'column',
          gap: '3px',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span style={{ color: '#52525B' }}>Bill No:</span>
          <strong className="tabular-nums">{bill.billNumber}</strong>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span style={{ color: '#52525B' }}>Date:</span>
          <span className="tabular-nums">{formatDateTime(bill.createdAt)}</span>
        </div>
        {bill.customerName && (
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: '#52525B' }}>Customer:</span>
            <span>
              {bill.customerName}
              {bill.customerPhone ? ` (${bill.customerPhone})` : ''}
            </span>
          </div>
        )}
      </div>

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          fontSize: '12px',
          fontWeight: 700,
          color: '#18181B',
          paddingBottom: '6px',
          borderBottom: '1px solid #E4E4E7',
        }}
      >
        <span>Item</span>
        <span>Amount</span>
      </div>

      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '8px',
          padding: '8px 0',
          borderBottom: '1px dashed #A1A1AA',
        }}
      >
        {bill.items.map((item) => (
          <div
            key={item.productId}
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              gap: '8px',
              fontSize: '13px',
            }}
          >
            <div style={{ minWidth: 0 }}>
              <div style={{ fontWeight: 600, color: '#18181B' }}>
                {item.name}
              </div>
              <div
                className="tabular-nums"
                style={{ fontSize: '12px', color: '#52525B' }}
              >
                {item.qty} x {formatCurrency(item.unitPrice)}
              </div>
            </div>
            <div
              className="tabular-nums"
              style={{ fontWeight: 700, whiteSpace: 'nowrap' }}
            >
              {formatCurrency(item.lineTotal)}
            </div>
          </div>
        ))}
      </div>

      <div
        style={{
          padding: '10px 0',
          display: 'flex',
          flexDirection: 'column',
          gap: '4px',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: '13px',
            color: '#52525B',
          }}
        >
          <span>Subtotal</span>
          <span className="tabular-nums">{formatCurrency(bill.subtotal)}</span>
        </div>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: '18px',
            fontWeight: 800,
            color: '#18181B',
            marginTop: '4px',
          }}
        >
          <span>Grand Total</span>
          <span className="tabular-nums">
            {formatCurrency(bill.grandTotal)}
          </span>
        </div>
      </div>

      {settings.receiptFooter && (
        <div
          style={{
            textAlign: 'center',
            fontSize: '12px',
            color: '#52525B',
            borderTop: '1px dashed #A1A1AA',
            paddingTop: '10px',
            marginTop: '4px',
          }}
        >
          {settings.receiptFooter}
        </div>
      )}
    </div>
  );
};

interface ReceiptPreviewModalProps {
  bill: Bill | null;
  settings: BusinessSettings;
  onClose: () => void;
  title?: string;
}

export const ReceiptPreviewModal: React.FC<ReceiptPreviewModalProps> = ({
  bill,
  settings,
  onClose,
  title = '80mm Thermal Receipt Preview',
}) => {
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  if (!bill) return null;

  const handlePrint = () => {
    const area = document.getElementById('thermal-receipt-print-area');
    if (!area) {
      window.print();
      return;
    }

    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    iframe.setAttribute('aria-hidden', 'true');
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow?.document;
    if (!doc || !iframe.contentWindow) {
      document.body.removeChild(iframe);
      window.print();
      return;
    }

    const paperWidth = settings.thermal80mm ? '80mm' : '100%';
    doc.open();
    doc.write(`<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <title>${bill.billNumber}</title>
    <style>
      @page {
        size: ${paperWidth} auto;
        margin: 0;
      }
      html, body {
        margin: 0;
        padding: 0;
        width: ${paperWidth};
        background: #ffffff;
        color: #18181b;
        font-family: 'Inter', system-ui, -apple-system, sans-serif;
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
      }
      .print-center-wrap {
        width: 100%;
        display: flex;
        justify-content: center;
        align-items: flex-start;
        padding: 0;
        margin: 0;
      }
      #thermal-receipt-print-area {
        width: 76mm !important;
        max-width: 76mm !important;
        margin: 0 auto !important;
        padding: 4mm 2mm !important;
        border: none !important;
        border-radius: 0 !important;
        box-shadow: none !important;
        break-inside: avoid;
        page-break-inside: avoid;
      }
      img {
        max-width: 56px;
        height: auto;
        display: block;
        margin: 0 auto 6px;
      }
    </style>
  </head>
  <body>
    <div class="print-center-wrap">${area.outerHTML}</div>
  </body>
</html>`);
    doc.close();

    const triggerPrint = () => {
      try {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
      } finally {
        setTimeout(() => {
          if (iframe.parentNode) {
            iframe.parentNode.removeChild(iframe);
          }
        }, 1200);
      }
    };

    const imgs = Array.from(doc.images || []);
    if (imgs.length === 0) {
      setTimeout(triggerPrint, 80);
    } else {
      let loaded = 0;
      const done = () => {
        loaded += 1;
        if (loaded >= imgs.length) triggerPrint();
      };
      imgs.forEach((img) => {
        if (img.complete) done();
        else {
          img.addEventListener('load', done, { once: true });
          img.addEventListener('error', done, { once: true });
        }
      });
      setTimeout(triggerPrint, 800);
    }
  };

  const handleDownloadPdf = async () => {
    if (downloadingPdf) return;
    setDownloadingPdf(true);
    try {
      const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
        import('html2canvas'),
        import('jspdf'),
      ]);
      const target = document.getElementById('thermal-receipt-print-area');
      if (!target) {
        handlePrint();
        return;
      }

      const canvas = await html2canvas(target, {
        scale: 2,
        backgroundColor: '#ffffff',
        useCORS: true,
      });

      const imgData = canvas.toDataURL('image/png');
      const pdfWidthMm = settings.thermal80mm ? 80 : 210;
      const pdfHeightMm = Math.max(
        80,
        (canvas.height * pdfWidthMm) / canvas.width
      );

      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: [pdfWidthMm, pdfHeightMm],
      });

      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidthMm, pdfHeightMm);
      pdf.save(`${bill.billNumber || 'receipt'}.pdf`);
    } catch {
      handlePrint();
    } finally {
      setDownloadingPdf(false);
    }
  };

  return (
    <div
      className="receipt-modal-backdrop"
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: '#F4F4F5',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
        zIndex: 1000,
      }}
    >
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '14px',
          width: '100%',
          maxWidth: '420px',
          maxHeight: '90dvh',
          overflowY: 'auto',
          padding: '20px',
          boxShadow: '0 20px 40px rgba(0, 0, 0, 0.12)',
          border: '1px solid #E4E4E7',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="no-print"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '14px',
          }}
        >
          <h3
            className="font-heading"
            style={{
              margin: 0,
              fontSize: '18px',
              fontWeight: 700,
              color: '#18181B',
            }}
          >
            {title}
          </h3>
          <button
            type="button"
            onClick={onClose}
            style={{
              backgroundColor: '#F4F4F5',
              color: '#18181B',
              border: 'none',
              borderRadius: '8px',
              padding: '6px 12px',
              fontSize: '14px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Close
          </button>
        </div>

        <ThermalReceiptCard bill={bill} settings={settings} />

        <div
          className="no-print"
          style={{
            display: 'flex',
            gap: '10px',
            marginTop: '16px',
          }}
        >
          <button
            type="button"
            onClick={handlePrint}
            style={{
              flex: 1,
              backgroundColor: '#10B981',
              color: '#FFFFFF',
              border: 'none',
              borderRadius: '10px',
              padding: '12px 16px',
              fontSize: '15px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Print
          </button>
          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={downloadingPdf}
            style={{
              flex: 1,
              backgroundColor: '#18181B',
              color: '#FFFFFF',
              border: 'none',
              borderRadius: '10px',
              padding: '12px 16px',
              fontSize: '15px',
              fontWeight: 600,
              cursor: downloadingPdf ? 'wait' : 'pointer',
              opacity: downloadingPdf ? 0.7 : 1,
            }}
          >
            {downloadingPdf ? 'Saving PDF...' : 'Download PDF'}
          </button>
        </div>
      </div>
    </div>
  );
};
