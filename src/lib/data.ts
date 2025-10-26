import type { MenuCategory, Dish } from './types';

export const INITIAL_CATEGORIES: MenuCategory[] = [
  { id: 'cat1', name: 'Starters' },
  { id: 'cat2', name: 'Main Course' },
  { id: 'cat3', name: 'Drinks' },
  { id: 'cat4', name: 'Desserts' },
];

export const INITIAL_DISHES: Dish[] = [
  // Starters
  { id: 'dish1', name: 'Spring Rolls', categoryId: 'cat1' },
  { id: 'dish2', name: 'Garlic Bread', categoryId: 'cat1' },
  { id: 'dish3', name: 'Tomato Soup', categoryId: 'cat1' },
  // Main Course
  { id: 'dish4', name: 'Margherita Pizza', categoryId: 'cat2' },
  { id: 'dish5', name: 'Pasta Carbonara', categoryId: 'cat2' },
  { id: 'dish6', name: 'Veggie Burger', categoryId: 'cat2' },
  // Drinks
  { id: 'dish7', name: 'Coke', categoryId: 'cat3' },
  { id: 'dish8', name: 'Orange Juice', categoryId: 'cat3' },
  { id: 'dish9', name: 'Iced Tea', categoryId: 'cat3' },
  // Desserts
  { id: 'dish10', name: 'Chocolate Cake', categoryId: 'cat4' },
  { id: 'dish11', name: 'Ice Cream Scoop', categoryId: 'cat4' },
];
