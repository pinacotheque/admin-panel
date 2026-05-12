<template>
  <div class="w-full space-y-1">
    <label v-if="label">
      {{ label }}
    </label>

    <div class="relative">
      <input
        :value="modelValue"
        :type="type || 'text'"
        @input="$emit('update:modelValue', $event.target.value)"
        :placeholder="placeholder"
      />
    </div>

    <p v-if="error" class="error-text">
      {{ error }}
    </p>
  </div>
</template>

<script setup>
defineProps({
  modelValue: [String, Number],
  label: String,
  placeholder: String,
  error: String,
  type: String,
});

defineEmits(["update:modelValue"]);
</script>

<style>
.error-text {
  color: red;
  font-size: 0.75rem;
}
input {
  font-family: "Montserrat", sans-serif;
  background: transparent;
  border: 1px solid rgb(64, 60, 77);
  padding: 6px 8px;
  border-radius: 4px;
}
</style>