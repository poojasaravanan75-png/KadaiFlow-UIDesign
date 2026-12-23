import React, { useMemo } from 'react';
import { LABELS } from '../types';
import type { Bill, Language } from '../types';
import { computeRevenueStats, formatCurrency } from '../storage';

interface ReportsViewProps {
  bills: Bill[];
  language: Language;
  isDark: boolean;
  isMobile: boolean;
}

export const ReportsView: React.FC<ReportsViewProps> = ({
  bills,
  language,
  isDark,
  isMobile,
}) => {
  const t = LABELS[language];
  const stats = computeRevenueStats(bills);

  const topProducts = useMemo(() => {
    const map = new Map<
      string,
      { name: string; category: string; qty: number; revenue: number }
    >();
    for (const bill of bills) {
      for (const item of bill.items) {
        const existing = map.get(item.productId);
        if (existing) {
          existing.qty += item.qty;
          existing.revenue += item.lineTotal;
        } else {
          map.set(item.productId, {
            name: item.name,
            category: item.category,
            qty: item.qty,
            revenue: item.lineTotal,
          });
        }
      }
    }
    return Array.from(map.values())
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 8);
  }, [bills]);

  const handleExportCsv = () => {
    const header = ['Bill Number', 'Date', 'Customer', 'Items', 'Total (INR)'];
    const rows = bills.map((b) => [
      b.billNumber,
      new Date(b.createdAt).toLocaleString('en-IN'),
      b.customerName || 'Walk-in',
      b.items.map((i) => `${i.qty}x ${i.name}`).join('; '),
      b.grandTotal.toFixed(2),
    ]);
    const csv = [header, ...rows]
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))
      .join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kadaiflow-sales-report-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const cardBg = isDark ? '#27272A' : '#FFFFFF';
  const border = isDark ? '#3F3F46' : '#E4E4E7';
  const textPrimary = isDark ? '#FAFAFA' : '#18181B';
  const textMuted = isDark ? '#A1A1AA' : '#52525B';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px',
        }}
      >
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
            {t.reports}
          </h1>
          <p style={{ margin: '4px 0 0', fontSize: '14px', color: textMuted }}>
            Revenue summary and top-selling items from saved bills.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          disabled={bills.length === 0}
          style={{
            backgroundColor: bills.length === 0 ? '#A7F3D0' : '#0D9488',
            color: '#FFFFFF',
            border: 'none',
            borderRadius: '10px',
            padding: '10px 16px',
            fontSize: '14px',
            fontWeight: 600,
            cursor: bills.length === 0 ? 'not-allowed' : 'pointer',
          }}
        >
          Export CSV
        </button>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
          gap: '14px',
        }}
      >
        {[
          { label: t.todayRevenue, value: stats.today },
          { label: t.weekRevenue, value: stats.week },
          { label: t.monthRevenue, value: stats.month },
        ].map((card) => (
          <div
            key={card.label}
            style={{
              backgroundColor: cardBg,
              border: `1px solid ${border}`,
              borderRadius: '12px',
              padding: '16px 18px',
              display: 'flex',
              flexDirection: 'column',
              gap: '6px',
            }}
          >
            <span style={{ fontSize: '13px', fontWeight: 600, color: textMuted }}>
              {card.label}
            </span>
            <span
              className="tabular-nums font-heading"
              style={{
                fontSize: isMobile ? '24px' : '28px',
                fontWeight: 800,
                color: textPrimary,
              }}
            >
              {formatCurrency(card.value)}
            </span>
          </div>
        ))}
      </div>

      <div
        style={{
          backgroundColor: cardBg,
          border: `1px solid ${border}`,
          borderRadius: '12px',
          padding: '16px',
        }}
      >
        <h2
          className="font-heading"
          style={{
            margin: '0 0 12px',
            fontSize: '18px',
            fontWeight: 700,
            color: textPrimary,
          }}
        >
          Top-Selling Products
        </h2>

        {topProducts.length === 0 ? (
          <div style={{ fontSize: '14px', color: textMuted }}>
            Save bills to see top-selling products.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {topProducts.map((item, idx) => (
              <div
                key={item.name}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '10px 12px',
                  borderRadius: '8px',
                  border: `1px solid ${border}`,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span
                    className="tabular-nums"
                    style={{
                      width: '26px',
                      height: '26px',
                      borderRadius: '9999px',
                      backgroundColor: '#0D9488',
                      color: '#FFFFFF',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '13px',
                      fontWeight: 700,
                    }}
                  >
                    {idx + 1}
                  </span>
                  <div>
                    <div
                      style={{
                        fontSize: '15px',
                        fontWeight: 700,
                        color: textPrimary,
                      }}
                    >
                      {item.name}
                    </div>
                    <div
                      className="tabular-nums"
                      style={{ fontSize: '13px', color: textMuted }}
                    >
                      {item.category} · {item.qty} sold
                    </div>
                  </div>
                </div>
                <div
                  className="tabular-nums"
                  style={{
                    fontSize: '16px',
                    fontWeight: 800,
                    color: '#0D9488',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {formatCurrency(item.revenue)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};