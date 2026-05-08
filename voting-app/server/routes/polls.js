const express = require('express');
const { db } = require('../database');
const { authMiddleware } = require('../auth');

const router = express.Router();

// 获取投票列表
router.get('/', (req, res) => {
  try {
    const { active } = req.query;
    
    let query = `
      SELECT p.*, u.username as creator_name 
      FROM polls p 
      JOIN users u ON p.creator_id = u.id
    `;
    const params = [];

    if (active === 'true') {
      query += ' WHERE p.is_active = 1 AND (p.expires_at IS NULL OR p.expires_at > datetime("now"))';
    } else if (active === 'false') {
      query += ' WHERE p.is_active = 0 OR (p.expires_at IS NOT NULL AND p.expires_at <= datetime("now"))';
    }

    query += ' ORDER BY p.created_at DESC';

    const polls = db.prepare(query).all(...params);

    // 解析 options JSON
    const parsedPolls = polls.map(poll => ({
      ...poll,
      options: JSON.parse(poll.options)
    }));

    res.json({ polls: parsedPolls });
  } catch (error) {
    console.error('获取投票列表错误:', error);
    res.status(500).json({ error: '服务器内部错误' });
  }
});

// 获取投票详情
router.get('/:id', (req, res) => {
  try {
    const { id } = req.params;

    const poll = db.prepare(`
      SELECT p.*, u.username as creator_name 
      FROM polls p 
      JOIN users u ON p.creator_id = u.id 
      WHERE p.id = ?
    `).get(id);

    if (!poll) {
      return res.status(404).json({ error: '投票不存在' });
    }

    poll.options = JSON.parse(poll.options);

    res.json({ poll });
  } catch (error) {
    console.error('获取投票详情错误:', error);
    res.status(500).json({ error: '服务器内部错误' });
  }
});

// 创建投票
router.post('/', authMiddleware, (req, res) => {
  try {
    const { title, description, options, expires_at } = req.body;

    if (!title || !options || !Array.isArray(options) || options.length < 2) {
      return res.status(400).json({ error: '标题和至少两个选项为必填项' });
    }

    if (options.some(opt => !opt || opt.trim() === '')) {
      return res.status(400).json({ error: '选项不能为空' });
    }

    const optionsJson = JSON.stringify(options.map(opt => opt.trim()));

    const result = db.prepare(`
      INSERT INTO polls (title, description, options, creator_id, expires_at)
      VALUES (?, ?, ?, ?, ?)
    `).run(title, description || '', optionsJson, req.user.id, expires_at || null);

    const poll = db.prepare('SELECT * FROM polls WHERE id = ?').get(result.lastInsertRowid);
    poll.options = JSON.parse(poll.options);

    res.status(201).json({
      message: '投票创建成功',
      poll
    });
  } catch (error) {
    console.error('创建投票错误:', error);
    res.status(500).json({ error: '服务器内部错误' });
  }
});

// 更新投票
router.put('/:id', authMiddleware, (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, is_active, expires_at } = req.body;

    // 检查投票是否存在且属于当前用户
    const poll = db.prepare('SELECT * FROM polls WHERE id = ?').get(id);
    
    if (!poll) {
      return res.status(404).json({ error: '投票不存在' });
    }

    if (poll.creator_id !== req.user.id) {
      return res.status(403).json({ error: '无权修改此投票' });
    }

    // 更新投票
    db.prepare(`
      UPDATE polls 
      SET title = COALESCE(?, title),
          description = COALESCE(?, description),
          is_active = COALESCE(?, is_active),
          expires_at = COALESCE(?, expires_at)
      WHERE id = ?
    `).run(title, description, is_active, expires_at, id);

    const updatedPoll = db.prepare('SELECT * FROM polls WHERE id = ?').get(id);
    updatedPoll.options = JSON.parse(updatedPoll.options);

    res.json({
      message: '投票更新成功',
      poll: updatedPoll
    });
  } catch (error) {
    console.error('更新投票错误:', error);
    res.status(500).json({ error: '服务器内部错误' });
  }
});

// 删除投票
router.delete('/:id', authMiddleware, (req, res) => {
  try {
    const { id } = req.params;

    // 检查投票是否存在且属于当前用户
    const poll = db.prepare('SELECT * FROM polls WHERE id = ?').get(id);
    
    if (!poll) {
      return res.status(404).json({ error: '投票不存在' });
    }

    if (poll.creator_id !== req.user.id) {
      return res.status(403).json({ error: '无权删除此投票' });
    }

    // 删除投票相关数据
    db.prepare('DELETE FROM votes WHERE poll_id = ?').run(id);
    db.prepare('DELETE FROM polls WHERE id = ?').run(id);

    res.json({ message: '投票删除成功' });
  } catch (error) {
    console.error('删除投票错误:', error);
    res.status(500).json({ error: '服务器内部错误' });
  }
});

module.exports = router;
