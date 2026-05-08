# 投票网站项目架构设计文档

## 1. 技术栈选择

### 前端技术
- **框架**: HTML5 + CSS3 + Vanilla JavaScript
- **理由**: 简单易用，无需构建工具，适合中小型投票应用
- **可选升级**: 后期可迁移至 React 或 Vue.js

### 后端技术
- **运行时**: Node.js
- **框架**: Express.js
- **理由**: 轻量级、生态丰富、易于部署

### 数据库
- **存储方案**: SQLite
- **理由**: 
  - 零配置，无需独立数据库服务
  - 单文件存储，便于备份和迁移
  - 足够支持中小型投票应用的数据量

---

## 2. 项目目录结构

```
voting-website/
├── README.md
├── package.json
├── .gitignore
│
├── frontend/                 # 前端代码
│   ├── index.html           # 首页 - 投票列表
│   ├── vote.html            # 投票详情页
│   ├── result.html          # 结果展示页
│   ├── admin.html           # 管理界面
│   ├── css/
│   │   ├── style.css        # 主样式
│   │   ├── vote.css         # 投票页样式
│   │   └── admin.css        # 管理页样式
│   └── js/
│       ├── api.js           # API 请求封装
│       ├── vote.js          # 投票页逻辑
│       ├── result.js        # 结果页逻辑
│       └── admin.js         # 管理页逻辑
│
├── backend/                  # 后端代码
│   ├── server.js            # 服务器入口
│   ├── config/
│   │   └── database.js      # 数据库配置
│   ├── routes/
│   │   ├── votes.js         # 投票相关路由
│   │   └── admin.js         # 管理相关路由
│   ├── controllers/
│   │   ├── voteController.js    # 投票控制器
│   │   └── adminController.js   # 管理控制器
│   ├── models/
│   │   ├── poll.js          # 投票模型
│   │   ├── option.js        # 选项模型
│   │   └── vote.js          # 投票记录模型
│   ├── middleware/
│   │   └── errorHandler.js  # 错误处理中间件
│   └── utils/
│       └── helpers.js       # 工具函数
│
├── database/                 # 数据库文件
│   └── voting.db            # SQLite 数据库文件
│
└── tests/                    # 测试文件
    └── api.test.js
```

---

## 3. 功能模块划分

### 3.1 前端模块

#### 投票页面模块
- **功能**: 
  - 显示投票列表
  - 显示单个投票详情
  - 用户选择选项并提交投票
- **页面**: `index.html`, `vote.html`
- **脚本**: `js/vote.js`, `js/api.js`

#### 结果展示模块
- **功能**:
  - 实时显示投票结果
  - 图表展示（柱状图/饼图）
  - 投票统计数据
- **页面**: `result.html`
- **脚本**: `js/result.js`

#### 管理界面模块
- **功能**:
  - 创建新投票
  - 编辑投票信息
  - 删除投票
  - 查看所有投票状态
- **页面**: `admin.html`
- **脚本**: `js/admin.js`

### 3.2 后端模块

#### API 接口模块
- **路由**: `routes/votes.js`, `routes/admin.js`
- **功能**: 处理所有 HTTP 请求

#### 数据存储模块
- **模型**: `models/*.js`
- **功能**: 数据库操作封装

#### 投票逻辑模块
- **控制器**: `controllers/*.js`
- **功能**: 
  - 投票创建逻辑
  - 投票统计逻辑
  - 防重复投票机制（基于 IP 或 Cookie）

---

## 4. 数据库设计

### 4.1 投票表 (polls)

| 字段名 | 类型 | 说明 |
|--------|------|------|
| id | INTEGER | 主键，自增 |
| title | TEXT | 投票标题 |
| description | TEXT | 投票描述 |
| created_at | DATETIME | 创建时间 |
| expires_at | DATETIME | 截止时间（可选） |
| is_active | BOOLEAN | 是否激活 |
| is_multiple | BOOLEAN | 是否允许多选 |

### 4.2 选项表 (options)

| 字段名 | 类型 | 说明 |
|--------|------|------|
| id | INTEGER | 主键，自增 |
| poll_id | INTEGER | 外键，关联投票表 |
| content | TEXT | 选项内容 |
| sort_order | INTEGER | 排序顺序 |

### 4.3 投票记录表 (votes)

| 字段名 | 类型 | 说明 |
|--------|------|------|
| id | INTEGER | 主键，自增 |
| poll_id | INTEGER | 外键，关联投票表 |
| option_id | INTEGER | 外键，关联选项表 |
| voter_ip | TEXT | 投票者 IP |
| voter_cookie | TEXT | 投票者 Cookie 标识 |
| created_at | DATETIME | 投票时间 |

### 4.4 SQL 建表语句

```sql
-- 投票表
CREATE TABLE polls (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    expires_at DATETIME,
    is_active BOOLEAN DEFAULT 1,
    is_multiple BOOLEAN DEFAULT 0
);

-- 选项表
CREATE TABLE options (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    poll_id INTEGER NOT NULL,
    content TEXT NOT NULL,
    sort_order INTEGER DEFAULT 0,
    FOREIGN KEY (poll_id) REFERENCES polls(id) ON DELETE CASCADE
);

-- 投票记录表
CREATE TABLE votes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    poll_id INTEGER NOT NULL,
    option_id INTEGER NOT NULL,
    voter_ip TEXT,
    voter_cookie TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (poll_id) REFERENCES polls(id) ON DELETE CASCADE,
    FOREIGN KEY (option_id) REFERENCES options(id) ON DELETE CASCADE
);

-- 索引
CREATE INDEX idx_options_poll ON options(poll_id);
CREATE INDEX idx_votes_poll ON votes(poll_id);
CREATE INDEX idx_votes_option ON votes(option_id);
```

---

## 5. API 接口设计

### 5.1 获取投票列表
```
GET /api/polls
```

**响应示例**:
```json
{
    "success": true,
    "data": [
        {
            "id": 1,
            "title": "最佳编程语言",
            "description": "选出你最喜欢的编程语言",
            "created_at": "2024-01-15T10:00:00Z",
            "expires_at": null,
            "is_active": true,
            "total_votes": 150
        }
    ]
}
```

### 5.2 获取单个投票详情
```
GET /api/polls/:id
```

**响应示例**:
```json
{
    "success": true,
    "data": {
        "id": 1,
        "title": "最佳编程语言",
        "description": "选出你最喜欢的编程语言",
        "is_multiple": false,
        "options": [
            {
                "id": 1,
                "content": "JavaScript",
                "vote_count": 50
            },
            {
                "id": 2,
                "content": "Python",
                "vote_count": 60
            },
            {
                "id": 3,
                "content": "Java",
                "vote_count": 40
            }
        ]
    }
}
```

### 5.3 创建新投票
```
POST /api/polls
```

**请求体**:
```json
{
    "title": "最佳编程语言",
    "description": "选出你最喜欢的编程语言",
    "is_multiple": false,
    "options": ["JavaScript", "Python", "Java", "Go"],
    "expires_at": "2024-12-31T23:59:59Z"
}
```

**响应示例**:
```json
{
    "success": true,
    "data": {
        "id": 1,
        "title": "最佳编程语言",
        "message": "投票创建成功"
    }
}
```

### 5.4 提交投票
```
POST /api/polls/:id/vote
```

**请求体**:
```json
{
    "option_ids": [1, 2]
}
```

**响应示例**:
```json
{
    "success": true,
    "message": "投票成功"
}
```

**错误响应**:
```json
{
    "success": false,
    "error": "您已经参与过此投票"
}
```

### 5.5 获取投票结果
```
GET /api/polls/:id/results
```

**响应示例**:
```json
{
    "success": true,
    "data": {
        "poll": {
            "id": 1,
            "title": "最佳编程语言",
            "total_votes": 150
        },
        "results": [
            {
                "option_id": 2,
                "content": "Python",
                "count": 60,
                "percentage": 40.0
            },
            {
                "option_id": 1,
                "content": "JavaScript",
                "count": 50,
                "percentage": 33.3
            },
            {
                "option_id": 3,
                "content": "Java",
                "count": 40,
                "percentage": 26.7
            }
        ]
    }
}
```

### 5.6 删除投票（管理接口）
```
DELETE /api/polls/:id
```

**响应示例**:
```json
{
    "success": true,
    "message": "投票已删除"
}
```

### 5.7 更新投票状态（管理接口）
```
PATCH /api/polls/:id/status
```

**请求体**:
```json
{
    "is_active": false
}
```

---

## 6. 安全考虑

1. **防重复投票**: 通过 IP + Cookie 双重验证
2. **输入验证**: 所有用户输入进行严格验证
3. **SQL 注入防护**: 使用参数化查询
4. **CORS 配置**: 限制允许的源

---

## 7. 部署建议

1. **开发环境**: 直接使用 `node server.js` 启动
2. **生产环境**: 
   - 使用 PM2 进行进程管理
   - 配置 Nginx 反向代理
   - 数据库定期备份

---

## 8. 后续扩展

1. 用户认证系统
2. 投票分享功能
3. 数据导出功能
4. 实时投票更新（WebSocket）
5. 投票模板功能
