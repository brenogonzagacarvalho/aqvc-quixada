<template>
  <v-container class="py-12">
    <!-- Login Section -->
    <v-row v-if="!isAuthenticated" justify="center" align="center" style="min-height: 60vh;">
      <v-col cols="12" sm="8" md="4">
        <v-card class="glass-card pa-12 rounded-xl text-center shadow-2xl">
          <v-icon size="80" color="primary" class="mb-6">mdi-lock-outline</v-icon>
          <h2 class="text-h4 font-weight-black text-primary mb-8">ÁREA RESTRITA</h2>
          <v-text-field v-model="password" label="Senha de Acesso" type="password" bg-color="rgba(255,255,255,0.05)"
            color="primary" variant="outlined" @keyup.enter="login" class="mb-6" rounded="lg"></v-text-field>
          <v-btn color="primary" block size="x-large" rounded="pill" class="font-weight-black elevation-10" @click="login"
            :loading="loading">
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
          <v-tab value="generator" class="font-weight-bold">
            <v-icon start>mdi-file-document-plus</v-icon> GERADOR DE FICHAS
          </v-tab>
          <v-tab value="partners" class="font-weight-bold">
            <v-icon start>mdi-handshake</v-icon> PARCERIAS
          </v-tab>
        </v-tabs>

        <v-window v-model="activeTab">
          <!-- Athletes List -->
          <v-window-item value="athletes">
            <v-card class="glass-card rounded-xl overflow-hidden">
                <v-toolbar-title class="text-primary font-weight-black text-h5 ps-6">
                  ATLETAS CADASTRADOS ({{ athletes.length }})
                </v-toolbar-title>
                <v-spacer></v-spacer>
                <v-btn
                  variant="text"
                  color="primary"
                  class="font-weight-bold me-4"
                  prepend-icon="mdi-sort"
                  @click="toggleAgeSort"
                >
                  ORDERNAR POR IDADE: {{ ageSortOrder === 'asc' ? 'MENOR' : 'MAIOR' }}
                </v-btn>
                <v-btn icon @click="fetchAthletes" :loading="loading" class="me-2">
                  <v-icon>mdi-refresh</v-icon>
                </v-btn>
              

              <v-table class="bg-transparent text-white">
                <thead>
                  <tr class="text-primary bg-secondary-darken-1">
                    <th class="ps-8 py-6 font-weight-bold">FOTO</th>
                    <th class="text-left py-6 font-weight-bold">NOME</th>
                    <th class="text-left py-6 font-weight-bold">EQUIPE</th>
                    <th class="text-left py-6 font-weight-bold">CATEGORIA</th>
                    <th class="text-left py-6 font-weight-bold">CPF</th>
                    <th class="text-left py-6 font-weight-bold">IDADE</th>
                    <th class="text-left py-6 font-weight-bold">AÇÕES</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="athlete in athletes" :key="athlete.id" class="athlete-row">
                    <td>
                      <v-avatar size="45" class="border">
                        <v-img :src="athlete.photoUrl || '/placeholder-avatar.png'" cover />
                      </v-avatar>
                    </td>
                     <td class="text-capitalize">{{ athlete.name }}</td>
                    <td>{{ athlete.team || '-' }}</td>
                    <td>{{ athlete.category || '-' }}</td>
                    <td>{{ athlete.cpf }}</td>
                    <td>{{ calculateAge(athlete.birthDate) }} anos</td>
                    <td>
                      <div class="d-flex">
                        <v-btn icon size="small" variant="text" color="primary" @click="viewDetails(athlete)" title="Ver Detalhes">
                          <v-icon>mdi-eye</v-icon>
                        </v-btn>
                        <v-btn icon size="small" variant="text" color="blue" @click="openEditDialog(athlete)" title="Editar">
                          <v-icon>mdi-pencil</v-icon>
                        </v-btn>
                        <v-btn icon size="small" variant="text" color="error" @click="deleteAthlete(athlete)" title="Excluir">
                          <v-icon>mdi-delete</v-icon>
                        </v-btn>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </v-table>
              <div v-if="athletes.length === 0" class="pa-12 text-center text-grey">
                Nenhum atleta cadastrado ainda.
              </div>
            </v-card>
          </v-window-item>

          <!-- Form Generator -->
          <v-window-item value="generator">
            <v-row>
              <v-col cols="12" md="4">
                <v-card class="glass-card pa-6 rounded-xl mb-6">
                  <h3 class="text-h5 font-weight-black text-primary mb-4">MONTAR EQUIPE</h3>
                  <p class="text-grey-lighten-1 mb-6">Selecione os atletas na lista ao lado para gerar a ficha de inscrição oficial.</p>
                  
                  <v-text-field
                    v-model="generatorTeamName"
                    label="Nome da Equipe na Ficha"
                    variant="outlined"
                    class="mb-4"
                  ></v-text-field>

                  <v-text-field
                    v-model="generatorCategory"
                    label="Categoria na Ficha"
                    variant="outlined"
                    class="mb-6"
                  ></v-text-field>

                  <v-divider class="mb-6 opacity-20"></v-divider>

                  <div class="d-flex justify-space-between align-center mb-6">
                    <div class="text-white">
                      <div class="text-h6 font-weight-bold">{{ selectedAthletes.length }}</div>
                      <div class="text-caption text-grey">Atletas selecionados</div>
                    </div>
                    <v-btn
                      color="primary"
                      prepend-icon="mdi-printer"
                      class="font-weight-black"
                      rounded="pill"
                      size="large"
                      :disabled="selectedAthletes.length === 0 || !generatorTeamName"
                      @click="generatePrintableForm"
                    >
                      GERAR FICHA
                    </v-btn>
                  </div>
                </v-card>
              </v-col>

              <v-col cols="12" md="8">
                <v-card class="glass-card rounded-xl">
                  <v-toolbar color="transparent" class="px-4">
                    <v-toolbar-title class="text-primary font-weight-black">LISTA DE ATLETAS DISPONÍVEIS</v-toolbar-title>
                    <v-spacer></v-spacer>
                    <v-text-field
                      v-model="generatorSearch"
                      prepend-inner-icon="mdi-magnify"
                      label="Buscar atleta..."
                      variant="solo-filled"
                      density="compact"
                      flat
                      hide-details
                      rounded="pill"
                      class="max-w-[250px]"
                    ></v-text-field>
                  </v-toolbar>

                  <v-table class="bg-transparent text-white">
                    <thead>
                      <tr class="text-primary">
                        <th style="width: 50px"></th>
                        <th class="text-left font-weight-bold">NOME</th>
                        <th class="text-left font-weight-bold">EQUIPE ORIGINAL</th>
                        <th class="text-left font-weight-bold">CATEGORIA</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="athlete in filteredAthletes" :key="athlete.id" class="athlete-row">
                        <td>
                          <v-checkbox
                            v-model="selectedAthletes"
                            :value="athlete"
                            color="primary"
                            hide-details
                          ></v-checkbox>
                        </td>
                        <td class="text-capitalize">{{ athlete.name }}</td>
                        <td>{{ athlete.team || '-' }}</td>
                        <td>{{ athlete.category || '-' }}</td>
                      </tr>
                    </tbody>
                  </v-table>
                  <div v-if="filteredAthletes.length === 0" class="pa-12 text-center text-grey">
                    Nenhum atleta encontrado.
                  </div>
                </v-card>
              </v-col>
            </v-row>
          </v-window-item>

          <!-- Partnerships Manager -->
          <v-window-item value="partners">
            <v-row>
              <v-col cols="12" md="4">
                <v-card class="glass-card pa-6 rounded-xl mb-6">
                  <h3 class="text-h5 font-weight-black text-primary mb-4">NOVA PARCERIA</h3>
                  <v-text-field v-model="newPartner.name" label="Nome da Empresa" variant="outlined"
                    class="mb-2"></v-text-field>
                  <v-text-field v-model="newPartner.siteUrl" label="Link do Site (Opcional)" variant="outlined"
                    class="mb-2"></v-text-field>

                  <div class="mb-4">
                    <p class="text-caption text-grey mb-2">Logo do Parceiro</p>
                    <v-file-input label="Upload Logo" prepend-icon="mdi-camera" variant="outlined" accept="image/*"
                      @change="onLogoChange" v-model="logoFile"></v-file-input>
                    <v-img v-if="logoPreview" :src="logoPreview" max-height="100"
                      class="mt-2 rounded-lg border-primary"></v-img>
                  </div>

                  <v-btn color="primary" block rounded="pill" class="font-weight-black" @click="addPartner"
                    :loading="loading">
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
                          <v-btn icon="mdi-delete" size="x-small" color="error" variant="tonal" class="mt-2"
                            @click="deletePartner(partner)"></v-btn>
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
    <v-dialog v-model="detailsDialog" max-width="550">
      <v-card v-if="selectedAthlete" class="glass-card rounded-xl border-primary overflow-hidden">
        <div class="d-flex align-center justify-space-between pa-6 bg-secondary">
          <div class="text-h5 font-weight-black text-primary px-2">DETALHES DO ATLETA</div>
          <v-btn icon="mdi-close" variant="text" color="primary" @click="detailsDialog = false"></v-btn>
        </div>

        <div class="pa-8">
          <div class="text-center mb-6">
            <v-avatar size="140" class="elevation-10 photo-avatar-border mb-4 mx-auto" style="display: block;">
              <v-img :src="selectedAthlete.photoUrl" cover class="bg-secondary">
                <template v-slot:placeholder>
                  <v-row class="fill-height ma-0" align="center" justify="center">
                    <v-icon size="64" color="primary">mdi-account</v-icon>
                  </v-row>
                </template>
              </v-img>
            </v-avatar>
            <h2 class="text-h4 font-weight-black text-primary text-capitalize">{{ selectedAthlete.name }}</h2>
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
                <div class="text-primary text-caption font-weight-bold text-uppercase">Equipe / Categoria</div>
                <div class="text-white text-h6 font-weight-medium">{{ selectedAthlete.team }} / {{ selectedAthlete.category }}</div>
              </div>
              <div class="mb-4">
                <div class="text-primary text-caption font-weight-bold text-uppercase">Peso</div>
                <div class="text-white text-h6 font-weight-medium">{{ selectedAthlete.peso || selectedAthlete.weight }}
                  kg</div>
              </div>
              <div>
                <div class="text-primary text-caption font-weight-bold text-uppercase">Cadastro</div>
                <div class="text-white text-h6 font-weight-medium">
                  {{ formatCreatedAt(selectedAthlete.createdAt) }}
                </div>
              </div>
            </v-col>
          </v-row>

          <v-btn block color="primary" variant="elevated" size="large" class="mt-10 rounded-pill font-weight-black"
            @click="detailsDialog = false">FECHAR</v-btn>
        </div>
      </v-card>
    </v-dialog>

    <!-- Edit Athlete Dialog -->
    <v-dialog v-model="editDialog" max-width="600">
      <v-card class="glass-card rounded-xl border-primary overflow-hidden">
        <div class="d-flex align-center justify-space-between pa-4 bg-secondary">
          <div class="text-h6 font-weight-black text-primary px-2">EDITAR ATLETA</div>
          <v-btn icon="mdi-close" variant="text" color="primary" @click="editDialog = false"></v-btn>
        </div>

        <v-form @submit.prevent="updateAthlete" class="pa-8">
          <v-row>
            <v-col cols="12" md="6">
              <v-text-field
                v-model="editingAthlete.name"
                label="Nome Completo"
                variant="outlined"
                color="primary"
                :rules="[v => !!v || 'Nome é obrigatório']"
              ></v-text-field>
            </v-col>
            <v-col cols="12" md="6">
              <v-text-field
                v-model="editingAthlete.cpf"
                label="CPF"
                variant="outlined"
                color="primary"
                @input="formatEditCPF"
                :rules="[v => !!v || 'CPF é obrigatório', v => /^\d{3}\.\d{3}\.\d{3}-\d{2}$/.test(v) || 'CPF inválido']"
              ></v-text-field>
            </v-col>
            <v-col cols="12" md="6">
              <v-text-field
                v-model="editingAthlete.rg"
                label="RG"
                variant="outlined"
                color="primary"
              ></v-text-field>
            </v-col>
            <v-col cols="12" md="6">
              <v-text-field
                v-model="editingAthlete.team"
                label="Equipe"
                variant="outlined"
                color="primary"
              ></v-text-field>
            </v-col>
            <v-col cols="12" md="6">
              <v-select
                v-model="editingAthlete.category"
                :items="['Sub-13', 'Sub-15', 'Sub-17', 'Sub-19', 'Adulto', 'Master']"
                label="Categoria"
                variant="outlined"
                color="primary"
              ></v-select>
            </v-col>
            <v-col cols="12" md="6">
              <v-text-field
                v-model="editingAthlete.birthDate"
                label="Nascimento"
                type="date"
                variant="outlined"
                color="primary"
              ></v-text-field>
            </v-col>
          </v-row>

          <v-btn block color="primary" type="submit" size="large" class="mt-6 rounded-pill font-weight-black" :loading="loading">
            SALVAR ALTERAÇÕES
          </v-btn>
        </v-form>
      </v-card>
    </v-dialog>

    <!-- Global Snackbar -->
    <v-snackbar v-model="snackbar" :color="snackbarColor" rounded="pill">
      {{ snackbarText }}
    </v-snackbar>
  </v-container>
</template>

<script setup>
import { db, storage } from '@/plugins/firebase'
import { addDoc, collection, deleteDoc, doc, getDocs, orderBy, query, Timestamp, updateDoc } from 'firebase/firestore'
import { getDownloadURL, ref as storageRef, uploadBytes } from 'firebase/storage'
import { reactive, ref } from 'vue'
import logoGold from '@/assets/aqvc_logo_gold.png'
import logoHorizontal from '@/assets/logo_horizontal.png'

const isAuthenticated = ref(false)
const password = ref('')
const loading = ref(false)
const error = ref(false)
const activeTab = ref('athletes')

const athletes = ref([])
const partners = ref([])
const detailsDialog = ref(false)
const selectedAthlete = ref(null)

// Sort State
const ageSortOrder = ref('asc') // 'asc' | 'desc'

// Edit state
const editDialog = ref(false)
const editingAthlete = ref({})

// Snackbar state
const snackbar = ref(false)
const snackbarText = ref('')
const snackbarColor = ref('success')

// Generator State
const selectedAthletes = ref([])
const generatorSearch = ref('')
const generatorTeamName = ref('')
const generatorCategory = ref('')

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
    sortAthletesByAge() // Initial sort
  } catch (err) {
    console.error("Error fetching athletes:", err)
  } finally {
    loading.value = false
  }
}

const toggleAgeSort = () => {
  ageSortOrder.value = ageSortOrder.value === 'asc' ? 'desc' : 'asc'
  sortAthletesByAge()
}

const sortAthletesByAge = () => {
  athletes.value.sort((a, b) => {
    const dateA = new Date(a.birthDate).getTime()
    const dateB = new Date(b.birthDate).getTime()
    // Ascending means youngest first? Or oldest first? 
    // Usually "order by age asc" means smallest age (youngest) first -> largest birthDate
    // Let's do: youngest first (largest date) if asc
    if (ageSortOrder.value === 'asc') {
      return dateB - dateA // Younger (date closer to now) comes first
    } else {
      return dateA - dateB // Older (date further in past) comes first
    }
  })
}

const filteredAthletesForGenerator = ref([])
import { computed } from 'vue'
const filteredAthletes = computed(() => {
  const search = generatorSearch.value.toLowerCase()
  return athletes.value.filter(a => 
    a.name.toLowerCase().includes(search) || 
    (a.team && a.team.toLowerCase().includes(search)) ||
    (a.category && a.category.toLowerCase().includes(search))
  )
})
// Alias for template readability
const filteredAthletesForGenerator_proxy = computed(() => filteredAthletes.value)
// Actually I'll use filteredAthletes directly in template but naming it properly here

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

const deleteAthlete = async (athlete) => {
  if (confirm(`Tem certeza que deseja excluir o atleta ${athlete.name}? Esta ação não pode ser desfeita.`)) {
    try {
      loading.value = true
      await deleteDoc(doc(db, 'athletes', athlete.id))
      snackbarText.value = 'Atleta excluído com sucesso!'
      snackbarColor.value = 'success'
      snackbar.value = true
      fetchAthletes()
    } catch (err) {
      console.error("Erro ao excluir atleta:", err)
      snackbarText.value = 'Erro ao excluir atleta. Tente novamente.'
      snackbarColor.value = 'error'
      snackbar.value = true
    } finally {
      loading.value = false
    }
  }
}

const openEditDialog = (athlete) => {
  editingAthlete.value = { ...athlete } // Clone to avoid direct mutation
  editDialog.value = true
}

const formatEditCPF = () => {
  let val = editingAthlete.value.cpf.replace(/\D/g, '')
  if (val.length > 11) val = val.slice(0, 11)
  
  if (val.length > 9) {
    editingAthlete.value.cpf = `${val.slice(0, 3)}.${val.slice(3, 6)}.${val.slice(6, 9)}-${val.slice(9)}`
  } else if (val.length > 6) {
    editingAthlete.value.cpf = `${val.slice(0, 3)}.${val.slice(3, 6)}.${val.slice(6)}`
  } else if (val.length > 3) {
    editingAthlete.value.cpf = `${val.slice(0, 3)}.${val.slice(3)}`
  } else {
    editingAthlete.value.cpf = val
  }
}

const updateAthlete = async () => {
  if (!editingAthlete.value.name || !editingAthlete.value.cpf) return

  loading.value = true
  try {
    const athleteRef = doc(db, 'athletes', editingAthlete.value.id)
    await updateDoc(athleteRef, {
      ...editingAthlete.value,
      cpfClean: editingAthlete.value.cpf.replace(/\D/g, ''),
      updatedAt: Timestamp.now()
    })
    
    snackbarText.value = 'Atleta atualizado com sucesso!'
    snackbarColor.value = 'success'
    snackbar.value = true
    editDialog.value = false
    fetchAthletes()
  } catch (err) {
    console.error("Erro ao atualizar atleta:", err)
    snackbarText.value = 'Erro ao atualizar atleta. Tente novamente.'
    snackbarColor.value = 'error'
    snackbar.value = true
  } finally {
    loading.value = false
  }
}

const generatePrintableForm = () => {
  const printWindow = window.open('', '_blank');
  const teamName = generatorTeamName.value;
  const category = generatorCategory.value;

  let athletesHtml = '';
  selectedAthletes.value.forEach((athlete, index) => {
    athletesHtml += `
      <tr>
        <td>${index + 1}</td>
        <td><img src="${athlete.photoUrl}" style="width: 50px; height: 50px; object-fit: cover; border-radius: 4px;"></td>
        <td>${athlete.name.toUpperCase()}</td>
        <td>${athlete.cpf}</td>
        <td>${athlete.rg}</td>
        <td>${new Date(athlete.birthDate).toLocaleDateString('pt-BR')}</td>
      </tr>
    `;
  });

  const content = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>Ficha de Inscrição - ${teamName}</title>
      <style>
        body { font-family: sans-serif; padding: 20px; color: #333; }
        .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #000; padding-bottom: 10px; }
        .header img { height: 80px; }
        .title { font-size: 24px; font-weight: bold; margin-top: 10px; }
        .info { margin-bottom: 20px; font-size: 18px; }
        table { width: 100%; border-collapse: collapse; margin-top: 20px; }
        th, td { border: 1px solid #ddd; padding: 12px; text-align: left; }
        th { background-color: #f2f2f2; font-weight: bold; }
        tr:nth-child(even) { background-color: #fafafa; }
        .footer { margin-top: 50px; text-align: center; font-size: 14px; }
        .signature { margin-top: 40px; border-top: 1px solid #000; width: 300px; margin-left: auto; margin-right: auto; padding-top: 5px; }
      </style>
    </head>
    <body onload="window.print()">
      <div class="header">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
          <img src="${logoHorizontal}" style="height: 60px;">
          <img src="${logoGold}" style="height: 80px;">
        </div>
        <div class="title">FICHA DE INSCRIÇÃO DE EQUIPE</div>
        <h2 style="margin-top: 10px;">ASSOCIAÇÃO QUIXADAENSE DE VOLEIBOL E CIDADANIA - AQVC</h2>
      </div>
      
      <div class="info">
        <strong>EQUIPE:</strong> ${teamName.toUpperCase()}<br>
        <strong>CATEGORIA:</strong> ${category.toUpperCase()}<br>
        <strong>DATA:</strong> ${new Date().toLocaleDateString('pt-BR')}
      </div>

      <table>
        <thead>
          <tr>
            <th>#</th>
            <th>FOTO</th>
            <th>NOME DO ATLETA</th>
            <th>CPF</th>
            <th>RG</th>
            <th>NASCIMENTO</th>
          </tr>
        </thead>
        <tbody>
          ${athletesHtml}
        </tbody>
      </table>

      <div class="footer">
        <p>Declaramos que os atletas acima relacionados estão aptos fisicamente e devidamente autorizados a participar das competições promovidas pela AQVC.</p>
        <div class="signature">RESPONSÁVEL PELA EQUIPE</div>
      </div>
    </body>
    </html>
  `;

  printWindow.document.write(content);
  printWindow.document.close();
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
