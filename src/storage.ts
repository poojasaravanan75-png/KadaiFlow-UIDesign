import type {
  Bill,
  BusinessSettings,
  Customer,
  Product,
  StaffMember,
} from './types';

export const STORAGE_KEYS = {
  settings: 'kadaiflow_settings_v2',
  products: 'kadaiflow_products_v2',
  bills: 'kadaiflow_bills_v2',
  customers: 'kadaiflow_customers_v2',
  staff: 'kadaiflow_staff_v2',
  auth: 'kadaiflow_auth_v2',
} as const;

export const DEFAULT_SETTINGS: BusinessSettings = {
  businessName: 'KadaiFlow Kitchen',
  logoDataUrl: '',
  phone: '+91 98765 43210',
  address: '42 Anna Salai, Teynampet, Chennai 600018',
  billPrefix: 'INV-',
  autoNumbering: true,
  nextBillNumber: 1001,
  thermal80mm: true,
  showLogoOnReceipt: true,
  receiptFooter: 'Thank you! Visit again.',
  language: 'en',
  theme: 'light',
};

export const DEFAULT_PRODUCTS: Product[] = [
  { id: 'p-1', name: 'Masala Dosa', category: 'Tiffin', price: 85 },
  { id: 'p-2', name: 'Ghee Roast', category: 'Tiffin', price: 110 },
  { id: 'p-3', name: 'Idli (2 Pcs)', category: 'Tiffin', price: 45 },
  { id: 'p-4', name: 'Medu Vada', category: 'Tiffin', price: 40 },
  { id: 'p-5', name: 'Chicken Biryani', category: 'Meals', price: 220 },
  { id: 'p-6', name: 'Veg Meals', category: 'Meals', price: 140 },
  { id: 'p-7', name: 'Parotta (2 Pcs)', category: 'Meals', price: 60 },
  { id: 'p-8', name: 'Filter Coffee', category: 'Beverages', price: 35 },
  { id: 'p-9', name: 'Masala Chai', category: 'Beverages', price: 30 },
  { id: 'p-10', name: 'Fresh Lime Soda', category: 'Beverages', price: 55 },
  { id: 'p-11', name: 'Butter Bun', category: 'Bakery', price: 40 },
  { id: 'p-12', name: 'Plum Cake Slice', category: 'Bakery', price: 75 },
];

export const DEFAULT_CUSTOMERS: Customer[] = [
  {
    id: 'c-1',
    name: 'Karthik Subramanian',
    phone: '9840123456',
    visits: 8,
    totalSpent: 2450,
  },
  {
    id: 'c-2',
    name: 'Priya Dharshini',
    phone: '9840987654',
    visits: 5,
    totalSpent: 1320,
  },
  {
    id: 'c-3',
    name: 'Arun Kumar',
    phone: '9789011223',
    visits: 3,
    totalSpent: 780,
  },
];

export const DEFAULT_STAFF: StaffMember[] = [
  {
    id: 's-1',
    name: 'Praveen Kumar',
    phone: '9876543210',
    role: 'Admin',
    active: true,
  },
  {
    id: 's-2',
    name: 'Divya Lakshmi',
    phone: '9876501234',
    role: 'Cashier',
    active: true,
  },
];

export function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function saveToStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

export function formatCurrency(amount: number): string {
  return `₹${amount.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatDateTime(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function computeRevenueStats(bills: Bill[]) {
  const now = new Date();
  const startOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate()
  ).getTime();
  const startOfWeek = startOfToday - 6 * 24 * 60 * 60 * 1000;
  const startOfMonth = new Date(
    now.getFullYear(),
    now.getMonth(),
    1
  ).getTime();

  let today = 0;
  let week = 0;
  let month = 0;

  for (const b of bills) {
    const t = new Date(b.createdAt).getTime();
    if (t >= startOfToday) today += b.grandTotal;
    if (t >= startOfWeek) week += b.grandTotal;
    if (t >= startOfMonth) month += b.grandTotal;
  }

  return { today, week, month };
}