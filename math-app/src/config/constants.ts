import type { ColorKey } from '../types';

export const GRID_SIZE = 20;

export const COLORS: Record<ColorKey, string> = {
  blue: 'bg-blue-500 border-blue-600 text-white',
  red: 'bg-red-500 border-red-600 text-white',
  green: 'bg-green-600 border-green-700 text-white',
  orange: 'bg-orange-500 border-orange-600 text-white',
  gray: 'bg-gray-500 border-gray-600 text-white',
  black: 'bg-gray-800 border-gray-900 text-white',
};

// Gemini API 配置 - 运行时会自动注入
export const API_KEY = "";

