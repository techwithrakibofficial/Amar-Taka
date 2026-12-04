import type { Category, CategoryType } from './types'

/**
 * Built-in BDT categories. They are intentionally stored in code (not in the
 * user database) so future releases can improve labels without migrations.
 */
export const DEFAULT_CATEGORIES: Category[] = [
  {
    id: 'salary',
    nameEn: 'Salary',
    nameBn: 'বেতন',
    type: 'income',
    color: '#4BE3B0',
    custom: false,
  },
  {
    id: 'business',
    nameEn: 'Business',
    nameBn: 'ব্যবসা',
    type: 'income',
    color: '#FFC93C',
    custom: false,
  },
  {
    id: 'freelance',
    nameEn: 'Freelance',
    nameBn: 'ফ্রিল্যান্স',
    type: 'income',
    color: '#A66BFF',
    custom: false,
  },
  {
    id: 'gift',
    nameEn: 'Gift',
    nameBn: 'উপহার',
    type: 'income',
    color: '#FF7B93',
    custom: false,
  },
  {
    id: 'investment',
    nameEn: 'Investment',
    nameBn: 'বিনিয়োগ',
    type: 'income',
    color: '#60A5FA',
    custom: false,
  },
  {
    id: 'other-income',
    nameEn: 'Other income',
    nameBn: 'অন্যান্য আয়',
    type: 'income',
    color: '#94A3B8',
    custom: false,
  },
  {
    id: 'food',
    nameEn: 'Food',
    nameBn: 'খাবার',
    type: 'expense',
    color: '#FF7B93',
    custom: false,
  },
  {
    id: 'transport',
    nameEn: 'Transport',
    nameBn: 'যাতায়াত',
    type: 'expense',
    color: '#FFC93C',
    custom: false,
  },
  {
    id: 'shopping',
    nameEn: 'Shopping',
    nameBn: 'কেনাকাটা',
    type: 'expense',
    color: '#A66BFF',
    custom: false,
  },
  {
    id: 'bills',
    nameEn: 'Bills & utilities',
    nameBn: 'বিল ও ইউটিলিটি',
    type: 'expense',
    color: '#60A5FA',
    custom: false,
  },
  {
    id: 'rent',
    nameEn: 'Rent',
    nameBn: 'বাড়ি ভাড়া',
    type: 'expense',
    color: '#4BE3B0',
    custom: false,
  },
  {
    id: 'health',
    nameEn: 'Health',
    nameBn: 'স্বাস্থ্য',
    type: 'expense',
    color: '#F87171',
    custom: false,
  },
  {
    id: 'education',
    nameEn: 'Education',
    nameBn: 'শিক্ষা',
    type: 'expense',
    color: '#2DD4BF',
    custom: false,
  },
  {
    id: 'family',
    nameEn: 'Family',
    nameBn: 'পরিবার',
    type: 'expense',
    color: '#F472B6',
    custom: false,
  },
  {
    id: 'other-expense',
    nameEn: 'Other expense',
    nameBn: 'অন্যান্য ব্যয়',
    type: 'expense',
    color: '#94A3B8',
    custom: false,
  },
]

export const CATEGORY_COLORS = [
  '#4BE3B0',
  '#FFC93C',
  '#A66BFF',
  '#FF7B93',
  '#60A5FA',
  '#2DD4BF',
  '#F472B6',
  '#F87171',
  '#94A3B8',
]

export const UNKNOWN_CATEGORY: Category = {
  id: 'unknown',
  nameEn: 'Uncategorised',
  nameBn: 'অশ্রেণীবদ্ধ',
  type: 'both',
  color: '#94A3B8',
  custom: false,
}

export function allCategories(customCategories: Category[]): Category[] {
  return [...DEFAULT_CATEGORIES, ...customCategories]
}

export function categoryById(
  categories: Category[],
  id: string,
): Category {
  return categories.find((category) => category.id === id) ?? UNKNOWN_CATEGORY
}

export function categoryName(category: Category, lang: 'bn' | 'en'): string {
  return lang === 'bn' ? category.nameBn : category.nameEn
}

export function categoriesForType(
  categories: Category[],
  type: CategoryType,
): Category[] {
  return categories.filter(
    (category) => category.type === type || category.type === 'both',
  )
}
