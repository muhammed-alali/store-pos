import { ProductDTO, ProductUnitDTO, CustomerDTO } from '@/types';
import Decimal from 'decimal.js';

export interface CalculatedPriceResult {
  unitPrice: number;
  totalPrice: number;
  appliedPricingType: 'RETAIL' | 'QUANTITY_TIER' | 'WHOLESALE' | 'CONTRACTED';
}

/**
 * Calculates item price adhering strictly to DOMAIN_RULES pricing priority:
 * 1. Contracted Customer custom price
 * 2. Wholesale customer price
 * 3. Quantity-based tier pricing
 * 4. Standard retail price with Unit rate
 */
export function calculateItemPrice(
  product: ProductDTO,
  selectedUnit: ProductUnitDTO,
  qty: number,
  customer?: CustomerDTO | null
): CalculatedPriceResult {
  const quantity = new Decimal(qty);
  const conversionRate = new Decimal(selectedUnit.conversionRate || 1);
  const totalBaseUnits = quantity.times(conversionRate);

  // 1. Contracted Trader Customer
  if (customer && customer.type === 'CONTRACTED' && customer.customPrice) {
    const contractedPerPiece = new Decimal(customer.customPrice);
    const unitPrice = contractedPerPiece.times(conversionRate).toDecimalPlaces(2).toNumber();
    return {
      unitPrice,
      totalPrice: new Decimal(unitPrice).times(quantity).toDecimalPlaces(2).toNumber(),
      appliedPricingType: 'CONTRACTED',
    };
  }

  // 2. Wholesale Customer
  if (customer && customer.type === 'WHOLESALE' && product.wholesalePrice) {
    const wholesalePerPiece = new Decimal(product.wholesalePrice);
    const unitPrice = wholesalePerPiece.times(conversionRate).toDecimalPlaces(2).toNumber();
    return {
      unitPrice,
      totalPrice: new Decimal(unitPrice).times(quantity).toDecimalPlaces(2).toNumber(),
      appliedPricingType: 'WHOLESALE',
    };
  }

  // 3. Quantity-based Tier Pricing (check if total pieces qualify for tier)
  if (product.pricingRules && product.pricingRules.length > 0) {
    // Sort highest minQty first
    const sortedRules = [...product.pricingRules].sort((a, b) => b.minQty - a.minQty);
    const matchingRule = sortedRules.find((rule) => totalBaseUnits.greaterThanOrEqualTo(rule.minQty));

    if (matchingRule) {
      const tierPerPiece = new Decimal(matchingRule.price);
      const unitPrice = tierPerPiece.times(conversionRate).toDecimalPlaces(2).toNumber();
      return {
        unitPrice,
        totalPrice: new Decimal(unitPrice).times(quantity).toDecimalPlaces(2).toNumber(),
        appliedPricingType: 'QUANTITY_TIER',
      };
    }
  }

  // 4. Default Unit Price or Retail Price
  const baseUnitPrice = selectedUnit.price
    ? new Decimal(selectedUnit.price)
    : new Decimal(product.retailPrice).times(conversionRate);

  const finalUnitPrice = baseUnitPrice.toDecimalPlaces(2).toNumber();
  const totalPrice = baseUnitPrice.times(quantity).toDecimalPlaces(2).toNumber();

  return {
    unitPrice: finalUnitPrice,
    totalPrice,
    appliedPricingType: 'RETAIL',
  };
}
