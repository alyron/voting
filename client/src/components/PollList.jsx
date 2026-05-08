import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'

function PollList({ user }) {
  const [polls, setPolls] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchPolls()
  }, [])

  const fetchPolls = async () => {
    try {
      const res = await fetch('/api/polls')
      const data = await res.json()
      setPolls(data)
    } catch (err) {
      setError('加载投票列表失败')
    }
    setLoading(false)
  }

  if (loading) {
    return <div className="loading">加载中...</div>
  }

  if (error) {
    return <div className="error">{error}</div>
  }

  return (
    <div className="poll-list">
      <div className="page-header">
        <h1>投票列表</h1>
        {user && (
          <Link to="/create" className="btn btn-primary">创建投票</Link>
        )}
      </div>

      {polls.length === 0 ? (
        <div className="empty-state">
          <p>暂无投票</p>
          {user && <Link to="/create" className="btn">创建第一个投票</Link>}
        </div>
      ) : (
        <div className="polls-grid">
          {polls.map(poll => (
            <div key={poll.id} className={`poll-card ${!poll.is_active ? 'inactive' : ''}`}>
              <h3>{poll.title}</h3>
              <p>{poll.description}</p>
              <div className="poll-meta">
                <span>创建者: {poll.creator_name}</span>
                <span className={`status ${poll.is_active ? 'active' : 'closed'}`}>
                  {poll.is_active ? '进行中' : '已结束'}
                </span>
              </div>
              <div className="poll-options-count">
                {poll.options.length} 个选项
              </div>
              <div className="poll-actions">
                <Link to={`/poll/${poll.id}`} className="btn btn-sm">查看</Link>
                <Link to={`/results/${poll.id}`} className="btn btn-sm btn-secondary">结果</Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default PollList