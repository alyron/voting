import { Link } from 'react-router-dom'

function Navbar({ user, logout }) {
  return (
    <nav className="navbar">
      <div className="nav-brand">
        <Link to="/">投票系统</Link>
      </div>
      <div className="nav-links">
        <Link to="/">首页</Link>
        {user ? (
          <>
            <Link to="/create">创建投票</Link>
            <span className="user-info">欢迎, {user.username}</span>
            <button className="btn btn-sm" onClick={logout}>退出</button>
          </>
        ) : (
          <>
            <Link to="/login">登录</Link>
            <Link to="/register">注册</Link>
          </>
        )}
      </div>
    </nav>
  )
}

export default Navbar