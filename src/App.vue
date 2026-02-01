<template>
  <div class="app">
    <!-- 侧边栏导航 -->
    <aside class="sidebar">
      <div class="logo">
        <span class="logo-icon">📝</span>
        <span class="logo-text">Diary</span>
      </div>
      
      <nav class="nav-menu">
        <button 
          class="nav-item" 
          :class="{ active: currentView === 'home' }"
          @click="currentView = 'home'"
        >
          <span class="nav-icon">🏠</span>
          <span class="nav-text">首页</span>
        </button>
        
        <button 
          class="nav-item"
          :class="{ active: currentView === 'calendar' }"
          @click="currentView = 'calendar'"
        >
          <span class="nav-icon">📅</span>
          <span class="nav-text">日历</span>
        </button>
        
        <button 
          class="nav-item"
          :class="{ active: currentView === 'memories' }"
          @click="currentView = 'memories'"
        >
          <span class="nav-icon">🔮</span>
          <span class="nav-text">回忆</span>
        </button>
      </nav>
      
      <div class="sidebar-footer">
        <button class="new-post-btn" @click="showPostModal = true">
          ✏️ 写日记
        </button>
      </div>
    </aside>

    <!-- 主内容区 -->
    <main class="main-content">
      <!-- 顶部搜索栏 -->
      <header class="top-bar">
        <div class="search-box">
          <span class="search-icon">🔍</span>
          <input 
            type="text" 
            v-model="searchQuery"
            placeholder="搜索日记..."
            class="search-input"
          />
        </div>
        <div class="header-actions">
          <span class="date-display">{{ formattedDate }}</span>
        </div>
      </header>

      <!-- 内容区域 -->
      <div class="content-area">
        <!-- 首页时间线 -->
        <div v-if="currentView === 'home'" class="timeline-view">
          <PostInput @submit="handleNewPost" />
          <TimelineFeed 
            :posts="filteredPosts" 
            @delete="handleDeletePost"
            @update="handleUpdatePost"
          />
        </div>

        <!-- 日历视图 -->
        <div v-else-if="currentView === 'calendar'" class="calendar-view">
          <CalendarNav 
            :current-date="calendarDate"
            @navigate="handleCalendarNavigate"
            @select="handleDateSelect"
          />
        </div>

        <!-- 回忆视图 -->
        <div v-else-if="currentView === 'memories'" class="memories-view">
          <MemoriesWidget :posts="allPosts" />
        </div>
      </div>
    </main>

    <!-- 新日记弹窗 -->
    <div v-if="showPostModal" class="modal-overlay" @click.self="showPostModal = false">
      <div class="modal-content">
        <PostInput 
          @submit="handleNewPost"
          @close="showPostModal = false"
          :is-modal="true"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useDiaryStore } from './stores/diary'
import PostInput from './components/PostInput.vue'
import TimelineFeed from './components/TimelineFeed.vue'
import CalendarNav from './components/CalendarNav.vue'
import MemoriesWidget from './components/MemoriesWidget.vue'

const store = useDiaryStore()

const currentView = ref('home')
const searchQuery = ref('')
const showPostModal = ref(false)
const calendarDate = ref(new Date())

const formattedDate = computed(() => {
  return new Date().toLocaleDateString('zh-CN', {
    month: 'long',
    day: 'numeric',
    weekday: 'long'
  })
})

const allPosts = computed(() => store.posts)
const filteredPosts = computed(() => {
  if (!searchQuery.value) return store.posts
  const query = searchQuery.value.toLowerCase()
  return store.posts.filter(post => 
    post.content.toLowerCase().includes(query) ||
    post.emotion?.toLowerCase().includes(query)
  )
})

function handleNewPost(postData) {
  store.addPost(postData)
  showPostModal.value = false
}

function handleDeletePost(postId) {
  store.deletePost(postId)
}

function handleUpdatePost(postData) {
  store.updatePost(postData)
}

function handleCalendarNavigate(direction) {
  const newDate = new Date(calendarDate.value)
  newDate.setMonth(newDate.getMonth() + direction)
  calendarDate.value = newDate
}

function handleDateSelect(date) {
  calendarDate.value = date
  currentView.value = 'home'
}

onMounted(() => {
  store.loadFromStorage()
})
</script>

<style scoped>
.app {
  display: flex;
  min-height: 100vh;
  background: #15202b;
}

.sidebar {
  width: 275px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  border-right: 1px solid #38444d;
  position: sticky;
  top: 0;
  height: 100vh;
}

.logo {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 0;
  margin-bottom: 20px;
}

.logo-icon {
  font-size: 32px;
}

.logo-text {
  font-size: 28px;
  font-weight: 700;
  background: linear-gradient(135deg, #1da1f2, #ff6b6b);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.nav-menu {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 16px 20px;
  border: none;
  background: transparent;
  color: #8899a6;
  font-size: 20px;
  cursor: pointer;
  border-radius: 30px;
  transition: all 0.2s ease;
}

.nav-item:hover {
  background: rgba(29, 161, 242, 0.1);
  color: #1da1f2;
}

.nav-item.active {
  color: #1da1f2;
  background: rgba(29, 161, 242, 0.1);
}

.nav-text {
  font-weight: 500;
}

.sidebar-footer {
  margin-top: auto;
  padding-top: 20px;
}

.new-post-btn {
  width: 100%;
  padding: 16px;
  background: linear-gradient(135deg, #1da1f2, #ff6b6b);
  border: none;
  border-radius: 30px;
  color: white;
  font-size: 17px;
  font-weight: 700;
  cursor: pointer;
  transition: transform 0.2s ease;
}

.new-post-btn:hover {
  transform: scale(1.02);
}

.main-content {
  flex: 1;
  max-width: 600px;
  border-right: 1px solid #38444d;
}

.top-bar {
  padding: 16px 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid #38444d;
  background: rgba(21, 32, 43, 0.95);
  backdrop-filter: blur(12px);
  position: sticky;
  top: 0;
  z-index: 100;
}

.search-box {
  display: flex;
  align-items: center;
  background: #273340;
  border-radius: 25px;
  padding: 12px 20px;
  gap: 12px;
  width: 300px;
}

.search-icon {
  font-size: 16px;
  opacity: 0.6;
}

.search-input {
  flex: 1;
  background: transparent;
  border: none;
  outline: none;
  color: #fff;
  font-size: 15px;
}

.search-input::placeholder {
  color: #657786;
}

.date-display {
  font-size: 15px;
  font-weight: 600;
  color: #fff;
}

.content-area {
  padding: 20px;
}

.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 20px;
}

.modal-content {
  width: 100%;
  max-width: 600px;
  background: #15202b;
  border-radius: 20px;
  overflow: hidden;
}

@media (max-width: 768px) {
  .sidebar {
    width: 80px;
    padding: 10px;
  }
  
  .nav-text,
  .logo-text,
  .new-post-btn span {
    display: none;
  }
  
  .nav-item {
    justify-content: center;
    padding: 16px;
  }
  
  .search-box {
    width: 200px;
  }
}
</style>
