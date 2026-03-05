import { put, list, del } from '@vercel/blob';
import { Recipe, BlobIndex } from './types';

const INDEX_FILENAME = 'recipes-index.json';

export async function getRecipeIndex(): Promise<BlobIndex> {
  try {
    const { blobs } = await list({ prefix: INDEX_FILENAME });
    if (blobs.length === 0) {
      return { recipes: [], lastUpdated: new Date().toISOString() };
    }
    const response = await fetch(blobs[0].url);
    if (!response.ok) {
      return { recipes: [], lastUpdated: new Date().toISOString() };
    }
    return await response.json();
  } catch {
    return { recipes: [], lastUpdated: new Date().toISOString() };
  }
}

export async function saveRecipeIndex(index: BlobIndex): Promise<void> {
  await put(INDEX_FILENAME, JSON.stringify(index), {
    access: 'public',
    allowOverwrite: true,
    contentType: 'application/json',
  });
}

export async function getAllRecipes(): Promise<Recipe[]> {
  const index = await getRecipeIndex();
  return index.recipes.sort((a, b) => a.recipeNumber - b.recipeNumber);
}

export async function getRecipeById(id: string): Promise<Recipe | null> {
  const index = await getRecipeIndex();
  return index.recipes.find((r) => r.id === id) ?? null;
}

export async function createRecipe(recipe: Recipe): Promise<Recipe> {
  const index = await getRecipeIndex();
  index.recipes.push(recipe);
  index.lastUpdated = new Date().toISOString();
  await saveRecipeIndex(index);
  return recipe;
}

export async function updateRecipe(id: string, updates: Partial<Recipe>): Promise<Recipe | null> {
  const index = await getRecipeIndex();
  const idx = index.recipes.findIndex((r) => r.id === id);
  if (idx === -1) return null;
  index.recipes[idx] = { ...index.recipes[idx], ...updates, updatedAt: new Date().toISOString() };
  index.lastUpdated = new Date().toISOString();
  await saveRecipeIndex(index);
  return index.recipes[idx];
}

export async function deleteRecipe(id: string): Promise<boolean> {
  const index = await getRecipeIndex();
  const recipe = index.recipes.find((r) => r.id === id);
  if (!recipe) return false;

  // Delete photo if exists
  if (recipe.photoUrl) {
    try {
      await del(recipe.photoUrl);
    } catch {
      // Best effort deletion
    }
  }

  index.recipes = index.recipes.filter((r) => r.id !== id);
  index.lastUpdated = new Date().toISOString();
  await saveRecipeIndex(index);
  return true;
}

export async function uploadPhoto(file: File, recipeId: string): Promise<string> {
  const ext = file.name.split('.').pop() || 'jpg';
  const filename = `photos/recipe-${recipeId}-photo.${ext}`;
  const blob = await put(filename, file, {
    access: 'public',
    allowOverwrite: true,
  });
  return blob.url;
}
