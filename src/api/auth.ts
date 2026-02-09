import {request } from "@/utils/request"

export type LoginReq = {
  userName: string
  password: string
}

export type User = {
  id: number
  name: string
  userName: string
  permCodes: string[]
}

export function loginApi(body: LoginReq) {
  return request.post<User>("/api/auth/login", body)
}

export function logoutApi() {
  return request.post<void>("/api/auth/logout")
}
