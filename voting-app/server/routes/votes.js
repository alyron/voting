const express = require('express');
const { db } = require('../database');
const { authMiddleware } = require('../auth');

const router = express.Router();

// 提交投票
router.post('/', authMiddleware, (req, res) => {
  try {
    const { poll_id, option_index } = req.body;

    if (poll_id === undefined || option_index === undefined) {
      return res.status(400).json({ error: '投票ID和选项索引为必填项' });
    }

    // 检查投票是否存在且有效
    const poll = db.prepare('SELECT * FROM polls WHERE id = ?').get(poll_id);
    
    if (!poll) {
      return res.status(404).json({ error: '投票不存在' });
    }

    if (!poll.is_active) {
      return res.status(400).json({ error: '该投票已关闭' });
    }

    // 检查是否过期
    if (poll.expires_at && new Date(poll.expires_at) < new Date()) {
      return res.status(400).json({ error: '该投票已过期' });
    }

    // 检查选项是否有效
    const options = JSON.parse(poll.options);
    if (option_index < 0 || option_index >= options.length) {
      return res.status(400).json({ error: '无效的选项索引' });
    }

    // 检查是否已投票
    const existingVote = db.prepare(
      'SELECT * FROM votes WHERE poll_id = ? AND user_id = ?'
    ).get(poll_id, req.user.id);

    if (existingVote) {
      return res.status(409).json({ error: '您已经投过票了' });
    }

    // 记录投票
    const result = db.prepare(`
      INSERT INTO votes (poll_id, user_id, option_index)
      VALUES (?, ?, ?)
    `).run(poll_id, req.user.id, option_index);

    res.status(201).json({
      message: '投票成功',
      vote: {
        id: result.lastInsertRowid,
        poll_id,
        option_index
      }
    });
  } catch (error) {
    console.error('提交投票错误:', error);
    res.status(500).json({ error: '服务器内部错误' });
  }
});

// 检查是否已投票
router.get('/check/:pollId', authMiddleware, (req, res) => {
  try {
    const { pollId } = req.params;

    const vote = db.prepare(
      'SELECT id, option_index, created_at FROM votes WHERE poll_id = ? AND user_id = ?'
    ).get(pollId, req.user.id);

    res.json({
      hasVoted: !!vote,
      vote: vote || null
    });
  } catch (error) {
    console.error('检查投票状态错误:', error);
    res.status(500).json({ error: '服务器内部错误' });
  }
});

// 获取投票结果
router.get('/results/:pollId', (req, res) => {
  try {
    const { pollId } = req.params;

    // 获取投票信息
    const poll = db.prepare('SELECT * FROM polls WHERE id = ?').get(pollId);
    
    if (!poll) {
      return res.status(404).json({ error: '投票不存在' });
    }

    const options = JSON.parse(poll.options);

    // 统计每个选项的票数
    const voteCounts = db.prepare(`
      SELECT option_index, COUNT(*) as count
      FROM votes
      WHERE poll_id = ?
      GROUP BY option_index
    `).all(pollId);

    // 构建结果
    const results = options.map((option, index) => {
      const countData = voteCounts.find(v => v.option_index === index);
      return {
        option,
        option_index: index,
        count: countData ? countData.count : 0
      };
    });

    // 计算总票数
    const totalVotes = results.reduce((sum, r) => sum + r.count, 0);

    // 计算百分比
    results.forEach(r => {
      r.percentage = totalVotes > 0 ? ((r.count / totalVotes) * 100).toFixed(2) : 0;
    });

    res.json({
      poll: {
        id: poll.id,
        title: poll.title,
        description: poll.description,
        options,
        is_active: poll.is_active
      },
      results,
      totalVotes
    });
  } catch (error) {
    console.error('获取投票结果错误:', error);
    res.status(500).json({ error: '服务器内部错误' });
  }
});

module.exports = router;
