const express = require('express');
const db = require('../database');
const { authMiddleware } = require('../auth');

const router = express.Router();

// 获取投票列表
router.get('/', (req, res) => {
  try {
    const stmt = db.prepare(`
      SELECT p.*, u.username as creator_name
      FROM polls p
      JOIN users u ON p.creator_id = u.id
      ORDER BY p.created_at DESC
    `);
    const polls = stmt.all();

    res.json(polls.map(poll => ({
      ...poll,
      options: JSON.parse(poll.options)
    })));
  } catch (error) {
    res.status(500).json({ error: '获取投票列表失败' });
  }
});

// 获取投票详情
router.get('/:id', (req, res) => {
  try {
    const stmt = db.prepare(`
      SELECT p.*, u.username as creator_name
      FROM polls p
      JOIN users u ON p.creator_id = u.id
      WHERE p.id = ?
    `);
    const poll = stmt.get(req.params.id);

    if (!poll) {
      return res.status(404).json({ error: '投票不存在' });
    }

    res.json({
      ...poll,
      options: JSON.parse(poll.options)
    });
  } catch (error) {
    res.status(500).json({ error: '获取投票详情失败' });
  }
});

// 创建投票
router.post('/', authMiddleware, (req, res) => {
  const { title, description, options, expires_at } = req.body;

  if (!title || !options || options.length < 2) {
    return res.status(400).json({ error: '标题和至少两个选项是必需的' });
  }

  try {
    const stmt = db.prepare(`
      INSERT INTO polls (title, description, options, creator_id, expires_at)
      VALUES (?, ?, ?, ?, ?)
    `);
    const result = stmt.run(
      title,
      description || '',
      JSON.stringify(options),
      req.userId,
      expires_at || null
    );

    res.status(201).json({
      message: '投票创建成功',
      pollId: result.lastInsertRowid
    });
  } catch (error) {
    res.status(500).json({ error: '创建投票失败' });
  }
});

// 更新投票
router.put('/:id', authMiddleware, (req, res) => {
  const { title, description, is_active } = req.body;

  try {
    // 检查是否是创建者
    const pollStmt = db.prepare('SELECT * FROM polls WHERE id = ?');
    const poll = pollStmt.get(req.params.id);

    if (!poll) {
      return res.status(404).json({ error: '投票不存在' });
    }

    if (poll.creator_id !== req.userId) {
      return res.status(403).json({ error: '只有创建者可以修改投票' });
    }

    const updateStmt = db.prepare(`
      UPDATE polls
      SET title = COALESCE(?, title),
          description = COALESCE(?, description),
          is_active = COALESCE(?, is_active)
      WHERE id = ?
    `);
    updateStmt.run(title, description, is_active, req.params.id);

    res.json({ message: '投票更新成功' });
  } catch (error) {
    res.status(500).json({ error: '更新投票失败' });
  }
});

// 删除投票
router.delete('/:id', authMiddleware, (req, res) => {
  try {
    const pollStmt = db.prepare('SELECT * FROM polls WHERE id = ?');
    const poll = pollStmt.get(req.params.id);

    if (!poll) {
      return res.status(404).json({ error: '投票不存在' });
    }

    if (poll.creator_id !== req.userId) {
      return res.status(403).json({ error: '只有创建者可以删除投票' });
    }

    // 删除相关投票记录
    db.prepare('DELETE FROM votes WHERE poll_id = ?').run(req.params.id);
    db.prepare('DELETE FROM polls WHERE id = ?').run(req.params.id);

    res.json({ message: '投票删除成功' });
  } catch (error) {
    res.status(500).json({ error: '删除投票失败' });
  }
});

module.exports = router;