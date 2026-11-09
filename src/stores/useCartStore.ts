import { create } from 'zustand';
import { CartItem, ProductDTO, ProductUnitDTO, CustomerDTO } from '@/types';
import { calculateItemPrice } from '@/services/pricingEngine';
import { calculateTaxBreakdown } from '@/utils/tax';

interface CartState {
  items: CartItem[];
  customer: CustomerDTO | null;
  setCustomer: (customer: CustomerDTO | null) => void;
  addItem: (product: ProductDTO, unit?: ProductUnitDTO, qty?: number) => void;
  updateQty: (productId: string, unitId: string, qty: number) => void;
  removeItem: (productId: string, unitId: string) => void;
  updateManualPrice: (productId: string, unitId: string, manualPrice: number, reason: string) => void;
  clearCart: () => void;
  getTotals: () => { subtotal: number; taxAmount: number; totalAmount: number; itemCount: number };
}

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  customer: null,

  setCustomer: (customer) => {
    set({ customer });
    // Recalculate all items when customer changes
    const currentItems = get().items;
    const updated = currentItems.map((item) => {
      if (item.appliedPricingType === 'MANUAL') return item;
      // Re-evaluate item with customer
      // Fake product shell for recalculation
      const productShell: ProductDTO = {
        id: item.productId,
        name: item.productName,
        barcode: item.barcode || null,
        sku: null,
        categoryId: '',
        costPrice: 0,
        retailPrice: item.selectedUnit.price / item.selectedUnit.conversionRate,
        taxRate: item.taxRate,
        minStock: 0,
        reorderQty: 0,
        isActive: true,
        totalStock: 999,
        shopStock: 999,
        warehouseStock: 0,
        units: [item.selectedUnit],
        pricingRules: [],
      };
      const pricing = calculateItemPrice(productShell, item.selectedUnit, item.qty, customer);
      return {
        ...item,
        unitPrice: pricing.unitPrice,
        totalPrice: pricing.totalPrice,
        appliedPricingType: pricing.appliedPricingType,
      };
    });
    set({ items: updated });
  },

  addItem: (product, unit, qty = 1) => {
    const selectedUnit = unit || product.units.find((u) => u.isDefault) || product.units[0] || {
      id: `default-${product.id}`,
      name: 'قطعة',
      conversionRate: 1,
      price: product.retailPrice,
      isDefault: true,
    };

    const currentCustomer = get().customer;
    const existingIndex = get().items.findIndex(
      (item) => item.productId === product.id && item.selectedUnit.id === selectedUnit.id
    );

    if (existingIndex > -1) {
      const existing = get().items[existingIndex];
      const newQty = existing.qty + qty;
      const pricing = calculateItemPrice(product, selectedUnit, newQty, currentCustomer);

      const nextItems = [...get().items];
      nextItems[existingIndex] = {
        ...existing,
        qty: newQty,
        unitPrice: pricing.unitPrice,
        totalPrice: pricing.totalPrice,
        appliedPricingType: pricing.appliedPricingType,
      };
      set({ items: nextItems });
    } else {
      const pricing = calculateItemPrice(product, selectedUnit, qty, currentCustomer);
      const newItem: CartItem = {
        productId: product.id,
        productName: product.name,
        barcode: product.barcode || undefined,
        selectedUnit,
        qty,
        unitPrice: pricing.unitPrice,
        taxRate: product.taxRate || 0.20,
        totalPrice: pricing.totalPrice,
        appliedPricingType: pricing.appliedPricingType,
      };
      set({ items: [...get().items, newItem] });
    }
  },

  updateQty: (productId, unitId, qty) => {
    if (qty <= 0) {
      get().removeItem(productId, unitId);
      return;
    }
    const nextItems = get().items.map((item) => {
      if (item.productId === productId && item.selectedUnit.id === unitId) {
        const totalPrice = Number((item.unitPrice * qty).toFixed(2));
        return { ...item, qty, totalPrice };
      }
      return item;
    });
    set({ items: nextItems });
  },

  removeItem: (productId, unitId) => {
    set({
      items: get().items.filter(
        (item) => !(item.productId === productId && item.selectedUnit.id === unitId)
      ),
    });
  },

  updateManualPrice: (productId, unitId, manualPrice, reason) => {
    const nextItems = get().items.map((item) => {
      if (item.productId === productId && item.selectedUnit.id === unitId) {
        return {
          ...item,
          unitPrice: manualPrice,
          totalPrice: Number((manualPrice * item.qty).toFixed(2)),
          appliedPricingType: 'MANUAL' as const,
          manualPriceReason: reason,
        };
      }
      return item;
    });
    set({ items: nextItems });
  },

  clearCart: () => {
    set({ items: [], customer: null });
  },

  getTotals: () => {
    const items = get().items;
    const grossTotal = items.reduce((sum, item) => sum + item.totalPrice, 0);
    const itemCount = items.reduce((sum, item) => sum + item.qty, 0);
    // Average tax rate based on items or 20%
    const breakdown = calculateTaxBreakdown(grossTotal, 0.20);

    return {
      subtotal: breakdown.subtotal,
      taxAmount: breakdown.taxAmount,
      totalAmount: grossTotal,
      itemCount,
    };
  },
}));
