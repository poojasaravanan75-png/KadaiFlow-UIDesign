import React, { useState } from 'react';
import { LABELS } from '../types';
import type {
  Bill,
  BusinessSettings,
  Language,
  Product,
  StaffMember,
  StaffRole,
} from '../types';
import { formatCurrency } from '../storage';
import { ThermalReceiptCard } from './ReceiptPreviewModal';

type SettingsTab =
  | 'Business Profile'
  | 'Billing Settings'
  | 'Receipt Settings'
  | 'Product Settings'
  | 'Preferences'
  | 'Staff Settings';

interface SettingsViewProps {
  settings: BusinessSettings;
  products: Product[];
  staff: StaffMember[];
  language: Language;
  isDark: boolean;
  isMobile: boolean;
  onUpdateSettings: (patch: Partial<BusinessSettings>) => void;
  onSaveProduct: (product: Omit<Product, 'id'>, editId?: string) => void;
  onDeleteProduct: (id: string) => void;
  onSaveStaff: (member: Omit<StaffMember, 'id'>, editId?: string) => void;
  onDeleteStaff: (id: string) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  products,
  staff,
  language,
  isDark,
  isMobile,
  onUpdateSettings,
  onSaveProduct,
  onDeleteProduct,
  onSaveStaff,
  onDeleteStaff,
}) => {
  const t = LABELS[language];
  const [activeTab, setActiveTab] = useState<SettingsTab>('Business Profile');

  // Product CRUD state
  const [prodName, setProdName] = useState('');
  const [prodCategory, setProdCategory] = useState('Tiffin');
  const [prodPrice, setProdPrice] = useState('');
  const [editingProdId, setEditingProdId] = useState<string | null>(null);

  // Staff CRUD state
  const [staffName, setStaffName] = useState('');
  const [staffPhone, setStaffPhone] = useState('');
  const [staffRole, setStaffRole] = useState<StaffRole>('Cashier');
  const [editingStaffId, setEditingStaffId] = useState<string | null>(null);

  // WhatsApp Web style Dark Palette
  const cardBg = isDark ? '#111B21' : '#FFFFFF';
  const subtleBg = isDark ? '#202C33' : '#F4F4F5';
  const border = isDark ? '#2A3942' : '#E4E4E7';
  const textPrimary = isDark ? '#E9EDEF' : '#18181B';
  const textMuted = isDark ? '#8696A0' : '#52525B';
  const accent = '#00A884';
  const accentSoft = isDark ? 'rgba(0, 168, 132, 0.16)' : '#00A884';
  const accentText = isDark ? '#00A884' : '#FFFFFF';

  const tabs: SettingsTab[] = [
    'Business Profile',
    'Billing Settings',
    'Receipt Settings',
    'Product Settings',
    'Preferences',
    'Staff Settings',
  ];

  const handleThemeChange = (mode: 'light' | 'dark') => {
    const dark = mode === 'dark';
    document.documentElement.setAttribute('data-theme', mode);
    document.documentElement.classList.toggle('dark', dark);
    document.body.classList.toggle('dark-mode', dark);
    onUpdateSettings({ theme: mode });
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUpdateSettings({ logoDataUrl: reader.result });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleProductSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const price = Number(prodPrice);
    if (
      !prodName.trim() ||
      !prodCategory.trim() ||
      !Number.isFinite(price) ||
      price <= 0
    ) {
      return;
    }
    onSaveProduct(
      { name: prodName.trim(), category: prodCategory.trim(), price },
      editingProdId || undefined
    );
    setProdName('');
    setProdCategory('Tiffin');
    setProdPrice('');
    setEditingProdId(null);
  };

  const handleStaffSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!staffName.trim()) return;
    onSaveStaff(
      {
        name: staffName.trim(),
        phone: staffPhone.trim(),
        role: staffRole,
        active: true,
      },
      editingStaffId || undefined
    );
    setStaffName('');
    setStaffPhone('');
    setStaffRole('Cashier');
    setEditingStaffId(null);
  };

  const sampleReceiptBill: Bill = {
    id: 'preview',
    billNumber: `${settings.billPrefix}${settings.nextBillNumber}`,
    createdAt: '2026-12-16T12:00:00.000Z',
    customerName: 'Karthik S.',
    items: [
      {
        productId: 'p-1',
        name: 'Masala Dosa',
        category: 'Tiffin',
        unitPrice: 85,
        qty: 2,
        lineTotal: 170,
      },
      {
        productId: 'p-8',
        name: 'Filter Coffee',
        category: 'Beverages',
        unitPrice: 35,
        qty: 2,
        lineTotal: 70,
      },
    ],
    subtotal: 240,
    grandTotal: 240,
  };

  const inputStyle: React.CSSProperties = {
    width: '100%',
    boxSizing: 'border-box',
    padding: '10px 12px',
    borderRadius: '8px',
    border: `1px solid ${border}`,
    backgroundColor: subtleBg,
    color: textPrimary,
    fontSize: '15px',
  };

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
          {t.settings}
        </h1>
        <p style={{ margin: '4px 0 0', fontSize: '14px', color: textMuted }}>
          Configure your business profile, billing, receipts, products,
          preferences, and staff.
        </p>
      </div>

      {/* Section Tabs */}
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        {tabs.map((tab) => {
          const active = activeTab === tab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              style={{
                backgroundColor: active ? accentSoft : cardBg,
                color: active ? accentText : textPrimary,
                border: `1px solid ${active ? accent : border}`,
                borderRadius: '10px',
                padding: '9px 14px',
                fontSize: '14px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              {tab}
            </button>
          );
        })}
      </div>

      {/* 1. Business Profile */}
      {activeTab === 'Business Profile' && (
        <div
          style={{
            backgroundColor: cardBg,
            border: `1px solid ${border}`,
            borderRadius: '12px',
            padding: '18px',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
            maxWidth: '640px',
          }}
        >
          <h2
            className="font-heading"
            style={{ margin: 0, fontSize: '18px', color: textPrimary }}
          >
            Business Profile
          </h2>

          <label
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '6px',
              fontSize: '14px',
              fontWeight: 600,
              color: textPrimary,
            }}
          >
            Business Name
            <input
              type="text"
              value={settings.businessName}
              onChange={(e) =>
                onUpdateSettings({ businessName: e.target.value })
              }
              style={inputStyle}
            />
          </label>

          <label
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '6px',
              fontSize: '14px',
              fontWeight: 600,
              color: textPrimary,
            }}
          >
            Phone Number
            <input
              type="tel"
              value={settings.phone}
              onChange={(e) => onUpdateSettings({ phone: e.target.value })}
              style={inputStyle}
            />
          </label>

          <label
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '6px',
              fontSize: '14px',
              fontWeight: 600,
              color: textPrimary,
            }}
          >
            Address
            <textarea
              rows={2}
              value={settings.address}
              onChange={(e) => onUpdateSettings({ address: e.target.value })}
              style={inputStyle}
            />
          </label>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <span
              style={{ fontSize: '14px', fontWeight: 600, color: textPrimary }}
            >
              Business Logo
            </span>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                flexWrap: 'wrap',
              }}
            >
              {settings.logoDataUrl && (
                <img
                  src={settings.logoDataUrl}
                  alt="Business Logo"
                  style={{
                    width: '56px',
                    height: '56px',
                    objectFit: 'contain',
                    borderRadius: '8px',
                    border: `1px solid ${border}`,
                    backgroundColor: '#FFFFFF',
                  }}
                />
              )}
              <input type="file" accept="image/*" onChange={handleLogoUpload} />
              {settings.logoDataUrl && (
                <button
                  type="button"
                  onClick={() => onUpdateSettings({ logoDataUrl: '' })}
                  style={{
                    backgroundColor: subtleBg,
                    color: '#EF4444',
                    border: `1px solid ${border}`,
                    borderRadius: '8px',
                    padding: '6px 12px',
                    fontSize: '13px',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Remove Logo
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 2. Billing Settings */}
      {activeTab === 'Billing Settings' && (
        <div
          style={{
            backgroundColor: cardBg,
            border: `1px solid ${border}`,
            borderRadius: '12px',
            padding: '18px',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
            maxWidth: '520px',
          }}
        >
          <h2
            className="font-heading"
            style={{ margin: 0, fontSize: '18px', color: textPrimary }}
          >
            Billing Settings
          </h2>

          <label
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '6px',
              fontSize: '14px',
              fontWeight: 600,
              color: textPrimary,
            }}
          >
            Bill Prefix (e.g., INV- or KF-)
            <input
              type="text"
              value={settings.billPrefix}
              onChange={(e) => onUpdateSettings({ billPrefix: e.target.value })}
              style={inputStyle}
            />
          </label>

          <label
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '6px',
              fontSize: '14px',
              fontWeight: 600,
              color: textPrimary,
            }}
          >
            Next / Starting Bill Number
            <input
              type="number"
              min={1}
              value={settings.nextBillNumber}
              onChange={(e) =>
                onUpdateSettings({
                  nextBillNumber: Math.max(1, Number(e.target.value) || 1),
                })
              }
              style={inputStyle}
            />
          </label>

          <label
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              fontSize: '15px',
              fontWeight: 600,
              color: textPrimary,
              cursor: 'pointer',
            }}
          >
            <input
              type="checkbox"
              checked={settings.autoNumbering}
              onChange={(e) =>
                onUpdateSettings({ autoNumbering: e.target.checked })
              }
            />
            Enable automatic sequential bill numbering
          </label>
        </div>
      )}

      {/* 3. Receipt Settings (with live 80mm Thermal Receipt Preview) */}
      {activeTab === 'Receipt Settings' && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr',
            gap: '16px',
            alignItems: 'start',
          }}
        >
          <div
            style={{
              backgroundColor: cardBg,
              border: `1px solid ${border}`,
              borderRadius: '12px',
              padding: '18px',
              display: 'flex',
              flexDirection: 'column',
              gap: '14px',
            }}
          >
            <h2
              className="font-heading"
              style={{ margin: 0, fontSize: '18px', color: textPrimary }}
            >
              Receipt Settings
            </h2>

            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                fontSize: '15px',
                fontWeight: 600,
                color: textPrimary,
                cursor: 'pointer',
              }}
            >
              <input
                type="checkbox"
                checked={settings.thermal80mm}
                onChange={(e) =>
                  onUpdateSettings({ thermal80mm: e.target.checked })
                }
              />
              80mm Thermal Receipt Formatting
            </label>

            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                fontSize: '15px',
                fontWeight: 600,
                color: textPrimary,
                cursor: 'pointer',
              }}
            >
              <input
                type="checkbox"
                checked={settings.showLogoOnReceipt}
                onChange={(e) =>
                  onUpdateSettings({ showLogoOnReceipt: e.target.checked })
                }
              />
              Show Business Logo on Receipt
            </label>

            <label
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '6px',
                fontSize: '14px',
                fontWeight: 600,
                color: textPrimary,
              }}
            >
              Receipt Footer Message
              <input
                type="text"
                value={settings.receiptFooter}
                onChange={(e) =>
                  onUpdateSettings({ receiptFooter: e.target.value })
                }
                placeholder="Thank you! Visit again."
                style={inputStyle}
              />
            </label>
          </div>

          <div
            style={{
              backgroundColor: cardBg,
              border: `1px solid ${border}`,
              borderRadius: '12px',
              padding: '18px',
            }}
          >
            <div
              className="font-heading"
              style={{
                fontSize: '16px',
                fontWeight: 700,
                color: textPrimary,
                marginBottom: '12px',
              }}
            >
              Live 80mm Thermal Receipt Preview
            </div>
            <ThermalReceiptCard bill={sampleReceiptBill} settings={settings} />
          </div>
        </div>
      )}

      {/* 4. Product Settings (Full CRUD) */}
      {activeTab === 'Product Settings' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <form
            onSubmit={handleProductSubmit}
            style={{
              backgroundColor: cardBg,
              border: `1px solid ${border}`,
              borderRadius: '12px',
              padding: '16px',
              display: 'grid',
              gridTemplateColumns: isMobile ? '1fr' : '2fr 1.2fr 1fr auto',
              gap: '10px',
              alignItems: 'end',
            }}
          >
            <label
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '4px',
                fontSize: '13px',
                fontWeight: 600,
                color: textPrimary,
              }}
            >
              Product Name *
              <input
                type="text"
                required
                value={prodName}
                onChange={(e) => setProdName(e.target.value)}
                placeholder="e.g., Ghee Pongal"
                style={inputStyle}
              />
            </label>
            <label
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '4px',
                fontSize: '13px',
                fontWeight: 600,
                color: textPrimary,
              }}
            >
              Category *
              <input
                type="text"
                required
                value={prodCategory}
                onChange={(e) => setProdCategory(e.target.value)}
                placeholder="e.g., Tiffin"
                style={inputStyle}
              />
            </label>
            <label
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '4px',
                fontSize: '13px',
                fontWeight: 600,
                color: textPrimary,
              }}
            >
              Price (₹) *
              <input
                type="number"
                required
                min={1}
                step="0.01"
                value={prodPrice}
                onChange={(e) => setProdPrice(e.target.value)}
                placeholder="85"
                style={inputStyle}
              />
            </label>
            <button
              type="submit"
              style={{
                backgroundColor: accent,
                color: '#FFFFFF',
                border: 'none',
                borderRadius: '8px',
                padding: '11px 16px',
                fontSize: '14px',
                fontWeight: 600,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              {editingProdId ? 'Update Product' : '+ Add Product'}
            </button>
          </form>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
              gap: '10px',
            }}
          >
            {products.map((p) => (
              <div
                key={p.id}
                style={{
                  backgroundColor: cardBg,
                  border: `1px solid ${border}`,
                  borderRadius: '10px',
                  padding: '12px 14px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '10px',
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: '12px', color: textMuted }}>
                    {p.category}
                  </div>
                  <div
                    className="font-heading"
                    style={{
                      fontSize: '16px',
                      fontWeight: 700,
                      color: textPrimary,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {p.name}
                  </div>
                  <div
                    className="tabular-nums"
                    style={{
                      fontSize: '15px',
                      fontWeight: 800,
                      color: accent,
                    }}
                  >
                    {formatCurrency(p.price)}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '6px' }}>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingProdId(p.id);
                      setProdName(p.name);
                      setProdCategory(p.category);
                      setProdPrice(String(p.price));
                    }}
                    style={{
                      backgroundColor: subtleBg,
                      color: textPrimary,
                      border: `1px solid ${border}`,
                      borderRadius: '6px',
                      padding: '6px 10px',
                      fontSize: '13px',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteProduct(p.id)}
                    style={{
                      backgroundColor: subtleBg,
                      color: '#EF4444',
                      border: `1px solid ${border}`,
                      borderRadius: '6px',
                      padding: '6px 10px',
                      fontSize: '13px',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5. Preferences */}
      {activeTab === 'Preferences' && (
        <div
          style={{
            backgroundColor: cardBg,
            border: `1px solid ${border}`,
            borderRadius: '12px',
            padding: '18px',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
            maxWidth: '520px',
          }}
        >
          <h2
            className="font-heading"
            style={{ margin: 0, fontSize: '18px', color: textPrimary }}
          >
            Preferences
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <span
              style={{ fontSize: '14px', fontWeight: 600, color: textPrimary }}
            >
              UI Language
            </span>
            <div style={{ display: 'flex', gap: '10px' }}>
              {[
                { code: 'en' as const, label: 'English' },
                { code: 'ta' as const, label: 'தமிழ் (Tamil)' },
              ].map((lang) => {
                const active = settings.language === lang.code;
                return (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => onUpdateSettings({ language: lang.code })}
                    style={{
                      flex: 1,
                      backgroundColor: active ? accentSoft : subtleBg,
                      color: active ? accentText : textPrimary,
                      border: `1px solid ${active ? accent : border}`,
                      borderRadius: '8px',
                      padding: '10px',
                      fontSize: '15px',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    {lang.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <span
              style={{ fontSize: '14px', fontWeight: 600, color: textPrimary }}
            >
              Theme Mode
            </span>
            <div style={{ display: 'flex', gap: '10px' }}>
              {[
                { mode: 'light' as const, label: 'Light Mode' },
                { mode: 'dark' as const, label: 'Dark Mode' },
              ].map((m) => {
                const active = settings.theme === m.mode;
                return (
                  <button
                    key={m.mode}
                    type="button"
                    onClick={() => handleThemeChange(m.mode)}
                    style={{
                      flex: 1,
                      backgroundColor: active ? accentSoft : subtleBg,
                      color: active ? accentText : textPrimary,
                      border: `1px solid ${active ? accent : border}`,
                      borderRadius: '8px',
                      padding: '10px',
                      fontSize: '15px',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    {m.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 6. Staff Settings */}
      {activeTab === 'Staff Settings' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <form
            onSubmit={handleStaffSubmit}
            style={{
              backgroundColor: cardBg,
              border: `1px solid ${border}`,
              borderRadius: '12px',
              padding: '16px',
              display: 'grid',
              gridTemplateColumns: isMobile ? '1fr' : '1.5fr 1.2fr 1fr auto',
              gap: '10px',
              alignItems: 'end',
            }}
          >
            <label
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '4px',
                fontSize: '13px',
                fontWeight: 600,
                color: textPrimary,
              }}
            >
              Staff Name *
              <input
                type="text"
                required
                value={staffName}
                onChange={(e) => setStaffName(e.target.value)}
                placeholder="e.g., Divya Lakshmi"
                style={inputStyle}
              />
            </label>
            <label
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '4px',
                fontSize: '13px',
                fontWeight: 600,
                color: textPrimary,
              }}
            >
              Phone
              <input
                type="tel"
                value={staffPhone}
                onChange={(e) => setStaffPhone(e.target.value)}
                placeholder="9876501234"
                style={inputStyle}
              />
            </label>
            <label
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '4px',
                fontSize: '13px',
                fontWeight: 600,
                color: textPrimary,
              }}
            >
              Role
              <select
                value={staffRole}
                onChange={(e) => setStaffRole(e.target.value as StaffRole)}
                style={inputStyle}
              >
                <option value="Cashier">Cashier</option>
                <option value="Admin">Admin</option>
              </select>
            </label>
            <button
              type="submit"
              style={{
                backgroundColor: accent,
                color: '#FFFFFF',
                border: 'none',
                borderRadius: '8px',
                padding: '11px 16px',
                fontSize: '14px',
                fontWeight: 600,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              {editingStaffId ? 'Update Staff' : '+ Add Staff'}
            </button>
          </form>

          <div
            style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}
          >
            {staff.map((s) => (
              <div
                key={s.id}
                style={{
                  backgroundColor: cardBg,
                  border: `1px solid ${border}`,
                  borderRadius: '10px',
                  padding: '12px 16px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '12px',
                  flexWrap: 'wrap',
                }}
              >
                <div
                  style={{ display: 'flex', alignItems: 'center', gap: '10px' }}
                >
                  <div>
                    <div
                      className="font-heading"
                      style={{
                        fontSize: '16px',
                        fontWeight: 700,
                        color: textPrimary,
                      }}
                    >
                      {s.name}
                    </div>
                    <div
                      className="tabular-nums"
                      style={{ fontSize: '13px', color: textMuted }}
                    >
                      {s.phone || 'No phone'}
                    </div>
                  </div>
                  <span
                    style={{
                      backgroundColor:
                        s.role === 'Admin' ? accentSoft : subtleBg,
                      color: s.role === 'Admin' ? accentText : textMuted,
                      border: `1px solid ${
                        s.role === 'Admin' ? accent : border
                      }`,
                      borderRadius: '9999px',
                      padding: '3px 10px',
                      fontSize: '12px',
                      fontWeight: 700,
                    }}
                  >
                    {s.role}
                  </span>
                </div>

                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingStaffId(s.id);
                      setStaffName(s.name);
                      setStaffPhone(s.phone);
                      setStaffRole(s.role);
                    }}
                    style={{
                      backgroundColor: subtleBg,
                      color: textPrimary,
                      border: `1px solid ${border}`,
                      borderRadius: '8px',
                      padding: '6px 12px',
                      fontSize: '13px',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteStaff(s.id)}
                    style={{
                      backgroundColor: subtleBg,
                      color: '#EF4444',
                      border: `1px solid ${border}`,
                      borderRadius: '8px',
                      padding: '6px 12px',
                      fontSize: '13px',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
