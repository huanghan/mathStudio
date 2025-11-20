import { useState, useRef, useEffect, useCallback } from 'react';
import { GRID_SIZE } from './config/constants';
import { updateItemsPosition } from './utils/animation';
import { getPixelsFromCoordinate } from './utils/coordinate';
import { AIModal } from './components/AIModal';
import { Toolbox } from './components/Toolbox';
import { ControlBar } from './components/ControlBar';
import { Canvas } from './components/Canvas';
import { PropertyPanel } from './components/PropertyPanel';
import { SaveLoadModal } from './components/SaveLoadModal';
import { NewCanvasDialog } from './components/NewCanvasDialog';
import { SaveNameDialog } from './components/SaveNameDialog';
import { NewCanvasNameDialog } from './components/NewCanvasNameDialog';
import { Toast } from './components/Toast';
import { saveCanvas, formatTimestamp, getAllCanvases } from './utils/api';
import type { SceneItem, ToolboxItem, DraggingItem } from './types';

export default function App() {
  const [items, setItems] = useState<SceneItem[]>([]);
  const [initialItems, setInitialItems] = useState<SceneItem[] | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [draggedTool, setDraggedTool] = useState<ToolboxItem | null>(null);
  const [draggingItem, setDraggingItem] = useState<DraggingItem | null>(null);
  const [isMultiDragging, setIsMultiDragging] = useState(false);
  const [multiDragStart, setMultiDragStart] = useState<{ x: number; y: number; items: Array<{ id: string; x: number; y: number }> } | null>(null);
  const [isAIModalOpen, setIsAIModalOpen] = useState(false);
  const [isToolboxCollapsed, setIsToolboxCollapsed] = useState(false);
  const [isSaveLoadModalOpen, setIsSaveLoadModalOpen] = useState(false);
  const [isNewCanvasDialogOpen, setIsNewCanvasDialogOpen] = useState(false);
  const [isNewCanvasNameDialogOpen, setIsNewCanvasNameDialogOpen] = useState(false);
  const [isSaveNameDialogOpen, setIsSaveNameDialogOpen] = useState(false);
  const [shouldNewAfterSave, setShouldNewAfterSave] = useState(false);
  const [currentCanvasName, setCurrentCanvasName] = useState<string | null>(null);
  const [currentCanvasId, setCurrentCanvasId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  
  // 动画状态
  const [isPlaying, setIsPlaying] = useState(false);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const lastTimeRef = useRef<number>(0);
  const requestRef = useRef<number | null>(null);

  const canvasRef = useRef<HTMLDivElement>(null);
  const animateRef = useRef<((time: number) => void) | null>(null);
  
  const numberLine = items.find(item => item.type === 'number-line');

  // 动画循环
  const animate = useCallback((time: number) => {
    if (!lastTimeRef.current) lastTimeRef.current = time;
    const deltaTime = (time - lastTimeRef.current) / 1000;
    lastTimeRef.current = time;

    setItems(prevItems => updateItemsPosition(prevItems, deltaTime));
    setTimeElapsed(prevTime => prevTime + deltaTime);

    if (requestRef.current !== null && animateRef.current) {
      requestRef.current = requestAnimationFrame(animateRef.current);
    }
  }, []);

  useEffect(() => {
    animateRef.current = animate;
  }, [animate]);

  useEffect(() => {
    if (isPlaying && animateRef.current) {
      requestRef.current = requestAnimationFrame(animateRef.current);
    } else {
      lastTimeRef.current = 0;
      if (requestRef.current) {
        cancelAnimationFrame(requestRef.current);
      }
    }
    return () => {
      if (requestRef.current) {
        cancelAnimationFrame(requestRef.current);
      }
    };
  }, [isPlaying]);

  // 播放/暂停/还原/单步逻辑
  const handlePlay = () => {
    if (!isPlaying) {
      if (initialItems === null) {
        setInitialItems(JSON.parse(JSON.stringify(items)));
      }
      setIsPlaying(true);
      setSelectedIds([]);
    } else {
      setIsPlaying(false);
    }
  };

  const handleReset = () => {
    setIsPlaying(false);
    setTimeElapsed(0);
    if (initialItems) {
      setItems(initialItems);
      setInitialItems(null);
    }
  };

  const handleStep = () => {
    if (isPlaying) return;
    
    if (initialItems === null) {
      setInitialItems(JSON.parse(JSON.stringify(items)));
    }

    const stepTime = 1;
    setItems(prevItems => updateItemsPosition(prevItems, stepTime));
      setTimeElapsed(prevTime => prevTime + stepTime);
    setSelectedIds([]);
  };

  // 交互逻辑
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (!canvasRef.current || isPlaying) return;
    
    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (draggedTool) {
      // 根据组件类型设置默认的width和height
      let defaultWidth = 100;
      let defaultHeight = 100;
      
      if (draggedTool.type === 'number-line') {
        defaultWidth = 1000;
        defaultHeight = 48;
      } else if (draggedTool.type === 'car') {
        defaultWidth = 64;
        defaultHeight = 40;
      } else if (draggedTool.type === 'point') {
        // 点组件是圆形，使用半径10（直径20）
        defaultWidth = 20;
        defaultHeight = 20;
      } else if (draggedTool.type === 'bar') {
        defaultWidth = 100;
        defaultHeight = 24;
      } else if (draggedTool.type === 'txt') {
        defaultWidth = 200;
        defaultHeight = 100;
      }
      
      const newItem: SceneItem = {
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        type: draggedTool.type,
        x: Math.round(x / GRID_SIZE) * GRID_SIZE,
        y: Math.round(y / GRID_SIZE) * GRID_SIZE,
        width: defaultWidth,
        height: defaultHeight,
        props: { ...draggedTool.defaultProps },
      };
      setItems([...items, newItem]);
      setSelectedIds([newItem.id]);
      setDraggedTool(null);
    }
  };

  const handleDragOver = (e: React.DragEvent) => e.preventDefault();

  const handleCanvasItemMouseDown = (e: React.MouseEvent, id: string) => {
    if (isPlaying) return;
    
    const item = items.find(i => i.id === id);
    if (!item) return;
    
    // 如果按住Ctrl/Cmd键，切换选择；否则单选
    if (e.ctrlKey || e.metaKey) {
      setSelectedIds(prev => 
        prev.includes(id) 
          ? prev.filter(i => i !== id)
          : [...prev, id]
      );
    } else {
      if (!selectedIds.includes(id)) {
        setSelectedIds([id]);
      }
    }
    
    // 如果选中的组件包含当前组件，可以拖动
    // 如果当前组件已经在选中列表中，使用所有选中的组件；否则只拖动当前组件
    const currentSelected = selectedIds.includes(id) ? selectedIds : [id];
    
    if (currentSelected.length > 1) {
      // 多选拖动
      setIsMultiDragging(true);
      setMultiDragStart({
        x: e.clientX,
        y: e.clientY,
        items: currentSelected.map(selectedId => {
          const selectedItem = items.find(i => i.id === selectedId);
          return {
            id: selectedId,
            x: selectedItem?.x || 0,
            y: selectedItem?.y || 0
          };
        })
      });
    } else {
      // 单选拖动
      setDraggingItem({
        id,
        startX: e.clientX,
        startY: e.clientY,
        initialItemX: item.x,
        initialItemY: item.y
      });
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isPlaying) return;
    
    if (draggingItem) {
      // 单选拖动
      const dx = e.clientX - draggingItem.startX;
      const dy = e.clientY - draggingItem.startY;
      
      setItems(prev => prev.map(item => {
        if (item.id === draggingItem.id) {
          let newX = draggingItem.initialItemX + dx;
          let newY = draggingItem.initialItemY + dy;
          newX = Math.round(newX / (GRID_SIZE / 2)) * (GRID_SIZE / 2);
          newY = Math.round(newY / (GRID_SIZE / 2)) * (GRID_SIZE / 2);
          return { ...item, x: newX, y: newY };
        }
        return item;
      }));
    } else if (isMultiDragging && multiDragStart) {
      // 多选拖动
      const dx = e.clientX - multiDragStart.x;
      const dy = e.clientY - multiDragStart.y;
      
      setItems(prev => prev.map(item => {
        const dragItem = multiDragStart.items.find(i => i.id === item.id);
        if (dragItem) {
          let newX = dragItem.x + dx;
          let newY = dragItem.y + dy;
          newX = Math.round(newX / (GRID_SIZE / 2)) * (GRID_SIZE / 2);
          newY = Math.round(newY / (GRID_SIZE / 2)) * (GRID_SIZE / 2);
          return { ...item, x: newX, y: newY };
        }
        return item;
      }));
    }
  };

  const handleMouseUp = () => {
    setDraggingItem(null);
    setIsMultiDragging(false);
    setMultiDragStart(null);
  };

  const updateItemProps = (id: string, newProps: Partial<SceneItem['props']>) => {
    setInitialItems(null);
    setItems(items.map(item => 
      item.id === id 
        ? { ...item, props: { ...item.props, ...newProps } as SceneItem['props'] } 
        : item
    ));
  };

  const deleteItem = (id: string) => {
    setItems(items.filter(i => i.id !== id));
    setSelectedIds(prev => prev.filter(i => i !== id));
    setInitialItems(null);
  };

  const handleCoordinateChange = (id: string, newCoordinate: number) => {
    const selectedItem = items.find(i => i.id === id);
    if (!numberLine || !selectedItem) return;
    
    if (selectedItem.type !== 'car' && selectedItem.type !== 'point' && selectedItem.type !== 'bar') return;

    const newX = getPixelsFromCoordinate(newCoordinate, numberLine, GRID_SIZE);
    if (newX !== null) {
      setInitialItems(null);
      setItems(items.map(item => item.id === id ? { ...item, x: newX } : item));
    }
  };

  const handleUpdatePosition = (id: string, x: number, y: number) => {
    setInitialItems(null);
    setItems(items.map(i => i.id === id ? { ...i, x, y } : i));
  };

  const handleUpdateSize = (id: string, width: number, height: number) => {
    setInitialItems(null);
    setItems(items.map(i => i.id === id ? { ...i, width, height } : i));
  };

  const handleUpdateTxtText = (id: string, text: string) => {
    setInitialItems(null);
    setItems(items.map(i => 
      i.id === id && i.type === 'txt'
        ? { ...i, props: { ...i.props, text } as SceneItem['props'] }
        : i
    ));
  };

  const handleLoadCanvas = (loadedItems: SceneItem[], canvasName?: string, canvasId?: string) => {
    setSelectedIds([]);
    // 为没有width和height的组件设置默认值
    const itemsWithDefaults = loadedItems.map(item => {
      if (item.width === undefined || item.height === undefined) {
        let defaultWidth = 100;
        let defaultHeight = 100;
        
        if (item.type === 'number-line') {
          defaultWidth = item.width || (item.props as { width: number }).width || 1000;
          defaultHeight = item.height || 48;
        } else if (item.type === 'car') {
          defaultWidth = item.width || 64;
          defaultHeight = item.height || 40;
        } else if (item.type === 'point') {
          // 点组件是圆形，默认半径10（直径20），确保width和height相等
          const pointSize = item.width || item.height || 20;
          defaultWidth = pointSize;
          defaultHeight = pointSize;
        } else if (item.type === 'bar') {
          defaultWidth = item.width || (item.props as { length: number }).length || 100;
          defaultHeight = item.height || 24;
        } else if (item.type === 'txt') {
          defaultWidth = item.width || 200;
          defaultHeight = item.height || 100;
        }
        
        return {
          ...item,
          width: item.width || defaultWidth,
          height: item.height || defaultHeight,
        };
      }
      return item;
    });
    
    setItems(itemsWithDefaults);
    setInitialItems(null);
    setSelectedIds([]);
    setIsPlaying(false);
    setTimeElapsed(0);
    setCurrentCanvasName(canvasName || null);
    setCurrentCanvasId(canvasId || null);
  };

  const handleNewCanvas = () => {
    if (isPlaying) {
      setToast({ message: '演示进行中，请先停止演示', type: 'error' });
      return;
    }

    if (items.length > 0) {
      // 如果有内容，先显示保存对话框
      setIsNewCanvasDialogOpen(true);
    } else {
      // 如果没有内容，直接弹出标题输入对话框
      setIsNewCanvasNameDialogOpen(true);
    }
  };

  const createNewCanvas = (name: string) => {
    setItems([]);
    setInitialItems(null);
    setSelectedIds([]);
    setIsPlaying(false);
    setTimeElapsed(0);
    setCurrentCanvasName(name);
    setCurrentCanvasId(null);
    setIsNewCanvasDialogOpen(false);
    setIsNewCanvasNameDialogOpen(false);
    setToast({ message: '新建画布成功', type: 'success' });
  };

  const handleSave = async () => {
    // 如果既没有组件也没有标题，才提示为空
    if (items.length === 0 && !currentCanvasName) {
      setToast({ message: '画布为空，无需保存', type: 'error' });
      return;
    }

    if (currentCanvasName) {
      // 如果有名称，自动保存（即使没有组件，标题也算内容）
      await performSave(currentCanvasName, currentCanvasId);
    } else {
      // 如果没有名称，弹出命名对话框
      setIsSaveNameDialogOpen(true);
    }
  };

  const performSave = async (name: string, existingId?: string | null) => {
    try {
      let canvasId = existingId;
      
      // 如果没有ID，检查是否有同名画布
      if (!canvasId) {
        const canvases = await getAllCanvases();
        const existing = canvases.find(c => c.name === name);
        if (existing) {
          canvasId = existing.id;
        } else {
          // 创建新的ID
          canvasId = formatTimestamp(new Date());
        }
      }

      await saveCanvas(canvasId, name, JSON.parse(JSON.stringify(items)));
      setCurrentCanvasName(name);
      setCurrentCanvasId(canvasId);
      setToast({ message: '保存成功', type: 'success' });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '请检查服务器连接';
      console.error('保存失败:', error);
      setToast({ message: `保存失败: ${errorMessage}`, type: 'error' });
    }
  };

  const handleSaveWithName = async (name: string) => {
    setIsSaveNameDialogOpen(false);
    await performSave(name, currentCanvasId);
    
    // 如果设置了保存后新建的标志，则保存后弹出标题输入对话框
    if (shouldNewAfterSave) {
      setShouldNewAfterSave(false);
      setTimeout(() => {
        setIsNewCanvasNameDialogOpen(true);
      }, 100);
    }
  };

  const handleSaveAndNew = () => {
    // 关闭新建对话框
    setIsNewCanvasDialogOpen(false);
    // 设置标志，表示保存后需要新建
    setShouldNewAfterSave(true);
    // 如果有名称，直接保存；否则弹出命名对话框
    if (currentCanvasName) {
      performSave(currentCanvasName, currentCanvasId).then(() => {
        if (shouldNewAfterSave) {
          setShouldNewAfterSave(false);
          // 保存完成后，弹出标题输入对话框
          setTimeout(() => {
            setIsNewCanvasNameDialogOpen(true);
          }, 100);
        }
      });
    } else {
      setIsSaveNameDialogOpen(true);
    }
  };

  const handleNewCanvasWithName = (name: string) => {
    createNewCanvas(name);
  };

  const selectedItems = items.filter(i => selectedIds.includes(i.id));
  const selectedItem = selectedItems.length === 1 ? selectedItems[0] : null;

  return (
    <div
      className="flex h-screen w-full bg-gray-100 text-gray-800 overflow-hidden relative"
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
    >
      <AIModal
        isOpen={isAIModalOpen}
        onClose={() => setIsAIModalOpen(false)}
        currentItems={items}
        onGenerateScene={(newItems) => {
          setItems(newItems);
          setInitialItems(null);
        }}
      />

      <SaveLoadModal
        isOpen={isSaveLoadModalOpen}
        currentItems={items}
        onClose={() => {
          setIsSaveLoadModalOpen(false);
          setShouldNewAfterSave(false);
        }}
        onLoad={handleLoadCanvas}
        onSave={(canvasName) => {
          setCurrentCanvasName(canvasName);
          // 如果设置了保存后新建的标志，则保存后弹出标题输入对话框
          if (shouldNewAfterSave) {
            setShouldNewAfterSave(false);
            // 延迟一下，确保保存完成
            setTimeout(() => {
              setIsNewCanvasNameDialogOpen(true);
            }, 100);
          }
        }}
      />

      <NewCanvasDialog
        isOpen={isNewCanvasDialogOpen}
        canvasName={currentCanvasName}
        onSave={handleSaveAndNew}
        onCancel={() => setIsNewCanvasDialogOpen(false)}
      />

      <NewCanvasNameDialog
        isOpen={isNewCanvasNameDialogOpen}
        onConfirm={handleNewCanvasWithName}
        onCancel={() => setIsNewCanvasNameDialogOpen(false)}
      />

      <SaveNameDialog
        isOpen={isSaveNameDialogOpen}
        onSave={handleSaveWithName}
        onCancel={() => {
          setIsSaveNameDialogOpen(false);
          setShouldNewAfterSave(false);
        }}
      />

      <Toolbox
        isPlaying={isPlaying}
        isCollapsed={isToolboxCollapsed}
        onToggleCollapse={() => setIsToolboxCollapsed(!isToolboxCollapsed)}
        onToolDragStart={setDraggedTool}
        onAIModalOpen={() => setIsAIModalOpen(true)}
        onLoadCanvas={handleLoadCanvas}
      />

      <div className="flex-1 relative bg-slate-50 overflow-hidden cursor-crosshair flex flex-col">
        <ControlBar
          itemsCount={items.length}
          isPlaying={isPlaying}
          timeElapsed={timeElapsed}
          canReset={initialItems !== null}
          onPlay={handlePlay}
          onReset={handleReset}
          onStep={handleStep}
          onSaveClick={handleSave}
          onNewCanvas={handleNewCanvas}
        />

        <Canvas
          items={items}
          numberLine={numberLine}
          selectedIds={selectedIds}
          draggingItem={draggingItem}
          isPlaying={isPlaying}
          canvasRef={canvasRef}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onItemMouseDown={handleCanvasItemMouseDown}
          onCanvasClick={() => !isPlaying && setSelectedIds([])}
          onSelectionChange={(ids: string[]) => setSelectedIds(ids)}
          onUpdateTxtText={handleUpdateTxtText}
          onUpdateSize={handleUpdateSize}
          onUpdateTxtProps={(id, props) => updateItemProps(id, props)}
          canvasName={currentCanvasName}
        />
      </div>

      <PropertyPanel
        selectedItem={selectedItem || null}
        numberLine={numberLine}
        isPlaying={isPlaying}
        onClose={() => setSelectedIds([])}
        onUpdateProps={updateItemProps}
        onUpdatePosition={handleUpdatePosition}
        onUpdateSize={handleUpdateSize}
        onCoordinateChange={handleCoordinateChange}
        onDelete={deleteItem}
      />

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          isVisible={true}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}
