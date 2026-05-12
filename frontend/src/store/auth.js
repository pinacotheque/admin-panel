import { defineStore } from 'pinia'
import { auth } from '../plugins/firebase'
import { signOut } from 'firebase/auth'

export const useAuthStore = defineStore('auth', {
    state: () => ({
        user: null,
    }),
    getters: {
        isAuthenticated: (state) => state.user !== null,
    },
    actions: {
        setUser(user) {
            this.user = user;
        },
        async logout() {
            this.user = null;
            await signOut(auth);
        },
    }
})