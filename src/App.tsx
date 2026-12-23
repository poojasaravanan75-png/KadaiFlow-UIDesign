import React, { useState, useMemo, useEffect } from 'react';
import type {
  Bill,
  BusinessSettings,
  CartItem as PosCartItem,
  Customer,
  NavTab,
  Product,
  StaffMember,
} from './types';
import {
  DEFAULT_CUSTOMERS,
  DEFAULT_PRODUCTS,
  DEFAULT_SETTINGS,
  DEFAULT_STAFF,
  STORAGE_KEYS,
  loadFromStorage,
  saveToStorage,
} from './storage';
import { DashboardView } from './components/DashboardView';
import { NewBillView } from './components/NewBillView';
import { BillHistoryView } from './components/BillHistoryView';
import { CustomersView } from './components/CustomersView';
import { ReportsView } from './components/ReportsView';
import { SettingsView } from './components/SettingsView';
import { ReceiptPreviewModal } from './components/ReceiptPreviewModal';

type AuthSubView =
  | 'login'
  | 'forgot-password'
  | 'password-reset'
  | 'email-verification';
type AppScreen =
  | 'landing'
  | 'auth'
  | 'register'
  | 'welcome'
  | 'trial-expired'
  | 'dashboard';

type PaymentStatus = 'Paid' | 'Unpaid';
type PaymentMethod = 'Cash' | 'UPI' | 'Card';
type OrderTypeOption = 'Dine-in' | 'Takeaway';
type PlanCycle = 'Free Trial' | 'Monthly' | 'Quarterly' | 'Annual';

type InvoiceLineItem = {
  name: string;
  qty: number;
  rate: number;
  amount: number;
};

type TransactionRow = {
  orderNum: number;
  table: string;
  orderType: OrderTypeOption;
  paymentMethod: PaymentMethod;
  paymentRef?: string;
  items: string;
  lineItems: InvoiceLineItem[];
  subtotal: number;
  discount: number;
  taxableAmount: number;
  amount: number;
  payment: PaymentStatus;
  dateTimeLabel: string;
  cashier: string;
  customer: string;
  device: string;
};

type MenuProduct = {
  id: string;
  name: string;
  category: string;
  price: number;
  description: string;
  availableForBilling: boolean;
  ordersLabel?: string;
};

type CartItem = {
  product: MenuProduct;
  qty: number;
};

type CategoryItem = {
  id: string;
  name: string;
  productCount: number;
};

type BillingSubView =
  | 'pos'
  | 'payment-success'
  | 'invoice-detail'
  | 'export-local';

type AdminRestaurantRecord = {
  id: string;
  name: string;
  owner: string;
  phone: string;
  email: string;
  cuisine: string;
  city: string;
  plan: PlanCycle | 'Free trial';
  renewsOrExpires: string;
  status: 'Active' | 'Trial' | 'Expired';
  paymentState: string;
};

const LANDING_BG_IMAGE =
  'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=1600&q=80';

const SALES_POINTS = [
  { label: 'Mon', value: 14200 },
  { label: 'Tue', value: 16800 },
  { label: 'Wed', value: 15400 },
  { label: 'Thu', value: 19200 },
  { label: 'Fri', value: 21500 },
  { label: 'Sat', value: 24900 },
  { label: 'Sun', value: 18450 },
];

const INITIAL_CATEGORIES: CategoryItem[] = [
  { id: 'cat-1', name: 'Breakfast/Tiffin', productCount: 0 },
  { id: 'cat-2', name: 'Lunch', productCount: 0 },
  { id: 'cat-3', name: 'Dinner', productCount: 0 },
  { id: 'cat-4', name: 'Snacks', productCount: 0 },
  { id: 'cat-5', name: 'Beverages', productCount: 0 },
  { id: 'cat-6', name: 'Desserts', productCount: 0 },
  { id: 'cat-7', name: 'Others', productCount: 0 },
];

const INITIAL_ADMIN_RESTAURANTS: AdminRestaurantRecord[] = [
  {
    id: 'r-1',
    name: 'Sri Krishna Bakery',
    owner: 'Karthik S.',
    phone: '9840112233',
    email: 'karthik@srikrishnabakery.in',
    cuisine: 'Bakery & Sweets',
    city: 'Chennai',
    plan: 'Annual',
    renewsOrExpires: '27 Nov 2027',
    status: 'Active',
    paymentState: 'Razorpay · Paid',
  },
  {
    id: 'r-2',
    name: 'Madurai Tiffin House',
    owner: 'Senthil M.',
    phone: '9840223344',
    email: 'senthil@maduraitiffin.in',
    cuisine: 'South Indian',
    city: 'Madurai',
    plan: 'Monthly',
    renewsOrExpires: '26 Dec 2026',
    status: 'Active',
    paymentState: 'Razorpay · Paid',
  },
  {
    id: 'r-3',
    name: 'Annapoorna Kitchen',
    owner: 'Arun K.',
    phone: '9840334455',
    email: 'arun@annapoornakitchen.in',
    cuisine: 'Tiffin & Filter Coffee',
    city: 'Chennai',
    plan: 'Free trial',
    renewsOrExpires: '27 Dec 2026',
    status: 'Trial',
    paymentState: 'No payment due',
  },
  {
    id: 'r-4',
    name: 'The Corner Cafe',
    owner: 'Divya R.',
    phone: '9840445566',
    email: 'divya@cornercafe.in',
    cuisine: 'Multi-Cuisine',
    city: 'Coimbatore',
    plan: 'Monthly',
    renewsOrExpires: '24 Nov 2026',
    status: 'Expired',
    paymentState: 'Renewal pending',
  },
];

function getKadaiPrefix(name: string): string {
  const cleaned = name.replace(/[^a-zA-Z]/g, '').toUpperCase();
  if (cleaned.length >= 2) return cleaned.slice(0, 2);
  if (cleaned.length === 1) return `${cleaned}K`;
  return 'KF';
}

function KadaiFlowLogo({ size = 30 }: { size?: number }) {
  const iconSize = Math.round(size * 0.56);
  return (
    <div
      style={{
        width: `${size}px`,
        height: `${size}px`,
        borderRadius: '8px',
        backgroundColor: '#ea580c',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        boxShadow: '0 6px 16px rgba(234, 88, 12, 0.32)',
      }}
    >
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 24 24"
        fill="none"
        stroke="#ffffff"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M8 3c0 1.5-1 2-1 3.5" />
        <path d="M12 2.5c0 1.5-1 2-1 3.5" />
        <path d="M16 3c0 1.5-1 2-1 3.5" />
        <path d="M4 11h16a6 6 0 0 1-6 6h-4a6 6 0 0 1-6-6Z" fill="#ffffff" />
        <path d="M8 19h8" />
      </svg>
    </div>
  );
}

export function HamburgerIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1="3" y1="6" x2="21" y2="6" />
      <line x1="3" y1="12" x2="21" y2="12" />
      <line x1="3" y1="18" x2="21" y2="18" />
    </svg>
  );
}

const STORAGE_KEY = 'kadaiflow-restaurant';

type SavedRestaurant = {
  name: string;
  owner: string;
  city: string;
  cuisine: string;
  email: string;
};

function loadSavedRestaurant(): SavedRestaurant | null {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
  } catch {
    return null;
  }
}

export default function App() {
  const savedRestaurant = useMemo(() => loadSavedRestaurant(), []);

  const [screen, setScreen] = useState<AppScreen>('landing');
  const [authSubView, setAuthSubView] = useState<AuthSubView>('login');
  const [, setMobileMenuOpen] = useState(false);
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false);

  const [windowWidth, setWindowWidth] = useState<number>(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1280
  );

  useEffect(() => {
    const handleResize = () => {
      const nextWidth = window.innerWidth;
      setWindowWidth(nextWidth);
      if (nextWidth > 640) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const isMobileView = windowWidth < 768;
  const isTabletView = windowWidth <= 900;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginStatus, setLoginStatus] = useState('');

  const [forgotIdentifier, setForgotIdentifier] = useState('');
  const [forgotStatus, setForgotStatus] = useState('');
  const [resetNewPassword, setResetNewPassword] = useState('');
  const [resetConfirmPassword, setResetConfirmPassword] = useState('');
  const [resetStatus, setResetStatus] = useState('');

  const [verificationNotice, setVerificationNotice] = useState('');
  const [localActionDialogMsg, setLocalActionDialogMsg] = useState('');

  const [restaurantName, setRestaurantName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [cuisine, setCuisine] = useState('South Indian');
  const [regPassword, setRegPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [registerStatus, setRegisterStatus] = useState('');
  const [isRegistered, setIsRegistered] = useState(false);

  const [registeredRestaurantName, setRegisteredRestaurantName] = useState(
    savedRestaurant?.name || ''
  );
  const [registeredOwnerName, setRegisteredOwnerName] = useState(
    savedRestaurant?.owner || ''
  );
  const [registeredCity, setRegisteredCity] = useState(
    savedRestaurant?.city || ''
  );
  const [registeredCuisine, setRegisteredCuisine] = useState(
    savedRestaurant?.cuisine || ''
  );

  const [activeNav, setActiveNav] = useState<NavTab>('New Bill');

  // POS Module State (persisted in localStorage)
  const [posProducts, setPosProducts] = useState<Product[]>(() =>
    loadFromStorage<Product[]>(STORAGE_KEYS.products, DEFAULT_PRODUCTS)
  );
  const [posCustomers, setPosCustomers] = useState<Customer[]>(() =>
    loadFromStorage<Customer[]>(STORAGE_KEYS.customers, DEFAULT_CUSTOMERS)
  );
  const [posStaff, setPosStaff] = useState<StaffMember[]>(() =>
    loadFromStorage<StaffMember[]>(STORAGE_KEYS.staff, DEFAULT_STAFF)
  );
  const [posSettings, setPosSettings] = useState<BusinessSettings>(() =>
    loadFromStorage<BusinessSettings>(STORAGE_KEYS.settings, DEFAULT_SETTINGS)
  );
  const [posBills, setPosBills] = useState<Bill[]>(() =>
    loadFromStorage<Bill[]>(STORAGE_KEYS.bills, [])
  );
  const [posCart, setPosCart] = useState<PosCartItem[]>([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>('');
  const [receiptModalBill, setReceiptModalBill] = useState<Bill | null>(null);

  // WhatsApp Web style Dark Mode theme sync
  const isDark = posSettings.theme === 'dark';

  useEffect(() => {
    const mode = isDark ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', mode);
    document.documentElement.classList.toggle('dark', isDark);
    document.body.classList.toggle('dark-mode', isDark);
  }, [isDark]);

  const themeBg = isDark ? '#0B141A' : '#F4F4F5';
  const themeSurface = isDark ? '#111B21' : '#FFFFFF';
  const themeElevated = isDark ? '#202C33' : '#F4F4F5';
  const themeBorder = isDark ? '#2A3942' : '#E4E4E7';
  const themeText = isDark ? '#E9EDEF' : '#18181B';
  const themeMuted = isDark ? '#8696A0' : '#64748B';
  const themeAccent = '#00A884';
  const themeAccentSoft = isDark ? 'rgba(0, 168, 132, 0.16)' : '#00A884';
  const themeAccentText = isDark ? '#00A884' : '#FFFFFF';

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.products, posProducts);
  }, [posProducts]);
  useEffect(() => {
    saveToStorage(STORAGE_KEYS.customers, posCustomers);
  }, [posCustomers]);
  useEffect(() => {
    saveToStorage(STORAGE_KEYS.staff, posStaff);
  }, [posStaff]);
  useEffect(() => {
    saveToStorage(STORAGE_KEYS.settings, posSettings);
  }, [posSettings]);
  useEffect(() => {
    saveToStorage(STORAGE_KEYS.bills, posBills);
  }, [posBills]);

  const currentBillNumber = useMemo(() => {
    const num = posSettings.autoNumbering
      ? posSettings.nextBillNumber
      : posBills.length + 1;
    return `${posSettings.billPrefix}${String(num).padStart(4, '0')}`;
  }, [
    posSettings.autoNumbering,
    posSettings.nextBillNumber,
    posSettings.billPrefix,
    posBills.length,
  ]);

  const handlePosAddToCart = (product: Product) => {
    setPosCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id ? { ...item, qty: item.qty + 1 } : item
        );
      }
      return [...prev, { product, qty: 1 }];
    });
  };

  const handlePosUpdateQty = (productId: string, delta: number) => {
    setPosCart((prev) =>
      prev
        .map((item) =>
          item.product.id === productId
            ? { ...item, qty: item.qty + delta }
            : item
        )
        .filter((item) => item.qty > 0)
    );
  };

  const handlePosQuickAddCustomer = (name: string, phone: string): Customer => {
    const newCust: Customer = {
      id: `cust-${Date.now()}`,
      name,
      phone,
      visits: 0,
      totalSpent: 0,
    };
    setPosCustomers((prev) => [newCust, ...prev]);
    return newCust;
  };

  const buildCurrentBill = (): Bill => {
    const subtotal = posCart.reduce(
      (sum, item) => sum + item.product.price * item.qty,
      0
    );
    const customer = posCustomers.find((c) => c.id === selectedCustomerId);
    return {
      id: `bill-${Date.now()}`,
      billNumber: currentBillNumber,
      createdAt: new Date().toISOString(),
      customerId: customer?.id,
      customerName: customer?.name,
      customerPhone: customer?.phone,
      items: posCart.map((item) => ({
        productId: item.product.id,
        name: item.product.name,
        category: item.product.category,
        unitPrice: item.product.price,
        qty: item.qty,
        lineTotal: item.product.price * item.qty,
      })),
      subtotal,
      grandTotal: subtotal,
    };
  };

  const handlePosSaveBill = () => {
    if (posCart.length === 0) return;
    const bill = buildCurrentBill();
    setPosBills((prev) => [bill, ...prev]);
    if (bill.customerId) {
      setPosCustomers((prev) =>
        prev.map((c) =>
          c.id === bill.customerId
            ? {
                ...c,
                visits: c.visits + 1,
                totalSpent: c.totalSpent + bill.grandTotal,
              }
            : c
        )
      );
    }
    if (posSettings.autoNumbering) {
      setPosSettings((prev) => ({
        ...prev,
        nextBillNumber: prev.nextBillNumber + 1,
      }));
    }
    setPosCart([]);
    setSelectedCustomerId('');
  };

  const handlePosPrintReceipt = () => {
    if (posCart.length === 0) return;
    const bill = buildCurrentBill();
    setReceiptModalBill(bill);
  };

  const handlePosSaveProduct = (
    product: Omit<Product, 'id'>,
    editId?: string
  ) => {
    if (editId) {
      setPosProducts((prev) =>
        prev.map((p) => (p.id === editId ? { ...product, id: editId } : p))
      );
    } else {
      setPosProducts((prev) => [
        ...prev,
        { ...product, id: `prod-${Date.now()}` },
      ]);
    }
  };

  const handlePosDeleteProduct = (id: string) => {
    setPosProducts((prev) => prev.filter((p) => p.id !== id));
  };

  const handlePosSaveCustomer = (
    customer: Omit<Customer, 'id' | 'visits' | 'totalSpent'>,
    editId?: string
  ) => {
    if (editId) {
      setPosCustomers((prev) =>
        prev.map((c) => (c.id === editId ? { ...c, ...customer } : c))
      );
    } else {
      setPosCustomers((prev) => [
        { ...customer, id: `cust-${Date.now()}`, visits: 0, totalSpent: 0 },
        ...prev,
      ]);
    }
  };

  const handlePosSaveStaff = (
    member: Omit<StaffMember, 'id'>,
    editId?: string
  ) => {
    if (editId) {
      setPosStaff((prev) =>
        prev.map((s) => (s.id === editId ? { ...member, id: editId } : s))
      );
    } else {
      setPosStaff((prev) => [
        ...prev,
        { ...member, id: `staff-${Date.now()}` },
      ]);
    }
  };

  const handlePosDeleteStaff = (id: string) => {
    setPosStaff((prev) => prev.filter((s) => s.id !== id));
  };

  const [billingSubView, setBillingSubView] = useState<BillingSubView>('pos');
  const [latestCompletedOrder] = useState<TransactionRow | null>(null);
  const [isOpenForService, setIsOpenForService] = useState(true);
  const [superAdminMode, setSuperAdminMode] = useState(false);
  const [productBanner, setProductBanner] = useState('');

  const goToLanding = () => {
    setMobileMenuOpen(false);
    setLoginStatus('');
    setRegisterStatus('');
    setScreen('landing');
  };

  const goToLogin = () => {
    setMobileMenuOpen(false);
    setLoginStatus('');
    setRegisterStatus('');
    setForgotStatus('');
    setResetStatus('');
    setVerificationNotice('');
    setSuperAdminMode(false);
    setAuthSubView('login');
    setScreen('auth');
  };

  const goToRegister = () => {
    setLoginStatus('');
    setRegisterStatus('');
    setIsRegistered(false);
    setScreen('register');
  };

  const goToWelcomeWorkspace = () => {
    setScreen('welcome');
  };

  const goToDashboard = () => {
    setMobileMenuOpen(false);
    setLoginStatus('');
    setRegisterStatus('');
    setSuperAdminMode(false);
    setActiveNav('New Bill');
    setBillingSubView('pos');
    setScreen('dashboard');
  };

  const handleNavSelect = (item: NavTab) => {
    setMobileMenuOpen(false);
    setSuperAdminMode(false);
    setProductBanner('');
    if (item === 'New Bill') {
      setBillingSubView('pos');
    }
    setActiveNav(item);
  };

  // Synced live with Settings -> Business Profile
  const displayRestaurantName =
    posSettings.businessName?.trim() ||
    registeredRestaurantName ||
    restaurantName.trim();
  const activeRestaurantName =
    displayRestaurantName.trim() || 'Your Restaurant';
  const displayVerificationEmail =
    regEmail.trim() || email.trim() || 'you@example.com';

  const handleLoginSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setLoginStatus('Please enter both Email/Phone and Password.');
      return;
    }
    goToWelcomeWorkspace();
  };

  const handleForgotSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!forgotIdentifier.trim()) {
      setForgotStatus('Please enter your registered email or phone number.');
      return;
    }
    setForgotStatus('');
    setResetStatus('');
    setAuthSubView('password-reset');
  };

  const handlePasswordResetSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!resetNewPassword.trim() || !resetConfirmPassword.trim()) {
      setResetStatus('Please enter and confirm your new password.');
      return;
    }
    if (resetNewPassword !== resetConfirmPassword) {
      setResetStatus('Passwords do not match.');
      return;
    }
    setPassword(resetNewPassword);
    setResetStatus('');
    setLoginStatus('Password updated. Sign in with your new password.');
    setAuthSubView('login');
  };

  const handleRegisterSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (
      !restaurantName.trim() ||
      !ownerName.trim() ||
      !phone.trim() ||
      !city.trim() ||
      !regEmail.trim() ||
      !regPassword.trim() ||
      !confirmPassword.trim()
    ) {
      setRegisterStatus('Please fill out all required fields.');
      setIsRegistered(false);
      return;
    }
    if (regPassword !== confirmPassword) {
      setRegisterStatus('Password and Confirm Password do not match.');
      setIsRegistered(false);
      return;
    }

    setRegisteredRestaurantName(restaurantName.trim());
    setRegisteredOwnerName(ownerName.trim());
    setRegisteredCity(city.trim());
    setRegisteredCuisine(cuisine);
    setPosSettings((prev) => ({
      ...prev,
      businessName: restaurantName.trim(),
      phone: phone.trim(),
    }));
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        name: restaurantName.trim(),
        owner: ownerName.trim(),
        city: city.trim(),
        cuisine,
        email: regEmail.trim(),
      })
    );
    setIsRegistered(true);
    setRegisterStatus('Your Kadai or Restaurant is Registered !');
  };

  const handleNewBill = () => {
    setMobileMenuOpen(false);
    setSuperAdminMode(false);
    setBillingSubView('pos');
    setActiveNav('New Bill');
  };

  // Fixed header subtitle for Settings & Customers
  const headerSubtitle = useMemo(() => {
    if (superAdminMode) return 'Super Admin & Lifecycle';
    if (activeNav === 'Settings') {
      return 'Settings • Business & POS Configuration';
    }
    if (activeNav === 'Customers') {
      return 'Customers';
    }
    if (activeNav === 'Bill History') return 'Bill History';
    if (activeNav === 'Reports') return 'Sales Reports & Local Workspace';
    if (activeNav === 'New Bill') {
      if (billingSubView === 'payment-success') {
        if (latestCompletedOrder?.paymentMethod === 'UPI')
          return 'Payment Success • UPI';
        if (latestCompletedOrder?.paymentMethod === 'Card')
          return 'Payment Success • Card';
        return 'Payment Success';
      }
      if (billingSubView === 'invoice-detail') return 'Invoice & 80mm Receipt';
      if (billingSubView === 'export-local') return 'Export • Local Data';
      return 'New Bill';
    }
    return isMobileView
      ? 'Dashboard • Mobile'
      : `Restaurant Dashboard • ${activeNav}`;
  }, [
    activeNav,
    billingSubView,
    isMobileView,
    latestCompletedOrder?.paymentMethod,
    superAdminMode,
  ]);

  const authHeaderLabel = useMemo(() => {
    if (authSubView === 'forgot-password') return 'Forgot Password';
    if (authSubView === 'password-reset') return 'Password Reset';
    if (authSubView === 'email-verification') return 'Email Verification';
    return 'Login';
  }, [authSubView]);

  const navItems: NavTab[] = [
    'Dashboard',
    'New Bill',
    'Bill History',
    'Customers',
    'Reports',
    'Settings',
  ];

  // Keep unused constants referenced cleanly
  void INITIAL_CATEGORIES;
  void INITIAL_ADMIN_RESTAURANTS;
  void SALES_POINTS;
  void getKadaiPrefix;
  void registeredOwnerName;
  void registeredCity;
  void registeredCuisine;

  const renderSidebarContent = () => (
    <>
      <div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '8px',
            padding: '4px 8px 16px',
            borderBottom: '1px solid rgba(148, 163, 184, 0.16)',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              minWidth: 0,
            }}
          >
            <KadaiFlowLogo size={32} />
            <div style={{ minWidth: 0 }}>
              <div
                style={{
                  fontSize: '13px',
                  fontWeight: 700,
                  letterSpacing: '0.03em',
                  whiteSpace: 'nowrap',
                }}
              >
                KADAI FLOW
              </div>
              {displayRestaurantName && (
                <div
                  style={{
                    fontSize: '10px',
                    color: '#cbd5e1',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {displayRestaurantName}
                </div>
              )}
            </div>
          </div>

          {isMobileView && (
            <button
              type="button"
              aria-label="Close navigation menu"
              onClick={() => setMobileMenuOpen(false)}
              style={{
                background: 'transparent',
                border: '1px solid rgba(148, 163, 184, 0.25)',
                color: '#cbd5e1',
                borderRadius: '6px',
                padding: '4px 8px',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer',
                flexShrink: 0,
              }}
            >
              ✕
            </button>
          )}
        </div>

        <nav
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '4px',
            marginTop: '14px',
          }}
        >
          {navItems.map((item) => {
            const active = !superAdminMode && activeNav === item;
            return (
              <button
                key={item}
                type="button"
                onClick={() => handleNavSelect(item)}
                style={{
                  textAlign: 'left',
                  backgroundColor: active ? themeAccentSoft : 'transparent',
                  color: active ? themeAccentText : '#8696A0',
                  border: active
                    ? `1px solid ${themeAccent}`
                    : '1px solid transparent',
                  borderRadius: '8px',
                  padding: '10px 12px',
                  fontSize: isMobileView ? '14px' : '16px',
                  fontWeight: active ? 600 : 500,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {item}
              </button>
            );
          })}
        </nav>
      </div>

      <button
        type="button"
        onClick={goToLogin}
        style={{
          width: '100%',
          boxSizing: 'border-box',
          backgroundColor: isDark ? '#202C33' : '#27272A',
          color: '#E9EDEF',
          border: isDark
            ? '1px solid #2A3942'
            : '1px solid rgba(161, 161, 170, 0.25)',
          borderRadius: '8px',
          padding: '8px 12px',
          fontSize: '12px',
          fontWeight: 600,
          cursor: 'pointer',
          marginTop: '14px',
        }}
      >
        ← Logout
      </button>
    </>
  );

  return (
    <div
      style={{
        minHeight: '100dvh',
        width: '100%',
        maxWidth: '100%',
        overflowX: 'clip',
        boxSizing: 'border-box',
        fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
        backgroundColor: screen === 'dashboard' ? themeBg : '#18181B',
        color: screen === 'dashboard' ? themeText : '#FFFFFF',
      }}
    >
      {localActionDialogMsg && (
        <div
          role="dialog"
          aria-modal="true"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 60,
            backgroundColor: 'rgba(15, 23, 42, 0.45)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
          }}
        >
          <div
            style={{
              width: '100%',
              maxWidth: '380px',
              boxSizing: 'border-box',
              backgroundColor: themeSurface,
              color: themeText,
              border: `1px solid ${themeBorder}`,
              borderRadius: '12px',
              padding: '20px',
              boxShadow: '0 20px 40px rgba(15, 23, 42, 0.25)',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
            }}
          >
            <div style={{ fontSize: '16px', fontWeight: 700 }}>
              Saved on this device.
            </div>
            <div style={{ fontSize: '12px', color: themeMuted }}>
              {localActionDialogMsg}
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'flex-end',
                marginTop: '6px',
              }}
            >
              <button
                type="button"
                onClick={() => setLocalActionDialogMsg('')}
                style={{
                  backgroundColor: isDark ? themeAccent : '#ea580c',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '8px 16px',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Continue
              </button>
            </div>
          </div>
        </div>
      )}

      {screen === 'trial-expired' && (
        <div
          style={{
            minHeight: '100dvh',
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: '#f8fafc',
            color: '#0f172a',
            padding: '20px',
            boxSizing: 'border-box',
          }}
        >
          <div
            style={{
              width: '100%',
              maxWidth: '460px',
              boxSizing: 'border-box',
              backgroundColor: '#ffffff',
              border: '1px solid #e2e8f0',
              borderRadius: '14px',
              padding: '26px',
              boxShadow: '0 12px 28px rgba(15, 23, 42, 0.08)',
            }}
          >
            <h2
              style={{ margin: '6px 0 6px', fontSize: '20px', fontWeight: 800 }}
            >
              Your free trial period has ended
            </h2>
            <p
              style={{
                margin: '0 0 18px',
                fontSize: '12px',
                color: '#64748b',
                lineHeight: 1.55,
              }}
            >
              Your restaurant menu, categories, and recorded bills remain safely
              stored in your local workspace. Choose a plan to renew
              subscription management.
            </p>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => {
                  setActiveNav('Settings');
                  setScreen('dashboard');
                }}
                style={{
                  backgroundColor: '#ea580c',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '9px 16px',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                View pricing plans →
              </button>
              <button
                type="button"
                onClick={goToDashboard}
                style={{
                  backgroundColor: '#ffffff',
                  color: '#334155',
                  border: '1px solid #cbd5e1',
                  borderRadius: '8px',
                  padding: '9px 14px',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Open local workspace
              </button>
            </div>
          </div>
        </div>
      )}

      {screen === 'welcome' && (
        <div
          style={{
            minHeight: '100dvh',
            width: '100%',
            backgroundColor: '#f8fafc',
            color: '#0f172a',
            display: 'grid',
            gridTemplateColumns: isTabletView
              ? 'minmax(0, 1fr)'
              : 'minmax(300px, 400px) minmax(0, 1fr)',
            minWidth: 0,
          }}
        >
          <div
            style={{
              position: 'relative',
              overflow: 'hidden',
              backgroundColor: '#0f172a',
              color: '#ffffff',
              padding: '28px 24px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: '20px',
              minWidth: 0,
              boxSizing: 'border-box',
            }}
          >
            <div
              aria-hidden="true"
              style={{
                position: 'absolute',
                inset: 0,
                backgroundImage: `url(${LANDING_BG_IMAGE})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                opacity: 0.26,
                pointerEvents: 'none',
              }}
            />
            <div
              aria-hidden="true"
              style={{
                position: 'absolute',
                inset: 0,
                background:
                  'linear-gradient(180deg, rgba(15, 23, 42, 0.58) 0%, rgba(15, 23, 42, 0.76) 100%)',
                pointerEvents: 'none',
              }}
            />

            <div style={{ position: 'relative', zIndex: 1 }}>
              <div
                style={{ display: 'flex', alignItems: 'center', gap: '10px' }}
              >
                <KadaiFlowLogo size={34} />
                <div>
                  <div
                    style={{
                      fontSize: '14px',
                      fontWeight: 700,
                      letterSpacing: '0.04em',
                    }}
                  >
                    KADAI FLOW
                  </div>
                  <div style={{ fontSize: '11px', color: '#94a3b8' }}>
                    By PRCBO Tech
                  </div>
                </div>
              </div>

              <h1
                style={{
                  fontSize: '24px',
                  fontWeight: 800,
                  lineHeight: 1.25,
                  marginTop: '28px',
                  marginBottom: '10px',
                }}
              >
                Keep the kitchen busy. Not the billing counter.
              </h1>
              <p
                style={{
                  fontSize: '12px',
                  color: '#cbd5e1',
                  lineHeight: 1.6,
                  margin: 0,
                }}
              >
                Reliable restaurant billing that keeps flowing, with or without
                the internet.
              </p>
            </div>

            <div
              style={{
                position: 'relative',
                zIndex: 1,
                fontSize: '11px',
                color: '#94a3b8',
              }}
            >
              Welcome • Your local workspace
            </div>
          </div>

          <div
            style={{
              padding: isTabletView ? '20px' : '36px 40px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              maxWidth: '640px',
              minWidth: 0,
              boxSizing: 'border-box',
            }}
          >
            <div
              style={{
                fontSize: '10px',
                fontWeight: 700,
                color: '#ea580c',
                textTransform: 'uppercase',
              }}
            >
              Welcome to Kadai Flow
            </div>
            <h2
              style={{
                margin: '4px 0 6px',
                fontSize: '24px',
                fontWeight: 800,
                color: '#0f172a',
              }}
            >
              Your business stays with you.
            </h2>
            <p
              style={{ margin: '0 0 20px', fontSize: '12px', color: '#64748b' }}
            >
              You&apos;re all set, {activeRestaurantName}
            </p>

            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
                marginBottom: '22px',
              }}
            >
              {[
                [
                  'Stored on this device',
                  'Products, sales and reports are kept local on this device.',
                ],
                [
                  'Open for business. Even offline.',
                  'No internet? No problem! Keep taking orders and recording payments.',
                ],
                [
                  'Backups are your safety net',
                  'Save regular backups to your device so you can restore anytime.',
                ],
              ].map(([title, desc]) => (
                <div
                  key={title}
                  style={{
                    backgroundColor: '#ffffff',
                    border: '1px solid #e2e8f0',
                    borderRadius: '10px',
                    padding: '12px 14px',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '12px',
                    boxSizing: 'border-box',
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div
                      style={{
                        fontSize: '13px',
                        fontWeight: 700,
                        color: '#0f172a',
                      }}
                    >
                      {title}
                    </div>
                    <div
                      style={{
                        fontSize: '11px',
                        color: '#64748b',
                        marginTop: '2px',
                      }}
                    >
                      {desc}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
              <button
                type="button"
                onClick={goToDashboard}
                style={{
                  backgroundColor: '#ea580c',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '10px 18px',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Open my restaurant dashboard →
              </button>

              <button
                type="button"
                onClick={() => setScreen('trial-expired')}
                style={{
                  backgroundColor: '#ffffff',
                  color: '#334155',
                  border: '1px solid #cbd5e1',
                  borderRadius: '8px',
                  padding: '10px 14px',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Trial status
              </button>
            </div>
          </div>
        </div>
      )}

      {(screen === 'landing' || screen === 'auth' || screen === 'register') && (
        <div
          style={{
            position: 'relative',
            minHeight: '100dvh',
            width: '100%',
            maxWidth: '100%',
            overflowX: 'clip',
            color: '#ffffff',
            backgroundColor: '#1e1b18',
            backgroundImage: `url(${LANDING_BG_IMAGE})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
            boxSizing: 'border-box',
          }}
        >
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundColor: 'rgba(15, 23, 42, 0.56)',
              pointerEvents: 'none',
            }}
          />

          <header
            style={{
              position: 'relative',
              zIndex: 20,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '18px 28px',
            }}
          >
            {screen === 'landing' ? (
              <span />
            ) : (
              <button
                type="button"
                onClick={() => {
                  if (screen === 'register') {
                    goToLogin();
                  } else if (authSubView !== 'login') {
                    setAuthSubView('login');
                  } else {
                    goToLanding();
                  }
                }}
                style={{
                  backgroundColor: 'rgba(15, 23, 42, 0.78)',
                  color: '#ffffff',
                  border: '1px solid rgba(255,255,255,0.2)',
                  borderRadius: '6px',
                  padding: '6px 12px',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                ← Back
              </button>
            )}

            {screen === 'landing' ? (
              <button
                type="button"
                onClick={goToLogin}
                style={{
                  background: 'transparent',
                  color: '#f8fafc',
                  border: 'none',
                  fontSize: '14px',
                  fontWeight: 500,
                  cursor: 'pointer',
                  padding: '4px 8px',
                }}
              >
                Login
              </button>
            ) : (
              <span style={{ fontSize: '12px', color: '#e2e8f0' }}>
                {screen === 'auth'
                  ? authHeaderLabel
                  : 'Restaurant Registration'}
              </span>
            )}
          </header>

          <main
            style={{
              position: 'relative',
              zIndex: 20,
              minHeight: 'calc(100dvh - 70px)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              padding: '20px 24px',
              boxSizing: 'border-box',
            }}
          >
            {screen === 'landing' && (
              <>
                <div style={{ marginBottom: '16px' }}>
                  <KadaiFlowLogo size={48} />
                </div>

                <h1
                  style={{
                    fontSize: 'clamp(32px, 5vw, 56px)',
                    fontWeight: 800,
                    letterSpacing: '0.06em',
                    lineHeight: 1.1,
                    margin: 0,
                    textTransform: 'uppercase',
                  }}
                >
                  KADAI FLOW
                </h1>

                <p
                  style={{
                    marginTop: '8px',
                    marginBottom: '22px',
                    fontSize: '12px',
                    color: '#e2e8f0',
                    letterSpacing: '0.03em',
                  }}
                >
                  Powered by PRCBO TECH
                </p>

                <button
                  type="button"
                  onClick={goToLogin}
                  style={{
                    backgroundColor: '#ea580c',
                    color: '#ffffff',
                    border: 'none',
                    fontSize: '13px',
                    fontWeight: 600,
                    padding: '9px 20px',
                    borderRadius: '6px',
                    boxShadow: '0 6px 16px rgba(234, 88, 12, 0.35)',
                    cursor: 'pointer',
                  }}
                >
                  Get started
                </button>
              </>
            )}

            {screen === 'auth' && authSubView === 'login' && (
              <form
                onSubmit={handleLoginSubmit}
                style={{
                  width: '100%',
                  maxWidth: '350px',
                  boxSizing: 'border-box',
                  backgroundColor: 'rgba(15, 23, 42, 0.92)',
                  border: '1px solid rgba(255, 255, 255, 0.16)',
                  borderRadius: '12px',
                  padding: '24px',
                  textAlign: 'left',
                  boxShadow: '0 18px 36px rgba(0, 0, 0, 0.45)',
                }}
              >
                <h2
                  style={{
                    margin: '0 0 4px 0',
                    fontSize: '20px',
                    fontWeight: 700,
                  }}
                >
                  Login
                </h2>
                <p
                  style={{
                    margin: '0 0 18px 0',
                    fontSize: '12px',
                    color: '#cbd5e1',
                  }}
                >
                  KADAI FLOW • Powered by PRCBO TECH
                </p>

                <label
                  htmlFor="login-id"
                  style={{
                    display: 'block',
                    fontSize: '12px',
                    color: '#e2e8f0',
                    marginBottom: '6px',
                  }}
                >
                  Email or Phone
                </label>
                <input
                  id="login-id"
                  type="text"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter email or phone"
                  style={{
                    width: '100%',
                    boxSizing: 'border-box',
                    padding: '9px 12px',
                    marginBottom: '12px',
                    borderRadius: '6px',
                    border: '1px solid rgba(148, 163, 184, 0.35)',
                    backgroundColor: '#1e293b',
                    color: '#ffffff',
                    fontSize: '13px',
                  }}
                />

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '6px',
                  }}
                >
                  <label
                    htmlFor="login-pass"
                    style={{ fontSize: '12px', color: '#e2e8f0' }}
                  >
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setForgotIdentifier(email);
                      setForgotStatus('');
                      setAuthSubView('forgot-password');
                    }}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: '#fb923c',
                      fontSize: '11px',
                      fontWeight: 600,
                      cursor: 'pointer',
                      padding: 0,
                    }}
                  >
                    Forgot password?
                  </button>
                </div>
                <input
                  id="login-pass"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  style={{
                    width: '100%',
                    boxSizing: 'border-box',
                    padding: '9px 12px',
                    marginBottom: '16px',
                    borderRadius: '6px',
                    border: '1px solid rgba(148, 163, 184, 0.35)',
                    backgroundColor: '#1e293b',
                    color: '#ffffff',
                    fontSize: '13px',
                  }}
                />

                <button
                  type="submit"
                  style={{
                    width: '100%',
                    backgroundColor: '#ea580c',
                    color: '#ffffff',
                    border: 'none',
                    fontSize: '13px',
                    fontWeight: 600,
                    padding: '10px 14px',
                    borderRadius: '6px',
                    cursor: 'pointer',
                  }}
                >
                  Sign in
                </button>

                <div
                  style={{
                    marginTop: '14px',
                    paddingTop: '12px',
                    borderTop: '1px solid rgba(148, 163, 184, 0.2)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    fontSize: '12px',
                    color: '#cbd5e1',
                  }}
                >
                  <span>New user?</span>
                  <button
                    type="button"
                    onClick={goToRegister}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: '#fb923c',
                      fontWeight: 600,
                      fontSize: '12px',
                      cursor: 'pointer',
                      padding: 0,
                    }}
                  >
                    Register Restaurant →
                  </button>
                </div>

                {loginStatus && (
                  <p
                    style={{
                      marginTop: '12px',
                      marginBottom: 0,
                      fontSize: '12px',
                      color: '#fdba74',
                    }}
                  >
                    {loginStatus}
                  </p>
                )}
              </form>
            )}

            {screen === 'auth' && authSubView === 'forgot-password' && (
              <form
                onSubmit={handleForgotSubmit}
                style={{
                  width: '100%',
                  maxWidth: '360px',
                  boxSizing: 'border-box',
                  backgroundColor: 'rgba(15, 23, 42, 0.92)',
                  border: '1px solid rgba(255, 255, 255, 0.16)',
                  borderRadius: '12px',
                  padding: '24px',
                  textAlign: 'left',
                  boxShadow: '0 18px 36px rgba(0, 0, 0, 0.45)',
                }}
              >
                <h2
                  style={{
                    margin: '4px 0 4px 0',
                    fontSize: '20px',
                    fontWeight: 700,
                  }}
                >
                  Forgot password?
                </h2>
                <p
                  style={{
                    margin: '0 0 16px 0',
                    fontSize: '12px',
                    color: '#cbd5e1',
                  }}
                >
                  Enter your registered email or phone number to reset your
                  password.
                </p>

                <label
                  htmlFor="forgot-id"
                  style={{
                    display: 'block',
                    fontSize: '12px',
                    color: '#e2e8f0',
                    marginBottom: '6px',
                  }}
                >
                  Email or Phone
                </label>
                <input
                  id="forgot-id"
                  type="text"
                  value={forgotIdentifier}
                  onChange={(e) => setForgotIdentifier(e.target.value)}
                  placeholder="you@example.com"
                  style={{
                    width: '100%',
                    boxSizing: 'border-box',
                    padding: '9px 12px',
                    marginBottom: '14px',
                    borderRadius: '6px',
                    border: '1px solid rgba(148, 163, 184, 0.35)',
                    backgroundColor: '#1e293b',
                    color: '#ffffff',
                    fontSize: '13px',
                  }}
                />

                <button
                  type="submit"
                  style={{
                    width: '100%',
                    backgroundColor: '#ea580c',
                    color: '#ffffff',
                    border: 'none',
                    fontSize: '13px',
                    fontWeight: 600,
                    padding: '10px 14px',
                    borderRadius: '6px',
                    cursor: 'pointer',
                  }}
                >
                  Continue to reset →
                </button>

                {forgotStatus && (
                  <p
                    style={{
                      marginTop: '10px',
                      marginBottom: 0,
                      fontSize: '12px',
                      color: '#fdba74',
                    }}
                  >
                    {forgotStatus}
                  </p>
                )}
              </form>
            )}

            {screen === 'auth' && authSubView === 'password-reset' && (
              <form
                onSubmit={handlePasswordResetSubmit}
                style={{
                  width: '100%',
                  maxWidth: '360px',
                  boxSizing: 'border-box',
                  backgroundColor: 'rgba(15, 23, 42, 0.92)',
                  border: '1px solid rgba(255, 255, 255, 0.16)',
                  borderRadius: '12px',
                  padding: '24px',
                  textAlign: 'left',
                  boxShadow: '0 18px 36px rgba(0, 0, 0, 0.45)',
                }}
              >
                <h2
                  style={{
                    margin: '4px 0 4px 0',
                    fontSize: '20px',
                    fontWeight: 700,
                  }}
                >
                  Set new password
                </h2>
                <p
                  style={{
                    margin: '0 0 16px 0',
                    fontSize: '12px',
                    color: '#cbd5e1',
                    overflowWrap: 'anywhere',
                  }}
                >
                  Resetting for {forgotIdentifier || 'your account'}
                </p>

                <label
                  htmlFor="reset-new-pass"
                  style={{
                    display: 'block',
                    fontSize: '12px',
                    color: '#e2e8f0',
                    marginBottom: '6px',
                  }}
                >
                  New Password
                </label>
                <input
                  id="reset-new-pass"
                  type="password"
                  value={resetNewPassword}
                  onChange={(e) => setResetNewPassword(e.target.value)}
                  placeholder="Enter new password"
                  style={{
                    width: '100%',
                    boxSizing: 'border-box',
                    padding: '9px 12px',
                    marginBottom: '12px',
                    borderRadius: '6px',
                    border: '1px solid rgba(148, 163, 184, 0.35)',
                    backgroundColor: '#1e293b',
                    color: '#ffffff',
                    fontSize: '13px',
                  }}
                />

                <label
                  htmlFor="reset-confirm-pass"
                  style={{
                    display: 'block',
                    fontSize: '12px',
                    color: '#e2e8f0',
                    marginBottom: '6px',
                  }}
                >
                  Confirm New Password
                </label>
                <input
                  id="reset-confirm-pass"
                  type="password"
                  value={resetConfirmPassword}
                  onChange={(e) => setResetConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  style={{
                    width: '100%',
                    boxSizing: 'border-box',
                    padding: '9px 12px',
                    marginBottom: '14px',
                    borderRadius: '6px',
                    border: '1px solid rgba(148, 163, 184, 0.35)',
                    backgroundColor: '#1e293b',
                    color: '#ffffff',
                    fontSize: '13px',
                  }}
                />

                <button
                  type="submit"
                  style={{
                    width: '100%',
                    backgroundColor: '#ea580c',
                    color: '#ffffff',
                    border: 'none',
                    fontSize: '13px',
                    fontWeight: 600,
                    padding: '10px 14px',
                    borderRadius: '6px',
                    cursor: 'pointer',
                  }}
                >
                  Update password
                </button>

                {resetStatus && (
                  <p
                    style={{
                      marginTop: '10px',
                      marginBottom: 0,
                      fontSize: '12px',
                      color: '#fdba74',
                    }}
                  >
                    {resetStatus}
                  </p>
                )}
              </form>
            )}

            {screen === 'auth' && authSubView === 'email-verification' && (
              <div
                style={{
                  width: '100%',
                  maxWidth: '380px',
                  boxSizing: 'border-box',
                  backgroundColor: 'rgba(15, 23, 42, 0.94)',
                  border: '1px solid rgba(255, 255, 255, 0.16)',
                  borderRadius: '12px',
                  padding: '24px',
                  textAlign: 'left',
                  boxShadow: '0 18px 36px rgba(0, 0, 0, 0.45)',
                }}
              >
                <h2
                  style={{
                    margin: '4px 0 6px 0',
                    fontSize: '20px',
                    fontWeight: 700,
                  }}
                >
                  Verify your email address.
                </h2>
                <p
                  style={{
                    margin: '0 0 14px 0',
                    fontSize: '12px',
                    color: '#cbd5e1',
                    lineHeight: 1.5,
                    overflowWrap: 'anywhere',
                  }}
                >
                  A verification link has been sent to{' '}
                  <strong style={{ color: '#ffffff' }}>
                    {displayVerificationEmail}
                  </strong>
                  . Check your inbox to activate your restaurant workspace.
                </p>

                <button
                  type="button"
                  onClick={goToWelcomeWorkspace}
                  style={{
                    width: '100%',
                    backgroundColor: '#ea580c',
                    color: '#ffffff',
                    border: 'none',
                    fontSize: '13px',
                    fontWeight: 600,
                    padding: '10px 14px',
                    borderRadius: '6px',
                    cursor: 'pointer',
                  }}
                >
                  I&apos;ve verified my email →
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setVerificationNotice(
                      `Verification email resent to ${displayVerificationEmail}.`
                    )
                  }
                  style={{
                    marginTop: '10px',
                    width: '100%',
                    backgroundColor: 'transparent',
                    color: '#cbd5e1',
                    border: '1px solid rgba(148, 163, 184, 0.35)',
                    fontSize: '12px',
                    fontWeight: 600,
                    padding: '8px 12px',
                    borderRadius: '6px',
                    cursor: 'pointer',
                  }}
                >
                  Resend verification link
                </button>

                {verificationNotice && (
                  <p
                    style={{
                      marginTop: '10px',
                      marginBottom: 0,
                      fontSize: '12px',
                      color: '#86efac',
                    }}
                  >
                    {verificationNotice}
                  </p>
                )}
              </div>
            )}

            {screen === 'register' && (
              <form
                onSubmit={handleRegisterSubmit}
                style={{
                  width: '100%',
                  maxWidth: '400px',
                  boxSizing: 'border-box',
                  backgroundColor: 'rgba(15, 23, 42, 0.92)',
                  border: '1px solid rgba(255, 255, 255, 0.16)',
                  borderRadius: '12px',
                  padding: '22px',
                  textAlign: 'left',
                  boxShadow: '0 18px 36px rgba(0, 0, 0, 0.45)',
                }}
              >
                <h2
                  style={{
                    margin: '0 0 4px 0',
                    fontSize: '20px',
                    fontWeight: 700,
                  }}
                >
                  Restaurant Registration
                </h2>
                <p
                  style={{
                    margin: '0 0 14px 0',
                    fontSize: '12px',
                    color: '#cbd5e1',
                  }}
                >
                  Onboard your kadai on KADAI FLOW
                </p>

                <label
                  htmlFor="reg-name"
                  style={{
                    display: 'block',
                    fontSize: '12px',
                    color: '#e2e8f0',
                    marginBottom: '4px',
                  }}
                >
                  Restaurant / Kadai Name
                </label>
                <input
                  id="reg-name"
                  type="text"
                  value={restaurantName}
                  onChange={(e) => setRestaurantName(e.target.value)}
                  placeholder="Enter restaurant or kadai name"
                  style={{
                    width: '100%',
                    boxSizing: 'border-box',
                    padding: '8px 12px',
                    marginBottom: '10px',
                    borderRadius: '6px',
                    border: '1px solid rgba(148, 163, 184, 0.35)',
                    backgroundColor: '#1e293b',
                    color: '#ffffff',
                    fontSize: '13px',
                  }}
                />

                <label
                  htmlFor="reg-owner"
                  style={{
                    display: 'block',
                    fontSize: '12px',
                    color: '#e2e8f0',
                    marginBottom: '4px',
                  }}
                >
                  Owner Name
                </label>
                <input
                  id="reg-owner"
                  type="text"
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                  placeholder="Enter owner name"
                  style={{
                    width: '100%',
                    boxSizing: 'border-box',
                    padding: '8px 12px',
                    marginBottom: '10px',
                    borderRadius: '6px',
                    border: '1px solid rgba(148, 163, 184, 0.35)',
                    backgroundColor: '#1e293b',
                    color: '#ffffff',
                    fontSize: '13px',
                  }}
                />

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)',
                    gap: '10px',
                    marginBottom: '10px',
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <label
                      htmlFor="reg-phone"
                      style={{
                        display: 'block',
                        fontSize: '12px',
                        color: '#e2e8f0',
                        marginBottom: '4px',
                      }}
                    >
                      Phone Number
                    </label>
                    <input
                      id="reg-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="1234567890"
                      style={{
                        width: '100%',
                        boxSizing: 'border-box',
                        padding: '8px 12px',
                        borderRadius: '6px',
                        border: '1px solid rgba(148, 163, 184, 0.35)',
                        backgroundColor: '#1e293b',
                        color: '#ffffff',
                        fontSize: '13px',
                      }}
                    />
                  </div>

                  <div style={{ minWidth: 0 }}>
                    <label
                      htmlFor="reg-city"
                      style={{
                        display: 'block',
                        fontSize: '12px',
                        color: '#e2e8f0',
                        marginBottom: '4px',
                      }}
                    >
                      City
                    </label>
                    <input
                      id="reg-city"
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Enter city"
                      style={{
                        width: '100%',
                        boxSizing: 'border-box',
                        padding: '8px 12px',
                        borderRadius: '6px',
                        border: '1px solid rgba(148, 163, 184, 0.35)',
                        backgroundColor: '#1e293b',
                        color: '#ffffff',
                        fontSize: '13px',
                      }}
                    />
                  </div>
                </div>

                <label
                  htmlFor="reg-email"
                  style={{
                    display: 'block',
                    fontSize: '12px',
                    color: '#e2e8f0',
                    marginBottom: '4px',
                  }}
                >
                  Email
                </label>
                <input
                  id="reg-email"
                  type="email"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="Enter email address"
                  style={{
                    width: '100%',
                    boxSizing: 'border-box',
                    padding: '8px 12px',
                    marginBottom: '10px',
                    borderRadius: '6px',
                    border: '1px solid rgba(148, 163, 184, 0.35)',
                    backgroundColor: '#1e293b',
                    color: '#ffffff',
                    fontSize: '13px',
                  }}
                />

                <label
                  htmlFor="reg-cuisine"
                  style={{
                    display: 'block',
                    fontSize: '12px',
                    color: '#e2e8f0',
                    marginBottom: '4px',
                  }}
                >
                  Primary Cuisine
                </label>
                <select
                  id="reg-cuisine"
                  value={cuisine}
                  onChange={(e) => setCuisine(e.target.value)}
                  style={{
                    width: '100%',
                    boxSizing: 'border-box',
                    padding: '8px 12px',
                    marginBottom: '10px',
                    borderRadius: '6px',
                    border: '1px solid rgba(148, 163, 184, 0.35)',
                    backgroundColor: '#1e293b',
                    color: '#ffffff',
                    fontSize: '13px',
                  }}
                >
                  <option value="South Indian">South Indian</option>
                  <option value="Tiffin & Filter Coffee">
                    Tiffin &amp; Filter Coffee
                  </option>
                  <option value="Multi-Cuisine">Multi-Cuisine</option>
                  <option value="Bakery & Sweets">Bakery &amp; Sweets</option>
                </select>

                <label
                  htmlFor="reg-password"
                  style={{
                    display: 'block',
                    fontSize: '12px',
                    color: '#e2e8f0',
                    marginBottom: '4px',
                  }}
                >
                  Password
                </label>
                <input
                  id="reg-password"
                  type="password"
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  placeholder="Create a password"
                  style={{
                    width: '100%',
                    boxSizing: 'border-box',
                    padding: '8px 12px',
                    marginBottom: '10px',
                    borderRadius: '6px',
                    border: '1px solid rgba(148, 163, 184, 0.35)',
                    backgroundColor: '#1e293b',
                    color: '#ffffff',
                    fontSize: '13px',
                  }}
                />

                <label
                  htmlFor="reg-confirm-password"
                  style={{
                    display: 'block',
                    fontSize: '12px',
                    color: '#e2e8f0',
                    marginBottom: '4px',
                  }}
                >
                  Confirm Password
                </label>
                <input
                  id="reg-confirm-password"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter your password"
                  style={{
                    width: '100%',
                    boxSizing: 'border-box',
                    padding: '8px 12px',
                    marginBottom: '14px',
                    borderRadius: '6px',
                    border: '1px solid rgba(148, 163, 184, 0.35)',
                    backgroundColor: '#1e293b',
                    color: '#ffffff',
                    fontSize: '13px',
                  }}
                />

                <button
                  type="submit"
                  style={{
                    width: '100%',
                    backgroundColor: '#ea580c',
                    color: '#ffffff',
                    border: 'none',
                    fontSize: '13px',
                    fontWeight: 600,
                    padding: '10px 14px',
                    borderRadius: '6px',
                    cursor: 'pointer',
                  }}
                >
                  Register Restaurant
                </button>

                {registerStatus && (
                  <div
                    style={{
                      marginTop: '12px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px',
                    }}
                  >
                    <p
                      style={{ margin: 0, fontSize: '12px', color: '#fdba74' }}
                    >
                      {registerStatus}
                    </p>
                    {isRegistered && (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            setVerificationNotice('');
                            setAuthSubView('email-verification');
                            setScreen('auth');
                          }}
                          style={{
                            width: '100%',
                            backgroundColor: '#ea580c',
                            color: '#ffffff',
                            border: 'none',
                            fontSize: '12px',
                            fontWeight: 600,
                            padding: '8px 12px',
                            borderRadius: '6px',
                            cursor: 'pointer',
                          }}
                        >
                          Verify Email →
                        </button>
                        <button
                          type="button"
                          onClick={goToWelcomeWorkspace}
                          style={{
                            width: '100%',
                            backgroundColor: '#1e293b',
                            color: '#fb923c',
                            border: '1px solid rgba(251, 146, 60, 0.5)',
                            fontSize: '12px',
                            fontWeight: 600,
                            padding: '8px 12px',
                            borderRadius: '6px',
                            cursor: 'pointer',
                          }}
                        >
                          Continue to Welcome Workspace →
                        </button>
                      </>
                    )}
                  </div>
                )}
              </form>
            )}
          </main>
        </div>
      )}

      {screen === 'dashboard' && (
        <div
          style={{
            display: 'flex',
            flexDirection: 'row',
            minHeight: '100dvh',
            width: '100%',
            maxWidth: '100%',
            overflowX: 'clip',
            backgroundColor: themeBg,
            color: themeText,
            boxSizing: 'border-box',
          }}
        >
          {!isMobileView && (
            <aside
              style={{
                width: isTabletView ? '184px' : '220px',
                flexShrink: 0,
                backgroundColor: isDark ? '#111B21' : '#18181B',
                color: '#E9EDEF',
                borderRight: isDark ? '1px solid #2A3942' : 'none',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                padding: isTabletView ? '14px 10px' : '18px 14px',
                boxSizing: 'border-box',
              }}
            >
              {renderSidebarContent()}
            </aside>
          )}

          <div
            style={{
              flex: 1,
              minWidth: 0,
              display: 'flex',
              flexDirection: 'column',
              boxSizing: 'border-box',
            }}
          >
            <header
              style={{
                backgroundColor: themeSurface,
                borderBottom: `1px solid ${themeBorder}`,
                padding: isMobileView
                  ? '12px 16px'
                  : isTabletView
                  ? '12px 16px'
                  : '12px 22px',
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '8px',
                boxSizing: 'border-box',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  minWidth: 0,
                }}
              >
                {isMobileView && (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      minWidth: 0,
                    }}
                  >
                    <div
                      style={{
                        backgroundColor: '#F59E0B',
                        borderRadius: '8px',
                        padding: '3px',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <KadaiFlowLogo size={22} />
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div
                        className="font-heading"
                        style={{
                          fontSize: '12px',
                          fontWeight: 700,
                          letterSpacing: '0.03em',
                          color: themeText,
                          lineHeight: 1.15,
                        }}
                      >
                        KADAI FLOW
                      </div>
                      <div
                        style={{
                          fontSize: '11px',
                          color: themeMuted,
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {superAdminMode
                          ? 'PRCBO Tech · Super Admin'
                          : `${activeRestaurantName} • ${activeNav}`}
                      </div>
                    </div>
                  </div>
                )}

                {!isMobileView && (
                  <div style={{ minWidth: 0 }}>
                    <div
                      style={{
                        fontSize: '14px',
                        fontWeight: 700,
                        color: themeText,
                      }}
                    >
                      {superAdminMode
                        ? 'PRCBO Tech · Super Admin'
                        : activeRestaurantName}
                    </div>
                    <div style={{ fontSize: '11px', color: themeMuted }}>
                      {headerSubtitle}
                    </div>
                  </div>
                )}
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  flexWrap: 'wrap',
                  flexShrink: 0,
                }}
              >
                {!isMobileView && (
                  <button
                    type="button"
                    aria-label="Export"
                    onClick={() => {
                      setSuperAdminMode(false);
                      setActiveNav('New Bill');
                      setBillingSubView('export-local');
                    }}
                    style={{
                      backgroundColor: themeElevated,
                      color: themeText,
                      border: `1px solid ${themeBorder}`,
                      borderRadius: '8px',
                      padding: '5px 9px',
                      fontSize: '11px',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    Export
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setIsOpenForService((prev) => !prev)}
                  style={{
                    backgroundColor: isOpenForService
                      ? isDark
                        ? 'rgba(0, 168, 132, 0.16)'
                        : '#ecfdf5'
                      : isDark
                      ? 'rgba(239, 68, 68, 0.16)'
                      : '#fef2f2',
                    color: isOpenForService
                      ? isDark
                        ? '#00A884'
                        : '#047857'
                      : '#ef4444',
                    border: `1px solid ${
                      isOpenForService
                        ? isDark
                          ? '#00A884'
                          : '#a7f3d0'
                        : isDark
                        ? '#ef4444'
                        : '#fecaca'
                    }`,
                    borderRadius: '999px',
                    padding: '5px 10px',
                    fontSize: '11px',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  {isOpenForService ? '• Online' : '• Closed'}
                </button>

                <button
                  type="button"
                  onClick={handleNewBill}
                  style={{
                    backgroundColor: isDark ? '#00A884' : '#ea580c',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '8px',
                    padding: isMobileView ? '10px 14px' : '11px 16px',
                    fontSize: isMobileView ? '14px' : '16px',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  + New Bill
                </button>
              </div>
            </header>

            <main
              style={{
                padding: isMobileView
                  ? '12px 12px 144px'
                  : isTabletView
                  ? '16px'
                  : '20px 22px',
                display: 'flex',
                flexDirection: 'column',
                gap: '14px',
                minWidth: 0,
                boxSizing: 'border-box',
              }}
            >
              {productBanner && (
                <div
                  style={{
                    backgroundColor: '#fff7ed',
                    border: '1px solid #fed7aa',
                    color: '#9a3412',
                    borderRadius: '8px',
                    padding: '9px 14px',
                    fontSize: '12px',
                    fontWeight: 600,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '10px',
                  }}
                >
                  <span style={{ minWidth: 0, overflowWrap: 'anywhere' }}>
                    {productBanner}
                  </span>
                  <button
                    type="button"
                    onClick={() => setProductBanner('')}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: '#9a3412',
                      fontWeight: 700,
                      cursor: 'pointer',
                      flexShrink: 0,
                    }}
                  >
                    ✕
                  </button>
                </div>
              )}

              {activeNav === 'Dashboard' ? (
                <DashboardView
                  bills={posBills}
                  products={posProducts}
                  customers={posCustomers}
                  language={posSettings.language}
                  isDark={isDark}
                  isMobile={isMobileView}
                  onNavigate={(tab) => setActiveNav(tab)}
                />
              ) : activeNav === 'New Bill' ? (
                <NewBillView
                  products={posProducts}
                  customers={posCustomers}
                  cart={posCart}
                  billNumber={currentBillNumber}
                  settings={posSettings}
                  language={posSettings.language}
                  isDark={isDark}
                  isMobile={isMobileView}
                  selectedCustomerId={selectedCustomerId}
                  onSelectCustomer={setSelectedCustomerId}
                  onQuickAddCustomer={handlePosQuickAddCustomer}
                  onAddToCart={handlePosAddToCart}
                  onUpdateQty={handlePosUpdateQty}
                  onClearCart={() => setPosCart([])}
                  onSaveBill={handlePosSaveBill}
                  onPrintReceipt={handlePosPrintReceipt}
                />
              ) : activeNav === 'Bill History' ? (
                <BillHistoryView
                  bills={posBills}
                  language={posSettings.language}
                  isDark={isDark}
                  isMobile={isMobileView}
                  onReprintBill={(bill) => setReceiptModalBill(bill)}
                  onDownloadPdf={(bill) => {
                    setReceiptModalBill(bill);
                  }}
                />
              ) : activeNav === 'Customers' ? (
                <CustomersView
                  customers={posCustomers}
                  language={posSettings.language}
                  isDark={isDark}
                  isMobile={isMobileView}
                  onSaveCustomer={handlePosSaveCustomer}
                />
              ) : activeNav === 'Reports' ? (
                <ReportsView
                  bills={posBills}
                  language={posSettings.language}
                  isDark={isDark}
                  isMobile={isMobileView}
                />
              ) : activeNav === 'Settings' ? (
                <SettingsView
                  settings={posSettings}
                  products={posProducts}
                  staff={posStaff}
                  language={posSettings.language}
                  isDark={isDark}
                  isMobile={isMobileView}
                  onUpdateSettings={(patch) =>
                    setPosSettings((prev) => ({ ...prev, ...patch }))
                  }
                  onSaveProduct={handlePosSaveProduct}
                  onDeleteProduct={handlePosDeleteProduct}
                  onSaveStaff={handlePosSaveStaff}
                  onDeleteStaff={handlePosDeleteStaff}
                />
              ) : null}
            </main>

            {isMobileView && mobileMoreOpen && (
              <>
                <div
                  onClick={() => setMobileMoreOpen(false)}
                  style={{
                    position: 'fixed',
                    inset: 0,
                    zIndex: 49,
                    backgroundColor: 'rgba(11, 20, 26, 0.72)',
                  }}
                />
                <div
                  role="dialog"
                  aria-label="More navigation options"
                  style={{
                    position: 'fixed',
                    bottom: '64px',
                    left: 0,
                    right: 0,
                    zIndex: 50,
                    backgroundColor: isDark ? '#111B21' : '#18181B',
                    borderTop: isDark
                      ? '1px solid #2A3942'
                      : '1px solid #27272A',
                    borderTopLeftRadius: '14px',
                    borderTopRightRadius: '14px',
                    padding: '12px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '6px',
                  }}
                >
                  {(['Customers', 'Reports', 'Settings'] as NavTab[]).map(
                    (item) => {
                      const active = !superAdminMode && activeNav === item;
                      return (
                        <button
                          key={item}
                          type="button"
                          onClick={() => {
                            handleNavSelect(item);
                            setMobileMoreOpen(false);
                          }}
                          style={{
                            textAlign: 'left',
                            backgroundColor: active
                              ? themeAccentSoft
                              : isDark
                              ? '#202C33'
                              : '#27272A',
                            color: active ? themeAccentText : '#E9EDEF',
                            border: active
                              ? `1px solid ${themeAccent}`
                              : 'none',
                            borderRadius: '8px',
                            padding: '11px 14px',
                            fontSize: '13px',
                            fontWeight: 600,
                            cursor: 'pointer',
                          }}
                        >
                          {item}
                        </button>
                      );
                    }
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMoreOpen(false);
                      goToLogin();
                    }}
                    style={{
                      textAlign: 'left',
                      backgroundColor: 'transparent',
                      color: '#8696A0',
                      border: isDark
                        ? '1px solid #2A3942'
                        : '1px solid #27272A',
                      borderRadius: '8px',
                      padding: '11px 14px',
                      fontSize: '13px',
                      fontWeight: 600,
                      cursor: 'pointer',
                      marginTop: '2px',
                    }}
                  >
                    ← Logout
                  </button>
                </div>
              </>
            )}

            {isMobileView && (
              <nav
                aria-label="Mobile Bottom Navigation"
                style={{
                  position: 'fixed',
                  bottom: '12px',
                  left: '12px',
                  right: '12px',
                  zIndex: 50,
                  backgroundColor: isDark ? '#111B21' : '#18181B',
                  border: isDark ? '1px solid #2A3942' : 'none',
                  borderRadius: '9999px',
                  padding: '8px 12px',
                  boxShadow:
                    '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  boxSizing: 'border-box',
                }}
              >
                {(
                  [
                    { label: 'New Bill', tab: 'New Bill', icon: '🧾' },
                    { label: 'Settings', tab: 'Settings', icon: '🍽️' },
                    { label: 'Dashboard', tab: 'Dashboard', icon: '📊' },
                    { label: 'History', tab: 'Bill History', icon: '🕒' },
                  ] as { label: string; tab: NavTab; icon: string }[]
                ).map((entry) => {
                  const active = !superAdminMode && activeNav === entry.tab;
                  return (
                    <button
                      key={entry.tab}
                      type="button"
                      onClick={() => {
                        setMobileMoreOpen(false);
                        handleNavSelect(entry.tab);
                      }}
                      style={{
                        backgroundColor: active
                          ? themeAccentSoft
                          : 'transparent',
                        border: active ? `1px solid ${themeAccent}` : 'none',
                        borderRadius: '9999px',
                        color: active ? themeAccentText : '#8696A0',
                        fontSize: '12px',
                        fontWeight: active ? 600 : 500,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px',
                        cursor: 'pointer',
                        padding: active ? '8px 14px' : '8px 10px',
                      }}
                    >
                      <span style={{ fontSize: '15px', lineHeight: 1 }}>
                        {entry.icon}
                      </span>
                      {active && <span>{entry.label}</span>}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => setMobileMoreOpen((prev) => !prev)}
                  style={{
                    backgroundColor:
                      mobileMoreOpen ||
                      (!superAdminMode &&
                        (activeNav === 'Customers' ||
                          activeNav === 'Reports' ||
                          activeNav === 'Settings'))
                        ? themeAccentSoft
                        : 'transparent',
                    border:
                      mobileMoreOpen ||
                      (!superAdminMode &&
                        (activeNav === 'Customers' ||
                          activeNav === 'Reports' ||
                          activeNav === 'Settings'))
                        ? `1px solid ${themeAccent}`
                        : 'none',
                    borderRadius: '9999px',
                    color:
                      mobileMoreOpen ||
                      (!superAdminMode &&
                        (activeNav === 'Customers' ||
                          activeNav === 'Reports' ||
                          activeNav === 'Settings'))
                        ? themeAccentText
                        : '#8696A0',
                    fontSize: '12px',
                    fontWeight: mobileMoreOpen ? 600 : 500,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                    cursor: 'pointer',
                    padding:
                      mobileMoreOpen ||
                      (!superAdminMode &&
                        (activeNav === 'Customers' ||
                          activeNav === 'Reports' ||
                          activeNav === 'Settings'))
                        ? '8px 14px'
                        : '8px 10px',
                  }}
                >
                  <span style={{ fontSize: '15px', lineHeight: 1 }}>⋯</span>
                  {(mobileMoreOpen ||
                    (!superAdminMode &&
                      (activeNav === 'Customers' ||
                        activeNav === 'Reports' ||
                        activeNav === 'Settings'))) && <span>More</span>}
                </button>
              </nav>
            )}
          </div>
        </div>
      )}
      {receiptModalBill && (
        <ReceiptPreviewModal
          bill={receiptModalBill}
          settings={posSettings}
          onClose={() => setReceiptModalBill(null)}
        />
      )}
    </div>
  );
}
