/**
 * TODO: 统一处理后端错误
 * 401：token 过期 → 清理登录态 → 跳登录
 * 403：无权限 → toast 提示
 * 422/400：参数校验失败 → 表单提示
 * 500：系统错误 → toast 提示
 */
import axios from "axios"
import { useUserStore } from "@/stores/user"

export const http = axios.create({
  baseURL: import.meta.env.VITE_API_BASE || "/api",
  timeout: 15000,
})

http.interceptors.request.use((config) => {
  const userStore = useUserStore()
  if (userStore.token) config.headers.Authorization = `Bearer ${userStore.token}`
  return config
})

http.interceptors.response.use(
  (res) => res.data,
  (err) => Promise.reject(err)
)