export enum Goal {
  LOSE_WEIGHT = 'Perder Peso',
  GAIN_MUSCLE = 'Ganhar Músculos',
  MAINTAIN = 'Manter Peso',
  IMPROVE_STAMINA = 'Melhorar Condicionamento'
}

export enum ActivityLevel {
  SEDENTARY = 'Sedentário',
  LIGHTLY_ACTIVE = 'Levemente Ativo',
  MODERATELY_ACTIVE = 'Moderadamente Ativo',
  VERY_ACTIVE = 'Muito Ativo'
}

export enum Gender {
  MALE = 'Masculino',
  FEMALE = 'Feminino',
  OTHER = 'Outro'
}

export interface UserProfile {
  age: number;
  weight: number; // kg
  height: number; // cm
  gender: Gender;
  goal: Goal;
  activityLevel: ActivityLevel;
  dietaryRestrictions: string; // Free text
}

export interface MealItem {
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  ingredients: string[];
}

export interface DailyMealPlan {
  breakfast: MealItem;
  lunch: MealItem;
  snack: MealItem;
  dinner: MealItem;
}

export interface Exercise {
  name: string;
  sets: number;
  reps: string;
  notes: string;
}

export interface DailyWorkout {
  muscleGroup: string;
  exercises: Exercise[];
  durationMinutes: number;
}

export interface DayPlan {
  dayNumber: number;
  meals: DailyMealPlan;
  workout: DailyWorkout | null; // Null for rest days
  summary: string;
}

export interface GeneratedPlan {
  nutritionSummary: {
    dailyCaloriesTarget: number;
    dailyProteinTarget: number;
    dailyCarbsTarget: number;
    dailyFatsTarget: number;
    advice: string;
  };
  weeklyPlan: DayPlan[];
}