import { discountPct, effectivePrice, onSale } from './sale-price';

describe('sale-price', () => {
  const regular = { priceMxn: 8500, priceUsd: 470, isOnSale: false, salePriceMxn: null, salePriceUsd: null };
  const sale    = { priceMxn: 8500, priceUsd: 470, isOnSale: true, salePriceMxn: 7650, salePriceUsd: 423 };

  it('detects an active sale', () => {
    expect(onSale(sale)).toBe(true);
    expect(onSale(regular)).toBe(false);
  });

  it('ignores a "sale" that is not cheaper or has no price', () => {
    expect(onSale({ ...sale, salePriceMxn: 8500 })).toBe(false);
    expect(onSale({ ...sale, salePriceMxn: null })).toBe(false);
  });

  it('effective price is the sale price when on sale', () => {
    expect(effectivePrice(sale)).toEqual({ mxn: 7650, usd: 423 });
    expect(effectivePrice(regular)).toEqual({ mxn: 8500, usd: 470 });
  });

  it('rounds the discount percentage', () => {
    expect(discountPct(sale)).toBe(10);
    expect(discountPct({ ...sale, priceMxn: 10056, salePriceMxn: 9050.4 })).toBe(10);
    expect(discountPct(regular)).toBe(0);
  });

  it('works for related-product summaries without sale fields', () => {
    expect(onSale({ priceMxn: 100, priceUsd: 5 })).toBe(false);
  });
});
