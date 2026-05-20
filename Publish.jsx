import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'

export default function Publish() {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)

  const [form, setForm] = useState({
    title: '',
    price: '',
    category: '',
    condition: '全新',
    trade_location: '',
    description: '',
    seller_contact: ''
  })

  // 登录校验：没登录不能发布（修复JSON解析错误）
  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem('user') || null)
    if (!userData) {
      alert('请先登录')
      navigate('/login')
      return
    }
    setUser(userData)
  }, [navigate])

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      // 双重保险：确认用户已登录
      if (!user || !user.id) {
        alert('请先登录！')
        navigate('/login')
        return
      }

      // 直接用 axios，不带 api 文件夹
      await axios.post('http://127.0.0.1:8000/api/items', {
        ...form,
        price: Number(form.price),
        seller_id: user.id
      })
      alert('发布成功！')
      // ✅ 已改成：跳回你截图的主界面（不会跳登录）
      navigate('/home')
    } catch (err) {
      alert('发布失败：' + (err.response?.data?.detail || '网络错误'))
      console.error(err)
    }
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: '#f5f5f5',
      display: 'flex',
      justifyContent: 'center',
      padding: '20px'
    }}>
      <div style={{
        background: '#fff',
        padding: '30px',
        borderRadius: '16px',
        maxWidth: '500px',
        width: '100%',
        boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
      }}>
        <h1 style={{ textAlign: 'center', marginBottom: '24px' }}>发布商品</h1>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', marginBottom: '6px', fontWeight: 'bold' }}>商品标题</label>
            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              required
              style={{
                width: '100%',
                padding: '10px 12px',
                borderRadius: '8px',
                border: '1px solid #ddd'
              }}
            />
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', marginBottom: '6px', fontWeight: 'bold' }}>价格</label>
            <input
              name="price"
              type="number"
              value={form.price}
              onChange={handleChange}
              required
              style={{
                width: '100%',
                padding: '10px 12px',
                borderRadius: '8px',
                border: '1px solid #ddd'
              }}
            />
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', marginBottom: '6px', fontWeight: 'bold' }}>商品分类</label>
            <select
              name="category"
              value={form.category}
              onChange={handleChange}
              required
              style={{
                width: '100%',
                padding: '10px 12px',
                borderRadius: '8px',
                border: '1px solid #ddd'
              }}
            >
              <option value="">请选择分类</option>
              <option value="书籍">书籍</option>
              <option value="数码">数码</option>
              <option value="生活用品">生活用品</option>
              <option value="服饰">服饰</option>
              <option value="其他">其他</option>
            </select>
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', marginBottom: '6px', fontWeight: 'bold' }}>商品成色</label>
            <select
              name="condition"
              value={form.condition}
              onChange={handleChange}
              style={{
                width: '100%',
                padding: '10px 12px',
                borderRadius: '8px',
                border: '1px solid #ddd'
              }}
            >
              <option value="全新">全新</option>
              <option value="几乎全新">几乎全新</option>
              <option value="良好">良好</option>
              <option value="一般">一般</option>
            </select>
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', marginBottom: '6px', fontWeight: 'bold' }}>交易地点</label>
            <input
              name="trade_location"
              value={form.trade_location}
              onChange={handleChange}
              style={{
                width: '100%',
                padding: '10px 12px',
                borderRadius: '8px',
                border: '1px solid #ddd'
              }}
            />
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', marginBottom: '6px', fontWeight: 'bold' }}>卖家联系方式（微信/电话）</label>
            <input
              name="seller_contact"
              value={form.seller_contact}
              onChange={handleChange}
              style={{
                width: '100%',
                padding: '10px 12px',
                borderRadius: '8px',
                border: '1px solid #ddd'
              }}
            />
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', marginBottom: '6px', fontWeight: 'bold' }}>商品描述</label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              rows="4"
              style={{
                width: '100%',
                padding: '10px 12px',
                borderRadius: '8px',
                border: '1px solid #ddd',
                resize: 'none'
              }}
            />
          </div>

          <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
            <button
              type="button"
              onClick={() => navigate('/home')}
              style={{
                flex: 1,
                padding: '12px',
                borderRadius: '8px',
                border: 'none',
                background: '#95a5a6',
                color: '#fff',
                fontSize: '16px',
                cursor: 'pointer'
              }}
            >
              返回首页
            </button>
            <button
              type="submit"
              style={{
                flex: 1,
                padding: '12px',
                borderRadius: '8px',
                border: 'none',
                background: '#2ecc71',
                color: '#fff',
                fontSize: '16px',
                cursor: 'pointer'
              }}
            >
              立即发布
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}