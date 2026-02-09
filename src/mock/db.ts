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

