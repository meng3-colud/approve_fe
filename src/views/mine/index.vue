<<template>
  <div class="mine-page">
    <!-- 顶部：搜索 + 发起申请 -->
    <div class="toolbar">
      <el-input
        v-model="query.keyword"
        placeholder="搜索：项目 / 事由"
        clearable
        style="max-width: 260px"
        @keyup.enter="onSearch"
      />
      <el-button type="primary" @click="openCreateDialog">发起申请</el-button>
    </div>

    <!-- 表格 -->
    <el-table :data="tableData" v-loading="loading" border style="width: 100%">
      <el-table-column prop="project" label="项目" min-width="140" fixed="left" />
      <el-table-column prop="reason" label="事由" min-width="220" show-overflow-tooltip />
      <el-table-column label="授权类型" width="90">
        <template #default="{ row }">
          {{ nameByCode(APPLY_TYPES, row.type) }}
        </template>
      </el-table-column>

      <el-table-column label="时间范围" min-width="170">
        <template #default="{ row }">
          {{ formatTimeRange(row) }}
        </template>
      </el-table-column>

      <el-table-column label="申请模块" min-width="220">
        <template #default="{ row }">
          <div class="muted">
           {{ namesByCodes(MODULES, row.moduleCodes).join("、") }}
          </div>
        </template>
      </el-table-column>

      <el-table-column label="状态" width="90">
        <template #default="{ row }">
          <el-tag :type="statusTagType(row.status)">
            {{ nameByCode(APPLY_STATUS, row.status) }}
          </el-tag>
        </template>
      </el-table-column>

      <el-table-column prop="applyTime" label="申请时间" width="150" />
     <el-table-column label="操作" min-width="180" >
  <template #default="{ row }">
    <!-- 查看：所有人都能点 -->
    <el-button link type="primary" @click="onView(row)">查看</el-button>

    <!-- 修改/删除：只有申请人 + 待审批 -->
    <el-button
      v-if="canEdit(row)"
      link
      type="primary"
      @click="onEdit(row)"
    >
      修改
    </el-button>

    <el-button
      v-if="canDelete(row)"
      link
      type="danger"
      @click="onDelete(row)"
    >
      删除
    </el-button>

    

    <!-- 下载：已通过才显示 -->
    <el-button
      v-if="canDownload(row)"
      link
      type="primary"
      @click="onDownload(row)"
    >
      下载
    </el-button>
  </template>
</el-table-column>

    </el-table>

    <!-- 分页 -->
    <div class="pager">
      <el-pagination
        v-model:current-page="query.page"
        v-model:page-size="query.size"
        :total="total"
        :page-sizes="[5, 10, 20, 50]"
        layout="total, sizes, prev, pager, next, jumper"
        @current-change="refresh"
        @size-change="onSizeChange"
      />
    </div>

    <!-- 发起申请弹窗 -->
    <el-dialog v-model="createVisible" title="发起申请" width="650px" :close-on-click-modal="false">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="90px">
        <el-form-item label="项目" prop="project">
          <el-input v-model="form.project" maxlength="100" show-word-limit placeholder="请输入项目名称" />
        </el-form-item>

        <el-form-item label="事由" prop="reason">
          <el-input
            v-model="form.reason"
            type="textarea"
            :rows="3"
            maxlength="500"
            show-word-limit
            placeholder="请输入申请原因"
          />
        </el-form-item>

        <el-form-item label="类型" prop="type">
          <el-radio-group v-model="form.type">
            <el-radio-button v-for="t in APPLY_TYPES" :key="t.code" :label="t.code">
              {{ t.name }}
            </el-radio-button>
          </el-radio-group>
        </el-form-item>

        <el-form-item v-if="form.type !== 'permanent'" label="时间" prop="timeRange">
  <el-date-picker
    v-model="form.startTime"
    type="datetime"
    value-format="YYYY-MM-DD HH:mm"
    placeholder="开始时间"
    :editable="false"
    style="width: 220px"
  />
  <span style="margin: 0 10px">-</span>
  <el-date-picker
    v-model="form.endTime"
    type="datetime"
    value-format="YYYY-MM-DD HH:mm"
    placeholder="结束时间"
    :editable="false"
    style="width: 220px"
  />
</el-form-item>

        <el-form-item label="申请模块" prop="moduleCodes">
          <el-checkbox-group v-model="form.moduleCodes">
            <el-checkbox v-for="m in MODULES" :key="m.code" :label="m.code">
              {{ m.name }}
            </el-checkbox>
          </el-checkbox-group>
        </el-form-item>

      </el-form>

      <template #footer>
        <el-button @click="createVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitLoading" @click="submitCreate">提交</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref, watch } from "vue"
import type { FormInstance, FormRules } from "element-plus"
import { ElMessage, ElMessageBox } from "element-plus"
import { getMyApplies, createApply, deleteApply, downloadLicense } from "@/api/apply"
import { useUserStore } from "@/stores/user"
import type { ApplyItem, ApplyStatus, ApplyType } from "@/mock/db"
import { APPLY_TYPES, APPLY_STATUS, MODULES,nameByCode, namesByCodes } from "@/constants/dict"

const loading = ref(false)
const total = ref(0)
const tableData = ref<ApplyItem[]>([])
const userStore = useUserStore()

const query = reactive({
  page: 1,
  size: 10,
  keyword: "",
})

async function refresh() {
  loading.value = true
  try {
    const res = await getMyApplies({
      page: query.page,
      size: query.size,
      keyword: query.keyword || undefined,
    })
    tableData.value = res.list
    total.value = res.total
  } finally {
    loading.value = false
  }
}



function onSearch() {
  query.page = 1
  refresh()
}

function onSizeChange() {
  query.page = 1
  refresh()
}

function statusTagType(status: ApplyStatus) {
  if (status === "approved") return "success"
  if (status === "rejected") return "danger"
  return "warning" // pending
}

function formatTimeRange(row: ApplyItem) {
  if (row.type === "permanent") return "永久"
  const s = row.startTime ?? "-"
  const e = row.endTime ?? "-"
  return `${s} ~ ${e}` 
}

function isOwner(row: any) {
  return row.applyUser?.id === userStore.user?.id
}
function canEdit(row: any) {
  return row.status === "pending" && isOwner(row)
}

function canDelete(row: any) {
  return row.status === "pending" && isOwner(row)
}

function canDownload(row: any) {
  return row.status === "approved"
}

function onView(row: any) {
  ElMessage.info(`查看申请：${row.project}`)
}

const editMode = ref<"create"|"edit">("create")
const editingId = ref<number|null>(null)
function onEdit(row: ApplyItem){
  editMode.value = "edit"
  editingId.value = row.id
  form.project = row.project
  form.reason = row.reason
  form.type = row.type
  form.startTime = row.startTime ?? ""
  form.endTime = row.endTime ?? ""
  form.moduleCodes = [...(row.moduleCodes ?? [])]
  form.operationCodes = [...(row.operationCodes ?? [])]
  createVisible.value = true
}

async function onDelete(row: any) {
  try {
    await ElMessageBox.confirm("确定要删除这条申请吗？只能删除待审批(pending)的申请。", "提示", {
      type: "warning",
      confirmButtonText: "删除",
      cancelButtonText: "取消",
    })

    await deleteApply(row.id)
    ElMessage.success("已删除")
    await refresh()
  } catch (e: any) {
    if (e?.message) {
    }
  }
}

async function onDownload(row: any) {
  try {
    const blob = await downloadLicense(row.id)
    const url = URL.createObjectURL(blob)

    const a = document.createElement("a")
    a.href = url
    a.download = `license-${row.id}.txt`
    document.body.appendChild(a)
    a.click()
    a.remove()

    URL.revokeObjectURL(url)
  } catch (e: any) {
    ElMessage.error(e?.message || "下载失败")
  }
}




// -------------------- 发起申请弹窗 --------------------
const createVisible = ref(false)
const submitLoading = ref(false)
const formRef = ref<FormInstance>()

const form = reactive<{
  project: string
  reason: string
  type: ApplyType
  startTime: string
  endTime: string
  moduleCodes: string[]
  operationCodes: string[]
}>({
  project: "",
  reason: "",
  type: "trial",
  startTime: "",
  endTime: "",
  moduleCodes: [],
  operationCodes: [],
})

watch(
  () => form.type,
  (t) => {
    if (t === "permanent") form.startTime = form.endTime = ""
  }
)

const rules: FormRules = {
  project: [
    { required: true, message: "请输入项目名称", trigger: "blur" },
    { max: 100, message: "项目名称不能超过 100 字", trigger: "blur" },
  ],
  reason: [
    { required: true, message: "请输入申请事由", trigger: "blur" },
    { max: 500, message: "事由不能超过 500 字", trigger: "blur" },
  ],
  type: [{ required: true, message: "请选择类型", trigger: "change" }],
  startTime: [
    {
      validator: (_rule: any, _value: any, callback: (err?: Error) => void) => {
        if (form.type === "permanent") return callback()
        if (!form.startTime) return callback(new Error("请选择开始时间"))
        // 如果你希望：选了开始时间后，结束时间也要立刻提示缺失
        if (!form.endTime) return callback(new Error("请选择结束时间"))
        if (form.endTime && form.startTime >= form.endTime) {
          return callback(new Error("开始时间必须早于结束时间"))
        }
        return callback()
      },
      trigger: "change",
    },
  ],
  endTime: [
    {
      validator: (_rule: any, _value: any, callback: (err?: Error) => void) => {
        if (form.type === "permanent") return callback()
        if (!form.endTime) return callback(new Error("请选择结束时间"))
        if (!form.startTime) return callback(new Error("请选择开始时间"))
        if (form.startTime && form.startTime >= form.endTime) {
          return callback(new Error("结束时间必须晚于开始时间"))
        }
        return callback()
      },
      trigger: "change",
    },
  ],

  moduleCodes: [
    {
      validator: (_rule, value, callback) => {
        return Array.isArray(value) && value.length > 0
          ? callback()
          : callback(new Error("至少选择 1 个模块"))
      },
      trigger: "change",
    },
  ],
  operationCodes: [
    {
      validator: (_rule, value, callback) => {
        return Array.isArray(value) && value.length > 0
          ? callback()
          : callback(new Error("至少选择 1 个操作"))
      },
      trigger: "change",
    },
  ],
}

function openCreateDialog() {
  createVisible.value = true
}

function resetForm() {
  form.project = ""
  form.reason = ""
  form.type = "trial"
  form.startTime = ""
  form.endTime = ""
  form.moduleCodes = []
  form.operationCodes = []
  formRef.value?.clearValidate()
}

async function submitCreate() {
  if (!formRef.value) return

  await formRef.value.validate()

  submitLoading.value = true
  try {
    const payload = {
      project: form.project.trim(),
      reason: form.reason.trim(),
      type: form.type,
      startTime: form.type === "permanent" ? null : (form.startTime as string),
      endTime: form.type === "permanent" ? null : (form.endTime as string),
      moduleCodes: [...form.moduleCodes],
      operationCodes: [...form.operationCodes],
    }

    try {
  await createApply(payload)
  ElMessage.success("提交成功")
  createVisible.value = false
  resetForm()
  query.page = 1
  await refresh()
} catch (e: any) {
  ElMessage.error(e?.message || "提交失败")
} finally {
  submitLoading.value = false
}

  } finally {
    submitLoading.value = false
  }
}

watch(createVisible, (v) => {
  if (!v) resetForm()
})

onMounted(() => refresh())
</script>

<style scoped>
.mine-page {
  padding: 12px;
}
.toolbar {
  display: flex;
  gap: 12px;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}
.pager {
  margin-top: 12px;
  display: flex;
  justify-content: flex-end;
}
.muted {
  color: #666;
  font-size: 12px;
  line-height: 18px;
}
</style>
