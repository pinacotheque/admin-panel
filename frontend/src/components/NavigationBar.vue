<template>
  <nav class="navbar">
    <div class="navbar-content">
      <div class="nav-left">
        <img src="../assets/logo.png" alt="Logo" class="nav-logo" />
      </div>
      <div class="nav-right">
        <div class="user-profile" @click="isMenuOpen = !isMenuOpen">
          <span class="user-icon">☺︎</span>
          <span class="chevron" :class="{ open: isMenuOpen }">▼</span>
          <div v-if="isMenuOpen" class="dropdown">
            <button @click="handleLogout">Logout</button>
          </div>
        </div>
      </div>
    </div>
  </nav>
</template>

<script setup>
import { ref } from "vue";
import { useRouter } from "vue-router";
import { useAuthStore } from "../store/auth";

const isMenuOpen = ref(false);
const router = useRouter();
const authStore = useAuthStore();

const handleLogout = async () => {
  await authStore.logout();
  router.push("/login");
};
</script>

<style scoped>
.navbar {
  height: 20px;
  display: flex;
  align-items: center;
  padding: 20px;
}

.navbar-content {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.nav-logo {
  height: 30px;
}

.user-profile {
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  color: white;
  position: relative;
  padding: 5px 10px;
}

.user-icon {
  font-size: 20px;
}

.chevron {
  font-size: 10px;
  transition: transform 0.3s;
}

.dropdown {
  position: absolute;
  top: 45px;
  right: 0;
  background: #252545;
  border-radius: 8px;
  padding: 10px;
  z-index: 100;
}

.dropdown button {
  background: transparent;
  border: none;
  color: #ff4d4f;
  cursor: pointer;
  width: 100%;
}
</style>