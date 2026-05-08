import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import Login from './components/Login'
import Register from './components/Register'
import PollList from './components/PollList'
import PollDetail from './components/PollDetail'
import CreatePoll from './components/CreatePoll'
import PollResults from './components/PollResults'
import Navbar from './components/Navbar'

function App() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('token')
    const savedUser = localStorage.getItem('user')
    if (token && savedUser) {
      setUser(JSON.parse(savedUser))
    }
    setLoading(false)
  }, [])

  const login = (token, userData) => {
    localStorage.setItem('token', token)
    localStorage.setItem('user', JSON.stringify(userData))
    setUser(userData)
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
  }

  if (loading) {
    return <div className="loading">加载中...</div>
  }

  return (
    <BrowserRouter>
      <div className="app">
        <Navbar user={user} logout={logout} />
        <main className="container">
          <Routes>
            <Route path="/login" element={
              user ? <Navigate to="/" /> : <Login login={login} />
            } />
            <Route path="/register" element={
              user ? <Navigate to="/" /> : <Register login={login} />
            } />
            <Route path="/" element={<PollList user={user} />} />
            <Route path="/poll/:id" element={<PollDetail user={user} />} />
            <Route path="/create" element={
              user ? <CreatePoll /> : <Navigate to="/login" />
            } />
            <Route path="/results/:id" element={<PollResults />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  )
}

export default App