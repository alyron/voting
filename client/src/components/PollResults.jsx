import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'

function PollResults() {
  const { id } = useParams()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchResults()
  }, [id])

  const fetchResults = async () => {
    try {
      const res = await fetch(`/api/votes/results/${id}`)
      const result = await res.json()

      if (!res.ok) {
        setError(result.error || '加载失败')
      } else {
        setData(result)
      }
    } catch (err) {
      setError('加载投票结果失败')
    }
    setLoading(false)
  }

  if (loading) {
    return <div className="loading">加载中...</div>
  }

  if (error) {
    return <div className="error">{error}</div>
  }

  if (!data) {
    return <div className="error">数据不存在</div>
  }

  const { poll, results, totalVotes } = data
  const maxVotes = Math.max(...results.map(r => r.votes), 1)

  return (
    <div className="poll-results">
      <Link to="/" className="back-link">← 返回列表</Link>

      <div className="results-header">
        <h1>{poll.title}</h1>
        <p className="description">{poll.description}</p>
        <div className="total-votes">
          共 <strong>{totalVotes}</strong> 票
        </div>
      </div>

      <div className="results-list">
        {results.map((result, index) => (
          <div key={index} className="result-item">
            <div className="result-label">
              <span className="option-name">{result.option}</span>
              <span className="vote-count">{result.votes} 票</span>
              <span className="percentage">
                {totalVotes > 0 ? ((result.votes / totalVotes) * 100).toFixed(1) : 0}%
              </span>
            </div>
            <div className="result-bar">
              <div
                className="result-bar-fill"
                style={{ width: `${(result.votes / maxVotes) * 100}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      <div className="results-footer">
        <Link to={`/poll/${id}`} className="btn btn-secondary">
          返回投票页面
        </Link>
      </div>
    </div>
  )
}

export default PollResults