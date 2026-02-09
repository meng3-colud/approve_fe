import axios from "axios"
import { ElMessage } from "element-plus"
import type { AxiosRequestConfig } from "axios"

export interface ApiResult<T> {
  code: number
  message: string
  data: T
}

export const http = axios.create({
  baseURL: "",
  timeout: 15000,
  withCredentials: true,
})

http.interceptors.response.use(
  (resp) => {
    const d = resp.data as any

    if (d && typeof d === "object" && typeof d.code === "number" && "data" in d) {
      if (d.code !== 0) {
        ElMessage.error(d.message || "请求失败")
        return Promise.reject(new Error(d.message || "请求失败"))
      }
      return d.data
    }

    return d
  },
  (err) => {
    ElMessage.error(err?.message || "网络错误")
    return Promise.reject(err)
  }
)

export const request = {
  get<T>(url: string, config?: AxiosRequestConfig) {
    return http.get<any, T>(url, config)
  },
  post<T>(url: string, data?: any, config?: AxiosRequestConfig) {
    return http.post<any, T>(url, data, config)
  },
  delete<T>(url: string, config?: AxiosRequestConfig) {
    return http.delete<any, T>(url, config)
  },
}