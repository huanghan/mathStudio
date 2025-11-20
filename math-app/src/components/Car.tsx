import { COLORS } from '../config/constants';
import type { ColorKey } from '../types';

interface CarProps {
  color: ColorKey;
  label: string;
  direction: 1 | -1;
  speed: number;
  currentCoordinate: number | null;
  width?: number;
  height?: number;
}

export function Car({ color, label, direction, speed, currentCoordinate, width = 64, height = 40 }: CarProps) {
  const isRight = direction === 1;
  const colorClass = COLORS[color] || COLORS.blue;
  
  return (
    <div className="flex flex-col items-center select-none" style={{ width, height }}>
      <div 
        className={`relative rounded-lg shadow-md flex items-center justify-center ${colorClass} transition-transform`}
        style={{ 
          width: width,
          height: height,
          transform: isRight ? 'scaleX(1)' : 'scaleX(-1)' 
        }}
      >
        <div className="absolute bottom-1 left-2 w-3 h-3 bg-gray-800 rounded-full opacity-80"></div>
        <div className="absolute bottom-1 right-2 w-3 h-3 bg-gray-800 rounded-full opacity-80"></div>
        <div className="absolute top-2 right-1 w-2 h-4 bg-yellow-200 rounded-sm opacity-60"></div>
        <span 
          className="font-bold text-xs z-10" 
          style={{ transform: isRight ? 'scaleX(1)' : 'scaleX(-1)' }}
        >
          {label}
        </span>
      </div>
      <div className="mt-1 text-[10px] bg-gray-100 px-1 rounded text-gray-600 border border-gray-300 whitespace-nowrap">
        v={speed}
        {currentCoordinate !== null && (
          <span className="ml-2 font-bold text-indigo-700">x={currentCoordinate}</span>
        )}
      </div>
    </div>
  );
}

