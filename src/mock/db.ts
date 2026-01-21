//TODO 后端接入后删除数据，仅保留类型

export type ApplyStatus = "pending" | "approved" | "rejected"
export type ApplyType = "trial" | "formal" | "permanent"

export interface ApplyItem {
  id: number
  project: string
  reason: string
  type: ApplyType
  startTime: string | null 
  endTime: string | null 
  moduleCodes: string[]
  operationCodes: string[]
  status: ApplyStatus
  applyTime: string // YYYY-MM-DD HH:mm：ss
  applyUser: { id: number; name: string }
}

// 模拟当前登录用户
export const mockCurrentUser = { id: 1, name: "张三" }

// 内存“数据库”
export const applyDb: ApplyItem[] = [
  {
    id: 1001,
    project: "项目1",
    reason: "申请试用",
    type: "trial",
    startTime: "2026-01-20 09:00:00",
    endTime: "2026-01-27 18:00:00",
    moduleCodes: ["cmdb", "cigc","report"],
    operationCodes: ["VIEW","EDIT","DELETE","APPROVE","DOWNLOAD"],
    status: "pending",
    applyTime: "2026-01-20 10:00:00",
    applyUser: { id: 1, name: "张三" },
  },
  {
    id: 1002,
    project:  "项目2",
    reason: "申请正式版",
    type: "formal",
    startTime: "2026-01-18 09:00:00",
    endTime: "2026-02-18 18:00:00",
    moduleCodes: ["cmdb", "cigc","report"],
    operationCodes: ["VIEW","EDIT","DELETE","APPROVE","DOWNLOAD"],
    status: "approved",
    applyTime: "2026-01-18 11:20:00",
    applyUser: { id: 1, name: "张三" },
  },
  {
    id: 1003,
    project: "项目3",
    reason: "申请永久版",
    type: "permanent",
    startTime: null,
    endTime: null,
    moduleCodes: ["cmdb", "cigc","report","auto"],
    operationCodes: ["VIEW","EDIT","DELETE","APPROVE","DOWNLOAD" ],
    status: "rejected",
    applyTime: "2026-01-15 16:35:00",
    applyUser: { id: 1, name: "张三" },
  },
   {
    id: 1004,
    project: "项目4",
    reason: "申请永久版",
    type: "permanent",
    startTime: null,
    endTime: null,
    moduleCodes: ["cmdb", "cigc","report","auto"],
    operationCodes: ["VIEW","EDIT","DELETE","APPROVE","DOWNLOAD" ],
    status: "rejected",
    applyTime: "2026-01-15 16:35:00",
    applyUser: { id: 2, name: "李四" },
  },
   {
    id: 1005,
    project: "项目5",
    reason: "申请试用",
    type: "trial",
    startTime: "2026-01-20 09:00:00",
    endTime: "2026-01-27 18:00:00",
    moduleCodes: ["cmdb", "cigc","report"],
    operationCodes: ["VIEW","EDIT","DELETE","APPROVE","DOWNLOAD"],
    status: "pending",
    applyTime: "2026-01-20 10:00:00",
    applyUser: { id: 2, name: "李四" },
  },
]

// 简单的自增id
let nextApplyId = 2000
export function genApplyId() {
  nextApplyId += 1
  return nextApplyId
}
