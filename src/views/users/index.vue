<template>
  <div class="user-page">
    <!-- 顶部：搜索 + 新增 -->
    <div class="toolbar">
      <div class="left">
        <el-input
          v-model="query.keyword"
          placeholder="搜索：用户名 / 姓名"
          clearable
          style="width: 260px"
          @keyup.enter="onSearch"
          @clear="onSearch"
        />
      </div>

      <div class="right">
        <el-button type="primary" @click="openCreate">新增用户</el-button>
      </div>
    </div>

    <!-- 表格 -->
    <el-table :data="tableData" v-loading="loading" border style="width: 100%">
      <el-table-column prop="name" label="用户名" width="140" fixed="left"/>
     <el-table-column label="权限" min-width="260">
  <template #default="{ row }">
    <el-space wrap>
    <el-tag v-for="code in (row.permCodes ?? [])" :key="code" size="small">
  {{ permName(code) }}
</el-tag>
     <span v-if="!(row.permCodes ?? []).length" class="muted">无</span>
    </el-space>
  </template>
</el-table-column>


      <el-table-column prop="createTime" label="创建时间" width="180" />

      <el-table-column label="操作" width="220">
        <template #default="{ row }">
          <el-button link type="primary" @click="openEdit(row)">编辑</el-button>
          <el-button link type="primary" @click="onResetPwd(row)">重置密码</el-button>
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

    <!-- 新增/编辑弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogMode === 'create' ? '新增用户' : '编辑用户'"
      width="650px"
      :close-on-click-modal="false"
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="90px">
        <el-form-item label="用户名" prop="name">
          <el-input
            v-model="form.name"
            placeholder="请输入用户名"
            maxlength="50"
            show-word-limit
            :disabled="dialogMode === 'edit'"
          />
        </el-form-item>

        <el-form-item label="昵称" prop="userName">
          <el-input v-model="form.userName" placeholder="请输入昵称" maxlength="50" show-word-limit />
        </el-form-item>

        <el-form-item label="密码" prop="password">
          <el-input
            v-model="form.password"
            placeholder="请输入密码"
            maxlength="50"
            show-word-limit
            :disabled="dialogMode === 'edit'"
          />
        </el-form-item>

        <el-form-item label="权限" prop="permCodes">
          <el-checkbox-group v-model="form.permCodes">
            <el-checkbox v-for="p in PERMS" :key="p.code" :label="p.code">
              {{ p.name }}
            </el-checkbox>
          </el-checkbox-group>
          <div class="muted tip">至少选择 1 项权限（按你业务可改成允许为空）</div>
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitLoading" @click="submitUser">
          {{ dialogMode === "create" ? "创建" : "保存" }}
        </el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="pwdDialogVisible" title="重置密码" width="420px">
  <el-input v-model="pwdForm.password" show-password placeholder="请输入新密码" />
  <template #footer>
    <el-button @click="pwdDialogVisible = false">取消</el-button>
    <el-button type="primary" :loading="pwdLoading" @click="submitResetPwd">确定</el-button>
  </template>
</el-dialog>

  </div>
</template>

<script setup lang="ts">
import { reactive, ref, watch,onMounted, onActivated  } from "vue"
import type { FormInstance, FormRules } from "element-plus"
import { ElMessage} from "element-plus"

import { PERMS } from "@/constants/dict"
import { getUsers, createUser, updateUser, changePassword } from "@/api/user"
import type { UserItem } from "@/api/user"


const loading = ref(false)
const total = ref(0)
const tableData = ref<UserItem[]>([])

const query = reactive({
  page: 1,
  size: 10,
  keyword: "",
})

onMounted(refresh)
onActivated(refresh)

async function refresh() {
  console.log("[refresh] start", JSON.stringify(query))
  loading.value = true
  try {
     console.log("[refresh] before getUsers")
    const res = await getUsers({
      page: query.page,
      size: query.size,
      keyword: query.keyword || undefined,
    })

    console.log("[refresh] res =", res)
    console.log("[refresh] res.list length =", res?.list?.length)
    
    tableData.value = res.list
    total.value = res.total

    console.log("[refresh] tableData length =", tableData.value.length)
  }catch(e){
     console.error("[refresh] error", e)
  } 
  finally {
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
function permName(code: string) {
  return PERMS.find((p) => p.code === code)?.name ?? code
}

// ----------------- 新增/编辑弹窗 -----------------
type DialogMode = "create" | "edit"
const dialogVisible = ref(false)
const dialogMode = ref<DialogMode>("create")
const submitLoading = ref(false)
const formRef = ref<FormInstance>()

const form = reactive<{
  id: number | null
  userName: string
  name: string
  enabled: boolean
  password?: string
  permCodes: string[]
}>({
  id: null,
  userName: "",
  name: "",
  enabled: true,
  permCodes: [],
})

const rules: FormRules = {
  name: [
    { required: true, message: "请输入用户名", trigger: "blur" },
    { min: 6, max: 30, message: "用户名长度 6~30", trigger: "blur" },
  ],
  userName: [
    { required: true, message: "请输入昵称", trigger: "blur" },
    { min: 6, max: 30, message: "昵称长度 6~30", trigger: "blur" },
  ],
  password: [
    {
      required: dialogMode.value === "create",
      message: "请输入密码",
      trigger: "blur",
    },
    { min: 6, max: 18, message: "密码长度 6~18", trigger: "blur" },
  ],
  permCodes: [
    {
      validator: (_r, v, cb) => (Array.isArray(v) && v.length > 0 ? cb() : cb(new Error("至少选择 1 项权限"))),
      trigger: "change",
    },
  ],
}

function resetForm() {
  form.id = null
  form.userName = ""
  form.name = ""
  form.enabled = true
  form.permCodes = []
  formRef.value?.clearValidate()
}

function openCreate() {
  dialogMode.value = "create"
  resetForm()
  dialogVisible.value = true
}

function openEdit(row: UserItem) {
  dialogMode.value = "edit"
  resetForm()
  form.id = row.id
  form.userName = row.userName
  form.name = row.name
  form.permCodes = [...row.permCodes]
  dialogVisible.value = true
}

async function submitUser() {
  if (!formRef.value) return
  await formRef.value.validate()

  submitLoading.value = true
  try {
    if (dialogMode.value === "create") {
      await createUser({
        name: form.name.trim(),
        userName: form.userName.trim(),
        password: form.password as string,
        permCodes: [...form.permCodes],
      })
      ElMessage.success("创建成功")
    } else {
      await updateUser(form.id as number, {
        name: form.name.trim(),
        userName: form.userName.trim(),
        permCodes: [...form.permCodes],
      })
      ElMessage.success("保存成功")
    }

    dialogVisible.value = false
    query.page = 1
    await refresh()
  } catch (e: any) {
    ElMessage.error(e?.message ?? "操作失败")
  } finally {
    submitLoading.value = false
  }
}

watch(dialogVisible, (v) => {
  if (!v) resetForm()
})

// ----------------- 重置密码弹窗 -----------------
const pwdDialogVisible = ref(false)
const pwdLoading = ref(false)

const pwdForm = reactive<{
  userId: number | null
  password: string
}>({
  userId: null,
  password: "",
})

function onResetPwd(row: UserItem) {
  pwdForm.userId = row.id
  pwdForm.password = ""
  pwdDialogVisible.value = true
}

async function submitResetPwd() {
  if (!pwdForm.userId) return
  if (!pwdForm.password || pwdForm.password.length < 6) {
    ElMessage.error("密码至少 6 位")
    return
  }

  pwdLoading.value = true
  try {
    await changePassword({ userId: pwdForm.userId, password: pwdForm.password })
    ElMessage.success("密码已修改")
    pwdDialogVisible.value = false
  } finally {
    pwdLoading.value = false
  }
} 
</script>

<style scoped>
.user-page {
  padding: 12px;
}
.toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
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
}
.tip {
  margin-top: 6px;
}
</style>

<style>
.el-message-box.my-confirm {
  border: 1px solid #dcdfe6;
  border-radius: 10px;
  box-shadow: none;
}
.el-message-box.my-confirm .el-message-box__title {
  justify-content: center;
  width: 100%;
}
</style>
