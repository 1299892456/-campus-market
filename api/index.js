import axios from 'axios'

const api = axios.create({
  baseURL: 'http://8.130.123.123:8000/api',
  timeout: 5000
})

// 请求拦截器：自动带上用户ID
api.interceptors.request.use(config => {
  const user = JSON.parse(localStorage.getItem('user') || '{}')
  if (user?.id) {
    config.headers['user-id'] = user.id
  }
  return config
})

export default api