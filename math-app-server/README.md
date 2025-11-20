# Math Studio Canvas Server

Express 服务器，用于保存和读取画布数据。

## 安装

```bash
npm install
```

## 运行

```bash
# 开发模式（自动重启）
npm run dev

# 生产模式
npm start
```

服务器将在 `http://localhost:3001` 启动。

## API 接口

### 1. 获取所有画布列表

**GET** `/api/canvases`

返回所有画布的文件ID和名称。

**响应示例：**
```json
{
  "success": true,
  "data": [
    {
      "id": "20250120143025",
      "name": "我的画布",
      "savedAt": "2025-01-20T14:30:25.000Z"
    }
  ]
}
```

### 2. 根据ID获取单个画布

**GET** `/api/canvas/:id`

根据文件ID获取画布的完整数据。

**参数：**
- `id`: 文件ID（格式：YYYYMMDDHHmmSS）

**响应示例：**
```json
{
  "success": true,
  "data": {
    "name": "我的画布",
    "items": [...],
    "savedAt": "2025-01-20T14:30:25.000Z"
  }
}
```

### 3. 保存画布

**POST** `/api/canvas`

保存画布数据。

**请求体：**
```json
{
  "id": "20250120143025",
  "name": "我的画布",
  "items": [...],
  "savedAt": "2025-01-20T14:30:25.000Z" // 可选
}
```

**响应示例：**
```json
{
  "success": true,
  "message": "画布保存成功",
  "data": {
    "id": "20250120143025",
    "name": "我的画布",
    "savedAt": "2025-01-20T14:30:25.000Z"
  }
}
```

### 4. 删除画布（可选）

**DELETE** `/api/canvas/:id`

删除指定的画布文件。

## 数据存储

- 数据保存在 `data` 目录下
- `data/index.json` 存储所有画布的索引（ID和名称）
- `data/YYYYMMDDHHmmSS.json` 存储具体的画布数据

