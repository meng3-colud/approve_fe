<template>
  <div class="page">
    <el-card class="card">
      <div class="title">权限审批系统</div>

      <el-form :model="form" @submit.prevent="login">
  <el-form-item label="账号">
    <el-input v-model="form.user_name" />
  </el-form-item>

  <el-form-item label="密码">
    <el-input
      v-model="form.password"
      type="password"
      show-password
      @keyup.enter="login"
    />
  </el-form-item>

  <el-button type="primary" style="width: 100%" @click="login">
    登录
  </el-button>
</el-form>
    </el-card>
  </div>
</template>
<script setup lang="ts">
import { reactive } from "vue"
import { useRouter } from "vue-router"
import { useUserStore } from "@/stores/user"
import { loginApi } from "@/api/auth"

const router = useRouter()
const userStore = useUserStore()

const form = reactive({
  user_name: "",
  password: "",
})

const login = async () => {
  console.log("clicked login")              // ✅ 看看点按钮有没有进来
  console.log("about to call loginApi...")  // ✅ 看看有没有执行到请求前

  const user = await loginApi({
    userName: form.user_name,
    password: form.password,
  })

  console.log("loginApi returned:", user)
  userStore.setUser(user)
  router.push("/approve")
}

</script>


<style scoped>
.page { min-height: 100vh; display: flex; align-items: center; justify-content: center; background: #f5f7fa; }
.card { width: 420px; }
.title { font-size: 20px; font-weight: 700; margin-bottom: 16px; }
.hint { margin-top: 12px; font-size: 12px; color: #909399; line-height: 1.6; }
</style>
