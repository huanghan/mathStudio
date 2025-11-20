import { COLORS } from '../config/constants';
import type { ColorKey } from '../types';

interface PointProps {
  label: string;
  color: ColorKey;
  speed: number;
  currentCoordinate: number | null;
  width?: number;
  height?: number;
}

export function Point({ label, color, speed, currentCoordinate, width = 20, height = 20 }: PointProps) {
  const colorClass = COLORS[color] || COLORS.blue;
  // 点组件是圆形，使用半径（直径的一半）
  // 确保width和height相等，取平均值以确保圆形
  const size = width && height ? (width + height) / 2 : (width || height || 20);
  const diameter = size;
  
  return (
    <div className="flex flex-col items-center select-none group">
      <div 
        className={`rounded-full border-2 border-white shadow-md z-20 ${colorClass} group-hover:scale-125 transition-transform relative flex items-center justify-center`}
        style={{ width: diameter, height: diameter }}
      >
        {speed > 0 && (
          <div className="absolute -top-1 -right-1 w-2 h-2 bg-yellow-400 rounded-full border border-white animate-pulse"></div>
        )}
      </div>
      <span className="mt-1 text-sm font-bold text-gray-700 bg-white/80 px-1 rounded whitespace-nowrap">{label}</span>
      {speed > 0 && (
        <span className="text-[10px] text-gray-500 bg-white/80 px-1 rounded -mt-1 whitespace-nowrap">v={speed}</span>
      )}
      {currentCoordinate !== null && (
        <span className="text-[10px] text-indigo-700 bg-indigo-100 px-1 rounded -mt-1 font-bold whitespace-nowrap">
          x={currentCoordinate}
        </span>
      )}
    </div>
  );
}

