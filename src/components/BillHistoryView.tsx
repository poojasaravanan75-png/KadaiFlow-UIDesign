import React, { useMemo, useState } from 'react';
import { LABELS } from '../types';
import type { Bill, Language } from '../types';
import { formatCurrency, formatDateTime } from '../storage';

interface BillHistoryViewProps {
  bills: Bill[];
  language: Language;
  isDark: boolean;
  isMobile: boolean;
  onReprintBill: (bill: Bill) => void;
  onDownloadPdf: (bill: Bill) => void;
}

export const BillHistoryView: React.FC<BillHistoryViewProps> = ({
  bills,
  language,
  isDark,
  isMobile,
  onReprintBill,
  onDownloadPdf,
}) => {
  const t = LABELS[language];
  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [selectedBill, setSelectedBill] = useState<Bill | null>(null);

  const filteredBills = useMemo(() => {
    const q = search.trim().toLowerCase();
    return bills.filter((bill) => {
      const matchesDate =
        !dateFilter || bill.createdAt.slice(0, 10) === dateFilter;
      const matchesSearch =
        !q ||
        bill.billNumber.toLowerCase().includes(q) ||
        (bill.customerName && bill.customerName.toLowerCase().includes(q)) ||
        bill.items.some((item) => item.name.toLowerCase().includes(q));
      return matchesDate && matchesSearch;
    });
  }, [bills, search, dateFilter]);

  const cardBg = isDark ? '#27272A' : '#FFFFFF';
  const subtleBg = isDark ? '#18181B' : '#F4F4F5';
  const border = isDark ? '#3F3F46' : '#E4E4E7';
  const textPrimary = isDark ? '#FAFAFA' : '#18181B';
  const textMuted = isDark ? '#A1A1AA' : '#52525B';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div>
        <h1
          className="font-heading"
          style={{
            margin: 0,
            fontSize: isMobile ? '20px' : '24px',
            fontWeight: 700,
            color: textPrimary,
          }}
        >
          {t.billHistory}
        </h1>
        <p style={{ margin: '4px 0 0', fontSize: '14px', color: textMuted }}>
          Search, inspect, reprint, or download saved bills.
        </p>
      </div>

      {/* Search & Date Filter */}
      <div
        style={{
          display: 'flex',
          gap: '10px',
          flexWrap: 'wrap',
        }}
      >
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by bill number, product, or customer..."
          aria-label="Search bills"
          style={{
            flex: '1 1 240px',
            padding: '11px 14px',
            borderRadius: '10px',
            border: `1px solid ${border}`,
            backgroundColor: cardBg,
            color: textPrimary,
            fontSize: isMobile ? '14px' : '16px',
          }}
        />
        <input
          type="date"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          aria-label="Filter by date"
          style={{
            padding: '11px 14px',
            borderRadius: '10px',
            border: `1px solid ${border}`,
            backgroundColor: cardBg,
            color: textPrimary,
            fontSize: '14px',
          }}
        />
        {dateFilter && (
          <button
            type="button"
            onClick={() => setDateFilter('')}
            style={{
              backgroundColor: subtleBg,
              color: textPrimary,
              border: `1px solid ${border}`,
              borderRadius: '10px',
              padding: '10px 14px',
              fontSize: '14px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Clear Date
          </button>
        )}
      </div>

      {/* Bills List */}
      {filteredBills.length === 0 ? (
        <div
          style={{
            backgroundColor: cardBg,
            border: `1px solid ${border}`,
            borderRadius: '12px',
            padding: '28px',
            textAlign: 'center',
            fontSize: '15px',
            color: textMuted,
          }}
        >
          No matching bills found.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {filteredBills.map((bill) => {
            const summary = bill.items
              .map((i) => `${i.qty}x ${i.name}`)
              .join(', ');
            return (
              <div
                key={bill.id}
                style={{
                  backgroundColor: cardBg,
                  border: `1px solid ${border}`,
                  borderRadius: '12px',
                  padding: '14px 16px',
                  display: 'flex',
                  flexDirection: isMobile ? 'column' : 'row',
                  justifyContent: 'space-between',
                  alignItems: isMobile ? 'stretch' : 'center',
                  gap: '12px',
                }}
              >
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      flexWrap: 'wrap',
                    }}
                  >
                    <span
                      className="tabular-nums font-heading"
                      style={{
                        fontSize: '16px',
                        fontWeight: 700,
                        color: textPrimary,
                      }}
                    >
                      {bill.billNumber}
                    </span>
                    <span
                      className="tabular-nums"
                      style={{ fontSize: '13px', color: textMuted }}
                    >
                      {formatDateTime(bill.createdAt)}
                    </span>
                    {bill.customerName && (
                      <span
                        style={{
                          fontSize: '12px',
                          fontWeight: 600,
                          color: '#0D9488',
                          backgroundColor: isDark ? '#134E4A' : '#CCFBF1',
                          padding: '2px 8px',
                          borderRadius: '9999px',
                        }}
                      >
                        {bill.customerName}
                      </span>
                    )}
                  </div>
                  <div
                    style={{
                      fontSize: '14px',
                      color: textMuted,
                      marginTop: '4px',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {summary}
                  </div>
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '10px',
                    flexWrap: 'wrap',
                  }}
                >
                  <span
                    className="tabular-nums"
                    style={{
                      fontSize: '18px',
                      fontWeight: 800,
                      color: '#0D9488',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {formatCurrency(bill.grandTotal)}
                  </span>

                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      onClick={() => setSelectedBill(bill)}
                      style={{
                        backgroundColor: subtleBg,
                        color: textPrimary,
                        border: `1px solid ${border}`,
                        borderRadius: '8px',
                        padding: '8px 12px',
                        fontSize: '13px',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      View Details
                    </button>
                    <button
                      type="button"
                      onClick={() => onReprintBill(bill)}
                      style={{
                        backgroundColor: '#0D9488',
                        color: '#FFFFFF',
                        border: 'none',
                        borderRadius: '8px',
                        padding: '8px 12px',
                        fontSize: '13px',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      Reprint Bill
                    </button>
                    <button
                      type="button"
                      onClick={() => onDownloadPdf(bill)}
                      style={{
                        backgroundColor: '#10B981',
                        color: '#FFFFFF',
                        border: 'none',
                        borderRadius: '8px',
                        padding: '8px 12px',
                        fontSize: '13px',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      Download PDF
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* View Bill Details Modal */}
      {selectedBill && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(24, 24, 27, 0.65)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
            zIndex: 1000,
          }}
          onClick={() => setSelectedBill(null)}
        >
          <div
            style={{
              backgroundColor: cardBg,
              color: textPrimary,
              borderRadius: '14px',
              width: '100%',
              maxWidth: '480px',
              maxHeight: '85dvh',
              overflowY: 'auto',
              padding: '20px',
              border: `1px solid ${border}`,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '12px',
              }}
            >
              <div>
                <h3
                  className="font-heading tabular-nums"
                  style={{ margin: 0, fontSize: '20px', fontWeight: 700 }}
                >
                  Bill {selectedBill.billNumber}
                </h3>
                <div
                  className="tabular-nums"
                  style={{ fontSize: '13px', color: textMuted, marginTop: '2px' }}
                >
                  {formatDateTime(selectedBill.createdAt)}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedBill(null)}
                style={{
                  backgroundColor: subtleBg,
                  color: textPrimary,
                  border: `1px solid ${border}`,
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

            {selectedBill.customerName && (
              <div
                style={{
                  padding: '8px 12px',
                  borderRadius: '8px',
                  backgroundColor: subtleBg,
                  fontSize: '14px',
                  marginBottom: '12px',
                }}
              >
                Customer: <strong>{selectedBill.customerName}</strong>
                {selectedBill.customerPhone
                  ? ` (${selectedBill.customerPhone})`
                  : ''}
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {selectedBill.items.map((item) => (
                <div
                  key={item.productId}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    paddingBottom: '8px',
                    borderBottom: `1px solid ${border}`,
                    fontSize: '15px',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600 }}>{item.name}</div>
                    <div
                      className="tabular-nums"
                      style={{ fontSize: '13px', color: textMuted }}
                    >
                      {item.qty} × {formatCurrency(item.unitPrice)}
                    </div>
                  </div>
                  <div className="tabular-nums" style={{ fontWeight: 700 }}>
                    {formatCurrency(item.lineTotal)}
                  </div>
                </div>
              ))}
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginTop: '14px',
                fontSize: '20px',
                fontWeight: 800,
              }}
            >
              <span>Grand Total</span>
              <span className="tabular-nums" style={{ color: '#0D9488' }}>
                {formatCurrency(selectedBill.grandTotal)}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};