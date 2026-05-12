import { createRouter, createWebHistory } from 'vue-router'
import { onAuthStateChanged } from 'firebase/auth'
import { auth } from '../plugins/firebase'
import Login from '../pages/Login.vue'
import Dashboard from '../pages/Dashboard.vue'

const routes = [
    { path: "/login", name: "Login", component: Login },
    { path: "/", name: "Dashboard", component: Dashboard, meta: { requiresAuth: true } },
]

const router = createRouter({
    history: createWebHistory(),
    routes,
})

const authReady = new Promise((resolve) => {
    const unsubscribe = onAuthStateChanged(auth, () => {
        unsubscribe()
        resolve()
    })
})

router.beforeEach(async (to, from, next) => {
    await authReady
    const user = auth.currentUser
    if (to.meta.requiresAuth && !user) {
        next({ name: 'Login' })
    } else if (to.name === 'Login' && user) {
        next({ name: 'Dashboard' })
    } else {
        next()
    }
})

export default router
