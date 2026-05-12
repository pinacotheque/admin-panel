<template>
  <div v-if="isOpen" class="modal-overlay" @click.self="$emit('close')">
    <div class="modal-content">
      <div class="modal-header">
        <h2>Edit Configuration</h2>
        <button class="close-btn" @click="$emit('close')">X</button>
      </div>

      <div class="modal-body">
        <div class="form-group">
          <label>Parameter Key</label>
          <BaseInput
            v-model="localData.parameterKey"
            :error="errors.parameterKey"
            @input="errors.parameterKey = ''"
          />
        </div>

        <div class="form-group">
          <label>Default Value</label>
          <BaseInput
            v-model="localData.value"
            :error="errors.value"
            @input="errors.value = ''"
          />
        </div>

        <div class="form-group">
          <label>Description</label>
          <BaseInput
            v-model="localData.description"
            placeholder="Description (optional)"
          />
        </div>

        <div class="audiences-section">
          <div class="audiences-header">
            <span>Country Audiences</span>
            <button
              class="btn-ai-suggest"
              :disabled="aiLoading || !localData.value"
              @click="fetchAiSuggestions"
            >
              <span v-if="aiLoading" class="ai-spinner"></span>
              <span v-else>✦ AI Suggestion</span>
            </button>
          </div>

          <div v-if="aiError" class="ai-error">{{ aiError }}</div>

          <div v-if="aiSuggestions.length > 0" class="ai-suggestions-panel">
            <div class="ai-suggestions-title">AI-generated suggestions</div>
            <div
              v-for="(suggestion, i) in aiSuggestions"
              :key="suggestion.countryCode"
              class="suggestion-row"
            >
              <input
                type="checkbox"
                :id="`sug-${i}`"
                v-model="suggestion.selected"
                class="suggestion-checkbox"
              />
              <label :for="`sug-${i}`" class="suggestion-code">
                {{ suggestion.countryCode }}
              </label>
              <BaseInput
                v-model="suggestion.value"
                class="suggestion-value-input"
                type="text"
              />
              <span class="suggestion-reasoning" :title="suggestion.reasoning">
                {{ suggestion.reasoning }}
              </span>
            </div>
            <div class="ai-suggestions-actions">
              <button
                class="btn-apply-suggestions"
                :disabled="!aiSuggestions.find((s) => s.selected)"
                @click="applySelectedSuggestions"
              >
                Apply Selected
              </button>
              <button
                class="btn-dismiss-suggestions"
                @click="aiSuggestions = []"
              >
                Dismiss
              </button>
            </div>
          </div>

          <div
            v-if="localData.countryAudience && localData.countryAudience.length"
            class="audiences-list"
          >
            <div
              v-for="(audience, index) in localData.countryAudience"
              :key="index"
              class="audience-row"
            >
              <span class="audience-code">{{ audience.countryCode }}</span>
              <span class="audience-value">{{ audience.value }}</span>
              <button
                class="btn-remove-audience"
                @click="removeaudience(index)"
              >
                x
              </button>
            </div>
          </div>
          <p v-else>No country audiences are added yet</p>

          <div class="add-audience-row">
            <div class="audience-input">
              <select
                v-model="newaudience.countryCode"
                class="country-select"
                :class="{ 'select-error': audienceErrors.countryCode }"
                @change="audienceErrors.countryCode = ''"
              >
                <option value="" disabled>Country</option>
                <option v-for="c in countries" :key="c" :value="c">
                  {{ c }}
                </option>
              </select>
              <span
                v-if="audienceErrors.countryCode"
                class="select-error-msg"
                >{{ audienceErrors.countryCode }}</span
              >
            </div>
            <div class="audience-input-val">
              <BaseInput
                v-model="newaudience.value"
                placeholder="Enter value"
                :error="audienceErrors.value"
                @input="audienceErrors.value = ''"
              />
            </div>
            <button class="btn-add-audience" @click="addaudience">Add</button>
          </div>
        </div>
      </div>
      <div v-if="errorMessage" class="conflict-error">{{ errorMessage }}</div>
      <div class="modal-footer">
        <button class="btn-cancel" @click="$emit('close')">Cancel</button>
        <button class="btn-save" @click="handleSave">Save Changes</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from "vue";
import BaseInput from "./BaseInput.vue";
import { configApi } from "../api/configServices";

const countries = ["TR", "DE", "FR", "GB", "IT", "ES", "NL"];

const props = defineProps({
  isOpen: Boolean,
  configData: Object,
  errorMessage: String,
});

const emit = defineEmits(["close", "save"]);

const localData = ref({
  ...props.configData,
  countryAudience: [...(props.configData?.countryAudience || [])],
});

const errors = ref({ parameterKey: "", value: "" });
const newaudience = ref({ countryCode: "", value: "" });
const audienceErrors = ref({ countryCode: "", value: "" });
const aiLoading = ref(false);
const aiError = ref("");
const aiSuggestions = ref([]);
const initialDataString = ref(
  JSON.stringify({
    ...props.configData,
    countryAudience: [...(props.configData?.countryAudience || [])],
  })
);

const prepareLocalData = (data) => {
  const cleanData = {
    ...data,
    countryAudience: [...(data?.countryAudience || [])],
  };
  localData.value = cleanData;
  initialDataString.value = JSON.stringify(cleanData);
};

watch(
  () => props.configData,
  (newData) => {
    prepareLocalData(newData);
    errors.value = { parameterKey: "", value: "" };
    newaudience.value = { countryCode: "", value: "" };
    audienceErrors.value = { countryCode: "", value: "" };
    aiSuggestions.value = [];
    aiError.value = "";
  },
  { deep: true }
);

const fetchAiSuggestions = async () => {
  aiError.value = "";
  aiSuggestions.value = [];
  aiLoading.value = true;

  try {
    const response = await configApi.suggestCountryValues({
      parameterKey: localData.value.parameterKey,
      defaultValue: localData.value.value,
      description: localData.value.description,
      existingAudiences: localData.value.countryAudience || [],
    });

    const suggestions = response.data.suggestions || [];

    if (suggestions.length === 0) {
      aiError.value = "All supported countries already have values";
      return;
    }

    aiSuggestions.value = suggestions.map((s) => ({ ...s, selected: true }));
  } catch (err) {
    const message = err.response?.data?.error;
    aiError.value = message || "Failed to get AI suggestions. Please try again";
  } finally {
    aiLoading.value = false;
  }
};

const applySelectedSuggestions = () => {
  const selected = aiSuggestions.value.filter((s) => s.selected);
  for (const suggestion of selected) {
    const alreadyExists = localData.value.countryAudience.find(
      (a) => a.countryCode === suggestion.countryCode
    );
    if (!alreadyExists && suggestion.value.trim()) {
      localData.value.countryAudience.push({
        countryCode: suggestion.countryCode,
        value: suggestion.value.trim(),
      });
    }
  }
  aiSuggestions.value = [];
};

const addaudience = () => {
  audienceErrors.value = { countryCode: "", value: "" };
  const code = newaudience.value.countryCode.trim().toUpperCase();
  const val = newaudience.value.value.trim();
  let valid = true;

  if (!code) {
    audienceErrors.value.countryCode = "Required";
    valid = false;
  } else if (
    localData.value.countryAudience.find((o) => o.countryCode === code)
  ) {
    audienceErrors.value.countryCode = "Already exists";
    valid = false;
  }
  if (!val) {
    audienceErrors.value.value = "Required";
    valid = false;
  }

  if (valid) {
    localData.value.countryAudience.push({ countryCode: code, value: val });
    newaudience.value = { countryCode: "", value: "" };
  }
};

const removeaudience = (index) => {
  localData.value.countryAudience.splice(index, 1);
};

const handleSave = () => {
  let isValid = true;
  errors.value = { parameterKey: "", value: "" };
  const currentDataString = JSON.stringify(localData.value);

  if (currentDataString === initialDataString.value) {
    emit("close");
    return;
  }

  if (!localData.value.parameterKey?.trim()) {
    errors.value.parameterKey = "Required";
    isValid = false;
  }
  if (!localData.value.value?.trim()) {
    errors.value.value = "Required";
    isValid = false;
  }

  if (isValid) {
    emit("save", localData.value);
  }
};
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}
.modal-content {
  background: #1e222d;
  width: 90%;
  max-width: 560px;
  border-radius: 16px;
  padding: 24px;
}
.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}
.form-group {
  margin-bottom: 15px;
  display: flex;
  flex-direction: column;
}
.form-group label {
  margin-bottom: 5px;
  font-size: 14px;
}
input,
textarea {
  color: white;
  padding: 10px;
  border-radius: 8px;
}
.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 20px;
}
.btn-save {
  background: green;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 8px;
  cursor: pointer;
}
.btn-cancel {
  background: transparent;
  border: none;
  cursor: pointer;
}
.btn-add-audience {
  background: #2d3748;
  color: white;
  border: none;
  padding: 8px;
  border-radius: 6px;
  cursor: disabled;
}
.close-btn {
  background: transparent;
  border: none;
  cursor: pointer;
}

.audiences-section {
  margin-top: 24px;
}
.audiences-header {
  text-align: left;
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  gap: 2px;
  margin-bottom: 12px;
}

.btn-ai-suggest {
  display: flex;
  align-items: center;
  background: #5b4fcf;
  color: #e0d9ff;
  border: none;
  padding: 6px 14px;
  border-radius: 8px;
  cursor: pointer;
}
.btn-ai-suggest:hover:not(:disabled) {
  opacity: 0.85;
}
.btn-ai-suggest:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.ai-spinner {
  display: inline-block;
  width: 13px;
  height: 13px;
  border: 2px solid grey;
  border-top-color: #fff;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.ai-error {
  color: red;
  font-size: 13px;
  margin-bottom: 10px;
}

.ai-suggestions-panel {
  padding: 14px;
  margin-bottom: 14px;
}
.ai-suggestions-title {
  font-size: 1rem;
  color: #a0aec0;
  margin-bottom: 10px;
}
.suggestion-row {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 8px;
}
.suggestion-checkbox {
  cursor: pointer;
  accent-color: #5b4fcf;
  width: 15px;
  height: 15px;
  flex-shrink: 0;
}
.suggestion-code {
  font-size: 13px;
  font-weight: 600;
  color: rgb(71, 154, 255);
  min-width: 36px;
  cursor: pointer;
}

.suggestion-reasoning {
  font-size: 12px;
  flex: 1;
  overflow: hidden;
  white-space: nowrap;
}
.ai-suggestions-actions {
  display: flex;
  gap: 8px;
  margin-top: 12px;
}
.btn-apply-suggestions {
  background: #5b4fcf;
  color: white;
  border: none;
  padding: 7px 16px;
  border-radius: 7px;
  font-size: 13px;
  cursor: pointer;
}
.btn-apply-suggestions:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}
.btn-dismiss-suggestions {
  background: transparent;
  color: #a0aec0;
  border: 1px solid #4a5568;
  padding: 7px 14px;
  border-radius: 5px;
  font-size: 13px;
  cursor: pointer;
}
.audiences-label {
  color: #a0aec0;
  font-size: 14px;
}
.audiences-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-bottom: 12px;
}
.audience-row {
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 8px 12px;
}
.audience-code {
  font-size: 13px;
  font-weight: 600;
  color: rgb(71, 154, 255);
  min-width: 40px;
  border: 1px solid white;
  border-radius: 8px;
}
.audience-value {
  flex: 1;
  font-size: 13px;
}
.btn-remove-audience {
  background: transparent;
  color: red;
  border: none;
  font-size: 18px;
  line-height: 1;
  cursor: pointer;
  padding: 0 4px;
}

.add-audience-row {
  display: flex;
  gap: 8px;
  align-items: flex-start;
}
.audience-input {
  width: 180px;
  flex-shrink: 0;
}
.country-select {
  width: 100%;
  color: white;
  padding: 10px;
  cursor: pointer;
  border-radius: 8px;
  background-position: right 10px center;
  padding-right: 28px;
}

.select-error-msg {
  color: red;
  font-size: 12px;
  margin-top: 4px;
  display: block;
}
.audience-input-val {
  flex: 1;
}
.btn-add-audience {
  padding: 10px 14px;
  border-radius: 8px;
  cursor: pointer;
  font-size: 13px;
}
.btn-add-audience:hover {
  background: #3d4a5c;
  color: white;
}
.conflict-error {
  color: red;
  font-size: 13px;
  margin-top: 10px;
}

@media (max-width: 768px) {
  .add-audience-row {
    display: inline-block;
  }
}
</style>