import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import axios from 'axios'

export default function Detail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [item, setItem] = useState(null)
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState(null)

  // 获取登录状态 + 商品详情
  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem('user') || 'null')
    setUser(userData)
    fetchItem()
  }, [id])

  // 获取商品详情（直接 axios）
  const fetchItem = async () => {
    try {
      const res = await axios.get(`http://127.0.0.1:8000/api/items/${id}`)
      setItem(res.data)
    } catch (err) {
      console.error('获取商品详情失败', err)
    } finally {
      setLoading(false)
    }
  }

  // 删除商品（带权限校验）
  const handleDelete = async () => {
    if (!user || item.seller_id !== user.id) return
    if (!window.confirm('确定要删除这个商品吗？删除后无法恢复')) return
    
    try {
      await axios.delete(`http://127.0.0.1:8000/items/${id}?user_id=${user.id}`)
      alert('删除成功')
      navigate('/my-posts')
    } catch (err) {
      alert('删除失败，请重试')
      console.error(err)
    }
  }

  // 复制联系方式
  const handleContact = () => {
    const contact = item.seller_contact || "微信：campus2025  电话：13800138000"
    navigator.clipboard.writeText(contact)
    alert("卖家联系方式已复制！\n" + contact)
  }

  if (loading) return (
    <div style={{ color: '#fff', textAlign: 'center', fontSize: 18, padding: '50px' }}>
      加载中...
    </div>
  )

  // 判断是不是商品主人
  const isOwner = user && item && item.seller_id === user.id

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px',
      background: '#f5f5f5'
    }}>
      <div style={{
        background: '#fff',
        padding: '30px',
        borderRadius: '16px',
        width: '100%',
        maxWidth: '500px',
        boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
      }}>
        <h1 style={{ margin: '0 0 10px 0' }}>{item.title}</h1>
        <h2 style={{ color: '#e74c3c', margin: '10px 0', fontSize: '24px' }}>¥{item.price}</h2>
        
        <p style={{ margin: '12px 0', fontSize: '15px' }}>
          <strong>分类：</strong> {item.category || '未分类'}
        </p>
        <p style={{ margin: '12px 0', fontSize: '15px' }}>
          <strong>成色：</strong> {item.condition || '未填写'}
        </p>
        <p style={{ margin: '12px 0', fontSize: '15px' }}>
          <strong>交易地点：</strong> {item.trade_location || '校内面交'}
        </p>
        <p style={{ margin: '12px 0', fontSize: '15px', color:"#2ecc71", fontWeight:"bold" }}>
          <strong>卖家联系方式：</strong> {item.seller_contact || '未填写'}
        </p>
        <p style={{
          margin: '12px 0',
          fontSize: '15px',
          lineHeight: '1.6',
          whiteSpace: 'pre-line'
        }}>
          <strong>商品描述：</strong><br/>
          {item.description || '暂无描述'}
        </p>

        {/* 按钮区域 */}
        <div style={{ marginTop: '30px', display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <button
            onClick={() => navigate('/')}
            style={{
              flex: 1,
              padding: '12px',
              fontSize: '16px',
              border: 'none',
              borderRadius: '8px',
              backgroundColor: '#3498db',
              color: '#fff',
              cursor: 'pointer',
              minWidth: '120px'
            }}
          >
            返回首页
          </button>

          {/* 买家看到：联系卖家 */}
          {!isOwner && (
            <button
              onClick={handleContact}
              style={{
                flex: 1,
                padding: '12px',
                fontSize: '16px',
                border: 'none',
                borderRadius: '8px',
                backgroundColor: '#2ecc71',
                color: '#fff',
                cursor: 'pointer',
                minWidth: '120px'
              }}
            >
              联系卖家
            </button>
          )}

          {/* 只有主人能看到：编辑 + 删除 */}
          {isOwner && (
            <>
              <button
                onClick={() => navigate(`/edit/${item.id}`)}
                style={{
                  flex: 1,
                  padding: '12px',
                  fontSize: '16px',
                  border: 'none',
                  borderRadius: '8px',
                  backgroundColor: '#f39c12',
                  color: '#fff',
                  cursor: 'pointer',
                  minWidth: '120px'
                }}
              >
                编辑商品
              </button>

              <button
                onClick={handleDelete}
                style={{
                  flex: 1,
                  minWidth: '100%',
                  padding: '12px',
                  fontSize: '16px',
                  border: 'none',
                  borderRadius: '8px',
                  backgroundColor: '#e74c3c',
                  color: '#fff',
                  cursor: 'pointer'
                }}
              >
                删除商品
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}