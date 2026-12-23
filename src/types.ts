export type NavTab =
  | 'Dashboard'
  | 'New Bill'
  | 'Bill History'
  | 'Customers'
  | 'Reports'
  | 'Settings';

export type Language = 'en' | 'ta';
export type ThemeMode = 'light' | 'dark';

export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
}

export interface CartItem {
  product: Product;
  qty: number;
}

export interface BillLineItem {
  productId: string;
  name: string;
  category: string;
  unitPrice: number;
  qty: number;
  lineTotal: number;
}

export interface Bill {
  id: string;
  billNumber: string;
  createdAt: string; // ISO string
  customerId?: string;
  customerName?: string;
  customerPhone?: string;
  items: BillLineItem[];
  subtotal: number;
  grandTotal: number;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  visits: number;
  totalSpent: number;
}

export type StaffRole = 'Admin' | 'Cashier';

export interface StaffMember {
  id: string;
  name: string;
  phone: string;
  role: StaffRole;
  active: boolean;
}

export interface BusinessSettings {
  businessName: string;
  logoDataUrl: string;
  phone: string;
  address: string;
  billPrefix: string;
  autoNumbering: boolean;
  nextBillNumber: number;
  thermal80mm: boolean;
  showLogoOnReceipt: boolean;
  receiptFooter: string;
  language: Language;
  theme: ThemeMode;
}

export const LABELS: Record<
  Language,
  {
    dashboard: string;
    newBill: string;
    billHistory: string;
    customers: string;
    reports: string;
    settings: string;
    logout: string;
    searchProducts: string;
    allCategories: string;
    currentBill: string;
    subtotal: string;
    grandTotal: string;
    saveBill: string;
    printReceipt: string;
    emptyCart: string;
    todayRevenue: string;
    weekRevenue: string;
    monthRevenue: string;
    more: string;
  }
> = {
  en: {
    dashboard: 'Dashboard',
    newBill: 'New Bill',
    billHistory: 'Bill History',
    customers: 'Customers',
    reports: 'Reports',
    settings: 'Settings',
    logout: 'Logout',
    searchProducts: 'Search products by name or category...',
    allCategories: 'All',
    currentBill: 'Current Bill',
    subtotal: 'Subtotal',
    grandTotal: 'Grand Total',
    saveBill: 'Save Bill',
    printReceipt: 'Print Receipt',
    emptyCart: 'Tap any product to add it to the bill.',
    todayRevenue: 'Today (Revenue)',
    weekRevenue: 'This Week (Revenue)',
    monthRevenue: 'This Month (Revenue)',
    more: 'More',
  },
  ta: {
    dashboard: 'முகப்பு',
    newBill: 'புதிய பில்',
    billHistory: 'பில் வரலாறு',
    customers: 'வாடிக்கையாளர்கள்',
    reports: 'அறிக்கைகள்',
    settings: 'அமைப்புகள்',
    logout: 'வெளியேறு',
    searchProducts: 'பொருட்களைத் தேடுங்கள்...',
    allCategories: 'அனைத்தும்',
    currentBill: 'தற்போதைய பில்',
    subtotal: 'கூட்டுத்தொகை',
    grandTotal: 'மொத்த தொகை',
    saveBill: 'பில் சேமி',
    printReceipt: 'ரசீது அச்சிடு',
    emptyCart: 'பில்லில் சேர்க்க பொருளைத் தட்டவும்.',
    todayRevenue: 'இன்றைய வருவாய்',
    weekRevenue: 'இந்த வார வருவாய்',
    monthRevenue: 'இந்த மாத வருவாய்',
    more: 'மேலும்',
  },
};
