import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'

export default function Login() {
  const navigate = useNavigate()
  const [loginMode, setLoginMode] = useState('sms')
  const [userName, setUserName] = useState('')
  const [pwd, setPwd] = useState('')
  const [phone, setPhone] = useState('')
  const [smsCode, setSmsCode] = useState('')
  const [countDown, setCountDown] = useState(0)
  const [agreed, setAgreed] = useState(false)

  const getCode = async () => {
    if (countDown > 0) return
    if (!/^1\d{10}$/.test(phone)) {
      alert('请输入正确11位手机号')
      return
    }

    try {
      await axios.post('http://127.0.0.1:8000/api/send-code', { phone })
      alert('验证码已发送，查看后端控制台')
      setCountDown(60)

      const timer = setInterval(() => {
        setCountDown(prev => {
          if (prev <= 1) {
            clearInterval(timer)
            return 0
          }
          return prev - 1
        })
      }, 1000)
    } catch (err) {
      alert(err.response?.data?.msg || '发送失败')
    }
  }

  const handleLogin = async (e) => {
    e.preventDefault()

    if (!agreed) {
      alert('请先阅读并同意用户协议和隐私政策')
      return
    }

    try {
      let res

      if (loginMode === 'pwd') {
        res = await axios.post('http://127.0.0.1:8000/api/login', {
          username: userName,
          password: pwd
        })
      } else {
        res = await axios.post('http://127.0.0.1:8000/api/sms-login', {
          phone,
          code: smsCode
        })
      }

      localStorage.setItem('user', JSON.stringify(res.data))
      alert('登录成功')
      navigate('/home')
    } catch (err) {
      alert(err.response?.data?.detail || '登录失败')
    }
  }

  const inputStyle = {
    width: '100%',
    height: '64px', // 输入框高度从 56px → 64px，更明显
    boxSizing: 'border-box',
    padding: '0 24px', // 输入框内边距加大，文字不贴边
    fontSize: '16px',
    borderRadius: '12px', // 圆角也加大，更柔和
    border: '1px solid rgba(255,255,255,0.42)',
    background: 'rgba(255,255,255,0.72)',
    color: '#333',
    outline: 'none'
  }

  return (
    <div
      style={{
        width: '100vw',
        height: '100vh',
        margin: 0,
        padding: 0,
        backgroundImage: `url("/campus-bg2.jpg")`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: '"PingFang SC", "Microsoft YaHei", sans-serif',
        position: 'relative'
      }}
    >
      {/* 校园集市艺术字 */}
      <div style={{
        position: 'absolute',
        top: '26px',
        left: '28px',
        fontSize: '56px',
        fontWeight: '900',
        color: '#FFFFFF',
        letterSpacing: '6px',
        textShadow: '3px 3px 12px rgba(0,0,0,0.35)',
        fontFamily: 'STKaiti, SimHei, sans-serif',
        userSelect: 'none'
      }}>
        校园集市
      </div>

      {/* 登录卡片 - 这次直接把垂直空间拉到最大 */}
      <div
        style={{
          width: '650px',
          borderRadius: '16px',
          background: 'rgba(255,255,255,0.70)',
          boxShadow: '0 12px 36px rgba(0,0,0,0.14)',
          border: '1px solid rgba(255,255,255,0.40)',
          backdropFilter: 'blur(8px)',
          WebkitBackdropFilter: 'blur(8px)',
          padding: '120px 50px 100px', // 上下内边距直接拉到 120/100px
          boxSizing: 'border-box'
        }}
      >
        {/* 登录切换标签 - 和下方输入框拉开巨大距离 */}
        <div
          style={{
            display: 'flex',
            marginBottom: '80px' // 标签和输入框间距直接到 80px
          }}
        >
          <div
            onClick={() => setLoginMode('sms')}
            style={{
              flex: 1,
              textAlign: 'center',
              paddingBottom: '20px',
              fontSize: '24px',
              fontWeight: loginMode === 'sms' ? 'bold' : 'normal',
              color: loginMode === 'sms' ? '#222' : '#8f8f8f',
              cursor: 'pointer',
              borderBottom: loginMode === 'sms' ? '3px solid #222' : '3px solid transparent',
              transition: 'all 0.3s ease'
            }}
          >
            短信登录
          </div>

          <div
            onClick={() => setLoginMode('pwd')}
            style={{
              flex: 1,
              textAlign: 'center',
              paddingBottom: '20px',
              fontSize: '24px',
              fontWeight: loginMode === 'pwd' ? 'bold' : 'normal',
              color: loginMode === 'pwd' ? '#222' : '#8f8f8f',
              cursor: 'pointer',
              borderBottom: loginMode === 'pwd' ? '3px solid #222' : '3px solid transparent',
              transition: 'all 0.3s ease'
            }}
          >
            密码登录
          </div>
        </div>

        <form onSubmit={handleLogin}>
          {loginMode === 'pwd' ? (
            <>
              <div style={{ marginBottom: '60px' }}>
                <input
                  value={userName}
                  onChange={e => setUserName(e.target.value)}
                  placeholder="请输入账号"
                  required
                  style={inputStyle}
                />
              </div>

              <div style={{ marginBottom: '100px' }}>
                <input
                  type="password"
                  value={pwd}
                  onChange={e => setPwd(e.target.value)}
                  placeholder="请输入密码"
                  required
                  style={inputStyle}
                />
              </div>
            </>
          ) : (
            <>
              {/* 手机号输入框 */}
              <div style={{ marginBottom: '60px' }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    height: '64px', // 和输入框高度同步
                    background: 'rgba(255,255,255,0.72)',
                    borderRadius: '12px',
                    border: '1px solid rgba(255,255,255,0.42)'
                  }}
                >
                  <span
                    style={{
                      padding: '0 24px',
                      fontSize: '16px',
                      color: '#666',
                      borderRight: '1px solid rgba(0,0,0,0.1)',
                      height: '70%',
                      display: 'flex',
                      alignItems: 'center'
                    }}
                  >
                    +86
                  </span>

                  <input
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                    placeholder="请输入手机号"
                    required
                    style={{
                      flex: 1,
                      height: '100%',
                      padding: '0 24px',
                      fontSize: '16px',
                      border: 'none',
                      background: 'transparent',
                      color: '#333',
                      outline: 'none'
                    }}
                  />
                </div>
              </div>

              {/* 验证码区域 - 和上下都拉开巨大距离 */}
              <div
                style={{
                  display: 'flex',
                  gap: '18px',
                  marginBottom: '100px' // 验证码和登录按钮间距直接到 100px
                }}
              >
                <input
                  value={smsCode}
                  onChange={e => setSmsCode(e.target.value)}
                  placeholder="请输入验证码"
                  required
                  style={{
                    ...inputStyle,
                    flex: 1
                  }}
                />

                <button
                  type="button"
                  onClick={getCode}
                  disabled={countDown > 0}
                  style={{
                    width: '130px',
                    height: '64px', // 和输入框高度同步
                    borderRadius: '12px',
                    border: '1px solid rgba(255,255,255,0.42)',
                    background: countDown > 0 ? 'rgba(255,255,255,0.50)' : 'rgba(255,255,255,0.64)',
                    color: countDown > 0 ? '#999' : '#222',
                    fontSize: '15px',
                    cursor: countDown > 0 ? 'not-allowed' : 'pointer',
                    whiteSpace: 'nowrap',
                    fontWeight: '500',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  {countDown > 0 ? `${countDown}s` : '获取验证码'}
                </button>
              </div>
            </>
          )}

          {/* 登录按钮 - 和下方文字拉开巨大距离 */}
          <button
            type="submit"
            style={{
              width: '100%',
              height: '64px', // 按钮高度同步加高
              fontSize: '18px',
              fontWeight: 'bold',
              borderRadius: '12px',
              border: 'none',
              background: 'linear-gradient(90deg, rgba(25,25,25,0.95), rgba(45,45,45,0.92))',
              color: '#fff',
              cursor: 'pointer',
              marginBottom: '60px', // 登录按钮和下方文字间距直接到 60px
              boxShadow: '0 6px 18px rgba(0,0,0,0.12)'
            }}
          >
            登录
          </button>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              fontSize: '14px',
              color: '#666',
              marginBottom: '40px'
            }}
          >
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              style={{
                width: '16px',
                height: '16px',
                marginRight: '8px',
                cursor: 'pointer'
              }}
            />
            <span>您已阅读并同意《用户服务协议》《隐私政策》</span>
          </div>

          <div
            style={{
              textAlign: 'center',
              fontSize: '15px',
              color: '#666'
            }}
          >
            暂无账号？
            <span
              onClick={() => navigate('/register')}
              style={{
                color: '#222',
                fontWeight: 'bold',
                cursor: 'pointer',
                marginLeft: '6px'
              }}
            >
              前往注册
            </span>
          </div>
        </form>
      </div>
    </div>
  )
}