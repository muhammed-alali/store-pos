export type UserRole = 'OWNER' | 'MANAGER' | 'CASHIER' | 'INVENTORY';

export interface UserSession {
  id: string;
  name: string;
  username: string;
  role: UserRole;
  shiftNumber: number;
}

export type StorageLocation = 'SHOP' | 'WAREHOUSE';

export interface ProductUnitDTO {
  id: string;
  name: string;
  conversionRate: number;
  price: number;
  isDefault: boolean;
}

export interface PricingRuleDTO {
  id: string;
  minQty: number;
  price: number;
}

export interface StockLocationDTO {
  location: StorageLocation;
  quantity: number;
}

export interface ProductDTO {
  id: string;
  name: string;
  barcode: string | null;
  sku: string | null;
  categoryId: string;
  categoryName?: string;
  costPrice: number;
  retailPrice: number;
  wholesalePrice?: number | null;
  taxRate: number; // e.g. 0.20 for 20% KDV
  minStock: number;
  reorderQty: number;
  isActive: boolean;
  totalStock: number;
  shopStock: number;
  warehouseStock: number;
  units: ProductUnitDTO[];
  pricingRules: PricingRuleDTO[];
}

export interface CartItem {
  productId: string;
  productName: string;
  barcode?: string;
  selectedUnit: ProductUnitDTO;
  qty: number;
  unitPrice: number;
  taxRate: number;
  totalPrice: number;
  appliedPricingType: 'RETAIL' | 'QUANTITY_TIER' | 'WHOLESALE' | 'CONTRACTED' | 'MANUAL';
  manualPriceReason?: string;
}

export type PaymentMethod = 'CASH' | 'CARD' | 'TRANSFER' | 'CREDIT';

export interface SplitPaymentDetail {
  method: PaymentMethod;
  amount: number;
}

export interface CheckoutPayload {
  customerId?: string | null;
  items: CartItem[];
  payments: SplitPaymentDetail[];
  notes?: string;
}

export interface CustomerDTO {
  id: string;
  name: string;
  phone?: string | null;
  address?: string | null;
  type: 'REGULAR' | 'WHOLESALE' | 'CONTRACTED';
  customPrice?: number | null;
  totalDebt: number;
  creditLimit?: number | null;
  notes?: string | null;
}

export interface SupplierDTO {
  id: string;
  name: string;
  companyName?: string | null;
  phone?: string | null;
  totalDebt: number;
  notes?: string | null;
}

export interface ExpenseDTO {
  id: string;
  name: string;
  category: string;
  amount: number;
  method: string;
  date: string;
  notes?: string | null;
}

export interface DashboardSummary {
  todaySales: number;
  cashReceived: number;
  creditSales: number;
  customerDebts: number;
  supplierDebts: number;
  totalProductsCount: number;
  lowStockCount: number;
  recentSales: Array<{
    id: string;
    invoiceNumber: string;
    totalAmount: number;
    paidAmount: number;
    creditAmount: number;
    customerName?: string | null;
    createdAt: string;
    status: string;
  }>;
  lowStockItems: Array<{
    id: string;
    name: string;
    currentStock: number;
    minStock: number;
  }>;
}
