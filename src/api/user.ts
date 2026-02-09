import { request } from "@/utils/request"


export interface UserItem {
  id: number
  name: string
  userName: string
  permCodes: string[]
  operationCodes?: string[] | null
  createTime?: string
  updateTime?: string
}

export interface PageResult<T> {
  list: T[]
  total: number
  page: number
  size: number
}

export function createUser(body: {
  name: string
  userName: string
  password: string
  permCodes?: string[]
  operationCodes?: string[] | null
}) {
  return request.post<UserItem>("/api/users", body)
}

export function updateUser(
  id: number,
  body: {
    name?: string
    userName?: string
    permCodes?: string[]
    operationCodes?: string[] | null
  }
) {
  return request.post<UserItem>(`/api/users/${id}`, body)
}

export function changePassword(body: { userId: number; password: string }) {
  return request.post<void>("/api/users/password", body)
}

export function getUsers(params: { page: number; size: number; keyword?: string }) {
  return request.get<PageResult<UserItem>>("/api/users", { params })
}
