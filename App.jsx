import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import Home from './Home'
import Login from './Login'
import Register from './Register'
import Publish from './Publish'
import Detail from './Detail'
import MyPosts from './MyPosts'
import EditItem from './EditItem'
import Profile from './Profile'
import MyItems from './MyItems'

// 登录验证组件
function ProtectedRoute({ children }) {
  const user = localStorage.getItem('user')
  if (!user) {
    return <Navigate to="/login" />
  }
  return children
}

function App() {
  return (
    <Router>
      <Routes>
        {/* 一打开网站 → 跳登录 */}
        <Route path="/" element={<Navigate to="/login" />} />

        {/* 登录、注册 */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* 需要登录才能访问 */}
        <Route path="/home" element={<ProtectedRoute><Home /></ProtectedRoute>} />
        <Route path="/publish" element={<ProtectedRoute><Publish /></ProtectedRoute>} />
        <Route path="/detail/:id" element={<ProtectedRoute><Detail /></ProtectedRoute>} />
        <Route path="/my-posts" element={<ProtectedRoute><MyPosts /></ProtectedRoute>} />
        <Route path="/edit/:id" element={<ProtectedRoute><EditItem /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
        <Route path="/my-items" element={<ProtectedRoute><MyItems /></ProtectedRoute>} />
      </Routes>
    </Router>
  )
}

export default App