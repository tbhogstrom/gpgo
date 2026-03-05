import { redirect, notFound } from 'next/navigation';
import Link from 'next/link';
import { getRecipeById } from '@/lib/blob';
import RecipeForm from '@/components/RecipeForm';

interface Props {
  params: Promise<{ id: string }>;
}

export default async function EditRecipePage({ params }: Props) {
  if (process.env.ENABLE_EDITING !== 'true') {
    redirect('/');
  }

  const { id } = await params;
  const recipe = await getRecipeById(id);

  if (!recipe) notFound();

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <Link href={`/recipes/${recipe.id}`} className="text-stone-500 hover:text-stone-700 text-sm">
          ← Back to Recipe
        </Link>
        <h1 className="text-2xl font-bold text-stone-800 mt-2">Edit Recipe</h1>
        <p className="text-stone-500 text-sm mt-1">{recipe.title}</p>
      </div>

      <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-6">
        <RecipeForm recipe={recipe} />
      </div>
    </div>
  );
}
