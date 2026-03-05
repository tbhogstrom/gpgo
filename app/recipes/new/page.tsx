import { redirect } from 'next/navigation';
import Link from 'next/link';
import RecipeForm from '@/components/RecipeForm';

export default function NewRecipePage() {
  if (process.env.ENABLE_EDITING !== 'true') {
    redirect('/');
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <Link href="/" className="text-stone-500 hover:text-stone-700 text-sm">
          ← Back to Recipes
        </Link>
        <h1 className="text-2xl font-bold text-stone-800 mt-2">Add New Recipe</h1>
        <p className="text-stone-500 text-sm mt-1">
          Share your trail meal magic. Every garbage meal deserves documentation.
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-6">
        <RecipeForm />
      </div>
    </div>
  );
}
