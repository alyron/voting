const express = require('express');
const cors = require('cors');
const path = require('path');
const { initDatabase } = require('./database');

// 导入路由
const authRoutes = require('./routes/auth');
const pollsRoutes = require('./routes/polls');
const votesRoutes = require('./routes/votes');

const app = express();
const PORT = process.env.PORT || 3000;

// 中间件
app.use(cors());
app.use(express.json());

// 初始化数据库
initDatabase();

// API 路由
app.use('/api/auth', authRoutes);
app.use('/api/polls', pollsRoutes);
app.use('/api/votes', votesRoutes);

// 静态文件服务（生产环境）
app.use(express.static(path.join(__dirname, '..', 'client', 'dist')));

// SPA 回退路由
app.get('*', (req, res) => {
  // 如果是 API 请求但路由不存在
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ error: '接口不存在' });
  }
  // 其他请求返回前端页面
  res.sendFile(path.join(__dirname, '..', 'client', 'dist', 'index.html'));
});

// 错误处理中间件
app.use((err, req, res, next) => {
  console.error('服务器错误:', err);
  res.status(500).json({ error: '服务器内部错误' });
});

// 启动服务器
app.listen(PORT, () => {
  console.log(`服务器运行在 http://localhost:${PORT}`);
});

module.exports = app;
