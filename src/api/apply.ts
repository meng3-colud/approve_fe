/**
 * TODO:把“数组过滤+分页”改成 axios 请求
 * 后端接入后应改成：
 * getMyApplies(params)：GET /apply/mine（或 /apply?scope=mine）
 *createApply(payload)：POST /apply  
 *
 * 删除/替换内容：
 * applyDb.filter(...)、slice(...)
 * genApplyId()、applyDb.unshift(...)
 * mockCurrentUser 相关逻辑
 * formatNowYYYYMMDDHHmm()（时间由后端返回/生成）
 **/
import { applyDb, genApplyId, mockCurrentUser, type ApplyItem, type ApplyStatus, type ApplyType } from "@/mock/db"

// 1) 列表查询参数（分页 + 关键字）
export interface GetMyAppliesParams {
  page: number       // 从 1 开始
  size: number       // 每页条数
  keyword?: string   // 模糊搜索：项目/事由
  status?: ApplyStatus // 可选：按状态筛选
}

// 2) 列表返回结构
export interface PageResult<T> {
  list: T[]
  total: number
  page: number
  size: number
}

// 3) 新建申请的入参
export interface CreateApplyPayload {
  project: string
  reason: string
  type: ApplyType
  startTime: string | null
  endTime: string | null
  moduleCodes: string[]
  operationCodes: string[]
}

export interface GetAllAppliesParams {
  page: number
  size: number
  keyword?: string
  status?: ApplyStatus
}

// 查询“我发起的”申请列表（mock）
// 说明：接后端时,需要把函数内部改成 axios.get 
export function getMyApplies(params: GetMyAppliesParams): PageResult<ApplyItem> {
  const { page, size, keyword, status } = params

  // 1) 先过滤：只看当前用户发起的
  let rows = applyDb.filter((x) => x.applyUser.id === mockCurrentUser.id)

  // 2) 关键字过滤：匹配项目 或 事由
  if (keyword && keyword.trim()) {
    const kw = keyword.trim()
    rows = rows.filter((x) => x.project.includes(kw) || x.reason.includes(kw))
  }

  // 3) 状态过滤
  if (status) {
    rows = rows.filter((x) => x.status === status)
  }

  // 4) 分页：page 从 1 开始
  const total = rows.length
  const start = (page - 1) * size
  const end = start + size
  const list = rows.slice(start, end)

  return { list, total, page, size }
}

// 查询“所有”申请列表（mock）
// 说明：接后端时,需要把函数内部改成 axios.get 
export function getAllApplies(params: GetAllAppliesParams) {
  const { page, size, keyword, status } = params

  let rows: ApplyItem[] = [...applyDb]  // 全量，不筛 applyUser

  // 关键字过滤（项目/事由/申请人名字）
  if (keyword && keyword.trim()) {
    const kw = keyword.trim()
    rows = rows.filter(
      (x) =>
        x.project.includes(kw) ||
        x.reason.includes(kw) ||
        (x.applyUser?.name ?? "").includes(kw)
    )
  }

  // 状态筛选
  if (status) {
    rows = rows.filter((x) => x.status === status)
  }

  const total = rows.length
  const start = (page - 1) * size
  const end = start + size
  const list = rows.slice(start, end)

  return { list, total, page, size }
}

// ✅ 提交“发起申请”（mock）
export function createApply(payload: CreateApplyPayload): ApplyItem {
  const now = formatNowYYYYMMDDHHmm()

  const item: ApplyItem = {
    id: genApplyId(),
    project: payload.project,
    reason: payload.reason,
    type: payload.type,
    startTime: payload.startTime,
    endTime: payload.endTime,
    moduleCodes: payload.moduleCodes,
    operationCodes: payload.operationCodes,
    status: "pending",
    applyTime: now,
    applyUser: { ...mockCurrentUser },
  }

  // 新的放前面
  applyDb.unshift(item)

  return item
}

function pad2(n: number) {
  return n < 10 ? `0${n}` : `${n}`
}

function formatNowYYYYMMDDHHmm() {
  const d = new Date()
  const y = d.getFullYear()
  const m = pad2(d.getMonth() + 1)
  const day = pad2(d.getDate())
  const hh = pad2(d.getHours())
  const mm = pad2(d.getMinutes())
  const ss = pad2(d.getSeconds())
  return `${y}-${m}-${day} ${hh}:${mm}:${ss}`
}
