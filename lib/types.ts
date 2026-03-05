export interface Ingredient {
  name: string;
  asin?: string;
  quantity?: number;
}

export interface Recipe {
  id: string;
  recipeNumber: number;
  title: string;
  category: string;
  mainBase: string;
  ingredients: Ingredient[];
  timingNotes: string;
  instructions: string;
  photoUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export type RecipeCategory =
  | 'Upgraded Ramen'
  | 'Knorr Pasta Sides'
  | 'Knorr Rice Sides'
  | 'Instant Rice'
  | 'Gluten-Free Noodles'
  | 'Breakfast'
  | 'Snack'
  | 'Other';

export interface RecipeFormData {
  title: string;
  category: string;
  mainBase: string;
  ingredients: Ingredient[];
  timingNotes: string;
  instructions: string;
  photo?: File;
  existingPhotoUrl?: string;
}

export interface BlobIndex {
  recipes: Recipe[];
  lastUpdated: string;
}
