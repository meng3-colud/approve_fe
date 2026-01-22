import { createApp } from "vue"
import App from "./App.vue"
import router from "./router"
import { createPinia } from "pinia"
import piniaPluginPersistedstate from "pinia-plugin-persistedstate"
import "element-plus/dist/index.css"
import ElementPlus from "element-plus"
import zhCn from "element-plus/es/locale/lang/zh-cn"



const app = createApp(App)
const pinia = createPinia()
pinia.use(piniaPluginPersistedstate)

app.use(pinia)
app.use(router)
app.mount("#app")
app.use(ElementPlus, { locale: zhCn })
