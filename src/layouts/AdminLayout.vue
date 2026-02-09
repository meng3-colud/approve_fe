<template>
  <div class="wrap">
    <div class="topbar">
      <el-menu mode="horizontal" :default-active="active" @select="onSelect" class="menu">
        <el-menu-item index="/approve">授权审批</el-menu-item>
        <el-menu-item index="/mine">我发起的</el-menu-item>
        <!--  后端 APPLY_VIEW -->
        <el-menu-item index="/records" v-if="has('APPLY_VIEW')">授权记录</el-menu-item>
        <el-menu-item index="/users" v-if="has('USER_MANAGE')">用户管理</el-menu-item>
      </el-menu>

      <div class="right">
        <el-dropdown>
          <span class="user">
            {{ userName }} <el-icon><arrow-down /></el-icon>
          </span>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item @click="doLogout">退出登录</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </div>

    <div class="content">
      <router-view />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue"
import { useRoute, useRouter } from "vue-router"
import { ElMessage } from "element-plus"
import { useUserStore } from "@/stores/user"
import { logoutApi } from "@/api/auth"

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

const active = computed(() => (route.path === "/" ? "/approve" : route.path))
const userName = computed(() => userStore.user?.name || "未命名用户")

const has = (code: string) => userStore.hasPerm(code)
const onSelect = (path: string) => router.push(path)

const doLogout = async () => {
  try {
    await logoutApi()
  } catch {
    
  }
  userStore.logout()
  ElMessage.success("已退出")
  router.push("/login")
}
</script>

<style scoped>
.wrap { min-height: 100vh; background: #f5f7fa; }
.topbar { display: flex; align-items: center; justify-content: space-between; background: #fff; padding: 0 16px; border-bottom: 1px solid #ebeef5; }
.menu { flex: 1; }
.right { margin-left: 12px; }
.user { cursor: pointer; display: inline-flex; align-items: center; gap: 6px; }
.content { padding: 16px; }
</style>
