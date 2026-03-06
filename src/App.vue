<template>
  <v-app>
    <!-- Background Stars Overlay -->
    <div class="stars-container">
      <div class="stars"></div>
      <div class="stars2"></div>
      <div class="stars3"></div>
    </div>

    <v-app-bar flat color="secondary" border class="glass-bar" height="80">
      <v-container class="d-flex align-center py-0">
        <v-img
          :src="logoGold"
          width="160"
          height="60"
          contain
          class="me-3 cursor-pointer"
          alt="AQVC Logo Gold"
          @click="currentTab = 'home'"
        />
        
        <v-spacer />

        <div class="hidden lg:flex items-center">
          <v-btn variant="text" class="nav-btn" @click="currentTab = 'home'">Início</v-btn>
          <v-btn variant="text" class="nav-btn" @click="currentTab = 'athletes'">Atletas</v-btn>
          <v-btn variant="text" class="nav-btn" @click="currentTab = 'competitions'">Competições</v-btn>
          <v-btn variant="text" class="nav-btn" @click="currentTab = 'partners'">Parcerias</v-btn>
          <v-btn variant="tonal" color="primary" class="nav-btn ms-2 px-6" rounded="pill" @click="currentTab = 'admin'">
            <v-icon start>mdi-shield-account</v-icon>
            Admin
          </v-btn>
        </div>

        <div class="lg:hidden">
          <v-menu>
          <template v-slot:activator="{ props }">
            <v-btn icon="mdi-menu" v-bind="props" color="primary"></v-btn>
          </template>
          <v-list bg-color="secondary">
            <v-list-item @click="currentTab = 'home'">Início</v-list-item>
            <v-list-item @click="currentTab = 'athletes'">Atletas</v-list-item>
            <v-list-item @click="currentTab = 'competitions'">Competições</v-list-item>
            <v-list-item @click="currentTab = 'partners'">Parcerias</v-list-item>
            <v-divider class="my-2"></v-divider>
            <v-list-item @click="currentTab = 'admin'">
              <template v-slot:prepend>
                <v-icon color="primary">mdi-shield-account</v-icon>
              </template>
              Painel Admin
            </v-list-item>
          </v-list>
          </v-menu>
        </div>
      </v-container>
    </v-app-bar>

    <v-main class="background-main">
      <v-fade-transition mode="out-in">
        <div v-if="currentTab === 'home'" key="home" class="min-h-[80vh] pt-20 md:pt-24 d-flex align-center">
          <v-container>
            <v-row align="center" justify="center">
              <v-col cols="12" md="8" class="text-center">
                <v-img
                  :src="logoGold"
                  max-width="320"
                  class="mx-auto mb-8 floating-animation"
                  alt="AQVC Gold Logo"
                />
                
                <v-card flat class="glass-card pa-4 pa-sm-8 rounded-xl border-primary">
                  <h2 class="text-xl md:text-4xl text-white font-medium mb-6">
                    Associação Quixadaense de Voleibol e Cidadania
                  </h2>
                  <p class="text-base md:text-lg text-grey-lighten-2 mb-8 md:mb-10 max-w-2xl mx-auto opacity-90 px-2 text-justify">
                    Transformando vidas através do esporte. Nossa missão é unir o vôlei e a cidadania em Quixadá para construir um futuro brilhante para nossos atletas.
                  </p>
                  
                  <div class="d-flex flex-wrap justify-center gap-4">
                    <v-btn
                      color="primary"
                      size="x-large"
                      rounded="pill"
                      class="px-8 font-weight-black elevation-8 scale-hover"
                      @click="currentTab = 'athletes'"
                    >
                      <v-icon start>mdi-account-plus</v-icon>
                      Ficha do Atleta
                    </v-btn>
                    <v-btn
                      variant="outlined"
                      color="primary"
                      size="x-large"
                      rounded="pill"
                      class="px-8 font-weight-bold"
                    >
                      Ver Competições
                    </v-btn>
                  </div>
                </v-card>
              </v-col>
            </v-row>
          </v-container>
        </div>

        <div v-else-if="currentTab === 'athletes'" key="athletes">
          <v-container class="py-12">
            <div class="text-center mb-12">
              <h2 class="text-h3 font-weight-black text-primary mb-2">CADASTRO DE ATLETAS</h2>
              <div class="divider mx-auto"></div>
            </div>
            <AthleteRegistration @success="currentTab = 'home'" />
          </v-container>
        </div>

        <div v-else-if="currentTab === 'competitions'" key="competitions">
          <v-container class="py-12 fill-height">
            <v-row align="center" justify="center">
              <v-col cols="12" class="text-center">
                <v-icon size="100" color="primary" class="mb-4">mdi-trophy-variant-outline</v-icon>
                <h2 class="text-h3 font-weight-black text-primary mb-4">COMPETIÇÕES</h2>
                <p class="text-h5 text-white">Trabalhando no calendário 2026...</p>
              </v-col>
            </v-row>
          </v-container>
        </div>

        <div v-else-if="currentTab === 'partners'" key="partners">
          <v-container class="py-12">
            <div class="text-center mb-12">
              <h2 class="text-h3 font-weight-black text-primary mb-2">NOSSOS PARCEIROS</h2>
              <div class="divider mx-auto"></div>
            </div>
            <v-row v-if="partners.length > 0" class="mt-8">
              <v-col v-for="partner in partners" :key="partner.id" cols="6" sm="4" md="2">
                <v-hover v-slot="{ isHovering, props }">
                  <v-card v-bind="props" flat class="pa-4 bg-transparent text-center" :class="{ 'scale-110': isHovering }">
                    <v-img :src="partner.logoUrl" height="60" contain class="mb-2 opacity-80" />
                    <div class="text-caption text-white font-weight-bold">{{ partner.name }}</div>
                  </v-card>
                </v-hover>
              </v-col>
            </v-row>
            <div v-else class="text-center text-grey-lighten-1 mt-8">
              Nenhuma parceria ativa no momento.
            </div>
          </v-container>
        </div>

        <div v-else-if="currentTab === 'admin'" key="admin">
          <AdminPanel />
        </div>
      </v-fade-transition>
    </v-main>

    <v-footer color="secondary" class="py-10 border-t border-primary">
      <v-container>
        <v-row>
          <v-col cols="12" md="4" class="text-center text-md-left">
            <div class="d-flex align-center justify-center justify-md-start mb-4">
              <v-img :src="logoFull" width="50" height="50" class="me-2 rounded" />
              <div class="text-h5 text-primary font-weight-black">AQVC</div>
            </div>
            <p class="text-caption text-grey-lighten-1">
              Unindo esporte e cidadania no coração do Sertão Central.
            </p>
          </v-col>
          <v-col cols="12" md="4" class="text-center">
            <div class="text-h6 text-primary mb-4">Acesso Rápido</div>
            <v-btn variant="text" size="small" @click="currentTab = 'home'">Início</v-btn>
            <v-btn variant="text" size="small" @click="currentTab = 'athletes'">Atletas</v-btn>
            <v-btn variant="text" size="small" @click="currentTab = 'competitions'">Eventos</v-btn>
            <v-btn variant="text" size="small" @click="currentTab = 'admin'">Admin</v-btn>
          </v-col>
          <v-col cols="12" md="4" class="text-center text-md-right">
            <div class="text-h6 text-primary mb-4">Siga-nos</div>
            <v-btn link="https://www.instagram.com/aqvc.quixada/" icon="mdi-instagram" variant="text" color="primary"></v-btn>
          
          </v-col>
        </v-row>
        <v-divider class="my-6 bg-primary opacity-20"></v-divider>
        <div class="text-center text-caption text-grey">
          © 2026 Associação Quixadaense de Voleibol e Cidadania.
        </div>
      </v-container>
    </v-footer>
  </v-app>
</template>

<script lang="ts" setup>
  import logoFull from '@/assets/aqvc_full_logo.jpg'
import logoGold from '@/assets/aqvc_logo_gold.png'
import logoHorizontal from '@/assets/logo_horizontal.png'
import AdminPanel from '@/components/AdminPanel.vue'
import AthleteRegistration from '@/components/AthleteRegistration.vue'
import { db } from '@/plugins/firebase'
import { collection, getDocs, query } from 'firebase/firestore'
import { onMounted, ref } from 'vue'

  const currentTab = ref('home')
  const partners = ref<any[]>([])

  const fetchPartners = async () => {
    try {
      const q = query(collection(db, 'partners'))
      const querySnapshot = await getDocs(q)
      partners.value = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
    } catch (err) {
      console.error("Error fetching partners:", err)
    }
  }

  onMounted(() => {
    fetchPartners()
  })
</script>

<style lang="scss">
@import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@400;700;900&display=swap');

:root {
  --v-theme-primary: #FFD700;
}

body {
  font-family: 'Montserrat', sans-serif !important;
  background-color: #0B1A30;
}

.background-main {
  background: radial-gradient(circle at 50% 50%, #1B263B 0%, #0B1A30 100%) !important;
}

/* Glassmorphism */
.glass-bar {
  background: rgba(13, 27, 42, 0.8) !important;
  backdrop-filter: blur(10px);
  z-index: 1000 !important;
}

.glass-card {
  background: rgba(27, 38, 59, 0.4) !important;
  backdrop-filter: blur(15px);
  border: 1px solid rgba(255, 215, 0, 0.2) !important;
}

.text-glow {
  text-shadow: 0 0 15px rgba(255, 215, 0, 0.5);
}

.letter-spacing-2 {
  letter-spacing: 2px;
}

.divider {
  width: 80px;
  height: 4px;
  background: var(--v-theme-primary);
  border-radius: 2px;
}

.floating-animation {
  animation: float 6s ease-in-out infinite;
}

@keyframes float {
  0% { transform: translateY(0px); }
  50% { transform: translateY(-20px); }
  100% { transform: translateY(0px); }
}

.scale-hover {
  transition: transform 0.3s ease;
  &:hover {
    transform: scale(1.05);
  }
}

.scale-110 {
  transform: scale(1.1);
  transition: transform 0.3s ease;
}

.cursor-pointer {
  cursor: pointer;
}

.nav-btn {
  font-weight: 700 !important;
  transition: color 0.3s ease;
  &:hover {
    color: var(--v-theme-primary) !important;
  }
}

/* Stars Background */
.stars-container {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 0;
  pointer-events: none;
  overflow: hidden;
}

@function multiple-box-shadow ($n) {
  $value: '#{random(2000)}px #{random(2000)}px #FFF';
  @for $i from 2 through $n {
    $value: '#{$value} , #{random(2000)}px #{random(2000)}px #FFF';
  }
  @return unquote($value);
}

$shadows-small:  multiple-box-shadow(700);
$shadows-medium: multiple-box-shadow(200);
$shadows-big:    multiple-box-shadow(100);

.stars {
  width: 1px;
  height: 1px;
  background: transparent;
  box-shadow: $shadows-small;
  animation: animStar 50s linear infinite;
  &:after {
    content: " ";
    position: absolute;
    top: 2000px;
    width: 1px;
    height: 1px;
    background: transparent;
    box-shadow: $shadows-small;
  }
}

.stars2 {
  width: 2px;
  height: 2px;
  background: transparent;
  box-shadow: $shadows-medium;
  animation: animStar 100s linear infinite;
  &:after {
    content: " ";
    position: absolute;
    top: 2000px;
    width: 2px;
    height: 2px;
    background: transparent;
    box-shadow: $shadows-medium;
  }
}

.stars3 {
  width: 3px;
  height: 3px;
  background: transparent;
  box-shadow: $shadows-big;
  animation: animStar 150s linear infinite;
  &:after {
    content: " ";
    position: absolute;
    top: 2000px;
    width: 3px;
    height: 3px;
    background: transparent;
    box-shadow: $shadows-big;
  }
}

@keyframes animStar {
  from { transform: translateY(0px); }
  to { transform: translateY(-2000px); }
}
</style>
