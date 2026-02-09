import type { ApplyItem, ApplyStatus, ApplyType } from "@/mock/db"
import { http, request } from "@/utils/request"

// -------------------- 通用类型 --------------------
export interface PageResult<T> {
  list: T[]
  total: number
  page: number
  size: number
}

// -------------------- 后端 Apply 结构（按你表字段） --------------------
export interface ApplyBackend {
  id: number
  applyUserId: number
  name: string
  type: ApplyType
  reason: string
  status: ApplyStatus
  startTime: string | null
  endTime: string | null
  moduleCodes: string[]
  operationCodes: string[] | null
  applyTime: string
  applyUserName?: string
}

// -------------------- 入参 DTO --------------------
export interface PageQueryParams {
  page: number
  size: number
  keyword?: string
  status?: ApplyStatus
}

export interface CreateApplyPayload {
  project: string
  reason: string
  type: ApplyType
  startTime: string | null
  endTime: string | null
  moduleCodes: string[]
  operationCodes: string[]
}

export type UpdateApplyPayload = Partial<CreateApplyPayload>

export type ApprovePayload = {
  result: "approved" | "rejected"
  reason?: string
}

// -------------------- 映射：后端 <-> 前端 UI --------------------
function toApplyItem(a: ApplyBackend): ApplyItem {
  return {
    id: a.id,
    project: a.name,
    reason: a.reason,
    type: a.type,
    startTime: a.startTime ?? null,
    endTime: a.endTime ?? null,
    moduleCodes: a.moduleCodes ?? [],
    operationCodes: (a.operationCodes ?? []) as string[],
    status: a.status,
    applyTime: a.applyTime,
    applyUser: {
      id: a.applyUserId,
      name: a.applyUserName ?? `用户${a.applyUserId}`,
    },
  }
}
function toCreateDto(payload: CreateApplyPayload) {
  const dto: any = {
    name: payload.project,
    reason: payload.reason,
    type: payload.type,
    moduleCodes: payload.moduleCodes ?? [],
    operationCodes: payload.operationCodes ?? [],
  }

  if (payload.type !== "permanent") {
    dto.startTime = payload.startTime
    dto.endTime = payload.endTime
  }
  return dto
}


function toUpdateDto(payload: UpdateApplyPayload) {
  const dto: any = { ...payload }
  if (dto.project !== undefined) {
    dto.name = dto.project
    delete dto.project
  }
  if (dto.moduleCodes === null) dto.moduleCodes = []
  if (dto.operationCodes === null) dto.operationCodes = []
  return dto
}

export async function getAllApplies(params: PageQueryParams): Promise<PageResult<ApplyItem>> {
  const data = await request.get<PageResult<ApplyBackend>>("/api/apply", { params })
  return {
    list: (data.list ?? []).map(toApplyItem),
    total: data.total ?? 0,
    page: data.page ?? params.page,
    size: data.size ?? params.size,
  }
}

export async function getMyApplies(params: PageQueryParams): Promise<PageResult<ApplyItem>> {
  const data = await request.get<PageResult<ApplyBackend>>("/api/apply/mine", { params })
  return {
    list: (data.list ?? []).map(toApplyItem),
    total: data.total ?? 0,
    page: data.page ?? params.page,
    size: data.size ?? params.size,
  }
}

export async function getApplyRecords(params: PageQueryParams): Promise<PageResult<ApplyItem>> {
  const data = await request.get<PageResult<ApplyBackend>>("/api/apply/records", { params })
  return {
    list: (data.list ?? []).map(toApplyItem),
    total: data.total ?? 0,
    page: data.page ?? params.page,
    size: data.size ?? params.size,
  }
}

export async function createApply(payload: CreateApplyPayload): Promise<ApplyItem> {
  const data = await request.post<ApplyBackend>("/api/apply", toCreateDto(payload))
  return toApplyItem(data)
}

export async function updateApply(applyId: number, payload: UpdateApplyPayload): Promise<ApplyItem> {
  const data = await request.post<ApplyBackend>(`/api/apply/${applyId}`, toUpdateDto(payload))
  return toApplyItem(data)
}

export async function approveApply(applyId: number, payload: ApprovePayload): Promise<void> {
  await  request.post<void>(`/api/apply/${applyId}/approval`, payload)
}

export async function deleteApply(applyId: number): Promise<void> {
  await  request.delete<void>(`/api/apply/${applyId}`)
}

export async function downloadLicense(applyId: number): Promise<Blob> {
  return http.get(`/api/apply/${applyId}/license`, { responseType: "blob" })
}
