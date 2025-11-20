interface NumberLineProps {
  width: number;
  min: number;
  max: number;
  height?: number;
}

export function NumberLine({ width, min, max, height = 48 }: NumberLineProps) {
  const safeMin = Math.min(min, max);
  const safeMax = Math.max(min, max);
  const range = safeMax - safeMin;
  
  if (range === 0) {
    return <div style={{ width }} className="h-12 border-b-2 border-gray-800"></div>;
  }

  // 智能刻度计算
  const targetTickSpacing = 60; 
  const targetTickCount = Math.max(2, Math.floor(width / targetTickSpacing));
  
  const rawStep = range / targetTickCount;
  const magnitude = Math.pow(10, Math.floor(Math.log10(rawStep)));
  const residual = rawStep / magnitude;
  
  let step: number;
  if (residual > 5) step = 10 * magnitude;
  else if (residual > 2) step = 5 * magnitude;
  else if (residual > 1) step = 2 * magnitude;
  else step = magnitude;

  const ticks: number[] = [];
  let currentTick = Math.ceil(safeMin / step) * step;
  if (Math.abs(currentTick) < 1e-10) currentTick = 0;

  while (currentTick <= safeMax + 1e-10) {
    ticks.push(currentTick);
    currentTick = parseFloat(currentTick.toPrecision(12));
    currentTick += step;
  }
  
  return (
    <div className="relative flex items-center select-none" style={{ width: width, height: height }}>
      <div className="absolute left-0 right-0 top-1/2 h-0.5 bg-gray-800">
        <div className="absolute right-0 top-1/2 border-t-[6px] border-t-transparent border-b-[6px] border-b-transparent border-l-[10px] border-l-gray-800 transform translate-x-full -translate-y-1/2"></div>
      </div>
      {ticks.map((val) => {
        const percent = ((val - safeMin) / range) * 100;
        const isOrigin = Math.abs(val) < 1e-10;
        return (
          <div key={val} className="absolute top-1/2" style={{ left: `${percent}%` }}>
            <div className={`absolute transform -translate-x-1/2 -mt-1.5 bg-gray-800 ${isOrigin ? 'h-5 w-0.5 -top-1.5' : 'h-3 w-px'}`}></div>
            <div className={`absolute top-4 transform -translate-x-1/2 text-xs font-mono ${isOrigin ? 'font-bold text-gray-900 text-sm' : 'text-gray-500'}`}>
              {val}
            </div>
          </div>
        );
      })}
    </div>
  );
}

