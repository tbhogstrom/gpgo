import { Ingredient } from './types';

const AMAZON_CART_BASE = 'https://www.amazon.com/gp/aws/cart/add.html';

export function buildAmazonCartUrl(ingredients: Ingredient[], affiliateTag?: string): string | null {
  const asinIngredients = ingredients.filter((i) => i.asin && i.asin.trim());
  if (asinIngredients.length === 0) return null;

  const params = new URLSearchParams();
  asinIngredients.forEach((ingredient, index) => {
    const n = index + 1;
    params.set(`ASIN.${n}`, ingredient.asin!.trim());
    params.set(`Quantity.${n}`, String(ingredient.quantity || 1));
  });

  if (affiliateTag) {
    params.set('AssociateTag', affiliateTag);
  }

  return `${AMAZON_CART_BASE}?${params.toString()}`;
}
