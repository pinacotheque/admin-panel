import { createApp } from 'vue'
import './style.css'
import App from './App.vue'
import router from './router'
import { createPinia } from 'pinia'
import { onAuthStateChanged } from 'firebase/auth'
import { auth } from './plugins/firebase'
import { useAuthStore } from './store/auth'

const pinia = createPinia()
const app = createApp(App)
app.use(pinia).use(router)

onAuthStateChanged(auth, (user) => {
    useAuthStore().setUser(user)
})

app.mount('#app')