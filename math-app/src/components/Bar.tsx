import { COLORS } from '../config/constants';
import type { ColorKey } from '../types';

interface BarProps {
  length: number;
  color: ColorKey;
  label: string;
  speed: number;
  direction: 1 | -1;
  currentCoordinate: number | null;
  width?: number;
  height?: number;
}

export function Bar({ length, color, label, speed, direction, currentCoordinate, width, height = 24 }: BarProps) {
  const colorClass = COLORS[color] || COLORS.orange;
  const isRight = direction === 1;
  const barWidth = width || length;
  
  return (
    <div className="flex flex-col items-center select-none" style={{ width: barWidth, height }}>
      <div 
        className={`rounded shadow-sm flex items-center justify-center text-xs font-medium border border-white/20 ${colorClass}`} 
        style={{ 
          width: barWidth, 
          height: height,
          transform: isRight ? 'scaleX(1)' : 'scaleX(-1)' 
        }}
      >
        <span style={{ transform: isRight ? 'scaleX(1)' : 'scaleX(-1)' }}>
          {length > 40 && label}
        </span>
      </div>
      <div className="mt-1 text-[10px] bg-gray-100 px-1 rounded text-gray-600 border border-gray-300 whitespace-nowrap">
        {speed > 0 && <span className='mr-1'>v={speed}</span>}
        {currentCoordinate !== null && (
          <span className="ml-1 font-bold text-indigo-700">x={currentCoordinate}</span>
        )}
      </div>
    </div>
  );
}

