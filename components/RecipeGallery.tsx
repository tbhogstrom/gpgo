'use client';

import { useState, useMemo } from 'react';
import { Recipe } from '@/lib/types';
import RecipeCard from './RecipeCard';

interface RecipeGalleryProps {
  recipes: Recipe[];
  isEditing: boolean;
}

export default function RecipeGallery({ recipes, isEditing }: RecipeGalleryProps) {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedBase, setSelectedBase] = useState('');

  const categories = useMemo(
    () => Array.from(new Set(recipes.map((r) => r.category))).sort(),
    [recipes]
  );
  const bases = useMemo(
    () => Array.from(new Set(recipes.map((r) => r.mainBase))).sort(),
    [recipes]
  );

  const filtered = useMemo(() => {
    return recipes.filter((r) => {
      const matchesSearch =
        !search ||
        r.title.toLowerCase().includes(search.toLowerCase()) ||
        r.ingredients.some((i) => i.name.toLowerCase().includes(search.toLowerCase())) ||
        r.mainBase.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = !selectedCategory || r.category === selectedCategory;
      const matchesBase = !selectedBase || r.mainBase === selectedBase;
      return matchesSearch && matchesCategory && matchesBase;
    });
  }, [recipes, search, selectedCategory, selectedBase]);

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/recipes/${id}`, { method: 'DELETE' });
    if (res.ok) {
      window.location.reload();
    }
  };

  return (
    <div>
      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-stone-200 p-4 mb-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search recipes or ingredients..."
            className="border border-stone-300 rounded-lg px-3 py-2 text-stone-800 focus:outline-none focus:ring-2 focus:ring-amber-400 text-sm"
          />
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="border border-stone-300 rounded-lg px-3 py-2 text-stone-700 focus:outline-none focus:ring-2 focus:ring-amber-400 text-sm"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <select
            value={selectedBase}
            onChange={(e) => setSelectedBase(e.target.value)}
            className="border border-stone-300 rounded-lg px-3 py-2 text-stone-700 focus:outline-none focus:ring-2 focus:ring-amber-400 text-sm"
          >
            <option value="">All Bases</option>
            {bases.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
        </div>
        {(search || selectedCategory || selectedBase) && (
          <button
            onClick={() => {
              setSearch('');
              setSelectedCategory('');
              setSelectedBase('');
            }}
            className="mt-2 text-sm text-amber-700 hover:text-amber-800"
          >
            Clear filters ({filtered.length} of {recipes.length} shown)
          </button>
        )}
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-16 text-stone-400">
          <p className="text-xl">No recipes found</p>
          <p className="text-sm mt-1">Try adjusting your filters</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map((recipe) => (
            <RecipeCard
              key={recipe.id}
              recipe={recipe}
              isEditing={isEditing}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}
