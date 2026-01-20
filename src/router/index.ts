import { createRouter, createWebHistory } from "vue-router"
import { useUserStore } from "@/stores/user"

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: "/login", component: () => import("@/views/login/index.vue") },
    {
      path: "/",
      component: () => import("@/layouts/AdminLayout.vue"),
      children: [
        { path: "", redirect: "/approve" },
        { path: "approve", component: () => import("@/views/approve/index.vue"), meta: { perm: "APPROVE_HANDLE" } },
        { path: "mine", component: () => import("@/views/mine/index.vue") },
        { path: "records", component: () => import("@/views/records/index.vue"), meta: { perm: "RECORD_VIEW" } },
        { path: "users", component: () => import("@/views/users/index.vue"), meta: { perm: "USER_MANAGE" } },
      ],
    },
  ],
})

router.beforeEach((to) => {
  const userStore = useUserStore()

  // 未登录拦截
  if (to.path !== "/login" && !userStore.isLogin) return "/login"

  // 权限拦截
  const needPerm = to.meta.perm as string | undefined
  if (needPerm && !userStore.hasPerm(needPerm)) return "/approve"
})

export default router
