import type { SceneItem } from '../types';

/**
 * 将像素 X 坐标转换为数轴上的数学坐标
 */
export function getCoordinateFromPixels(itemX: number, numberLine: SceneItem | undefined): number | null {
  if (!numberLine || numberLine.type !== 'number-line') return null;

  const { x: nlX, props } = numberLine;
  const { width, min, max } = props as { width: number; min: number; max: number };
  const safeMin = Math.min(min, max);
  const range = Math.abs(max - min);
  
  if (range < 1e-6) return null;

  const pixelsPerUnit = width / range;
  const nlStartX = nlX - width / 2;
  const distancePx = itemX - nlStartX;
  const coordinate = safeMin + (distancePx / pixelsPerUnit);
  
  return parseFloat(coordinate.toFixed(2));
}

/**
 * 将数学坐标转换为像素 X 坐标
 */
export function getPixelsFromCoordinate(coordinate: number, numberLine: SceneItem | undefined, gridSize: number): number | null {
  if (!numberLine || numberLine.type !== 'number-line') return null;

  const { x: nlX, props } = numberLine;
  const { width, min, max } = props as { width: number; min: number; max: number };
  const safeMin = Math.min(min, max);
  const range = Math.abs(max - min);
  
  if (range < 1e-6) return null;

  const pixelsPerUnit = width / range;
  const nlStartX = nlX - width / 2;
  const distanceUnits = coordinate - safeMin;
  const distancePx = distanceUnits * pixelsPerUnit;
  const itemX = nlStartX + distancePx;
  
  // 确保像素点在数轴的显示范围内
  const minX = nlX - width / 2 - gridSize;
  const maxX = nlX + width / 2 + gridSize;

  return parseFloat(Math.min(Math.max(itemX, minX), maxX).toFixed(2));
}

