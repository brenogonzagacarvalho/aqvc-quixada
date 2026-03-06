<template>
  <v-container class="py-12">
    <!-- Login Section -->
    <v-row v-if="!isAuthenticated" justify="center" align="center" style="min-height: 60vh;">
      <v-col cols="12" sm="8" md="4">
        <v-card class="glass-card pa-8 rounded-xl text-center">
          <v-icon size="64" color="primary" class="mb-4">mdi-lock-outline</v-icon>
          <h2 class="text-h4 font-weight-black text-primary mb-6">ÁREA RESTRITA</h2>
          <v-text-field
            v-model="password"
            label="Senha de Acesso"
            type="password"
            bg-color="rgba(255,255,255,0.05)"
            color="primary"
            variant="outlined"
            @keyup.enter="login"
            class="mb-4"
          ></v-text-field>
          <v-btn
            color="primary"
            block
            size="large"
            rounded="pill"
            class="font-weight-black"
            @click="login"
            :loading="loading"
          >
            ENTRAR
          </v-btn>
          <v-alert v-if="error" type="error" variant="tonal" class="mt-4 text-caption">
            Senha incorreta.
          </v-alert>
        </v-card>
      </v-col>
    </v-row>

    <!-- Admin Dashboard -->
    <v-row v-else>
      <v-col cols="12">
        <v-tabs v-model="activeTab" color="primary" align-tabs="center" class="mb-8">
          <v-tab value="athletes" class="font-weight-bold">
            <v-icon start>mdi-account-group</v-icon> ATLETAS
          </v-tab>
          <v-tab value="partners" class="font-weight-bold">
            <v-icon start>mdi-handshake</v-icon> PARCERIAS
          </v-tab>
        </v-tabs>

        <v-window v-model="activeTab">
          <!-- Athletes List -->
          <v-window-item value="athletes">
            <v-card class="glass-card rounded-xl overflow-hidden">
              <v-toolbar color="transparent" class="px-4">
                <v-toolbar-title class="text-primary font-weight-black">
                  ATLETAS CADASTRADOS ({{ athletes.length }})
                </v-toolbar-title>
                <v-spacer></v-spacer>
                <v-btn icon @click="fetchAthletes" :loading="loading">
                  <v-icon>mdi-refresh</v-icon>
                </v-btn>
              </v-toolbar>

              <v-table class="bg-transparent text-white">
                <thead>
                  <tr class="text-primary">
                    <th class="text-left font-weight-bold">FOTO</th>
                    <th class="text-left font-weight-bold">NOME</th>
                    <th class="text-left font-weight-bold">CPF</th>
                    <th class="text-left font-weight-bold">IDADE</th>
                    <th class="text-left font-weight-bold">AÇÕES</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="athlete in athletes" :key="athlete.id" class="athlete-row">
                    <td>
                      <v-avatar size="45" class="border">
                        <v-img :src="athlete.photoUrl || '/placeholder-avatar.png'" cover />
                      </v-avatar>
                    </td>
                    <td>{{ athlete.name }}</td>
                    <td>{{ athlete.cpf }}</td>
                    <td>{{ calculateAge(athlete.birthDate) }} anos</td>
                    <td>
                      <v-btn icon size="small" variant="text" color="primary" @click="viewDetails(athlete)">
                        <v-icon>mdi-eye</v-icon>
                      </v-btn>
                    </td>
                  </tr>
                </tbody>
              </v-table>
              <div v-if="athletes.length === 0" class="pa-12 text-center text-grey">
                Nenhum atleta cadastrado ainda.
              </div>
            </v-card>
          </v-window-item>

          <!-- Partnerships Manager -->
          <v-window-item value="partners">
            <v-row>
              <v-col cols="12" md="4">
                <v-card class="glass-card pa-6 rounded-xl mb-6">
                  <h3 class="text-h5 font-weight-black text-primary mb-4">NOVA PARCERIA</h3>
                  <v-text-field v-model="newPartner.name" label="Nome da Empresa" variant="outlined" class="mb-2"></v-text-field>
                  <v-text-field v-model="newPartner.siteUrl" label="Link do Site (Opcional)" variant="outlined" class="mb-2"></v-text-field>
                  
                  <div class="mb-4">
                    <p class="text-caption text-grey mb-2">Logo do Parceiro</p>
                    <v-file-input
                      label="Upload Logo"
                      prepend-icon="mdi-camera"
                      variant="outlined"
                      accept="image/*"
                      @change="onLogoChange"
                      v-model="logoFile"
                    ></v-file-input>
                    <v-img v-if="logoPreview" :src="logoPreview" max-height="100" class="mt-2 rounded-lg border-primary"></v-img>
                  </div>

                  <v-btn
                    color="primary"
                    block
                    rounded="pill"
                    class="font-weight-black"
                    @click="addPartner"
                    :loading="loading"
                  >
                    CADASTRAR PARCEIRO
                  </v-btn>
                </v-card>
              </v-col>

              <v-col cols="12" md="8">
                <v-card class="glass-card rounded-xl">
                  <v-toolbar color="transparent" class="px-4">
                    <v-toolbar-title class="text-primary font-weight-black">PARCEIROS ATIVOS</v-toolbar-title>
                  </v-toolbar>
                  <v-list class="bg-transparent pa-4">
                    <v-row>
                      <v-col v-for="partner in partners" :key="partner.id" cols="12" sm="6" lg="4">
                        <v-card border color="transparent" class="pa-4 text-center partner-item">
                          <v-img :src="partner.logoUrl" height="80" contain class="mb-3"></v-img>
                          <div class="text-subtitle-1 font-weight-bold text-white">{{ partner.name }}</div>
                          <v-btn
                            icon="mdi-delete"
                            size="x-small"
                            color="error"
                            variant="tonal"
                            class="mt-2"
                            @click="deletePartner(partner)"
                          ></v-btn>
                        </v-card>
                      </v-col>
                    </v-row>
                  </v-list>
                  <div v-if="partners.length === 0" class="pa-12 text-center text-grey">
                    Nenhum parceiro cadastrado.
                  </div>
                </v-card>
              </v-col>
            </v-row>
          </v-window-item>
        </v-window>
      </v-col>
    </v-row>

    <!-- Details Dialog -->
    <v-dialog v-model="detailsDialog" max-width="500">
      <v-card v-if="selectedAthlete" class="glass-card rounded-xl border-primary overflow-hidden">
        <v-toolbar color="secondary" border="primary" density="compact">
          <v-toolbar-title class="text-button font-weight-black text-primary">DETALHES DO ATLETA</v-toolbar-title>
          <v-spacer></v-spacer>
          <v-btn icon="mdi-close" variant="text" color="primary" @click="detailsDialog = false"></v-btn>
        </v-toolbar>

        <div class="pa-8">
          <div class="text-center mb-6">
            <v-avatar size="140" class="elevation-10 photo-avatar-border mb-4 mx-auto" style="display: block;">
              <v-img 
                :src="selectedAthlete.photoUrl" 
                cover 
                class="bg-secondary"
              >
                <template v-slot:placeholder>
                  <v-row class="fill-height ma-0" align="center" justify="center">
                    <v-icon size="64" color="primary">mdi-account</v-icon>
                  </v-row>
                </template>
              </v-img>
            </v-avatar>
            <h2 class="text-h4 font-weight-black text-primary">{{ selectedAthlete.name }}</h2>
            <v-chip color="primary" variant="tonal" size="small" class="mt-2 font-weight-bold">ATLETA AQVC</v-chip>
          </div>
          
          <v-divider class="mb-8 opacity-20"></v-divider>

          <v-row dense class="px-4">
            <v-col cols="12" sm="6" class="text-center text-sm-left mb-4 mb-sm-0">
              <div class="mb-4">
                <div class="text-primary text-caption font-weight-bold text-uppercase">CPF</div>
                <div class="text-white text-h6 font-weight-medium">{{ selectedAthlete.cpf }}</div>
              </div>
              <div class="mb-4">
                <div class="text-primary text-caption font-weight-bold text-uppercase">RG</div>
                <div class="text-white text-h6 font-weight-medium">{{ selectedAthlete.rg }}</div>
              </div>
              <div>
                <div class="text-primary text-caption font-weight-bold text-uppercase">Nascimento</div>
                <div class="text-white text-h6 font-weight-medium">{{ selectedAthlete.birthDate }}</div>
              </div>
            </v-col>
            <v-col cols="12" sm="6" class="text-center text-sm-left">
              <div class="mb-4">
                <div class="text-primary text-caption font-weight-bold text-uppercase">Altura</div>
                <div class="text-white text-h6 font-weight-medium">{{ selectedAthlete.height }} cm</div>
              </div>
              <div class="mb-4">
                <div class="text-primary text-caption font-weight-bold text-uppercase">Peso</div>
                <div class="text-white text-h6 font-weight-medium">{{ selectedAthlete.peso || selectedAthlete.weight }} kg</div>
              </div>
              <div>
                <div class="text-primary text-caption font-weight-bold text-uppercase">Cadastro</div>
                <div class="text-white text-h6 font-weight-medium">
                  {{ formatCreatedAt(selectedAthlete.createdAt) }}
                </div>
              </div>
            </v-col>
          </v-row>

          <v-btn block color="primary" variant="elevated" size="large" class="mt-10 rounded-pill font-weight-black" @click="detailsDialog = false">FECHAR</v-btn>
        </div>
      </v-card>
    </v-dialog>
  </v-container>
</template>

<script setup>
import { ref, onMounted, reactive } from 'vue'
import { db, storage } from '@/plugins/firebase'
import { collection, query, orderBy, getDocs, addDoc, deleteDoc, doc, Timestamp } from 'firebase/firestore'
import { ref as storageRef, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage'

const isAuthenticated = ref(false)
const password = ref('')
const loading = ref(false)
const error = ref(false)
const activeTab = ref('athletes')

const athletes = ref([])
const partners = ref([])
const detailsDialog = ref(false)
const selectedAthlete = ref(null)

const newPartner = reactive({
  name: '',
  siteUrl: ''
})
const logoFile = ref(null)
const logoPreview = ref(null)

const login = () => {
  if (password.value === 'aqvc2026') { // Senha padrão solicitada/definida no plano
    isAuthenticated.value = true
    fetchAthletes()
    fetchPartners()
  } else {
    error.value = true
    setTimeout(() => error.value = false, 3000)
  }
}

const fetchAthletes = async () => {
  loading.value = true
  try {
    const q = query(collection(db, 'athletes'), orderBy('createdAt', 'desc'))
    const querySnapshot = await getDocs(q)
    athletes.value = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
  } catch (err) {
    console.error("Error fetching athletes:", err)
  } finally {
    loading.value = false
  }
}

const fetchPartners = async () => {
  try {
    const q = query(collection(db, 'partners'))
    const querySnapshot = await getDocs(q)
    partners.value = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
  } catch (err) {
    console.error("Error fetching partners:", err)
  }
}

const onLogoChange = (e) => {
  const file = e.target.files[0]
  if (file) {
    logoPreview.value = URL.createObjectURL(file)
  }
}

const addPartner = async () => {
  if (!newPartner.name || !logoFile.value) return
  
  loading.value = true
  try {
    // 1. Upload Logo
    const file = logoFile.value[0]
    const logoSref = storageRef(storage, `partners/${Date.now()}_${file.name}`)
    const uploadResult = await uploadBytes(logoSref, file)
    const logoUrl = await getDownloadURL(uploadResult.ref)

    // 2. Save to Firestore
    await addDoc(collection(db, 'partners'), {
      ...newPartner,
      logoUrl,
      createdAt: Timestamp.now()
    })

    // Reset Form
    newPartner.name = ''
    newPartner.siteUrl = ''
    logoFile.value = null
    logoPreview.value = null
    fetchPartners()
  } catch (err) {
    console.error("Error adding partner:", err)
  } finally {
    loading.value = false
  }
}

const deletePartner = async (partner) => {
  if (confirm(`Excluir parceria com ${partner.name}?`)) {
    try {
      await deleteDoc(doc(db, 'partners', partner.id))
      // Opcional: deletar arquivo do storage se tiver a ref
      fetchPartners()
    } catch (err) {
      console.error("Error deleting partner:", err)
    }
  }
}

const formatCreatedAt = (createdAt) => {
  if (!createdAt) return '?'
  if (typeof createdAt === 'string') {
    return new Date(createdAt).toLocaleDateString('pt-BR')
  }
  if (createdAt.toDate) {
    return createdAt.toDate().toLocaleDateString('pt-BR')
  }
  return '?'
}

const calculateAge = (birthDate) => {
  if (!birthDate) return '?'
  const birth = new Date(birthDate)
  const today = new Date()
  let age = today.getFullYear() - birth.getFullYear()
  const m = today.getMonth() - birth.getMonth()
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
    age--
  }
  return age
}

const viewDetails = (athlete) => {
  console.log("Visualizando detalhes do atleta:", athlete);
  console.log("URL da foto:", athlete.photoUrl);
  selectedAthlete.value = athlete
  detailsDialog.value = true
}
</script>

<style scoped lang="scss">
.glass-card {
  background: rgba(27, 38, 59, 0.4) !important;
  backdrop-filter: blur(15px);
  border: 1px solid rgba(255, 215, 0, 0.2) !important;
}

.athlete-row {
  transition: background 0.3s ease;
  &:hover {
    background: rgba(255, 215, 0, 0.05);
  }
}

.partner-item {
  transition: transform 0.3s ease;
  &:hover {
    transform: translateY(-5px);
    background: rgba(255, 215, 0, 0.05) !important;
  }
}

.border-primary {
  border: 1px solid #FFD700 !important;
}

.photo-avatar-border {
  border: 3px solid #FFD700;
  box-shadow: 0 0 15px rgba(255, 215, 0, 0.3);
}

.opacity-100 {
  opacity: 1 !important;
}
</style>
