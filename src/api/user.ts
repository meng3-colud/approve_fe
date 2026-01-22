//TODO: 后端接入后改成真正的接口调用
import { userDb, genUserId, type UserItem } from "@/mock/userdb"

export interface GetUsersParams {
  page: number
  size: number
  keyword?: string // 用户名/姓名模糊搜
}

export interface PageResult<T> {
  list: T[]
  total: number
  page: number
  size: number
}

export interface CreateUserPayload {
  userName: string
  name: string
  password: string
  permCodes: string[]
  enabled: boolean
}

export interface UpdateUserPayload {
  id: number
  name: string
  permCodes: string[]
  enabled: boolean
}

export function getUsers(params: GetUsersParams): PageResult<UserItem> {
  const { page, size, keyword } = params
  let rows = [...userDb]

  if (keyword && keyword.trim()) {
    const kw = keyword.trim()
    rows = rows.filter((u) => u.userName.includes(kw) || u.name.includes(kw))
  }

  const total = rows.length
  const start = (page - 1) * size
  const end = start + size
  const list = rows.slice(start, end)

  return { list, total, page, size }
}

export function createUser(payload: CreateUserPayload): UserItem {
  // 简单校验：用户名不能重复（mock 里先做）
  if (userDb.some((u) => u.userName === payload.userName)) {
    throw new Error("用户名已存在")
  }

  const now = nowYYYYMMDDHHmm()
  const item: UserItem = {
    id: genUserId(),
    userName: payload.userName,
    name: payload.name,
    enabled: payload.enabled,
    permCodes: [...payload.permCodes],
    createdAt: now,
  }
  userDb.unshift(item)
  return item
}

export function updateUser(payload: UpdateUserPayload): UserItem {
  const u = userDb.find((x) => x.id === payload.id)
  if (!u) throw new Error("用户不存在")

  u.name = payload.name
  u.enabled = payload.enabled
  u.permCodes = [...payload.permCodes]
  return u
}

export function resetPassword(userId: number) {
  const u = userDb.find((x) => x.id === userId)
  if (!u) throw new Error("用户不存在")
  // mock：不做真实密码，后端接入后替换
  return true
}

function pad2(n: number) {
  return n < 10 ? `0${n}` : `${n}`
}
function nowYYYYMMDDHHmm() {
  const d = new Date()
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())} ${pad2(d.getHours())}:${pad2(
    d.getMinutes()
  )}`
}
