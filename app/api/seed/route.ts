import { NextResponse } from 'next/server';
import { getRecipeIndex, saveRecipeIndex } from '@/lib/blob';
import { generateId, parseIngredients } from '@/lib/utils';
import { Recipe } from '@/lib/types';
import { readFileSync } from 'fs';
import { join } from 'path';

function parseCSV(content: string): Record<string, string>[] {
  const lines = content.trim().split('\n');
  if (lines.length < 2) return [];

  const headers = parseCSVLine(lines[0]);
  return lines.slice(1).map((line) => {
    const values = parseCSVLine(line);
    const row: Record<string, string> = {};
    headers.forEach((header, i) => {
      row[header.trim()] = (values[i] || '').trim();
    });
    return row;
  });
}

function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      result.push(current);
      current = '';
    } else {
      current += char;
    }
  }
  result.push(current);
  return result;
}

export async function POST() {
  if (process.env.ENABLE_EDITING !== 'true') {
    return NextResponse.json({ error: 'Editing is disabled' }, { status: 403 });
  }

  try {
    const index = await getRecipeIndex();
    if (index.recipes.length > 0) {
      return NextResponse.json({
        message: 'Already seeded',
        count: index.recipes.length,
      });
    }

    const csvPath = join(process.cwd(), 'data', 'trail_meals_recipes.csv');
    const csvContent = readFileSync(csvPath, 'utf-8');
    const rows = parseCSV(csvContent);

    const now = new Date().toISOString();
    const recipes: Recipe[] = rows.map((row) => ({
      id: generateId(),
      recipeNumber: parseInt(row['Recipe Number']) || 0,
      title: row['Recipe Title'] || '',
      category: row['Category'] || 'Other',
      mainBase: row['Main Base'] || '',
      ingredients: parseIngredients(row['Key Ingredients'] || ''),
      timingNotes: row['Timing Notes'] || '',
      instructions: '',
      photoUrl: undefined,
      createdAt: now,
      updatedAt: now,
    }));

    await saveRecipeIndex({ recipes, lastUpdated: now });

    return NextResponse.json({ message: 'Seeded successfully', count: recipes.length });
  } catch (error) {
    console.error('Seed failed:', error);
    return NextResponse.json({ error: 'Seed failed' }, { status: 500 });
  }
}

export async function GET() {
  try {
    const index = await getRecipeIndex();
    return NextResponse.json({ count: index.recipes.length, lastUpdated: index.lastUpdated });
  } catch {
    return NextResponse.json({ count: 0 });
  }
}
