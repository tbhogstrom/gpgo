'use client';

import { Ingredient } from '@/lib/types';
import { buildAmazonCartUrl } from '@/lib/amazon';

interface AmazonCartButtonProps {
  ingredients: Ingredient[];
  affiliateTag?: string;
}

export default function AmazonCartButton({ ingredients, affiliateTag }: AmazonCartButtonProps) {
  const url = buildAmazonCartUrl(ingredients, affiliateTag);

  if (!url) {
    return (
      <div className="text-sm text-stone-400 italic">
        No Amazon products linked to this recipe yet.
      </div>
    );
  }

  const asinCount = ingredients.filter((i) => i.asin?.trim()).length;

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-2 bg-amber-400 hover:bg-amber-500 text-amber-900 font-bold px-5 py-3 rounded-xl transition-colors shadow-md"
    >
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm-.5 17.5l-4-4 1.5-1.5 2.5 2.5 5.5-5.5 1.5 1.5-7 7z" />
      </svg>
      Add {asinCount} item{asinCount !== 1 ? 's' : ''} to Amazon Cart
    </a>
  );
}
