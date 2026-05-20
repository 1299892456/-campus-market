import { useEffect } from 'react'
import { useNavigate, useNavigate as useNavigateRouter } from 'react-router-dom'

export default function Entry() {
  const navigate = useNavigateRouter()

  // 如果已经登录，直接跳转到首页
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user') || 'null')
    if (user) {
      navigate('/home')
    }
  }, [navigate])

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      color: '#fff',
      padding: '20px'
    }}>
      <h1 style={{ fontSize: '48px', marginBottom: '10px' }}>校园二手集市</h1>
      <p style={{ fontSize: '18px', marginBottom: '40px', opacity: 0.9 }}>闲置流转，好物共享</p>

      <div style={{ display: 'flex', gap: '20px' }}>
        <button
          onClick={() => navigate('/login')}
          style={{
            padding: '15px 40px',
            borderRadius: '10px',
            border: 'none',
            background: '#fff',
            color: '#667eea',
            fontSize: '18px',
            fontWeight: 'bold',
            cursor: 'pointer'
          }}
        >
          登录
        </button>
        <button
          onClick={() => navigate('/register')}
         style={{
            padding: '15px 40px',
            borderRadius: '10px',
            border: '2px solid #fff',
            background: 'transparent',
            color: '#fff',
            fontSize: '18px',
            fontWeight: 'bold',
            cursor: 'pointer'
          }}
        >
          注册
        </button>
      </div>
    </div>
  )
}