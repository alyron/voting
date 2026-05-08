import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'

function PollDetail({ user }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const [poll, setPoll] = useState(null)
  const [hasVoted, setHasVoted] = useState(false)
  const [selectedOption, setSelectedOption] = useState(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchPoll()
  }, [id])

  const fetchPoll = async () => {
    try {
      const res = await fetch(`/api/polls/${id}`)
      const data = await res.json()

      if (!res.ok) {
        setError(data.error || '加载失败')
      } else {
        setPoll(data)

        // 检查是否已投票
        if (user) {
          const voteRes = await fetch(`/api/votes/check/${id}`, {
            headers: {
              'Authorization': `Bearer ${localStorage.getItem('token')}`
            }
          })
          const voteData = await voteRes.json()
          setHasVoted(voteData.hasVoted)
          if (voteData.hasVoted) {
            setSelectedOption(voteData.optionIndex)
          }
        }
      }
    } catch (err) {
      setError('加载投票详情失败')
    }
    setLoading(false)
  }

  const handleVote = async () => {
    if (!user) {
      navigate('/login')
      return
    }

    if (selectedOption === null) {
      setError('请选择一个选项')
      return
    }

    setSubmitting(true)
    setError('')

    try {
      const res = await fetch('/api/votes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          poll_id: parseInt(id),
          option_index: selectedOption
        })
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.error || '投票失败')
      } else {
        setHasVoted(true)
        navigate(`/results/${id}`)
      }
    } catch (err) {
      setError('网络错误，请稍后重试')
    }

    setSubmitting(false)
  }

  if (loading) {
    return <div className="loading">加载中...</div>
  }

  if (error && !poll) {
    return <div className="error">{error}</div>
  }

  if (!poll) {
    return <div className="error">投票不存在</div>
  }

  const canVote = user && !hasVoted && poll.is_active

  return (
    <div className="poll-detail">
      <Link to="/" className="back-link">← 返回列表</Link>

      <div className="poll-header">
        <h1>{poll.title}</h1>
        <p className="description">{poll.description}</p>
        <div className="poll-meta">
          <span>创建者: {poll.creator_name}</span>
          <span className={`status ${poll.is_active ? 'active' : 'closed'}`}>
            {poll.is_active ? '进行中' : '已结束'}
          </span>
        </div>
      </div>

      {error && <div className="error">{error}</div>}

      <div className="options-list">
        <h3>选项</h3>
        {poll.options.map((option, index) => (
          <div
            key={index}
            className={`option ${selectedOption === index ? 'selected' : ''} ${hasVoted && selectedOption === index ? 'voted' : ''}`}
            onClick={() => canVote && setSelectedOption(index)}
          >
            <span className="option-text">{option}</span>
            {hasVoted && selectedOption === index && (
              <span className="voted-badge">✓ 已选</span>
            )}
          </div>
        ))}
      </div>

      <div className="poll-footer">
        {hasVoted ? (
          <p className="voted-message">您已参与此投票</p>
        ) : !user ? (
          <p className="login-prompt">
            <Link to="/login">登录</Link> 后参与投票
          </p>
        ) : !poll.is_active ? (
          <p className="closed-message">此投票已结束</p>
        ) : null}

        {canVote && (
          <button
            className="btn btn-primary btn-lg"
            onClick={handleVote}
            disabled={selectedOption === null || submitting}
          >
            {submitting ? '提交中...' : '提交投票'}
          </button>
        )}

        <Link to={`/results/${id}`} className="btn btn-secondary">
          查看结果
        </Link>
      </div>
    </div>
  )
}

export default PollDetail