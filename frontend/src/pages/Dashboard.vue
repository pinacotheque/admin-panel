<template>
  <div class="dashboard">
    <NavigationBar />

    <table class="config-table">
      <thead>
        <tr>
          <th>Parameter Key</th>
          <th>Default Value</th>
          <th>Description</th>
          <th>Create Date</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="config in configs" :key="config?.id" class="config-row">
          <td data-label="Parameter Key:">
            {{ config?.parameterKey }}
          </td>
          <td data-label="Value:">
            {{ config?.value }}
          </td>
          <td
            data-label="Description:"
            class="td-description"
            :title="config?.description || ''"
          >
            {{ config?.description || "N/A" }}
          </td>
          <td data-label="Create Date:">
            {{ new Date(config.createdAt).toLocaleString() }}
          </td>
          <td class="actions">
            <div class="action-buttons">
              <button class="btn-edit" @click="openEditModal(config)">
                Edit
              </button>
              <button class="btn-delete" @click="deleteConfig(config.id)">
                Delete
              </button>
            </div>
          </td>
        </tr>

        <tr class="add-config">
          <td>
            <BaseInput
              v-model="newConfig.parameterKey"
              placeholder="New Parameter"
              :error="errors.parameterKey"
              @input="errors.parameterKey = ''"
            />
          </td>
          <td>
            <BaseInput
              v-model="newConfig.value"
              placeholder="Value"
              :error="errors.value"
              @input="errors.value = ''"
            />
          </td>
          <td>
            <BaseInput
              v-model="newConfig.description"
              placeholder="New Description"
            />
          </td>
          <td></td>
          <td class="actions">
            <button class="btn-add" @click="addConfig">ADD</button>
          </td>
        </tr>
      </tbody>
    </table>

    <EditConfigModal
      :is-open="isModalOpen"
      :config-data="selectedConfig"
      :error-message="modalError"
      @close="
        isModalOpen = false;
        modalError = '';
      "
      @save="saveConfigChanges"
    />
  </div>
</template>

<script setup>
import NavigationBar from "../components/NavigationBar.vue";
import BaseInput from "../components/BaseInput.vue";
import EditConfigModal from "../components/EditConfigModal.vue";
import { configApi } from "../api/configServices";
import { ref, onMounted } from "vue";

const configs = ref([]);
const isModalOpen = ref(false);
const selectedConfig = ref({});
const modalError = ref("");
const newConfig = ref({ parameterKey: "", value: "", description: "" });
const errors = ref({ parameterKey: "", value: "" });

const openEditModal = (config) => {
  selectedConfig.value = { ...config };
  modalError.value = "";
  isModalOpen.value = true;
};

const saveConfigChanges = async (updatedData) => {
  try {
    const response = await configApi.updateConfig(
      updatedData.id,
      {
        parameterKey: updatedData.parameterKey,
        value: updatedData.value,
        description: updatedData.description,
        countryAudience: updatedData.countryAudience || [],
      },
      updatedData.updatedAt
    );

    const index = configs.value.findIndex((c) => c.id === updatedData.id);
    if (index !== -1) {
      configs.value[index] = { ...configs.value[index], ...response.data };
    }

    isModalOpen.value = false;
  } catch (error) {
    if (error.response?.status === 409) {
      modalError.value = "New changes have made. Please reload your page.";
    } else {
      console.error("Update failed", error);
    }
  }
};

const getConfigs = async () => {
  try {
    const response = await configApi.getConfigs();
    configs.value = response.data;
  } catch (e) {
    console.error(e);
  }
};

const addConfig = async () => {
  const { isValid, errors: validationErrors } = validateFields(newConfig.value);
  errors.value = validationErrors;
  if (!isValid) return;

  try {
    const response = await configApi.createConfig(newConfig.value);
    configs.value.push(response.data);
    newConfig.value = { parameterKey: "", value: "", description: "" };
  } catch (e) {
    console.error(e);
  }
};

const deleteConfig = async (id) => {
  try {
    await configApi.deleteConfig(id);
    configs.value = configs.value.filter((c) => c.id !== id);
  } catch (e) {
    console.error(e);
  }
};

const validateFields = (config) => {
  const errors = { parameterKey: "", value: "" };
  let isValid = true;
  if (!config.parameterKey) {
    errors.parameterKey = "Required";
    isValid = false;
  }
  if (!config.value) {
    errors.value = "Required";
    isValid = false;
  }
  return { errors: errors, isValid };
};

onMounted(getConfigs);
</script>

<style>
table {
  width: 100%;
  border-collapse: collapse;
  margin: 30px 20px;
}

th,
td {
  text-align: left;
  width: 20%;
}

tbody tr {
  font-weight: 400;
}
thead th {
  color: #a0aec0;
  font-weight: 400;
}

tbody {
  color: white;
}

tbody tr td {
  padding: 10px 8px;
  font-size: 14px;
}

.td-description {
  max-width: 180px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.action-buttons {
  display: flex;
  gap: 8px;
  align-items: center;
}

.btn-edit {
  background-color: #2563eb;
  padding: 8px 12px;
  border: none;
  border-radius: 5px;
  cursor: pointer;
  transition: all 0.2s ease;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.btn-delete {
  background: linear-gradient(135deg, #ff4133 0%, #ff598b 100%);
  padding: 8px 12px;
  border: none;
  border-radius: 5px;
  cursor: pointer;
}
.btn-add {
  background: linear-gradient(135deg, #00f2fe 0%, #4facfe 100%);
  color: #ffffff;
  padding: 8px 24px;
  border: none;
  border-radius: 5px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

@media (max-width: 768px) {
  thead {
    display: none;
  }

  table,
  tbody,
  tr,
  td {
    margin: 0;
    display: block;
  }
  tbody {
    margin: 10px;
  }

  .config-row {
    margin-bottom: 20px;
    padding: 15px;
    border-radius: 12px;
  }
  tr {
    border: 1px solid white;
    border-radius: 10px;
    padding: 10px;
    margin-bottom: 20px;
  }

  td {
    border: none !important;
    padding: 8px 0 8px 140px !important;
    position: relative;
    text-align: left;
    width: fit-content;
  }

  td::before {
    content: attr(data-label);
    position: absolute;
    left: 0;
    width: 130px;
    font-weight: bold;
    color: #a0aec0;
  }
  .add-config td {
    padding: 0;
  }

  .actions {
    padding-left: 0 !important;
    display: flex;
    justify-content: center;
    gap: 15px;
    margin-top: 10px;
    justify-self: center;
  }
}
</style>