import React from 'react';
import { LABELS } from '../types';
import type { Bill, Customer, Language, NavTab, Product } from '../types';
import {
  computeRevenueStats,
  formatCurrency,
  formatDateTime,
} from '../storage';

interface DashboardViewProps {
  bills: Bill[];
  products: Product[];
  customers: Customer[];
  language: Language;
  isDark: boolean;
  isMobile: boolean;
  onNavigate: (tab: NavTab) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  bills,
  products,
  customers,
  language,
  isDark,
  isMobile,
  onNavigate,
}) => {
  const t = LABELS[language];
  const stats = computeRevenueStats(bills);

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
            {t.dashboard}
          </h1>
          <p style={{ margin: '4px 0 0', fontSize: '14px', color: textMuted }}>
            Live overview of your billing, customers, and menu.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('New Bill')}
          style={{
            backgroundColor: '#10B981',
            color: '#FFFFFF',
            border: 'none',
            borderRadius: '10px',
            padding: '11px 18px',
            fontSize: isMobile ? '14px' : '16px',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          + {t.newBill}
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
            <span
              style={{
                fontSize: '13px',
                fontWeight: 600,
                color: textMuted,
              }}
            >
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
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: '14px',
        }}
      >
        <div
          style={{
            backgroundColor: cardBg,
            border: `1px solid ${border}`,
            borderRadius: '12px',
            padding: '14px 16px',
          }}
        >
          <div style={{ fontSize: '13px', color: textMuted, fontWeight: 600 }}>
            Total Bills
          </div>
          <div
            className="tabular-nums font-heading"
            style={{ fontSize: '22px', fontWeight: 800, color: textPrimary }}
          >
            {bills.length}
          </div>
        </div>
        <div
          style={{
            backgroundColor: cardBg,
            border: `1px solid ${border}`,
            borderRadius: '12px',
            padding: '14px 16px',
          }}
        >
          <div style={{ fontSize: '13px', color: textMuted, fontWeight: 600 }}>
            Active Menu Items
          </div>
          <div
            className="tabular-nums font-heading"
            style={{ fontSize: '22px', fontWeight: 800, color: textPrimary }}
          >
            {products.length}
          </div>
        </div>
        <div
          style={{
            backgroundColor: cardBg,
            border: `1px solid ${border}`,
            borderRadius: '12px',
            padding: '14px 16px',
          }}
        >
          <div style={{ fontSize: '13px', color: textMuted, fontWeight: 600 }}>
            Registered Customers
          </div>
          <div
            className="tabular-nums font-heading"
            style={{ fontSize: '22px', fontWeight: 800, color: textPrimary }}
          >
            {customers.length}
          </div>
        </div>
      </div>

      <div
        style={{
          backgroundColor: cardBg,
          border: `1px solid ${border}`,
          borderRadius: '12px',
          padding: '16px',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '12px',
          }}
        >
          <h2
            className="font-heading"
            style={{
              margin: 0,
              fontSize: '18px',
              fontWeight: 700,
              color: textPrimary,
            }}
          >
            Recent Bills
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('Bill History')}
            style={{
              backgroundColor: 'transparent',
              color: '#0D9488',
              border: 'none',
              fontSize: '14px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            View all →
          </button>
        </div>

        {bills.length === 0 ? (
          <div style={{ fontSize: '14px', color: textMuted, padding: '12px 0' }}>
            No bills saved yet. Tap "+ {t.newBill}" to create your first bill.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {bills.slice(0, 5).map((bill) => (
              <div
                key={bill.id}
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
                <div style={{ minWidth: 0 }}>
                  <div
                    className="tabular-nums"
                    style={{
                      fontSize: '15px',
                      fontWeight: 700,
                      color: textPrimary,
                    }}
                  >
                    {bill.billNumber}
                    {bill.customerName ? ` · ${bill.customerName}` : ''}
                  </div>
                  <div
                    className="tabular-nums"
                    style={{ fontSize: '13px', color: textMuted }}
                  >
                    {formatDateTime(bill.createdAt)} · {bill.items.length} items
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
                  {formatCurrency(bill.grandTotal)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};