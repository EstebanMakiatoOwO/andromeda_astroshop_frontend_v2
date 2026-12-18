/**
 * Ofertas: la API manda el precio normal (priceMxn/priceUsd) y, si hay oferta vigente
 * (Special Price del producto o una regla de catálogo de Magento), isOnSale + salePriceMxn/Usd.
 * Es el mismo precio que cobra el carrito.
 */
export interface Saleable {
  priceMxn: number;
  priceUsd: number;
  isOnSale?: boolean;
  salePriceMxn?: number | null;
  salePriceUsd?: number | null;
}

export function onSale(p: Saleable): boolean {
  return !!p.isOnSale && p.salePriceMxn != null && p.salePriceMxn < p.priceMxn;
}

/** Precio que paga el cliente (oferta si la hay). */
export function effectivePrice(p: Saleable): { mxn: number; usd: number } {
  return onSale(p)
    ? { mxn: p.salePriceMxn!, usd: p.salePriceUsd ?? p.priceUsd }
    : { mxn: p.priceMxn, usd: p.priceUsd };
}

/** Porcentaje de descuento redondeado (ej. 10), o 0 si no hay oferta. */
export function discountPct(p: Saleable): number {
  if (!onSale(p) || p.priceMxn <= 0) return 0;
  return Math.round((1 - p.salePriceMxn! / p.priceMxn) * 100);
}
