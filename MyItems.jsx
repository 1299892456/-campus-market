import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import api from './api'

export default function MyItems() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user') || null)
    if (!user) {
      navigate('/login')
      return
    }
    fetchMyItems(user.id)
  }, [navigate])

  // 🔥 修复：调用后端正确接口 /api/my-items/{user_id}
  const fetchMyItems = async (userId) => {
    try {
      const res = await api.get(`/api/my-items/${userId}`)
      setItems(res.data)
    } catch (err) {
      console.error('加载失败', err)
    } finally {
      setLoading(false)
    }
  }

  // 🔥 修复：删除接口匹配后端 → /api/items/{item_id}/{user_id}
  const handleDelete = async (id) => {
    const user = JSON.parse(localStorage.getItem('user') || null)
    if (!user) return
    if (!window.confirm('确定删除？')) return

    try {
      await api.delete(`/api/items/${id}/${user.id}`)
      setItems(items.filter(i => i.id !== id))
      alert('删除成功')
    } catch (e) {
      alert('删除失败：只能删除自己的商品')
    }
  }

  if (loading) return <div style={{ padding: '40px', textAlign: 'center' }}>加载中...</div>

  return (
    <div style={{ background: '#f5f5f5', minHeight: '100vh', padding: '30px' }}>
      <div style={{ maxWidth: '900px', margin: '0 auto' }}>
        <h2 style={{ textAlign: 'center', marginBottom: '30px' }}>我的发布</h2>

        {items.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px' }}>
            <p>你还没有发布商品</p>
            <Link to="/publish" style={{ color: '#3498db' }}>去发布</Link>
          </div>
        ) : (
          <div style={{ display: 'grid', gap: '16px', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))' }}>
            {items.map(item => (
              <div key={item.id} style={{ 
                background: '#fff', 
                padding: '16px', 
                borderRadius: '12px',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between'
              }}>
                <div>
                  <h3 style={{ margin: '0 0 8px 0' }}>{item.title}</h3>
                  <p style={{ color: '#e74c3c', fontSize: '18px', fontWeight: 'bold', margin: '0 0 8px 0' }}>¥{item.price}</p>
                  <p style={{ margin: '0 0 16px 0', color: '#666' }}>{item.description || '暂无描述'}</p>
                </div>
                <button
                  onClick={() => handleDelete(item.id)}
                  style={{ 
                    marginTop: 'auto', 
                    background: '#e74c3c', 
                    color: '#fff', 
                    border: 'none', 
                    padding: '6px 12px', 
                    borderRadius: '6px',
                    width: '100%'
                  }}
                >
                  删除商品
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}