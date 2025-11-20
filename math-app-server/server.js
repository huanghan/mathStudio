import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3001;
const DATA_DIR = path.join(__dirname, 'data');
const INDEX_FILE = path.join(DATA_DIR, 'index.json');

// 确保 data 目录存在
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// 初始化 index.json 如果不存在
if (!fs.existsSync(INDEX_FILE)) {
  fs.writeFileSync(INDEX_FILE, JSON.stringify([], null, 2));
}

// 中间件
app.use(cors());
app.use(express.json());

// 工具函数：读取索引文件
function readIndex() {
  try {
    const data = fs.readFileSync(INDEX_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    console.error('读取索引文件失败:', error);
    return [];
  }
}

// 工具函数：写入索引文件
function writeIndex(index) {
  try {
    fs.writeFileSync(INDEX_FILE, JSON.stringify(index, null, 2));
    return true;
  } catch (error) {
    console.error('写入索引文件失败:', error);
    return false;
  }
}

// 1. 获取所有画布列表（只返回文件名和画布名称）
app.get('/api/canvases', (req, res) => {
  try {
    const index = readIndex();
    const result = index.map(item => ({
      id: item.id,
      name: item.name,
      savedAt: item.savedAt
    }));
    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('获取画布列表失败:', error);
    res.status(500).json({
      success: false,
      message: '获取画布列表失败',
      error: error.message
    });
  }
});

// 2. 根据文件名id获取单个画布的json文件
app.get('/api/canvas/:id', (req, res) => {
  try {
    const { id } = req.params;
    
    // 验证 id 格式（应该是 YYYYMMDDHHmmSS 格式）
    if (!/^\d{14}$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: '无效的文件ID格式'
      });
    }

    const filePath = path.join(DATA_DIR, `${id}.json`);
    
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        success: false,
        message: '画布文件不存在'
      });
    }

    const fileContent = fs.readFileSync(filePath, 'utf-8');
    const canvasData = JSON.parse(fileContent);
    
    res.json({
      success: true,
      data: canvasData
    });
  } catch (error) {
    console.error('获取画布失败:', error);
    res.status(500).json({
      success: false,
      message: '获取画布失败',
      error: error.message
    });
  }
});

// 3. 保存画布json
app.post('/api/canvas', (req, res) => {
  try {
    const { id, name, items, savedAt } = req.body;

    // 验证必需参数
    if (!id || !name) {
      return res.status(400).json({
        success: false,
        message: '缺少必需参数：id 和 name'
      });
    }

    // 验证 id 格式
    if (!/^\d{14}$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: '无效的文件ID格式，应为 YYYYMMDDHHmmSS'
      });
    }

    // 验证 items
    if (!items || !Array.isArray(items)) {
      return res.status(400).json({
        success: false,
        message: 'items 必须是数组'
      });
    }

    const filePath = path.join(DATA_DIR, `${id}.json`);
    const timestamp = savedAt || new Date().toISOString();

    // 保存画布数据
    const canvasData = {
      name,
      items,
      savedAt: timestamp
    };

    fs.writeFileSync(filePath, JSON.stringify(canvasData, null, 2));

    // 更新索引
    const index = readIndex();
    const existingIndex = index.findIndex(item => item.id === id);
    
    const indexItem = {
      id,
      name,
      savedAt: timestamp
    };

    if (existingIndex >= 0) {
      // 更新现有项
      index[existingIndex] = indexItem;
    } else {
      // 添加新项
      index.push(indexItem);
    }

    // 按保存时间排序（最新的在前）
    index.sort((a, b) => new Date(b.savedAt) - new Date(a.savedAt));

    writeIndex(index);

    res.json({
      success: true,
      message: '画布保存成功',
      data: {
        id,
        name,
        savedAt: timestamp
      }
    });
  } catch (error) {
    console.error('保存画布失败:', error);
    res.status(500).json({
      success: false,
      message: '保存画布失败',
      error: error.message
    });
  }
});

// 删除画布接口（可选）
app.delete('/api/canvas/:id', (req, res) => {
  try {
    const { id } = req.params;
    
    if (!/^\d{14}$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: '无效的文件ID格式'
      });
    }

    const filePath = path.join(DATA_DIR, `${id}.json`);
    
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        success: false,
        message: '画布文件不存在'
      });
    }

    // 删除文件
    fs.unlinkSync(filePath);

    // 更新索引
    const index = readIndex();
    const filteredIndex = index.filter(item => item.id !== id);
    writeIndex(filteredIndex);

    res.json({
      success: true,
      message: '画布删除成功'
    });
  } catch (error) {
    console.error('删除画布失败:', error);
    res.status(500).json({
      success: false,
      message: '删除画布失败',
      error: error.message
    });
  }
});

// 启动服务器
app.listen(PORT, () => {
  console.log(`服务器运行在 http://localhost:${PORT}`);
  console.log(`数据目录: ${DATA_DIR}`);
});

