import Link from 'next/link';
import { getAllRecipes } from '@/lib/blob';
import RecipeGallery from '@/components/RecipeGallery';
import SeedButton from '@/components/SeedButton';
import type { Recipe } from '@/lib/types';

export const revalidate = 60;

export default async function HomePage() {
  const isEditing = process.env.ENABLE_EDITING === 'true';
  let recipes: Recipe[] = [];
  let error = '';

  try {
    recipes = await getAllRecipes();
  } catch (e) {
    error = 'Could not load recipes. Make sure BLOB_READ_WRITE_TOKEN is configured.';
    console.error(e);
  }

  return (
    <div>
      {/* Hero */}
      <div className="mb-8 flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h2 className="text-3xl font-bold text-stone-800">Trail Meal Recipes</h2>
          <p className="text-stone-500 mt-1">
            {recipes.length > 0
              ? `${recipes.length} recipes to fuel your garbage adventures`
              : 'Loading recipes...'}
          </p>
        </div>

        {isEditing && (
          <div className="flex gap-2 flex-wrap">
            <Link
              href="/recipes/new"
              className="bg-amber-500 hover:bg-amber-600 text-white font-bold px-5 py-2.5 rounded-xl transition-colors shadow-md"
            >
              + Add Recipe
            </Link>
            <SeedButton />
          </div>
        )}
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
          {error}
        </div>
      )}

      {recipes.length === 0 && !error ? (
        <div className="text-center py-20 text-stone-400">
          <p className="text-5xl mb-4">🏕️</p>
          <p className="text-xl font-medium text-stone-600">No recipes yet!</p>
          {isEditing ? (
            <p className="text-sm mt-2">
              <Link href="/recipes/new" className="text-amber-700 underline">
                Add your first recipe
              </Link>{' '}
              or seed the initial data above.
            </p>
          ) : (
            <p className="text-sm mt-2">Check back later for trail meal inspiration.</p>
          )}
        </div>
      ) : (
        <RecipeGallery recipes={recipes} isEditing={isEditing} />
      )}
    </div>
  );
}
