import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

function CreatePoll() {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [options, setOptions] = useState(['', ''])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleOptionChange = (index, value) => {
    const newOptions = [...options]
    newOptions[index] = value
    setOptions(newOptions)
  }

  const addOption = () => {
    setOptions([...options, ''])
  }

  const removeOption = (index) => {
    if (options.length > 2) {
      setOptions(options.filter((_, i) => i !== index))
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!title.trim()) {
      setError('请输入投票标题')
      return
    }

    const validOptions = options.filter(opt => opt.trim())
    if (validOptions.length < 2) {
      setError('至少需要两个选项')
      return
    }

    setLoading(true)

    try {
      const res = await fetch('/api/polls', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          title,
          description,
          options: validOptions
        })
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.error || '创建失败')
      } else {
        navigate(`/poll/${data.pollId}`)
      }
    } catch (err) {
      setError('网络错误，请稍后重试')
    }

    setLoading(false)
  }

  return (
    <div className="create-poll">
      <h1>创建投票</h1>

      {error && <div className="error">{error}</div>}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>投票标题 *</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="例如：你喜欢哪种编程语言？"
            required
          />
        </div>

        <div className="form-group">
          <label>描述（可选）</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="投票的详细说明..."
            rows={3}
          />
        </div>

        <div className="form-group">
          <label>选项 *</label>
          <div className="options-editor">
            {options.map((option, index) => (
              <div key={index} className="option-input">
                <input
                  type="text"
                  value={option}
                  onChange={(e) => handleOptionChange(index, e.target.value)}
                  placeholder={`选项 ${index + 1}`}
                />
                {options.length > 2 && (
                  <button
                    type="button"
                    className="btn-remove"
                    onClick={() => removeOption(index)}
                  >
                    删除
                  </button>
                )}
              </div>
            ))}
            <button type="button" className="btn btn-secondary" onClick={addOption}>
              + 添加选项
            </button>
          </div>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? '创建中...' : '创建投票'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default CreatePoll