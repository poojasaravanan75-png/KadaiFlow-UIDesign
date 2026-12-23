import React, { useEffect, useMemo, useState } from 'react';
import { LABELS } from '../types';
import type {
  BusinessSettings,
  CartItem,
  Customer,
  Language,
  Product,
} from '../types';
import { formatCurrency } from '../storage';

interface NewBillViewProps {
  products: Product[];
  customers: Customer[];
  cart: CartItem[];
  billNumber: string;
  settings: BusinessSettings;
  language: Language;
  isDark: boolean;
  isMobile: boolean;
  selectedCustomerId: string;
  onSelectCustomer: (customerId: string) => void;
  onQuickAddCustomer: (name: string, phone: string) => Customer;
  onAddToCart: (product: Product) => void;
  onUpdateQty: (productId: string, delta: number) => void;
  onClearCart: () => void;
  onSaveBill: () => void;
  onPrintReceipt: () => void;
}

export const NewBillView: React.FC<NewBillViewProps> = ({
  products,
  customers,
  cart,
  billNumber,
  language,
  isDark,
  isMobile,
  selectedCustomerId,
  onSelectCustomer,
  onQuickAddCustomer,
  onAddToCart,
  onUpdateQty,
  onClearCart,
  onSaveBill,
  onPrintReceipt,
}) => {
  const t = LABELS[language];
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [now, setNow] = useState(() => new Date());
  const [showQuickAdd, setShowQuickAdd] = useState(false);
  const [quickName, setQuickName] = useState('');
  const [quickPhone, setQuickPhone] = useState('');

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 15000);
    return () => window.clearInterval(timer);
  }, []);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(products.map((p) => p.category)));
    return ['All', ...unique];
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const matchesCat =
        activeCategory === 'All' || p.category === activeCategory;
      const matchesSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [products, activeCategory, search]);

  const subtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.product.price * item.qty, 0),
    [cart]
  );

  const cardBg = isDark ? '#27272A' : '#FFFFFF';
  const subtleBg = isDark ? '#18181B' : '#F4F4F5';
  const border = isDark ? '#3F3F46' : '#E4E4E7';
  const textPrimary = isDark ? '#FAFAFA' : '#18181B';
  const textMuted = isDark ? '#A1A1AA' : '#52525B';

  const handleQuickAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickName.trim()) return;
    const created = onQuickAddCustomer(quickName.trim(), quickPhone.trim());
    onSelectCustomer(created.id);
    setQuickName('');
    setQuickPhone('');
    setShowQuickAdd(false);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {/* Top Bar: Bill Number & Live Date/Time */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '10px',
          backgroundColor: cardBg,
          border: `1px solid ${border}`,
          borderRadius: '12px',
          padding: '12px 16px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <h1
            className="font-heading"
            style={{
              margin: 0,
              fontSize: isMobile ? '20px' : '24px',
              fontWeight: 700,
              color: textPrimary,
            }}
          >
            {t.newBill}
          </h1>
          <span
            className="tabular-nums"
            style={{
              backgroundColor: '#0D9488',
              color: '#FFFFFF',
              borderRadius: '8px',
              padding: '4px 10px',
              fontSize: '14px',
              fontWeight: 700,
            }}
          >
            {billNumber}
          </span>
        </div>

        <div
          className="tabular-nums"
          style={{ fontSize: '14px', fontWeight: 600, color: textMuted }}
        >
          {now.toLocaleString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          })}
        </div>
      </div>

      {/* Main Split: Products (left) + Cart Summary (right) */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: isMobile ? '1fr' : 'minmax(0, 1.55fr) minmax(320px, 1fr)',
          gap: '16px',
          alignItems: 'start',
        }}
      >
        {/* Left: Search, Categories & Product Grid */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', minWidth: 0 }}>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.searchProducts}
            aria-label={t.searchProducts}
            style={{
              width: '100%',
              boxSizing: 'border-box',
              padding: '12px 14px',
              borderRadius: '10px',
              border: `1px solid ${border}`,
              backgroundColor: cardBg,
              color: textPrimary,
              fontSize: isMobile ? '14px' : '16px',
              fontWeight: 500,
            }}
          />

          <div
            style={{
              display: 'flex',
              gap: '8px',
              flexWrap: 'wrap',
            }}
          >
            {categories.map((cat) => {
              const active = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  style={{
                    backgroundColor: active ? '#0D9488' : cardBg,
                    color: active ? '#FFFFFF' : textPrimary,
                    border: `1px solid ${active ? '#0D9488' : border}`,
                    borderRadius: '9999px',
                    padding: '7px 14px',
                    fontSize: '14px',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  {cat === 'All' ? t.allCategories : cat}
                </button>
              );
            })}
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: isMobile
                ? 'repeat(2, minmax(0, 1fr))'
                : 'repeat(auto-fill, minmax(175px, 1fr))',
              gap: '12px',
            }}
          >
            {filteredProducts.map((prod) => {
              const inCart = cart.find((c) => c.product.id === prod.id);
              return (
                <button
                  key={prod.id}
                  type="button"
                  onClick={() => onAddToCart(prod)}
                  style={{
                    textAlign: 'left',
                    backgroundColor: cardBg,
                    border: inCart
                      ? '2px solid #0D9488'
                      : `1px solid ${border}`,
                    borderRadius: '12px',
                    padding: '14px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: '10px',
                    cursor: 'pointer',
                    position: 'relative',
                    minWidth: 0,
                  }}
                >
                  {inCart && (
                    <span
                      className="tabular-nums"
                      style={{
                        position: 'absolute',
                        top: '8px',
                        right: '8px',
                        backgroundColor: '#0D9488',
                        color: '#FFFFFF',
                        borderRadius: '9999px',
                        padding: '2px 8px',
                        fontSize: '12px',
                        fontWeight: 700,
                      }}
                    >
                      {inCart.qty}
                    </span>
                  )}

                  <div style={{ minWidth: 0, paddingRight: inCart ? '26px' : 0 }}>
                    <div
                      style={{
                        fontSize: isMobile ? '12px' : '14px',
                        fontWeight: 500,
                        color: textMuted,
                      }}
                    >
                      {prod.category}
                    </div>
                    <div
                      className="font-heading"
                      style={{
                        fontSize: isMobile ? '16px' : '18px',
                        fontWeight: 700,
                        lineHeight: 1.35,
                        color: textPrimary,
                        marginTop: '3px',
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                        overflowWrap: 'anywhere',
                      }}
                    >
                      {prod.name}
                    </div>
                  </div>

                  <div
                    className="tabular-nums"
                    style={{
                      fontSize: isMobile ? '16px' : '18px',
                      fontWeight: 800,
                      color: '#0D9488',
                    }}
                  >
                    {formatCurrency(prod.price)}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Cart / Bill Summary */}
        <div
          style={{
            backgroundColor: cardBg,
            border: `1px solid ${border}`,
            borderRadius: '14px',
            padding: '16px',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
            minWidth: 0,
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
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
              {t.currentBill}
            </h2>
            {cart.length > 0 && (
              <button
                type="button"
                onClick={onClearCart}
                style={{
                  backgroundColor: 'transparent',
                  color: '#EF4444',
                  border: 'none',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Clear
              </button>
            )}
          </div>

          {/* Optional Customer Selector / Quick Add */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div style={{ display: 'flex', gap: '8px' }}>
              <select
                value={selectedCustomerId}
                onChange={(e) => onSelectCustomer(e.target.value)}
                aria-label="Select customer"
                style={{
                  flex: 1,
                  minWidth: 0,
                  padding: '9px 10px',
                  borderRadius: '8px',
                  border: `1px solid ${border}`,
                  backgroundColor: subtleBg,
                  color: textPrimary,
                  fontSize: '14px',
                  fontWeight: 500,
                }}
              >
                <option value="">Walk-in Customer (Optional)</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} {c.phone ? `(${c.phone})` : ''}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => setShowQuickAdd((prev) => !prev)}
                style={{
                  backgroundColor: subtleBg,
                  color: textPrimary,
                  border: `1px solid ${border}`,
                  borderRadius: '8px',
                  padding: '9px 12px',
                  fontSize: '14px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                }}
              >
                + Quick
              </button>
            </div>

            {showQuickAdd && (
              <form
                onSubmit={handleQuickAddSubmit}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                  padding: '10px',
                  borderRadius: '8px',
                  backgroundColor: subtleBg,
                  border: `1px solid ${border}`,
                }}
              >
                <input
                  type="text"
                  value={quickName}
                  onChange={(e) => setQuickName(e.target.value)}
                  placeholder="Customer name *"
                  required
                  style={{
                    padding: '8px 10px',
                    borderRadius: '6px',
                    border: `1px solid ${border}`,
                    backgroundColor: cardBg,
                    color: textPrimary,
                    fontSize: '14px',
                  }}
                />
                <input
                  type="tel"
                  value={quickPhone}
                  onChange={(e) => setQuickPhone(e.target.value)}
                  placeholder="Phone number"
                  style={{
                    padding: '8px 10px',
                    borderRadius: '6px',
                    border: `1px solid ${border}`,
                    backgroundColor: cardBg,
                    color: textPrimary,
                    fontSize: '14px',
                  }}
                />
                <button
                  type="submit"
                  style={{
                    backgroundColor: '#0D9488',
                    color: '#FFFFFF',
                    border: 'none',
                    borderRadius: '6px',
                    padding: '8px 12px',
                    fontSize: '14px',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Save & Select
                </button>
              </form>
            )}
          </div>

          {/* Cart Items */}
          {cart.length === 0 ? (
            <div
              style={{
                padding: '24px 12px',
                textAlign: 'center',
                fontSize: '14px',
                color: textMuted,
                border: `1px dashed ${border}`,
                borderRadius: '10px',
              }}
            >
              {t.emptyCart}
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {cart.map((item) => (
                <div
                  key={item.product.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '10px',
                    paddingBottom: '10px',
                    borderBottom: `1px solid ${border}`,
                  }}
                >
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div
                      style={{
                        fontSize: isMobile ? '14px' : '16px',
                        fontWeight: 600,
                        color: textPrimary,
                        overflowWrap: 'anywhere',
                      }}
                    >
                      {item.product.name}
                    </div>
                    <div
                      className="tabular-nums"
                      style={{ fontSize: '13px', color: textMuted }}
                    >
                      {formatCurrency(item.product.price)} each
                    </div>
                  </div>

                  <div
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      backgroundColor: subtleBg,
                      borderRadius: '8px',
                      padding: '4px',
                    }}
                  >
                    <button
                      type="button"
                      aria-label={`Decrease ${item.product.name}`}
                      onClick={() => onUpdateQty(item.product.id, -1)}
                      style={{
                        width: '28px',
                        height: '28px',
                        borderRadius: '6px',
                        border: `1px solid ${border}`,
                        backgroundColor: cardBg,
                        color: textPrimary,
                        fontSize: '16px',
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      -
                    </button>
                    <span
                      className="tabular-nums"
                      style={{
                        minWidth: '22px',
                        textAlign: 'center',
                        fontSize: '15px',
                        fontWeight: 700,
                        color: textPrimary,
                      }}
                    >
                      {item.qty}
                    </span>
                    <button
                      type="button"
                      aria-label={`Increase ${item.product.name}`}
                      onClick={() => onUpdateQty(item.product.id, 1)}
                      style={{
                        width: '28px',
                        height: '28px',
                        borderRadius: '6px',
                        border: `1px solid ${border}`,
                        backgroundColor: cardBg,
                        color: textPrimary,
                        fontSize: '16px',
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      +
                    </button>
                  </div>

                  <div
                    className="tabular-nums"
                    style={{
                      fontSize: isMobile ? '14px' : '16px',
                      fontWeight: 700,
                      color: textPrimary,
                      whiteSpace: 'nowrap',
                      minWidth: '72px',
                      textAlign: 'right',
                    }}
                  >
                    {formatCurrency(item.product.price * item.qty)}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Totals */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '6px',
              paddingTop: '4px',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '14px',
                color: textMuted,
              }}
            >
              <span>{t.subtotal}</span>
              <span className="tabular-nums">{formatCurrency(subtotal)}</span>
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                fontSize: isMobile ? '20px' : '24px',
                fontWeight: 800,
                color: textPrimary,
                marginTop: '4px',
              }}
            >
              <span>{t.grandTotal}</span>
              <span className="tabular-nums" style={{ color: '#0D9488' }}>
                {formatCurrency(subtotal)}
              </span>
            </div>
          </div>

          {/* Primary Actions: Save Bill & Print Receipt */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '10px',
            }}
          >
            <button
              type="button"
              disabled={cart.length === 0}
              onClick={onSaveBill}
              style={{
                backgroundColor: cart.length === 0 ? '#A7F3D0' : '#10B981',
                color: '#FFFFFF',
                border: 'none',
                borderRadius: '10px',
                padding: '12px 14px',
                fontSize: isMobile ? '14px' : '16px',
                fontWeight: 600,
                cursor: cart.length === 0 ? 'not-allowed' : 'pointer',
              }}
            >
              {t.saveBill}
            </button>
            <button
              type="button"
              disabled={cart.length === 0}
              onClick={onPrintReceipt}
              style={{
                backgroundColor: cart.length === 0 ? subtleBg : '#0D9488',
                color: cart.length === 0 ? textMuted : '#FFFFFF',
                border: 'none',
                borderRadius: '10px',
                padding: '12px 14px',
                fontSize: isMobile ? '14px' : '16px',
                fontWeight: 600,
                cursor: cart.length === 0 ? 'not-allowed' : 'pointer',
              }}
            >
              {t.printReceipt}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};