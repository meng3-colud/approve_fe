// 授权类型
export const APPLY_TYPES = [
  { code: "trial", name: "试用" },
  { code: "formal", name: "正式" },
  { code: "permanent", name: "永久" },
] as const

// 申请状态
export const APPLY_STATUS = [
  { code: "pending", name: "待审批" },
  { code: "approved", name: "已通过" },
  { code: "rejected", name: "已驳回" },
] as const

// 模块字典
export const MODULES = [
  { code: "cmdb", name: "资源管理" },
  { code: "cigc", name: "监控服务" },
  { code: "itil", name: "流程服务" },
  { code: "auto", name: "自动化运维" },
  { code: "report", name: "报表服务" },
] as const

// 操作字典
export const OPERATIONS = [
  { code: "VIEW", name: "查看" },
  { code: "CREATE", name: "新增" },
  { code: "EDIT", name: "编辑" },
  { code: "DELETE", name: "删除" },
  { code: "APPROVE", name: "审批" },
  { code: "DOWNLOAD", name: "下载" }
] as const

//权限字典
export const PERMS = [
  { code: "APPROVE_HANDLE", name: "审批授权" },
  { code: "USER_MANAGE", name: "管理员权限" },
  { code: "APPLY_VIEW", name: "查看授权记录" },
  { code: "APPLY_CREATE", name: "申请授权" },
] as const


export function nameByCode<T extends readonly { code: string; name: string }[]>(
  dict: T,
  code: string
) {
  return dict.find((x) => x.code === code)?.name ?? code
}

export function namesByCodes<T extends readonly { code: string; name: string }[]>(
  dict: T,
  codes: string[]
) {
  const map = new Map(dict.map((d) => [d.code, d.name]))
  return codes.map((c) => map.get(c) ?? c)
}