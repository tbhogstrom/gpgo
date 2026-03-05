'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Recipe, Ingredient, RecipeFormData } from '@/lib/types';
import { generateId } from '@/lib/utils';

const CATEGORIES = [
  'Upgraded Ramen',
  'Knorr Pasta Sides',
  'Knorr Rice Sides',
  'Instant Rice',
  'Gluten-Free Noodles',
  'Breakfast',
  'Snack',
  'Other',
];

interface RecipeFormProps {
  recipe?: Recipe;
}

async function compressImage(file: File): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      const canvas = document.createElement('canvas');
      const maxWidth = 1200;
      const scale = Math.min(1, maxWidth / img.width);
      canvas.width = img.width * scale;
      canvas.height = img.height * scale;
      const ctx = canvas.getContext('2d')!;
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      canvas.toBlob(
        (blob) => {
          if (blob) resolve(blob);
          else reject(new Error('Compression failed'));
        },
        'image/jpeg',
        0.8
      );
    };
    img.onerror = reject;
    img.src = url;
  });
}

export default function RecipeForm({ recipe }: RecipeFormProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const isEdit = !!recipe;

  const [title, setTitle] = useState(recipe?.title || '');
  const [category, setCategory] = useState(recipe?.category || CATEGORIES[0]);
  const [mainBase, setMainBase] = useState(recipe?.mainBase || '');
  const [timingNotes, setTimingNotes] = useState(recipe?.timingNotes || '');
  const [instructions, setInstructions] = useState(recipe?.instructions || '');
  const [ingredients, setIngredients] = useState<Ingredient[]>(
    recipe?.ingredients?.length ? recipe.ingredients : [{ name: '', asin: '', quantity: 1 }]
  );
  const [photoPreview, setPhotoPreview] = useState<string | null>(recipe?.photoUrl || null);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const addIngredient = () => {
    setIngredients([...ingredients, { name: '', asin: '', quantity: 1 }]);
  };

  const removeIngredient = (idx: number) => {
    setIngredients(ingredients.filter((_, i) => i !== idx));
  };

  const updateIngredient = (idx: number, field: keyof Ingredient, value: string | number) => {
    const updated = [...ingredients];
    updated[idx] = { ...updated[idx], [field]: value };
    setIngredients(updated);
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoFile(file);
    const reader = new FileReader();
    reader.onload = (ev) => setPhotoPreview(ev.target?.result as string);
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      const recipeId = recipe?.id || generateId();
      let photoUrl = recipe?.photoUrl;

      // Upload photo if provided
      if (photoFile) {
        const compressed = await compressImage(photoFile);
        const formData = new FormData();
        formData.append('file', new File([compressed], photoFile.name, { type: 'image/jpeg' }));
        formData.append('recipeId', recipeId);
        const uploadRes = await fetch('/api/upload', { method: 'POST', body: formData });
        if (!uploadRes.ok) throw new Error('Photo upload failed');
        const { url } = await uploadRes.json();
        photoUrl = url;
      }

      const payload = {
        title,
        category,
        mainBase,
        ingredients: ingredients.filter((i) => i.name.trim()),
        timingNotes,
        instructions,
        photoUrl,
      };

      const url = isEdit ? `/api/recipes/${recipe.id}` : '/api/recipes';
      const method = isEdit ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to save recipe');
      }

      const saved = await res.json();
      router.push(`/recipes/${saved.id}`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      {/* Basic Info */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="block text-sm font-semibold text-stone-700 mb-1">Recipe Title *</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            className="w-full border border-stone-300 rounded-lg px-3 py-2 text-stone-800 focus:outline-none focus:ring-2 focus:ring-amber-400"
            placeholder="e.g. Spicy Peanut Ramen"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-stone-700 mb-1">Category *</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full border border-stone-300 rounded-lg px-3 py-2 text-stone-800 focus:outline-none focus:ring-2 focus:ring-amber-400"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-semibold text-stone-700 mb-1">Main Base *</label>
          <input
            type="text"
            value={mainBase}
            onChange={(e) => setMainBase(e.target.value)}
            required
            className="w-full border border-stone-300 rounded-lg px-3 py-2 text-stone-800 focus:outline-none focus:ring-2 focus:ring-amber-400"
            placeholder="e.g. Ramen noodles, Knorr Alfredo..."
          />
        </div>
      </div>

      {/* Photo Upload */}
      <div>
        <label className="block text-sm font-semibold text-stone-700 mb-1">Recipe Photo</label>
        <div
          className="border-2 border-dashed border-stone-300 rounded-xl p-4 text-center cursor-pointer hover:border-amber-400 transition-colors"
          onClick={() => fileInputRef.current?.click()}
        >
          {photoPreview ? (
            <div className="relative h-48 rounded-lg overflow-hidden">
              <Image src={photoPreview} alt="Preview" fill className="object-cover" />
              <div className="absolute inset-0 bg-black bg-opacity-30 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                <span className="text-white font-medium">Click to change</span>
              </div>
            </div>
          ) : (
            <div className="py-6 text-stone-400">
              <svg className="w-12 h-12 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4v16m8-8H4" />
              </svg>
              <p className="text-sm">Click to upload photo (JPG, PNG, WebP)</p>
            </div>
          )}
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={handlePhotoChange}
        />
      </div>

      {/* Ingredients */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="block text-sm font-semibold text-stone-700">Ingredients</label>
          <button
            type="button"
            onClick={addIngredient}
            className="text-sm text-amber-700 hover:text-amber-800 font-medium"
          >
            + Add Ingredient
          </button>
        </div>
        <div className="space-y-2">
          {ingredients.map((ingredient, idx) => (
            <div key={idx} className="flex gap-2 items-start">
              <input
                type="text"
                value={ingredient.name}
                onChange={(e) => updateIngredient(idx, 'name', e.target.value)}
                placeholder="Ingredient name"
                className="flex-1 border border-stone-300 rounded-lg px-3 py-2 text-stone-800 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
              <input
                type="number"
                value={ingredient.quantity || 1}
                onChange={(e) => updateIngredient(idx, 'quantity', parseInt(e.target.value) || 1)}
                min={1}
                className="w-16 border border-stone-300 rounded-lg px-2 py-2 text-stone-800 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
                title="Quantity"
              />
              <input
                type="text"
                value={ingredient.asin || ''}
                onChange={(e) => updateIngredient(idx, 'asin', e.target.value)}
                placeholder="Amazon ASIN (optional)"
                className="w-40 border border-stone-300 rounded-lg px-3 py-2 text-stone-800 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
              {ingredients.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeIngredient(idx)}
                  className="text-red-400 hover:text-red-600 p-2"
                  title="Remove"
                >
                  ×
                </button>
              )}
            </div>
          ))}
        </div>
        <p className="text-xs text-stone-400 mt-1">
          Add Amazon ASINs to enable the &quot;Add to Cart&quot; button on the recipe page.
        </p>
      </div>

      {/* Timing Notes */}
      <div>
        <label className="block text-sm font-semibold text-stone-700 mb-1">Timing Notes</label>
        <input
          type="text"
          value={timingNotes}
          onChange={(e) => setTimingNotes(e.target.value)}
          className="w-full border border-stone-300 rounded-lg px-3 py-2 text-stone-800 focus:outline-none focus:ring-2 focus:ring-amber-400"
          placeholder="e.g. Add kale early, butter at end. Cold soak 2-4 hours."
        />
      </div>

      {/* Instructions */}
      <div>
        <label className="block text-sm font-semibold text-stone-700 mb-1">
          Full Instructions <span className="text-stone-400 font-normal">(markdown supported)</span>
        </label>
        <textarea
          value={instructions}
          onChange={(e) => setInstructions(e.target.value)}
          rows={10}
          className="w-full border border-stone-300 rounded-lg px-3 py-2 text-stone-800 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
          placeholder={`## What You Need\n- 1 pack ramen noodles\n- 1 tbsp chili oil\n\n## Steps\n1. Boil water\n2. Add noodles\n3. Enjoy on the trail!`}
        />
        <p className="text-xs text-stone-400 mt-1">
          Write full instructions here. Markdown formatting is supported.
        </p>
      </div>

      <div className="flex gap-4 pt-2">
        <button
          type="submit"
          disabled={submitting}
          className="flex-1 sm:flex-none bg-amber-500 hover:bg-amber-600 disabled:bg-amber-300 text-white font-bold px-8 py-3 rounded-xl transition-colors shadow-md"
        >
          {submitting ? 'Saving...' : isEdit ? 'Update Recipe' : 'Add Recipe'}
        </button>
        <button
          type="button"
          onClick={() => router.back()}
          className="px-6 py-3 rounded-xl border border-stone-300 text-stone-600 hover:bg-stone-50 transition-colors"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
