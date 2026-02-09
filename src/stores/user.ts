import { defineStore } from "pinia"

type User = {
  id: number
  name: string
  userName: string
  permCodes: string[]
}

export const useUserStore = defineStore("user", {
  state: () => ({
    user: null as User | null,
  }),
  getters: {
    isLogin: (s) => !!s.user,
    permCodes: (s) => s.user?.permCodes ?? [],
    hasPerm: (s) => (code: string) => (s.user?.permCodes ?? []).includes(code),
  },
  actions: {
    setUser(user: User) {
      this.user = user
    },
    logout() {
      this.user = null
    },
  },
  persist: {
    storage: sessionStorage,
  },
})

