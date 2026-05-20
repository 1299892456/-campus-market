import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from './api'
import bg from './bg.jpg'

export default function Home() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  // 搜索 + 筛选 状态
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('')

  // ================== 获取登录用户 ==================
  const [user, setUser] = useState(null)

  // ✅ 安全读取 localStorage（按你要求改）
  useEffect(() => {
    const raw = localStorage.getItem('user')
    const userData = raw ? JSON.parse(raw) : null

    console.log('🏠 Home avatar 长度:', userData?.avatar?.length)
    console.log('🏠 Home avatar 开头:', userData?.avatar?.slice(0, 50))

    if (!userData) {
      navigate('/login')
      return
    }

    setUser(userData)
  }, [navigate])
  // ====================================================

  useEffect(() => {
    const fetchItems = async () => {
      try {
        const res = await api.get('/api/items', {
          params: { title, category }
        })
        setItems(res.data)
      } catch (err) {
        console.error('加载失败', err)
      } finally {
        setLoading(false)
      }
    }
    fetchItems()
  }, [title, category])

  if (loading) return <div style={{ color: '#fff', textAlign: 'center', fontSize: 18 }}>加载中...</div>

  return (
    <div style={{
      width: '100vw',
      minHeight: '100vh',
      margin: 0,
      padding: 0,
      backgroundImage: `url(${bg})`,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      backgroundRepeat: 'no-repeat',
      backgroundAttachment: 'fixed',
      position: 'relative',
    }}>

      {/* ================== ✅ 最终完美头像：不截断、不模糊、不变形 ================== */}
      {user && (
        <div 
          onClick={() => navigate('/profile')}
          style={{
            position: 'absolute',
            top: 20,
            right: 20,
            width: 40,
            height: 40,
            borderRadius: '50%',
            overflow: 'hidden',
            cursor: 'pointer',
            boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
            border: '1px solid #fff'
          }}
        >
          <img
            src={user.avatar || "https://via.placeholder.com/40"}
            alt="avatar"
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              display: 'block'
            }}
          />
        </div>
      )}
      {/* ========================================================================== */}

      {/* 居中标题 + 发布商品按钮 */}
      <div style={{
        height: '40vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
      }}>
        <h1 style={{
          color: 'white',
          fontSize: '48px',
          textShadow: '0 0 10px rgba(0,0,0,0.7)',
          marginBottom: '26px'
        }}>
          校园二手集市
        </h1>

        <Link to="/publish" style={{
          padding: '16px 40px',
          fontSize: '22px',
          backgroundColor: '#2ecc71',
          color: 'white',
          borderRadius: '12px',
          textDecoration: 'none',
          fontWeight: 'bold',
          boxShadow: '0 4px 12px rgba(0,0,0,0.25)'
        }}>
          发布商品
        </Link>
      </div>

      {/* 搜索 + 筛选 */}
      <div style={{
        maxWidth: '1000px',
        margin: '0 auto 80px',
        padding: '0 20px',
        display: 'flex',
        gap: '12px',
        justifyContent: 'center',
        position: 'relative',
        top: '-40px'
      }}>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="搜索商品标题"
          style={{
            padding: '10px 14px',
            fontSize: '16px',
            width: '280px',
            borderRadius: '8px',
            border: 'none',
            outline: 'none'
          }}
        />

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          style={{
            padding: '10px 14px',
            fontSize: '16px',
            borderRadius: '8px',
            border: 'none',
            outline: 'none',
            cursor: 'pointer'
          }}
        >
          <option value="">全部分类</option>
          <option value="书籍">书籍</option>
          <option value="数码">数码</option>
          <option value="生活用品">生活用品</option>
          <option value="服饰">服饰</option>
          <option value="其他">其他</option>
        </select>
      </div>

      {/* 商品列表 */}
      <div style={{
        padding: '20px 20px 40px',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
        gap: 16,
      }}>
        {items.map(item => (
          <div key={item.id} style={{
            background: 'rgba(255,255,255,0.95)',
            padding: 16,
            borderRadius: 12,
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
          }}>
            <h3>{item.title}</h3>
            <p style={{ color: '#e74c3c', fontSize: 18, fontWeight: 'bold' }}>¥{item.price}</p>
            <p>分类：{item.category || '未分类'}</p>
            <Link to={`/detail/${item.id}`} style={{
              display: 'inline-block',
              padding: '6px 12px',
              background: '#3498db',
              color: '#fff',
              borderRadius: 4,
              textDecoration: 'none'
            }}>查看详情</Link>
          </div>
        ))}
      </div>

    </div> 
  )
}