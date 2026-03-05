import { notFound } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { getRecipeById } from '@/lib/blob';
import AmazonCartButton from '@/components/AmazonCartButton';
import Markdown from '@/components/Markdown';
import PrintButton from '@/components/PrintButton';

export const revalidate = 60;

interface Props {
  params: Promise<{ id: string }>;
}

export default async function RecipePage({ params }: Props) {
  const { id } = await params;
  const recipe = await getRecipeById(id);

  if (!recipe) notFound();

  const isEditing = process.env.ENABLE_EDITING === 'true';
  const affiliateTag = process.env.AMAZON_ASSOCIATE_TAG;

  const CATEGORY_COLORS: Record<string, string> = {
    'Upgraded Ramen': 'bg-red-100 text-red-800',
    'Knorr Pasta Sides': 'bg-yellow-100 text-yellow-800',
    'Knorr Rice Sides': 'bg-green-100 text-green-800',
    'Instant Rice': 'bg-emerald-100 text-emerald-800',
    'Gluten-Free Noodles': 'bg-blue-100 text-blue-800',
    Breakfast: 'bg-orange-100 text-orange-800',
    Snack: 'bg-purple-100 text-purple-800',
    Other: 'bg-stone-100 text-stone-800',
  };
  const categoryColor = CATEGORY_COLORS[recipe.category] || CATEGORY_COLORS['Other'];

  return (
    <div className="max-w-3xl mx-auto">
      {/* Back button */}
      <div className="mb-4 flex items-center justify-between no-print">
        <Link href="/" className="text-stone-500 hover:text-stone-700 flex items-center gap-1 text-sm">
          ← All Recipes
        </Link>
        <div className="flex gap-2">
          <PrintButton />
          {isEditing && (
            <Link
              href={`/recipes/${recipe.id}/edit`}
              className="text-sm bg-amber-100 text-amber-800 hover:bg-amber-200 px-3 py-1.5 rounded-lg font-medium"
            >
              Edit Recipe
            </Link>
          )}
        </div>
      </div>

      {/* Hero Photo */}
      {recipe.photoUrl && (
        <div className="relative h-72 sm:h-96 rounded-2xl overflow-hidden mb-6 shadow-lg">
          <Image
            src={recipe.photoUrl}
            alt={recipe.title}
            fill
            className="object-cover"
            priority
            sizes="(max-width: 768px) 100vw, 768px"
          />
        </div>
      )}

      {/* Header */}
      <div className="mb-6">
        <div className="flex items-start gap-3 flex-wrap">
          <span className="bg-stone-800 text-white text-sm font-bold px-3 py-1 rounded-full">
            #{recipe.recipeNumber}
          </span>
          <span className={`text-sm font-medium px-3 py-1 rounded-full ${categoryColor}`}>
            {recipe.category}
          </span>
          <span className="text-sm font-medium px-3 py-1 rounded-full bg-stone-100 text-stone-600">
            {recipe.mainBase}
          </span>
        </div>
        <h1 className="text-3xl font-bold text-stone-800 mt-3">{recipe.title}</h1>
        {recipe.timingNotes && (
          <p className="mt-2 text-stone-600 bg-amber-50 border border-amber-200 rounded-lg px-4 py-2.5">
            ⏱️ {recipe.timingNotes}
          </p>
        )}
      </div>

      {/* Ingredients */}
      {recipe.ingredients.length > 0 && (
        <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-5 mb-6">
          <h2 className="text-lg font-bold text-stone-800 mb-3">Ingredients</h2>
          <ul className="space-y-2">
            {recipe.ingredients.map((ingredient, idx) => (
              <li key={idx} className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 bg-amber-500 rounded-full flex-shrink-0" />
                  <span className="text-stone-700">
                    {ingredient.quantity && ingredient.quantity > 1 && (
                      <span className="font-medium text-stone-500 mr-1">×{ingredient.quantity}</span>
                    )}
                    {ingredient.name}
                  </span>
                </div>
                {ingredient.asin && (
                  <a
                    href={`https://www.amazon.com/dp/${ingredient.asin}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-amber-700 hover:text-amber-800 underline flex-shrink-0"
                  >
                    Amazon ↗
                  </a>
                )}
              </li>
            ))}
          </ul>

          {/* Amazon Cart Button */}
          <div className="mt-4 pt-4 border-t border-stone-100">
            <AmazonCartButton ingredients={recipe.ingredients} affiliateTag={affiliateTag} />
          </div>
        </div>
      )}

      {/* Instructions */}
      {recipe.instructions ? (
        <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-5 mb-6">
          <h2 className="text-lg font-bold text-stone-800 mb-3">Instructions</h2>
          <Markdown content={recipe.instructions} />
        </div>
      ) : (
        <div className="bg-stone-50 rounded-2xl border border-stone-200 p-5 mb-6 text-stone-400 text-sm italic">
          No detailed instructions yet.
          {isEditing && (
            <Link href={`/recipes/${recipe.id}/edit`} className="text-amber-700 ml-1 underline not-italic">
              Add instructions →
            </Link>
          )}
        </div>
      )}

      {/* Meta */}
      <div className="text-xs text-stone-400 text-right no-print">
        Added {new Date(recipe.createdAt).toLocaleDateString()} ·{' '}
        Updated {new Date(recipe.updatedAt).toLocaleDateString()}
      </div>
    </div>
  );
}
