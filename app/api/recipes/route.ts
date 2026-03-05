import { NextRequest, NextResponse } from 'next/server';
import { getAllRecipes, createRecipe } from '@/lib/blob';
import { generateId } from '@/lib/utils';
import { Recipe } from '@/lib/types';

export async function GET() {
  try {
    const recipes = await getAllRecipes();
    return NextResponse.json(recipes);
  } catch (error) {
    console.error('Failed to get recipes:', error);
    return NextResponse.json({ error: 'Failed to fetch recipes' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  if (process.env.ENABLE_EDITING !== 'true') {
    return NextResponse.json({ error: 'Editing is disabled' }, { status: 403 });
  }

  try {
    const body = await request.json();
    const now = new Date().toISOString();
    const recipes = await getAllRecipes();
    const maxNum = recipes.length > 0 ? Math.max(...recipes.map((r) => r.recipeNumber)) : 0;

    const recipe: Recipe = {
      id: generateId(),
      recipeNumber: maxNum + 1,
      title: body.title,
      category: body.category,
      mainBase: body.mainBase,
      ingredients: body.ingredients || [],
      timingNotes: body.timingNotes || '',
      instructions: body.instructions || '',
      photoUrl: body.photoUrl,
      createdAt: now,
      updatedAt: now,
    };

    const created = await createRecipe(recipe);
    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    console.error('Failed to create recipe:', error);
    return NextResponse.json({ error: 'Failed to create recipe' }, { status: 500 });
  }
}
