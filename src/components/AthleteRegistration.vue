<template>
  <v-card class="glass-card pa-8 rounded-xl elevation-12">
    <div class="text-center mb-8">
      <v-icon color="primary" size="48" class="mb-2">mdi-account-details</v-icon>
      <h3 class="text-h4 font-weight-black text-white">DADOS DO ATLETA</h3>
      <p class="text-grey-lighten-1">Preencha as informações conforme o documento oficial</p>
    </div>

    <v-form ref="form" v-model="valid" @submit.prevent="submitForm">
      <v-row>
        <!-- Photo Upload -->
        <v-col cols="12" class="text-center mb-8">
          <div class="photo-upload-container">
            <v-avatar size="160" color="secondary" class="elevation-10 photo-avatar mb-4">
              <v-img v-if="photoPreview" :src="photoPreview" cover />
              <v-icon v-else size="64" color="primary">mdi-camera-plus-outline</v-icon>
            </v-avatar>
            <v-file-input
              v-model="photo"
              label="Clique para enviar foto"
              prepend-icon="mdi-camera"
              accept="image/*"
              :rules="[v => !!v || 'A foto é obrigatória']"
              @update:model-value="onPhotoChange"
              variant="solo"
              density="compact"
              hide-details
              class="photo-input mx-auto"
              rounded="pill"
              bg-color="primary"
              color="secondary"
            />
          </div>
        </v-col>

        <!-- Personal Info -->
        <v-col cols="12" md="6">
          <v-text-field
            v-model="athlete.name"
            label="Nome Completo"
            placeholder="João da Silva"
            variant="outlined"
            base-color="primary"
            color="primary"
            :rules="[v => !!v || 'Nome é obrigatório']"
            rounded="lg"
          />
        </v-col>

        <v-col cols="12" md="6">
          <v-text-field
            v-model="athlete.cpf"
            label="CPF"
            placeholder="000.000.000-00"
            variant="outlined"
            base-color="primary"
            color="primary"
            :rules="[v => !!v || 'CPF é obrigatório']"
            rounded="lg"
          />
        </v-col>

        <v-col cols="12" md="6">
          <v-text-field
            v-model="athlete.rg"
            label="Identidade (RG)"
            variant="outlined"
            base-color="primary"
            color="primary"
            :rules="[v => !!v || 'Identidade é obrigatória']"
            rounded="lg"
          />
        </v-col>

        <v-col cols="12" md="6">
          <v-text-field
            v-model="athlete.birthDate"
            label="Data de Nascimento"
            type="date"
            variant="outlined"
            base-color="primary"
            color="primary"
            :rules="[v => !!v || 'Data de nascimento é obrigatória']"
            rounded="lg"
          />
        </v-col>

        <v-col cols="12" md="6">
          <v-text-field
            v-model="athlete.height"
            label="Altura"
            type="number"
            suffix="cm"
            variant="outlined"
            base-color="primary"
            color="primary"
            rounded="lg"
          />
        </v-col>

        <v-col cols="12" md="6">
          <v-text-field
            v-model="athlete.weight"
            label="Peso"
            type="number"
            suffix="kg"
            variant="outlined"
            base-color="primary"
            color="primary"
            rounded="lg"
          />
        </v-col>

        <v-col cols="12" class="mt-4">
          <v-btn
            type="submit"
            color="primary"
            block
            size="x-large"
            rounded="pill"
            :loading="loading"
            class="font-weight-black elevation-8 scale-hover"
          >
            FINALIZAR CADASTRO
          </v-btn>
        </v-col>
      </v-row>
    </v-form>

    <v-snackbar v-model="snackbar" :color="snackbarColor" rounded="pill" elevation="24">
      <div class="text-center w-100 font-weight-bold">{{ snackbarText }}</div>
    </v-snackbar>
  </v-card>
</template>


<script lang="ts" setup>
import { ref, reactive } from 'vue'
import { db, storage } from '@/plugins/firebase'
import { collection, addDoc } from 'firebase/firestore'
import { ref as storageRef, uploadBytes, getDownloadURL } from 'firebase/storage'

const emit = defineEmits(['success'])

const valid = ref(false)
const loading = ref(false)
const photo = ref<File[] | null>(null)
const photoPreview = ref<string | null>(null)

const athlete = reactive({
  name: '',
  cpf: '',
  rg: '',
  birthDate: '',
  height: '',
  weight: '',
})

const snackbar = ref(false)
const snackbarText = ref('')
const snackbarColor = ref('success')

const onPhotoChange = (file: File | File[]) => {
  const selectedFile = Array.isArray(file) ? file[0] : file
  if (selectedFile) {
    const reader = new FileReader()
    reader.onload = (e) => {
      photoPreview.value = e.target?.result as string
    }
    reader.readAsDataURL(selectedFile)
  } else {
    photoPreview.value = null
  }
}

const submitForm = async () => {
  if (!athlete.name || !athlete.cpf || !photo.value) {
    snackbarText.value = 'Por favor, preencha todos os campos e envie a foto.'
    snackbarColor.value = 'warning'
    snackbar.value = true
    return
  }
  
  loading.value = true
  try {
    let photoUrl = ''
    
    // Upload photo if exists
    if (photo.value) {
      const file = Array.isArray(photo.value) ? photo.value[0] : photo.value
      if (file) {
        const fileRef = storageRef(storage, `athletes/${Date.now()}_${file.name}`)
        const uploadResult = await uploadBytes(fileRef, file)
        photoUrl = await getDownloadURL(uploadResult.ref)
        console.log("Foto submetida com sucesso. URL:", photoUrl)
      }
    }

    // Save to Firestore
    await addDoc(collection(db, 'athletes'), {
      ...athlete,
      photoUrl,
      createdAt: new Date()
    })
    
    snackbarText.value = 'Ficha cadastrada com sucesso!'
    snackbarColor.value = 'success'
    snackbar.value = true
    
    setTimeout(() => {
      emit('success')
    }, 1500)
  } catch (error) {
    console.error('Error saving athlete:', error)
    snackbarText.value = 'Erro ao salvar ficha. Verifique a configuração do Firebase.'
    snackbarColor.value = 'error'
    snackbar.value = true
  } finally {
    loading.value = false
  }
}
</script>

<style scoped lang="scss">
.glass-card {
  background: rgba(27, 38, 59, 0.4) !important;
  backdrop-filter: blur(15px);
  border: 1px solid rgba(255, 215, 0, 0.2) !important;
}

.photo-avatar {
  border: 4px solid var(--v-theme-primary);
  transition: transform 0.3s ease;
  &:hover {
    transform: scale(1.02);
  }
}

.photo-input {
  max-width: 240px;
  :deep(.v-field__input) {
    font-weight: 700;
  }
}

.scale-hover {
  transition: all 0.3s ease;
  &:hover {
    transform: scale(1.02);
    box-shadow: 0 0 20px rgba(255, 215, 0, 0.4) !important;
  }
}

:deep(.v-label) {
  font-weight: 600;
  color: rgba(255, 255, 255, 0.7) !important;
}

:deep(.v-field) {
  background: rgba(13, 27, 42, 0.5) !important;
}
</style>
