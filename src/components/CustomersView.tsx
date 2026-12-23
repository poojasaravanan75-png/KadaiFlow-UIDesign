import React, { useMemo, useState } from 'react';
import { LABELS } from '../types';
import type { Customer, Language } from '../types';
import { formatCurrency } from '../storage';

interface CustomersViewProps {
  customers: Customer[];
  language: Language;
  isDark: boolean;
  isMobile: boolean;
  onSaveCustomer: (
    customer: Omit<Customer, 'id' | 'visits' | 'totalSpent'>,
    editId?: string
  ) => void;
}

export const CustomersView: React.FC<CustomersViewProps> = ({
  customers,
  language,
  isDark,
  isMobile,
  onSaveCustomer,
}) => {
  const t = LABELS[language];
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return customers.filter(
      (c) =>
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q)
    );
  }, [customers, search]);

  const cardBg = isDark ? '#27272A' : '#FFFFFF';
  const subtleBg = isDark ? '#18181B' : '#F4F4F5';
  const border = isDark ? '#3F3F46' : '#E4E4E7';
  const textPrimary = isDark ? '#FAFAFA' : '#18181B';
  const textMuted = isDark ? '#A1A1AA' : '#52525B';

  const openAdd = () => {
    setEditingCustomer(null);
    setName('');
    setPhone('');
    setModalOpen(true);
  };

  const openEdit = (c: Customer) => {
    setEditingCustomer(c);
    setName(c.name);
    setPhone(c.phone);
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSaveCustomer(
      { name: name.trim(), phone: phone.trim() },
      editingCustomer?.id
    );
    setModalOpen(false);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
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
            {t.customers}
          </h1>
          <p style={{ margin: '4px 0 0', fontSize: '14px', color: textMuted }}>
            Search or register repeat customers.
          </p>
        </div>

        <button
          type="button"
          onClick={openAdd}
          style={{
            backgroundColor: '#10B981',
            color: '#FFFFFF',
            border: 'none',
            borderRadius: '10px',
            padding: '11px 16px',
            fontSize: '15px',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          + Add Customer
        </button>
      </div>

      <input
        type="search"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search by customer name or phone..."
        aria-label="Search customers"
        style={{
          width: '100%',
          boxSizing: 'border-box',
          padding: '11px 14px',
          borderRadius: '10px',
          border: `1px solid ${border}`,
          backgroundColor: cardBg,
          color: textPrimary,
          fontSize: isMobile ? '14px' : '16px',
        }}
      />

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(270px, 1fr))',
          gap: '12px',
        }}
      >
        {filtered.map((c) => (
          <div
            key={c.id}
            style={{
              backgroundColor: cardBg,
              border: `1px solid ${border}`,
              borderRadius: '12px',
              padding: '16px',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                gap: '8px',
              }}
            >
              <div>
                <div
                  className="font-heading"
                  style={{
                    fontSize: '17px',
                    fontWeight: 700,
                    color: textPrimary,
                  }}
                >
                  {c.name}
                </div>
                <div
                  className="tabular-nums"
                  style={{
                    fontSize: '14px',
                    color: textMuted,
                    marginTop: '2px',
                  }}
                >
                  {c.phone || 'No phone'}
                </div>
              </div>
              <button
                type="button"
                onClick={() => openEdit(c)}
                style={{
                  backgroundColor: subtleBg,
                  color: textPrimary,
                  border: `1px solid ${border}`,
                  borderRadius: '8px',
                  padding: '6px 10px',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Edit
              </button>
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                paddingTop: '10px',
                borderTop: `1px solid ${border}`,
                fontSize: '14px',
              }}
            >
              <div>
                <span style={{ color: textMuted }}>Visits: </span>
                <strong className="tabular-nums" style={{ color: textPrimary }}>
                  {c.visits}
                </strong>
              </div>
              <div>
                <span style={{ color: textMuted }}>Spent: </span>
                <strong className="tabular-nums" style={{ color: '#0D9488' }}>
                  {formatCurrency(c.totalSpent)}
                </strong>
              </div>
            </div>
          </div>
        ))}
      </div>

      {modalOpen && (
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
          onClick={() => setModalOpen(false)}
        >
          <form
            onSubmit={handleSubmit}
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: cardBg,
              color: textPrimary,
              borderRadius: '14px',
              width: '100%',
              maxWidth: '400px',
              padding: '20px',
              border: `1px solid ${border}`,
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
            }}
          >
            <h3
              className="font-heading"
              style={{ margin: 0, fontSize: '20px', fontWeight: 700 }}
            >
              {editingCustomer ? 'Edit Customer' : 'Add Customer'}
            </h3>

            <label
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '4px',
                fontSize: '14px',
                fontWeight: 600,
              }}
            >
              Customer Name *
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Karthik Subramanian"
                style={{
                  padding: '10px 12px',
                  borderRadius: '8px',
                  border: `1px solid ${border}`,
                  backgroundColor: subtleBg,
                  color: textPrimary,
                  fontSize: '15px',
                }}
              />
            </label>

            <label
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '4px',
                fontSize: '14px',
                fontWeight: 600,
              }}
            >
              Phone Number
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g., 9840123456"
                style={{
                  padding: '10px 12px',
                  borderRadius: '8px',
                  border: `1px solid ${border}`,
                  backgroundColor: subtleBg,
                  color: textPrimary,
                  fontSize: '15px',
                }}
              />
            </label>

            <div style={{ display: 'flex', gap: '10px', marginTop: '6px' }}>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                style={{
                  flex: 1,
                  backgroundColor: subtleBg,
                  color: textPrimary,
                  border: `1px solid ${border}`,
                  borderRadius: '8px',
                  padding: '11px',
                  fontSize: '15px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>
              <button
                type="submit"
                style={{
                  flex: 1,
                  backgroundColor: '#10B981',
                  color: '#FFFFFF',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '11px',
                  fontSize: '15px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Save Customer
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
