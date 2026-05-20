import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'

export default function Register() {
  const [form, setForm] = useState({ username: '', password: '', school: '', student_id: '' })
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      // 把原来的 api.post 替换成下面这行
      const res = await axios.post('http://127.0.0.1:8000/api/register', form)
      alert('注册成功，请登录')
      navigate('/login')
    } catch (err) {
      alert(err.response?.data?.detail || '注册失败')
    }
  }

  return (
    <div style={{maxWidth: 400, margin: '50px auto', padding: 20}}>
      <h2>注册</h2>
      <form onSubmit={handleSubmit}>
        <div style={{marginBottom: 16}}>
          <label>用户名</label>
          <input
            name="username"
            value={form.username}
            onChange={e => setForm({...form, username: e.target.value})}
            required
            style={{width: '100%', padding: 8}}
          />
        </div>
        <div style={{marginBottom: 16}}>
          <label>密码</label>
          <input
            type="password"
            name="password"
            value={form.password}
            onChange={e => setForm({...form, password: e.target.value})}
            required
            style={{width: '100%', padding: 8}}
          />
        </div>
        <div style={{marginBottom: 16}}>
          <label>学校</label>
          <input
            name="school"
            value={form.school}
            onChange={e => setForm({...form, school: e.target.value})}
            style={{width: '100%', padding: 8}}
          />
        </div>
        <div style={{marginBottom: 16}}>
          <label>学号</label>
          <input
            name="student_id"
            value={form.student_id}
            onChange={e => setForm({...form, student_id: e.target.value})}
            style={{width: '100%', padding: 8}}
          />
        </div>
        <button type="submit" style={{width: '100%', padding: 10, background: '#2ecc71', color: '#fff', border: 'none', borderRadius: 4}}>
          注册
        </button>
        <p style={{textAlign: 'center', marginTop: 10}}>
          已有账号？<span onClick={() => navigate('/login')} style={{color: '#3498db', cursor: 'pointer'}}>去登录</span>
        </p>
      </form>
    </div>
  )
}