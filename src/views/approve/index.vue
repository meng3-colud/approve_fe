<template>
  <div class="approve-page">
    <!-- 顶部：状态筛选 + 搜索 -->
    <div class="toolbar">
      <el-segmented v-model="query.status" :options="statusOptions" @change="onFilterChange" />

      <div class="right">
        <el-input
          v-model="query.keyword"
          placeholder="搜索：项目 / 事由 / 申请人"
          clearable
          style="max-width: 280px"
          @keyup.enter="onFilterChange"
          @clear="onFilterChange"
        />
      </div>
    </div>

    <!-- 表格 -->
    <el-table :data="tableData" v-loading="loading" border style="width: 100%">
      <el-table-column prop="project" label="项目" min-width="140" fixed="left" />
      <el-table-column prop="reason" label="事由" min-width="240" show-overflow-tooltip />
      <el-table-column label="申请人" width="110">
        <template #default="{ row }">
          {{ row.applyUser?.name ?? "-" }}
        </template>
      </el-table-column>

      <el-table-column label="授权类型" width="90">
        <template #default="{ row }">
          {{ nameByCode(APPLY_TYPES, row.type) }}
        </template>
      </el-table-column>

      <el-table-column label="时间范围" min-width="160">
        <template #default="{ row }">
          {{ formatTimeRange(row) }}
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

      <!-- 操作列：查看永远有；审批仅 pending 且有审批权限 -->
      <el-table-column label="操作" min-width="160">
        <template #default="{ row }">
          <el-button link type="primary" @click="onView(row)">查看</el-button>

          <el-button v-if="canApprove(row)" link type="primary" @click="onApprove(row)">
            审批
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
        :page-sizes="[10, 20, 50]"
        layout="total, sizes, prev, pager, next, jumper"
        @current-change="refresh"
        @size-change="onSizeChange"
      />
    </div>

    <!-- 审批弹窗 -->
    <el-dialog v-model="approveVisible" title="审批" width="520px" :close-on-click-modal="false">
      <div class="detail">
        <div><b>项目：</b>{{ currentRow?.project }}</div>
        <div><b>事由：</b>{{ currentRow?.reason }}</div>
        <div><b>申请人：</b>{{ currentRow?.applyUser?.name }}</div>
        <div><b>类型：</b>{{ currentRow ? nameByCode(APPLY_TYPES, currentRow.type) : "-" }}</div>
        <div>
          <b>申请模块：</b
          >{{ currentRow?.moduleCodes?.map((code) => nameByCode(MODULES, code)).join(", ") }}
        </div>
        <div><b>时间：</b>{{ currentRow ? formatTimeRange(currentRow) : "-" }}</div>
      </div>

      <el-form :model="approveForm" label-width="80px" style="margin-top: 12px">
        <el-form-item label="结果">
          <el-radio-group v-model="approveForm.result">
            <el-radio-button label="approved">通过</el-radio-button>
            <el-radio-button label="rejected">驳回</el-radio-button>
          </el-radio-group>
        </el-form-item>

        <el-form-item v-if="approveForm.result === 'rejected'" label="原因">
          <el-input v-model="approveForm.reason" type="textarea" :rows="3" placeholder="请输入驳回原因" />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="approveVisible = false">取消</el-button>
        <el-button type="primary" @click="submitApprove">提交</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { getAllApplies, approveApply } from "@/api/apply"
import { onMounted, reactive, ref, computed } from "vue"
import { ElMessage } from "element-plus"
import type { ApplyItem, ApplyStatus } from "@/mock/db"
import { APPLY_TYPES, APPLY_STATUS, nameByCode, MODULES } from "@/constants/dict"
import { useUserStore } from "@/stores/user"

const userStore = useUserStore()

const loading = ref(false)
const total = ref(0)
const tableData = ref<ApplyItem[]>([])

const query = reactive<{
  page: number
  size: number
  keyword: string
  status: "" | ApplyStatus
}>({
  page: 1,
  size: 10,
  keyword: "",
  status: "", // "" 代表全部
})

// 给 segmented 的选项：显示名 + 值
const statusOptions = computed(() => [
  { label: "全部", value: "" },
  ...APPLY_STATUS.map((s) => ({ label: s.name, value: s.code })),
])

// ✅ 改成真实请求：async/await
async function refresh() {
  loading.value = true
  try {
    const res = await getAllApplies({
      page: query.page,
      size: query.size,
      keyword: query.keyword || undefined,
      status: query.status || undefined,
    })
    tableData.value = res.list
    total.value = res.total
  } catch (e: any) {
    ElMessage.error(e?.message || "加载申请列表失败")
  } finally {
    loading.value = false
  }
}

async function onFilterChange() {
  query.page = 1
  await refresh()
}

async function onSizeChange() {
  query.page = 1
  await refresh()
}

function statusTagType(status: ApplyStatus) {
  if (status === "approved") return "success"
  if (status === "rejected") return "danger"
  return "warning"
}

function formatTimeRange(row: ApplyItem) {
  if (row.type === "permanent") return "永久"
  return `${row.startTime ?? "-"} ~ ${row.endTime ?? "-"}`
}

function canApprove(row: ApplyItem) {
  return row.status === "pending" && userStore.hasPerm("APPROVE_HANDLE")
}

function onView(row: ApplyItem) {
  ElMessage.info(`查看：${row.id}`)
}

const approveVisible = ref(false)
const currentRow = ref<ApplyItem | null>(null)

const approveForm = reactive({
  result: "approved" as "approved" | "rejected",
  reason: "",
})

function onApprove(row: ApplyItem) {
  currentRow.value = row
  approveForm.result = "approved"
  approveForm.reason = ""
  approveVisible.value = true
}


async function submitApprove() {
  if (!currentRow.value) return

  if (approveForm.result === "rejected" && !approveForm.reason.trim()) {
    ElMessage.warning("请输入驳回原因")
    return
  }

  try {
    await approveApply(currentRow.value.id, {
      result: approveForm.result,
      reason: approveForm.result === "rejected" ? approveForm.reason.trim() : undefined,
    })
    ElMessage.success("审批成功")
    approveVisible.value = false
    await refresh()
  } catch (e: any) {
    ElMessage.error(e?.message || "审批失败")
  }
}

onMounted(() => refresh())
</script>

<style scoped>
.approve-page {
  padding: 12px;
}
.toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
}
.right {
  display: flex;
  gap: 10px;
  align-items: center;
}
.pager {
  margin-top: 12px;
  display: flex;
  justify-content: flex-end;
}
.detail {
  line-height: 22px;
}
</style>
