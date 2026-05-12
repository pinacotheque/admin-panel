<template>
  <div class="login-container">
    <div class="card">
      <img src="../assets/logo.png" class="logo" />
      <div class="field-container">
        <h2>Please sign in</h2>
        <div class="input-group">
          <BaseInput
            v-model="email"
            placeholder="Email"
            :error="errors.email"
            @input="errors.email = ''"
          />
          <BaseInput
            v-model="password"
            type="password"
            placeholder="Password"
            :error="errors.password"
            @input="errors.password = ''"
          />
        </div>
        <p v-if="loginError" class="general-error">{{ loginError }}</p>
        <button @click="handleLogin" class="btn-sign-in">
          {{ "Sign in" }}
        </button>
      </div>
    </div>
  </div>
</template>
<script setup>
import { ref } from "vue";
import { useAuthStore } from "../store/auth";
import { useRouter } from "vue-router";
import BaseInput from "../components/BaseInput.vue";
import { auth as firebaseAuth } from "../plugins/firebase";
import { signInWithEmailAndPassword } from "firebase/auth";

const email = ref("");
const password = ref("");
const loginError = ref("");

const errors = ref({
  email: "",
  password: "",
});

const authStore = useAuthStore();
const router = useRouter();

const handleLogin = async () => {
  errors.value.email = !email.value ? "Email is required" : "";
  errors.value.password = !password.value ? "Password is required" : "";
  if (errors.value.email || errors.value.password) return;

  loginError.value = "";
  try {
    const userCredential = await signInWithEmailAndPassword(
      firebaseAuth,
      email.value,
      password.value
    );
    authStore.setUser(userCredential.user);
    router.push("/");
  } catch (error) {
    loginError.value = "Invalid email or password";
  }
};
</script>

<style scoped>
.login-container {
  width: 100%;
  height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
}
h2 {
  color: #30294a;
  font-family: "montserrat", sans-serif;
  margin-bottom: 20px;
}
.card {
  width: 300px;
  padding: 30px;
  border-radius: 16px;
  text-align: center;
}

.logo {
  width: 80px;
  margin-bottom: 20px;
}

.general-error {
  color: red;
  font-size: 14px;
  margin-bottom: 10px;
}

.btn-sign-in {
  width: 100%;
  margin-top: 10px;
  display: block;
  padding: 10px;
  background: linear-gradient(135deg, #9a4dff 0%, #823ee1 100%);
  color: #ffffff;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  cursor: pointer;
}

.card :deep(input) {
  width: 100%;
  box-sizing: border-box;
}
</style>