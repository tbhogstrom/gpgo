'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Recipe } from '@/lib/types';

interface RecipeCardProps {
  recipe: Recipe;
  isEditing: boolean;
  onDelete?: (id: string) => void;
}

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

export default function RecipeCard({ recipe, isEditing, onDelete }: RecipeCardProps) {
  const categoryColor = CATEGORY_COLORS[recipe.category] || CATEGORY_COLORS['Other'];

  return (
    <div className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-shadow border border-stone-200">
      <Link href={`/recipes/${recipe.id}`}>
        <div className="relative h-48 bg-stone-200">
          {recipe.photoUrl ? (
            <Image
              src={recipe.photoUrl}
              alt={recipe.title}
              fill
              className="object-cover"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            />
          ) : (
            <div className="flex items-center justify-center h-full text-stone-400">
              <svg className="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1}
                  d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
            </div>
          )}
          <div className="absolute top-2 left-2">
            <span className="bg-stone-800 text-white text-xs font-bold px-2 py-1 rounded-full">
              #{recipe.recipeNumber}
            </span>
          </div>
        </div>
      </Link>

      <div className="p-4">
        <Link href={`/recipes/${recipe.id}`}>
          <h3 className="font-bold text-stone-800 text-lg leading-tight hover:text-amber-700 transition-colors">
            {recipe.title}
          </h3>
        </Link>

        <div className="mt-2 flex flex-wrap gap-1">
          <span className={`text-xs font-medium px-2 py-1 rounded-full ${categoryColor}`}>
            {recipe.category}
          </span>
          <span className="text-xs font-medium px-2 py-1 rounded-full bg-stone-100 text-stone-600">
            {recipe.mainBase}
          </span>
        </div>

        {recipe.timingNotes && (
          <p className="mt-2 text-sm text-stone-500 line-clamp-2">{recipe.timingNotes}</p>
        )}

        {isEditing && (
          <div className="mt-3 flex gap-2 pt-2 border-t border-stone-100">
            <Link
              href={`/recipes/${recipe.id}/edit`}
              className="flex-1 text-center text-sm bg-amber-100 text-amber-800 hover:bg-amber-200 px-3 py-1.5 rounded-lg transition-colors font-medium"
            >
              Edit
            </Link>
            <button
              onClick={(e) => {
                e.preventDefault();
                if (confirm(`Delete "${recipe.title}"?`)) {
                  onDelete?.(recipe.id);
                }
              }}
              className="flex-1 text-sm bg-red-100 text-red-800 hover:bg-red-200 px-3 py-1.5 rounded-lg transition-colors font-medium"
            >
              Delete
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
