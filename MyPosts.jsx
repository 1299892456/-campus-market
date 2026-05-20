import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'

export default function MyPosts() {
  const [items, setItems] = useState([])
  const navigate = useNavigate()
  const [user, setUser] = useState(null)

  // 登录校验 + 只加载自己的商品
  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem('user') || 'null')
    
    // 没登录就跳去登录
    if (!userData) {
      alert('请先登录')
      navigate('/login')
      return
    }

    setUser(userData)
    fetchMyItems(userData.id)
  }, [navigate])

  // 只获取“我的”商品
  const fetchMyItems = async (userId) => {
    try {
      const res = await axios.get(`http://127.0.0.1:8000/items/my/${userId}`)
      setItems(res.data)
    } catch (err) {
      console.error(err)
    }
  }

  // 删除（带权限）
  const handleDelete = async (id) => {
    if (!window.confirm('确定要删除这个商品吗？')) return
    try {
      await axios.delete(`http://127.0.0.1:8000/items/${id}?user_id=${user.id}`)
      setItems(items.filter(item => item.id !== id))
      alert('删除成功')
    } catch (err) {
      alert('删除失败：你不能删除他人商品')
    }
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: '#f5f5f5',
      padding: '20px'
    }}>
      <div style={{
        maxWidth: '800px',
        margin: '0 auto'
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '20px'
        }}>
          <h1>我的发布</h1>
          <button
            onClick={() => navigate('/')}
            style={{
              padding: '8px 16px',
              background: '#3498db',
              color: '#fff',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer'
            }}
          >
            返回首页
          </button>
        </div>

        {items.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px' }}>
            <h3>暂无发布商品</h3>
          </div>
        ) : (
          items.map(item => (
            <div
              key={item.id}
              style={{
                background: '#fff',
                padding: '16px',
                borderRadius: '12px',
                marginBottom: '12px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}
            >
              <div>
                <h3 style={{ margin: '0 0 4px 0' }}>{item.title}</h3>
                <p style={{ margin: 0, color: '#666' }}>¥{item.price}</p>
              </div>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  onClick={() => navigate(`/detail/${item.id}`)}
                  style={{
                    padding: '6px 12px',
                    background: '#3498db',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer'
                  }}
                >
                  查看
                </button>
                <button
                  onClick={() => navigate(`/edit/${item.id}`)}
                  style={{
                    padding: '6px 12px',
                    background: '#f39c12',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer'
                  }}
                >
                  编辑
                </button>
                <button
                  onClick={() => handleDelete(item.id)}
                  style={{
                    padding: '6px 12px',
                    background: '#e74c3c',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer'
                  }}
                >
                  删除
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}