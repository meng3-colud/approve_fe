//TODO 后端接入后删除，仅保留类型定义
export interface UserItem {
  id: number
  userName: string
  name: string
  enabled: boolean
  permCodes: string[]
  password?: string
  createdAt: string // YYYY-MM-DD HH:mm
}

export const userDb: UserItem[] = [
  {
    id: 1,
    userName: "admin",
    name: "管理员",
    enabled: true,
    permCodes: ["USER_MANAGE", "APPROVE_HANDLE", "APPLY_VIEW", "APPLY_CREATE"],
    createdAt: "2026-01-20 10:00",
  },
  {
    id: 2,
    userName: "tom",
    name: "Tom",
    enabled: true,
    permCodes: ["APPLY_VIEW", "APPLY_CREATE"],
    createdAt: "2026-01-20 11:20",
  },
  {
    id: 3,
    userName: "jerry",
    name: "Jerry",
    enabled: false,
    permCodes: ["APPLY_VIEW"],
    createdAt: "2026-01-21 09:10",
  },
]

let nextUserId = 1000
export function genUserId() {
  nextUserId += 1
  return nextUserId
}
