import { defineStore } from "pinia"

type User = {
  id: number
  name: string
  user_name: string
}

export const useUserStore = defineStore("user", {
  state: () => ({
    token: "" as string,
    user: null as User | null,
    permCodes: [] as string[],
  }),
  getters: {
    isLogin: (s) => !!s.token,
    hasPerm: (s) => (code: string) => s.permCodes.includes(code),
  },
  actions: {
    setAuth(payload: { token: string; user: User; permCodes: string[] }) {
      this.token = payload.token
      this.user = payload.user
      this.permCodes = payload.permCodes || []
    },
    logout() {
      this.token = ""
      this.user = null
      this.permCodes = []
    },
  },
    persist: {
      storage: sessionStorage
    }

})
