import type { SceneItem } from '../types';

/**
 * 根据时间步长更新场景项的位置
 */
export function updateItemsPosition(prevItems: SceneItem[], timeStep: number): SceneItem[] {
  const numberLine = prevItems.find(item => item.type === 'number-line');
  let pixelsPerUnit = 1; 
  
  if (numberLine) {
    const { width, min, max } = (numberLine.props as { width: number; min: number; max: number });
    const range = Math.max(1e-6, Math.abs(max - min)); 
    pixelsPerUnit = width / range;
  }

  return prevItems.map(item => {
    // 仅对可移动组件应用运动
    if (item.type === 'car' || 
        (item.type === 'point' && (item.props as { speed: number }).speed > 0) || 
        (item.type === 'bar' && (item.props as { speed: number }).speed > 0)) {
      const props = item.props as { speed: number; direction: 1 | -1 };
      const speed = props.speed || 0; 
      const direction = props.direction || 1; 
      
      // 像素位移 = 速度(单位/秒) * 比例尺(像素/单位) * 时间(秒)
      const movePx = speed * pixelsPerUnit * direction * timeStep; 
      
      return { ...item, x: item.x + movePx };
    }
    return item;
  });
}

