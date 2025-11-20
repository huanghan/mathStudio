import { Plus } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { GRID_SIZE } from '../config/constants';
import { NumberLine } from './NumberLine';
import { Car } from './Car';
import { Point } from './Point';
import { Bar } from './Bar';
import { Txt } from './Txt';
import { getCoordinateFromPixels } from '../utils/coordinate';
import type { SceneItem, DraggingItem, ColorKey } from '../types';

interface CanvasProps {
  items: SceneItem[];
  numberLine: SceneItem | undefined;
  selectedIds: string[];
  draggingItem: DraggingItem | null;
  isPlaying: boolean;
  canvasRef: React.RefObject<HTMLDivElement | null>;
  onDrop: (e: React.DragEvent) => void;
  onDragOver: (e: React.DragEvent) => void;
  onItemMouseDown: (e: React.MouseEvent, id: string) => void;
  onCanvasClick: () => void;
  onSelectionChange?: (ids: string[]) => void;
  onUpdateTxtText?: (id: string, text: string) => void;
  onUpdateSize?: (id: string, width: number, height: number) => void;
  onUpdateTxtProps?: (id: string, props: { fontFamily?: string; fontSize?: number; color?: string }) => void;
  canvasName?: string | null;
}

export function Canvas({
  items,
  numberLine,
  selectedIds,
  draggingItem,
  isPlaying,
  canvasRef,
  onDrop,
  onDragOver,
  onItemMouseDown,
  onCanvasClick,
  onSelectionChange,
  onUpdateTxtText,
  onUpdateSize,
  onUpdateTxtProps,
  canvasName,
}: CanvasProps) {
  const [resizingItem, setResizingItem] = useState<{
    id: string;
    startX: number;
    startY: number;
    startWidth: number;
    startHeight: number;
    handle: 'se' | 'sw' | 'ne' | 'nw' | 'e' | 'w' | 'n' | 's';
  } | null>(null);
  const [selectionBox, setSelectionBox] = useState<{ startX: number; startY: number; endX: number; endY: number } | null>(null);
  const [isSelecting, setIsSelecting] = useState(false);
  const justFinishedSelectingRef = useRef(false);

  const handleResizeStart = (e: React.MouseEvent, id: string, handle: 'se' | 'sw' | 'ne' | 'nw' | 'e' | 'w' | 'n' | 's') => {
    e.stopPropagation();
    if (isPlaying) return;
    
    const item = items.find(i => i.id === id);
    if (!item || !item.width || !item.height) return;
    
    setResizingItem({
      id,
      startX: e.clientX,
      startY: e.clientY,
      startWidth: item.width,
      startHeight: item.height,
      handle,
    });
  };

  useEffect(() => {
    if (!resizingItem || !onUpdateSize) return;

    const handleMouseMove = (e: MouseEvent) => {
      const item = items.find(i => i.id === resizingItem.id);
      const isPoint = item?.type === 'point';
      
      const dx = e.clientX - resizingItem.startX;
      const dy = e.clientY - resizingItem.startY;
      
      let newWidth = resizingItem.startWidth;
      let newHeight = resizingItem.startHeight;

      if (isPoint) {
        // 点组件是圆形，按半径比例缩放，保持width === height
        // 根据手柄位置和拖拽方向确定半径变化
        let radiusChange = 0;
        
        // 对于角上的手柄，使用对角线方向的变化量
        // 对于边上的手柄，使用对应方向的变化量
        if (resizingItem.handle === 'se') {
          // 右下角：向右下拖拽放大（dx>0, dy>0），向左上拖拽缩小（dx<0, dy<0）
          radiusChange = (dx + dy) / Math.sqrt(2);
        } else if (resizingItem.handle === 'ne') {
          // 右上角：向右上拖拽放大（dx>0, dy<0），向左下拖拽缩小（dx<0, dy>0）
          radiusChange = (dx - dy) / Math.sqrt(2);
        } else if (resizingItem.handle === 'sw') {
          // 左下角：向左下拖拽放大（dx<0, dy>0），向右上拖拽缩小（dx>0, dy<0）
          radiusChange = (-dx + dy) / Math.sqrt(2);
        } else if (resizingItem.handle === 'nw') {
          // 左上角：向左上拖拽放大（dx<0, dy<0），向右下拖拽缩小（dx>0, dy>0）
          radiusChange = (-dx - dy) / Math.sqrt(2);
        } else if (resizingItem.handle === 'e') {
          // 右边：向右拖拽放大
          radiusChange = dx;
        } else if (resizingItem.handle === 'w') {
          // 左边：向左拖拽放大
          radiusChange = -dx;
        } else if (resizingItem.handle === 's') {
          // 下边：向下拖拽放大
          radiusChange = dy;
        } else if (resizingItem.handle === 'n') {
          // 上边：向上拖拽放大
          radiusChange = -dy;
        }
        
        // 计算新的半径（最小半径为3）
        const currentRadius = resizingItem.startWidth / 2;
        const newRadius = Math.max(3, currentRadius + radiusChange);
        const newSize = Math.round(newRadius * 2);
        newWidth = newSize;
        newHeight = newSize;
      } else {
        // 其他组件正常调整大小
        // 根据拖拽手柄调整大小
        if (resizingItem.handle === 'se' || resizingItem.handle === 'e' || resizingItem.handle === 'ne') {
          newWidth = Math.max(20, resizingItem.startWidth + dx);
        }
        if (resizingItem.handle === 'sw' || resizingItem.handle === 'w' || resizingItem.handle === 'nw') {
          newWidth = Math.max(20, resizingItem.startWidth - dx);
        }
        if (resizingItem.handle === 'se' || resizingItem.handle === 's' || resizingItem.handle === 'sw') {
          newHeight = Math.max(20, resizingItem.startHeight + dy);
        }
        if (resizingItem.handle === 'ne' || resizingItem.handle === 'n' || resizingItem.handle === 'nw') {
          newHeight = Math.max(20, resizingItem.startHeight - dy);
        }
      }

      onUpdateSize(resizingItem.id, Math.round(newWidth), Math.round(newHeight));
    };

    const handleMouseUp = () => {
      setResizingItem(null);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [resizingItem, onUpdateSize, items]);
  return (
    <div className="flex-1 relative overflow-hidden">
      {/* 画布标题 */}
      {canvasName && (
        <div className="absolute top-4 left-4 z-20 pointer-events-none">
          <div className="bg-white/90 backdrop-blur-sm border border-gray-200 rounded-lg px-3 py-1.5 shadow-md">
            <h2 className="text-sm font-bold text-gray-800">{canvasName}</h2>
          </div>
        </div>
      )}

      <div
        className="absolute inset-0 pointer-events-none opacity-10"
        style={{
          backgroundImage: `linear-gradient(#94a3b8 1px, transparent 1px), linear-gradient(90deg, #94a3b8 1px, transparent 1px)`,
          backgroundSize: `${GRID_SIZE}px ${GRID_SIZE}px`
        }}
      />

      <div
        ref={canvasRef}
        className="w-full h-full relative canvas-background"
        onDrop={onDrop}
        onDragOver={onDragOver}
        onMouseDown={(e) => {
          if (isPlaying) return;
          // 如果点击的是组件或工具栏，不开始框选
          if ((e.target as HTMLElement).closest('.txt-toolbar') || 
              (e.target as HTMLElement).closest('[data-item-id]')) {
            return;
          }
          // 点击画布空白区域，开始框选
          const rect = canvasRef.current?.getBoundingClientRect();
          if (rect) {
            setIsSelecting(true);
            setSelectionBox({
              startX: e.clientX - rect.left,
              startY: e.clientY - rect.top,
              endX: e.clientX - rect.left,
              endY: e.clientY - rect.top
            });
          }
        }}
        onMouseMove={(e) => {
          if (isSelecting && selectionBox && !isPlaying) {
            const rect = canvasRef.current?.getBoundingClientRect();
            if (rect) {
              setSelectionBox({
                ...selectionBox,
                endX: e.clientX - rect.left,
                endY: e.clientY - rect.top
              });
            }
          }
        }}
        onMouseUp={(e) => {
          if (isSelecting && selectionBox && !isPlaying) {
            e.stopPropagation(); // 阻止触发onClick事件
            const minX = Math.min(selectionBox.startX, selectionBox.endX);
            const maxX = Math.max(selectionBox.startX, selectionBox.endX);
            const minY = Math.min(selectionBox.startY, selectionBox.endY);
            const maxY = Math.max(selectionBox.startY, selectionBox.endY);
            
            // 只有当选择框有足够大小时才进行选择（避免误触）
            const width = Math.abs(selectionBox.endX - selectionBox.startX);
            const height = Math.abs(selectionBox.endY - selectionBox.startY);
            
            if (width > 5 && height > 5) {
              // 检测哪些组件在选择框内
              const selected = items.filter(item => {
                const isLeftAligned = item.type === 'bar';
                const isTxt = item.type === 'txt';
                const isPoint = item.type === 'point';
                
                // 根据组件类型计算实际边界框
                let itemWidth = item.width || 100;
                let itemHeight = item.height || 100;
                
                if (isPoint) {
                  // 点组件是圆形，使用width或height作为直径
                  const size = item.width || item.height || 20;
                  itemWidth = size;
                  itemHeight = size;
                }
                
                let itemRect;
                if (isLeftAligned) {
                  // bar类型：左对齐，垂直居中
                  itemRect = {
                    left: item.x,
                    right: item.x + itemWidth,
                    top: item.y - itemHeight / 2,
                    bottom: item.y + itemHeight / 2
                  };
                } else if (isTxt) {
                  // txt类型：左上角对齐
                  itemRect = {
                    left: item.x,
                    right: item.x + itemWidth,
                    top: item.y,
                    bottom: item.y + itemHeight
                  };
                } else {
                  // 其他类型：居中对齐
                  itemRect = {
                    left: item.x - itemWidth / 2,
                    right: item.x + itemWidth / 2,
                    top: item.y - itemHeight / 2,
                    bottom: item.y + itemHeight / 2
                  };
                }
                
                return itemRect.left < maxX && itemRect.right > minX &&
                       itemRect.top < maxY && itemRect.bottom > minY;
              }).map(item => item.id);
              
              if (onSelectionChange) {
                onSelectionChange(selected);
              }
              justFinishedSelectingRef.current = true;
            } else {
              // 如果框选框太小，清空选择
              if (onSelectionChange) {
                onSelectionChange([]);
              }
            }
            setSelectionBox(null);
            setIsSelecting(false);
            // 在下一个事件循环中重置标志，避免onClick触发
            setTimeout(() => {
              justFinishedSelectingRef.current = false;
            }, 0);
          }
        }}
        onClick={(e) => {
          // 如果刚刚进行了框选，不触发onCanvasClick
          if (justFinishedSelectingRef.current) {
            e.stopPropagation();
            justFinishedSelectingRef.current = false;
            return;
          }
          onCanvasClick();
        }}
      >
        {items.map((item) => {
          const needsCoordinate = (item.type === 'car' || item.type === 'point' || item.type === 'bar');
          const coordinate = needsCoordinate ? getCoordinateFromPixels(item.x, numberLine) : null;
          const isLeftAligned = item.type === 'bar';
          const isTxt = item.type === 'txt';

          // 对于点组件，不设置固定尺寸，让内容自然展开
          const itemWidth = item.type === 'point' ? undefined : (item.width || 100);
          const itemHeight = item.type === 'point' ? undefined : (item.height || 100);
          const pointSize = item.type === 'point' ? (item.width || item.height || 20) : undefined;

          return (
            <div
              key={item.id}
              data-item-id={item.id}
              onMouseDown={(e) => {
                e.stopPropagation();
                onItemMouseDown(e, item.id);
              }}
              onClick={(e) => e.stopPropagation()}
              className={`absolute group transition-shadow ${
                !isPlaying && 'cursor-move'
              } ${selectedIds.includes(item.id) ? 'z-30' : 'z-10'}`}
              style={{
                left: item.x,
                top: item.y,
                ...(item.type === 'point' ? {} : { width: itemWidth, height: itemHeight }),
                transform: isLeftAligned ? 'translateY(-50%)' : isTxt ? 'none' : 'translate(-50%, -50%)',
                transition: isPlaying ? 'none' : 'transform 0.1s'
              }}
            >
              {selectedIds.includes(item.id) && !isPlaying && (
                <>
                  <div className="absolute -inset-4 border-2 border-indigo-500 border-dashed rounded-xl pointer-events-none animate-pulse opacity-60"></div>
                  {/* 调整大小手柄 - 点组件不显示 */}
                  {item.width !== undefined && item.height !== undefined && item.type !== 'point' && (
                    <>
                      {/* 四个角 */}
                      <div
                        className="absolute w-3 h-3 bg-indigo-500 border-2 border-white rounded-full cursor-nwse-resize hover:bg-indigo-600 z-50"
                        style={{ top: -6, left: -6 }}
                        onMouseDown={(e) => handleResizeStart(e, item.id, 'nw')}
                      />
                      <div
                        className="absolute w-3 h-3 bg-indigo-500 border-2 border-white rounded-full cursor-nesw-resize hover:bg-indigo-600 z-50"
                        style={{ top: -6, right: -6 }}
                        onMouseDown={(e) => handleResizeStart(e, item.id, 'ne')}
                      />
                      <div
                        className="absolute w-3 h-3 bg-indigo-500 border-2 border-white rounded-full cursor-nwse-resize hover:bg-indigo-600 z-50"
                        style={{ bottom: -6, right: -6 }}
                        onMouseDown={(e) => handleResizeStart(e, item.id, 'se')}
                      />
                      <div
                        className="absolute w-3 h-3 bg-indigo-500 border-2 border-white rounded-full cursor-nesw-resize hover:bg-indigo-600 z-50"
                        style={{ bottom: -6, left: -6 }}
                        onMouseDown={(e) => handleResizeStart(e, item.id, 'sw')}
                      />
                      {/* 四个边 */}
                      <div
                        className="absolute w-3 h-3 bg-indigo-500 border-2 border-white rounded-full cursor-ns-resize hover:bg-indigo-600 z-50"
                        style={{ top: -6, left: '50%', transform: 'translateX(-50%)' }}
                        onMouseDown={(e) => handleResizeStart(e, item.id, 'n')}
                      />
                      <div
                        className="absolute w-3 h-3 bg-indigo-500 border-2 border-white rounded-full cursor-ns-resize hover:bg-indigo-600 z-50"
                        style={{ bottom: -6, left: '50%', transform: 'translateX(-50%)' }}
                        onMouseDown={(e) => handleResizeStart(e, item.id, 's')}
                      />
                      <div
                        className="absolute w-3 h-3 bg-indigo-500 border-2 border-white rounded-full cursor-ew-resize hover:bg-indigo-600 z-50"
                        style={{ left: -6, top: '50%', transform: 'translateY(-50%)' }}
                        onMouseDown={(e) => handleResizeStart(e, item.id, 'w')}
                      />
                      <div
                        className="absolute w-3 h-3 bg-indigo-500 border-2 border-white rounded-full cursor-ew-resize hover:bg-indigo-600 z-50"
                        style={{ right: -6, top: '50%', transform: 'translateY(-50%)' }}
                        onMouseDown={(e) => handleResizeStart(e, item.id, 'e')}
                      />
                    </>
                  )}
                </>
              )}

              {item.type === 'number-line' && (
                <NumberLine 
                  {...(item.props as { width: number; min: number; max: number })}
                  width={item.width || (item.props as { width: number }).width}
                />
              )}
              {item.type === 'car' && (
                <Car 
                  {...(item.props as { color: ColorKey; label: string; direction: 1 | -1; speed: number })} 
                  currentCoordinate={coordinate}
                  width={item.width}
                  height={item.height}
                />
              )}
              {item.type === 'point' && (
                <Point 
                  {...(item.props as { label: string; color: ColorKey; speed: number })} 
                  currentCoordinate={coordinate}
                  width={pointSize}
                  height={pointSize}
                />
              )}
              {item.type === 'bar' && (
                <Bar 
                  {...(item.props as { length: number; color: ColorKey; label: string; speed: number; direction: 1 | -1 })} 
                  currentCoordinate={coordinate}
                  width={item.width}
                  height={item.height}
                />
              )}
              {item.type === 'txt' && (
                <Txt 
                  {...(item.props as { text: string; fontFamily?: string; fontSize?: number; color?: string; backgroundColor?: string })} 
                  isPlaying={isPlaying}
                  onUpdate={(newText) => onUpdateTxtText?.(item.id, newText)}
                  width={item.width}
                  height={item.height}
                  isSelected={selectedIds.includes(item.id)}
                  onUpdateProps={(props) => onUpdateTxtProps?.(item.id, props)}
                />
              )}

              {draggingItem?.id === item.id && (
                <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-gray-800 text-white text-[10px] font-mono px-2 py-1 rounded shadow-lg whitespace-nowrap pointer-events-none z-50">
                  X-Px: {Math.round(item.x)}, Y-Px: {Math.round(item.y)}
                  {coordinate !== null && (
                    <span className='ml-2 text-indigo-300'>X-Coord: {coordinate}</span>
                  )}
                </div>
              )}
            </div>
          );
        })}

        {items.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-40">
            <div className="text-center">
              <Plus className="w-16 h-16 mx-auto text-gray-300 mb-2" />
              <p className="text-gray-400 font-medium">拖拽组件或使用 AI 生成场景</p>
            </div>
          </div>
        )}

        {/* 框选框 */}
        {selectionBox && (
          <div
            className="absolute border-2 border-indigo-500 bg-indigo-100/20 pointer-events-none z-40"
            style={{
              left: Math.min(selectionBox.startX, selectionBox.endX),
              top: Math.min(selectionBox.startY, selectionBox.endY),
              width: Math.abs(selectionBox.endX - selectionBox.startX),
              height: Math.abs(selectionBox.endY - selectionBox.startY),
            }}
          />
        )}
      </div>
    </div>
  );
}

