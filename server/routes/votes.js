const express = require('express');
const db = require('../database');
const { authMiddleware } = require('../auth');

const router = express.Router();

// 提交投票
router.post('/', authMiddleware, (req, res) => {
  const { poll_id, option_index } = req.body;

  if (poll_id === undefined || option_index === undefined) {
    return res.status(400).json({ error: '投票ID和选项索引是必需的' });
  }

  try {
    // 检查投票是否存在且活跃
    const pollStmt = db.prepare('SELECT * FROM polls WHERE id = ? AND is_active = 1');
    const poll = pollStmt.get(poll_id);

    if (!poll) {
      return res.status(404).json({ error: '投票不存在或已结束' });
    }

    // 检查选项是否有效
    const options = JSON.parse(poll.options);
    if (option_index < 0 || option_index >= options.length) {
      return res.status(400).json({ error: '无效的选项' });
    }

    // 检查是否已投票
    const voteStmt = db.prepare('SELECT * FROM votes WHERE poll_id = ? AND user_id = ?');
    const existingVote = voteStmt.get(poll_id, req.userId);

    if (existingVote) {
      return res.status(400).json({ error: '您已经投过票了' });
    }

    // 记录投票
    const insertStmt = db.prepare(`
      INSERT INTO votes (poll_id, user_id, option_index)
      VALUES (?, ?, ?)
    `);
    insertStmt.run(poll_id, req.userId, option_index);

    res.status(201).json({ message: '投票成功' });
  } catch (error) {
    if (error.code === 'SQLITE_CONSTRAINT') {
      return res.status(400).json({ error: '您已经投过票了' });
    }
    res.status(500).json({ error: '投票失败' });
  }
});

// 检查是否已投票
router.get('/check/:pollId', authMiddleware, (req, res) => {
  try {
    const stmt = db.prepare('SELECT option_index FROM votes WHERE poll_id = ? AND user_id = ?');
    const vote = stmt.get(req.params.pollId, req.userId);

    res.json({
      hasVoted: !!vote,
      optionIndex: vote ? vote.option_index : null
    });
  } catch (error) {
    res.status(500).json({ error: '检查投票状态失败' });
  }
});

// 获取投票结果
router.get('/results/:pollId', (req, res) => {
  try {
    // 获取投票信息
    const pollStmt = db.prepare('SELECT * FROM polls WHERE id = ?');
    const poll = pollStmt.get(req.params.pollId);

    if (!poll) {
      return res.status(404).json({ error: '投票不存在' });
    }

    const options = JSON.parse(poll.options);

    // 获取投票统计
    const votesStmt = db.prepare('SELECT option_index, COUNT(*) as count FROM votes WHERE poll_id = ? GROUP BY option_index');
    const votes = votesStmt.all(req.params.pollId);

    // 构建结果
    const results = options.map((option, index) => {
      const vote = votes.find(v => v.option_index === index);
      return {
        option,
        votes: vote ? vote.count : 0
      };
    });

    const totalVotes = results.reduce((sum, r) => sum + r.votes, 0);

    res.json({
      poll: {
        ...poll,
        options
      },
      results,
      totalVotes
    });
  } catch (error) {
    res.status(500).json({ error: '获取投票结果失败' });
  }
});

module.exports = router;