import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import axios from 'axios'

export default function EditItem() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    title: '',
    price: '',
    category: '',
    condition: '全新',
    trade_location: '',
    description: '',
    seller_contact: ''
  })

  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem('user') || 'null')
    if (!userData) {
      alert('请先登录')
      navigate('/login')
      return
    }
    
    // 直接用 axios，不依赖 api 文件
    axios.get(`http://127.0.0.1:8000/items/${id}`).then(res => {
      if (res.data.seller_id !== userData.id) {
        alert('你无权编辑他人商品')
        navigate('/')
        return
      }
      setForm({
        title: res.data.title,
        price: res.data.price,
        category: res.data.category,
        condition: res.data.condition,
        trade_location: res.data.trade_location,
        description: res.data.description,
        seller_contact: res.data.seller_contact
      })
    })
  }, [id, navigate])

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      await axios.put(`http://127.0.0.1:8000/items/${id}`, {
        ...form,
        price: Number(form.price)
      })
      alert('修改成功')
      navigate(`/detail/${id}`)
    } catch (err) {
      alert(err.response?.data?.detail || '修改失败')
    }
  }

  return (
    <div style={{minHeight:'100vh',background:'#f5f5f5',display:'flex',justifyContent:'center',padding:'20px'}}>
      <div style={{background:'#fff',padding:'30px',borderRadius:'16px',maxWidth:'500px',width:'100%',boxShadow:'0 4px 20px rgba(0,0,0,0.1)'}}>
        <h1 style={{textAlign:'center',marginBottom:'24px'}}>编辑商品</h1>
        <form onSubmit={handleSubmit}>
          <div style={{marginBottom:'16px'}}>
            <label style={{display:'block',marginBottom:'6px',fontWeight:'bold'}}>商品标题</label>
            <input name="title" value={form.title} onChange={e => setForm({...form, title: e.target.value})} required style={{width:'100%',padding:'10px 12px',borderRadius:'8px',border:'1px solid #ddd'}}/>
          </div>
          <div style={{marginBottom:'16px'}}>
            <label style={{display:'block',marginBottom:'6px',fontWeight:'bold'}}>价格</label>
            <input name="price" type="number" value={form.price} onChange={e => setForm({...form, price: e.target.value})} required style={{width:'100%',padding:'10px 12px',borderRadius:'8px',border:'1px solid #ddd'}}/>
          </div>
          <div style={{marginBottom:'16px'}}>
            <label style={{display:'block',marginBottom:'6px',fontWeight:'bold'}}>商品分类</label>
            <select name="category" value={form.category} onChange={e => setForm({...form, category: e.target.value})} required style={{width:'100%',padding:'10px 12px',borderRadius:'8px',border:'1px solid #ddd'}}>
              <option value="">请选择分类</option>
              <option value="书籍">书籍</option>
              <option value="数码">数码</option>
              <option value="生活用品">生活用品</option>
              <option value="服饰">服饰</option>
              <option value="其他">其他</option>
            </select>
          </div>
          <div style={{marginBottom:'16px'}}>
            <label style={{display:'block',marginBottom:'6px',fontWeight:'bold'}}>商品成色</label>
            <select name="condition" value={form.condition} onChange={e => setForm({...form, condition: e.target.value})} style={{width:'100%',padding:'10px 12px',borderRadius:'8px',border:'1px solid #ddd'}}>
              <option value="全新">全新</option>
              <option value="几乎全新">几乎全新</option>
              <option value="良好">良好</option>
              <option value="一般">一般</option>
            </select>
          </div>
          <div style={{marginBottom:'16px'}}>
            <label style={{display:'block',marginBottom:'6px',fontWeight:'bold'}}>交易地点</label>
            <input name="trade_location" value={form.trade_location} onChange={e => setForm({...form, trade_location: e.target.value})} style={{width:'100%',padding:'10px 12px',borderRadius:'8px',border:'1px solid #ddd'}}/>
          </div>
          <div style={{marginBottom:'16px'}}>
            <label style={{display:'block',marginBottom:'6px',fontWeight:'bold'}}>卖家联系方式（微信/电话）</label>
            <input name="seller_contact" value={form.seller_contact} onChange={e => setForm({...form, seller_contact: e.target.value})} style={{width:'100%',padding:'10px 12px',borderRadius:'8px',border:'1px solid #ddd'}}/>
          </div>
          <div style={{marginBottom:'16px'}}>
            <label style={{display:'block',marginBottom:'6px',fontWeight:'bold'}}>商品描述</label>
            <textarea name="description" value={form.description} onChange={e => setForm({...form, description: e.target.value})} rows="4" style={{width:'100%',padding:'10px 12px',borderRadius:'8px',border:'1px solid #ddd',resize:'none'}}/>
          </div>
          <div style={{display:'flex',gap:'12px',marginTop:'24px'}}>
            <button type="button" onClick={() => navigate(-1)} style={{flex:1,padding:'12px',borderRadius:'8px',border:'none',background:'#95a5a6',color:'#fff',fontSize:'16px',cursor:'pointer'}}>返回</button>
            <button type="submit" style={{flex:1,padding:'12px',borderRadius:'8px',border:'none',background:'#2ecc71',color:'#fff',fontSize:'16px',cursor:'pointer'}}>保存修改</button>
          </div>
        </form>
      </div>
    </div>
  )
}