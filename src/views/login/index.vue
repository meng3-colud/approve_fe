<template>
  <div class="page">
    <el-card class="card">
      <div class="title">权限审批系统</div>

      <el-form :model="form" @submit.prevent>
        <el-form-item label="账号">
          <el-input v-model="form.user_name" placeholder="随便输，Day1假登录" />
        </el-form-item>
        <el-form-item label="密码">
          <el-input v-model="form.password" type="password" placeholder="随便输" show-password />
        </el-form-item>

        <el-button type="primary" style="width: 100%" @click="login">登录</el-button>

        <div class="hint">
          假登录
        </div>
      </el-form>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { reactive } from "vue"
import { useRouter } from "vue-router"
import { useUserStore } from "@/stores/user"

const router = useRouter()
const userStore = useUserStore()

const form = reactive({
  user_name: "zhangsan",
  password: "123456",
})

//TODO: 后端接入后改成真正的登录逻辑
const login = async () => {
  userStore.setAuth({
    token: "mock-token",
    user: { id: 1, name: "张三", user_name: form.user_name },
    permCodes: ["APPROVE_HANDLE", "RECORD_VIEW", "USER_MANAGE"], // 没有 USER_MANAGE，所以“用户管理”Tab会隐藏
  })
  router.push("/approve")
}
</script>

<style scoped>
.page { min-height: 100vh; display: flex; align-items: center; justify-content: center; background: #f5f7fa; }
.card { width: 420px; }
.title { font-size: 20px; font-weight: 700; margin-bottom: 16px; }
.hint { margin-top: 12px; font-size: 12px; color: #909399; line-height: 1.6; }
</style>
