<template>
  <div class="records-page">
    <div class="toolbar">
      <el-input
        v-model="query.keyword"
        placeholder="搜索：项目 / 事由 / 申请人"
        clearable
        style="max-width: 280px"
        @keyup.enter="onSearch"
        @clear="onSearch"
      />
    </div>

    <el-table :data="tableData" v-loading="loading" border style="width: 100%">
      <el-table-column prop="project" label="项目" min-width="140" fixed="left" />
      <el-table-column prop="reason" label="事由" min-width="260" show-overflow-tooltip />
      <el-table-column label="申请人" width="110">
        <template #default="{ row }">{{ row.applyUser?.name ?? "-" }}</template>
      </el-table-column>
      <el-table-column label="状态" width="90">
        <template #default="{ row }">
          <el-tag type="success">已通过</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="applyTime" label="申请时间" width="150" />
    </el-table>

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
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from "vue"
import { ElMessage } from "element-plus"
import { getApplyRecords } from "@/api/apply"
import type { ApplyItem } from "@/mock/db"

const loading = ref(false)
const total = ref(0)
const tableData = ref<ApplyItem[]>([])

const query = reactive({
  page: 1,
  size: 10,
  keyword: "",
})

async function refresh() {
  loading.value = true
  try {
    const res = await getApplyRecords({
      page: query.page,
      size: query.size,
      keyword: query.keyword || undefined,
    })
    tableData.value = res.list
    total.value = res.total
  } catch (e: any) {
    ElMessage.error(e?.message || "加载记录失败")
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

onMounted(() => refresh())
</script>

<style scoped>
.records-page { padding: 12px; }
.toolbar { display: flex; justify-content: space-between; margin-bottom: 12px; }
.pager { margin-top: 12px; display: flex; justify-content: flex-end; }
</style>
