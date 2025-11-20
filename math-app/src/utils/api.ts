import type { SceneItem } from '../types';

const API_BASE_URL = 'http://localhost:3001/api';

export interface CanvasListItem {
  id: string;
  name: string;
  savedAt: string;
}

export interface CanvasData {
  name: string;
  items: SceneItem[];
  savedAt: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

// 格式化时间为 YYYYMMDDHHmmSS
export function formatTimestamp(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');
  return `${year}${month}${day}${hours}${minutes}${seconds}`;
}

// 获取所有画布列表
export async function getAllCanvases(): Promise<CanvasListItem[]> {
  try {
    const response = await fetch(`${API_BASE_URL}/canvases`);
    const result: ApiResponse<CanvasListItem[]> = await response.json();
    
    if (!result.success) {
      throw new Error(result.message || '获取画布列表失败');
    }
    
    return result.data || [];
  } catch (error) {
    console.error('获取画布列表失败:', error);
    throw error;
  }
}

// 根据ID获取单个画布
export async function getCanvasById(id: string): Promise<CanvasData> {
  try {
    const response = await fetch(`${API_BASE_URL}/canvas/${id}`);
    const result: ApiResponse<CanvasData> = await response.json();
    
    if (!result.success) {
      throw new Error(result.message || '获取画布失败');
    }
    
    if (!result.data) {
      throw new Error('画布数据为空');
    }
    
    return result.data;
  } catch (error) {
    console.error('获取画布失败:', error);
    throw error;
  }
}

// 保存画布
export async function saveCanvas(
  id: string,
  name: string,
  items: SceneItem[]
): Promise<{ id: string; name: string; savedAt: string }> {
  try {
    const response = await fetch(`${API_BASE_URL}/canvas`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        id,
        name,
        items,
        savedAt: new Date().toISOString(),
      }),
    });
    
    const result: ApiResponse<{ id: string; name: string; savedAt: string }> = await response.json();
    
    if (!result.success) {
      throw new Error(result.message || '保存画布失败');
    }
    
    if (!result.data) {
      throw new Error('保存响应数据为空');
    }
    
    return result.data;
  } catch (error) {
    console.error('保存画布失败:', error);
    throw error;
  }
}

// 删除画布
export async function deleteCanvas(id: string): Promise<void> {
  try {
    const response = await fetch(`${API_BASE_URL}/canvas/${id}`, {
      method: 'DELETE',
    });
    
    const result: ApiResponse<void> = await response.json();
    
    if (!result.success) {
      throw new Error(result.message || '删除画布失败');
    }
  } catch (error) {
    console.error('删除画布失败:', error);
    throw error;
  }
}

