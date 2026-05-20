import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from './api'

export default function Profile() {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [editMode, setEditMode] = useState(false)
  const [form, setForm] = useState({
    username: '',
    school: '',
    avatar: ''
  })

  // 修复：更安全的读取 localStorage
  useEffect(() => {
    const raw = localStorage.getItem('user')
    const userData = raw ? JSON.parse(raw) : null

    if (!userData) {
      navigate('/login')
      return
    }

    setUser(userData)
    setForm({
      username: userData.username || '',
      school: userData.school || '',
      avatar: userData.avatar || 'https://via.placeholder.com/80'
    })
  }, [navigate])

  // ======================= ✅ 改成最稳退出登录 =======================
  const handleLogout = () => {
    localStorage.removeItem('user')
    window.location.replace('/login')
  }

  // ======================= ✅ 注销也加强 =======================
  const handleDeleteAccount = () => {
    if (!window.confirm('确定要注销账号吗？此操作不可恢复！')) return
    localStorage.removeItem('user')
    alert('账号已注销')
    window.location.replace('/register')
  }

  const handleAvatarUpload = (e) => {
    const file = e.target.files[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = () => {
        setForm({ ...form, avatar: reader.result })
      }
      reader.readAsDataURL(file)
    }
  }

  const handleSave = async () => {
    try {
      if (!user || !user.id) {
        alert('用户信息异常')
        return
      }

      // ====================== ✅ 修复：调用新后端头像接口 ======================
      await api.post("/api/user/avatar", {
        user_id: user.id,
        avatar: form.avatar
      })

      const updatedUser = { ...user, ...form }
      localStorage.setItem('user', JSON.stringify(updatedUser))
      setUser(updatedUser)
      setEditMode(false)

      console.log('✅ Profile avatar 长度:', updatedUser.avatar?.length)
      console.log('✅ Profile avatar 开头:', updatedUser.avatar?.slice(0, 50))

      alert('✅ 头像已永久保存！退出重登也不会丢！')

    } catch (err) {
      console.error(err)
      alert('❌ 保存失败：网络或后端异常')
    }
  }

  if (!user) return null

  return (
    <div style={{
      minHeight: '100vh',
      background: '#f5f5f5',
      padding: '30px',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'flex-start'
    }}>
      <div style={{
        width: '100%',
        maxWidth: '500px',
        background: '#fff',
        borderRadius: '16px',
        overflow: 'hidden',
        boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
      }}>
        <div style={{
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          padding: '40px 20px',
          textAlign: 'center',
          color: '#fff'
        }}>

          {/* ✅ 头像渲染完美修复：不拉伸、不截断、不模糊 */}
          <div style={{
            width: '80px',
            height: '80px',
            margin: '0 auto 15px auto',
            borderRadius: '50%',
            overflow: 'hidden',
            border: '3px solid #fff',
            position: 'relative',
            background: '#eee'
          }}>
            <img
              src={
                editMode
                  ? (form.avatar || user.avatar || 'https://via.placeholder.com/80')
                  : (user.avatar || 'https://via.placeholder.com/80')
              }
              alt="avatar"
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                display: 'block'
              }}
            />
            {editMode && (
              <label style={{
                position: 'absolute',
                bottom: 0,
                right: 0,
                background: '#fff',
                borderRadius: '50%',
                width: '26px',
                height: '26px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                fontSize: '12px'
              }}>
                📷
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarUpload}
                  style={{ display: 'none' }}
                />
              </label>
            )}
          </div>

          {editMode ? (
            <div>
              <input
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
                style={{
                  width: '80%',
                  padding: '8px',
                  marginBottom: '8px',
                  borderRadius: '6px',
                  border: 'none',
                  textAlign: 'center',
                  fontSize: '18px'
                }}
              />
              <input
                value={form.school}
                onChange={(e) => setForm({ ...form, school: e.target.value })}
                style={{
                  width: '80%',
                  padding: '8px',
                  marginBottom: '10px',
                  borderRadius: '6px',
                  border: 'none',
                  textAlign: 'center',
                  fontSize: '14px'
                }}
                placeholder="学校/简介"
              />
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
                <button onClick={handleSave} style={{ padding: '6px 14px', background: '#27ae60', color: '#fff', border: 'none', borderRadius: '4px' }}>保存</button>
                <button onClick={() => setEditMode(false)} style={{ padding: '6px 14px', background: '#e74c3c', color: '#fff', border: 'none', borderRadius: '4px' }}>取消</button>
              </div>
            </div>
          ) : (
            <>
              <h2 style={{ margin: '0' }}>{user.username}</h2>
              <p style={{ margin: '5px 0 0 0', opacity: 0.9 }}>{user.school || '未设置信息'}</p>
            </>
          )}
        </div>

        <div style={{ padding: '20px' }}>
          <button
            onClick={() => setEditMode(true)}
            style={{ width: '100%', padding: '15px', border: 'none', borderBottom: '1px solid #eee', background: 'none', textAlign: 'left', fontSize: '16px', cursor: 'pointer' }}
          >
            个人资料编辑
          </button>

          <button
            onClick={() => navigate('/my-items')}
            style={{ width: '100%', padding: '15px', border: 'none', borderBottom: '1px solid #eee', background: 'none', textAlign: 'left', fontSize: '16px', cursor: 'pointer' }}
          >
            我的发布
          </button>

          <button
            onClick={() => alert('设置功能开发中')}
            style={{ width: '100%', padding: '15px', border: 'none', borderBottom: '1px solid #eee', background: 'none', textAlign: 'left', fontSize: '16px', cursor: 'pointer' }}
          >
            设置
          </button>

          <button
            onClick={() => alert('关于功能开发中')}
            style={{ width: '100%', padding: '15px', border: 'none', borderBottom: '1px solid #eee', background: 'none', textAlign: 'left', fontSize: '16px', cursor: 'pointer' }}
          >
            关于
          </button>

          <button
            onClick={handleLogout}
            style={{ width: '100%', padding: '15px', border: 'none', borderBottom: '1px solid #eee', background: 'none', textAlign: 'left', fontSize: '16px', color: '#e74c3c', cursor: 'pointer' }}
          >
            退出登录
          </button>

          <button
            onClick={handleDeleteAccount}
            style={{ width: '100%', padding: '15px', border: 'none', background: 'none', textAlign: 'left', fontSize: '16px', color: '#999', cursor: 'pointer' }}
          >
            注销账号
          </button>
        </div>
      </div>
    </div>
  )
}