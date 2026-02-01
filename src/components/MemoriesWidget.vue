<template>
  <div class="memories-widget">
    <div class="memories-header">
      <h2 class="memories-title">🔮 去年今日</h2>
      <p class="memories-subtitle">{{ formattedToday }}</p>
    </div>

    <div v-if="loading" class="loading-state">
      <div class="loading-spinner"></div>
      <span>回忆加载中...</span>
    </div>

    <div v-else-if="memories.length === 0" class="empty-memories">
      <div class="empty-icon">🕰️</div>
      <p class="empty-text">还没有去年的回忆</p>
      <p class="empty-hint">继续记录，未来的你会感谢现在的自己</p>
    </div>

    <div v-else class="memories-list">
      <TransitionGroup name="memory">
        <div 
          v-for="memory in memories" 
          :key="memory.id" 
          class="memory-card"
        >
          <div class="memory-badge">📅 {{ formatMemoryDate(memory.createdAt) }}</div>
          
          <div class="memory-content">
            <div v-if="memory.emotionEmoji" class="memory-emotion">
              {{ memory.emotionEmoji }}
            </div>
            <p class="memory-text">{{ memory.content }}</p>
            
            <div v-if="memory.images?.length" class="memory-images">
              <img 
                v-for="(img, index) in memory.images.slice(0, 3)" 
                :key="index"
                :src="img" 
                alt="回忆图片"
                class="memory-image"
              />
            </div>
          </div>

          <div class="memory-actions">
            <button class="memory-btn" @click="shareMemory(memory)">
              🔄 分享
            </button>
            <button class="memory-btn" @click="remindAgain(memory)">
              ⏰ 再提醒我
            </button>
          </div>
        </div>
      </TransitionGroup>
    </div>

    <!-- 情绪统计 -->
    <div class="emotions-stats" v-if="stats.emotions && Object.keys(stats.emotions).length > 0">
      <h3 class="stats-title">💭 情绪回顾</h3>
      <div class="stats-grid">
        <div 
          v-for="(count, emotion) in stats.emotions" 
          :key="emotion"
          class="stat-item"
        >
          <span class="stat-emoji">{{ getEmotionEmoji(emotion) }}</span>
          <span class="stat-count">{{ count }}</span>
          <span class="stat-label">{{ getEmotionLabel(emotion) }}</span>
        </div>
      </div>
    </div>

    <!-- 年度统计 -->
    <div class="year-stats">
      <h3 class="stats-title">📊 年度统计</h3>
      <div class="stats-cards">
        <div class="stat-card">
          <span class="stat-number">{{ stats.total }}</span>
          <span class="stat-label">总日记数</span>
        </div>
        <div class="stat-card">
          <span class="stat-number">{{ stats.thisWeek }}</span>
          <span class="stat-label">本周记录</span>
        </div>
        <div class="stat-card">
          <span class="stat-number">{{ currentStreak }}</span>
          <span class="stat-label">连续天数</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { format, isToday, subYears, differenceInDays } from 'date-fns'
import { zhCN } from 'date-fns/locale'
import { useDiaryStore } from '../stores/diary'

const props = defineProps({
  posts: {
    type: Array,
    default: () => []
  }
})

const store = useDiaryStore()
const loading = ref(true)

const emotions = [
  { value: 'happy', emoji: '😊', label: '开心' },
  { value: 'sad', emoji: '😢', label: '难过' },
  { value: 'angry', emoji: '😠', label: '生气' },
  { value: 'excited', emoji: '🤩', label: '兴奋' },
  { value: 'calm', emoji: '😌', label: '平静' },
  { value: 'anxious', emoji: '😰', label: '焦虑' },
  { value: 'grateful', emoji: '🙏', label: '感恩' },
  { value: 'tired', emoji: '😴', label: '疲惫' },
  { value: 'motivated', emoji: '💪', label: '充满力量' },
  { value: 'confused', emoji: '😕', label: '困惑' }
]

const formattedToday = computed(() => {
  return format(new Date(), 'yyyy年M月d日', { locale: zhCN })
})

const memories = computed(() => {
  return store.getMemoriesFromLastYear()
})

const stats = computed(() => store.stats)

const currentStreak = computed(() => {
  if (props.posts.length === 0) return 0
  
  let streak = 0
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  
  for (let i = 0; i < 365; i++) {
    const checkDate = new Date(today)
    checkDate.setDate(checkDate.getDate() - i)
    
    const hasPost = props.posts.some(post => {
      const postDate = new Date(post.createdAt)
      postDate.setHours(0, 0, 0, 0)
      return postDate.getTime() === checkDate.getTime()
    })
    
    if (hasPost) {
      streak++
    } else if (i > 0) {
      break
    }
  }
  
  return streak
})

function formatMemoryDate(date) {
  try {
    return format(new Date(date), 'M月d日', { locale: zhCN })
  } catch (e) {
    return ''
  }
}

function getEmotionEmoji(value) {
  return emotions.find(e => e.value === value)?.emoji || '😊'
}

function getEmotionLabel(value) {
  return emotions.find(e => e.value === value)?.label || value
}

function shareMemory(memory) {
  alert(`分享功能开发中...\n\n内容：${memory.content}`)
}

function remindAgain(memory) {
  // 设置提醒功能
  alert(`⏰ 提醒已设置\n\n在日历中标记此日期，未来会收到提醒`)
}

onMounted(() => {
  setTimeout(() => {
    loading.value = false
  }, 500)
})
</script>

<style scoped>
.memories-widget {
  background: #192734;
  border-radius: 20px;
  padding: 24px;
}

.memories-header {
  text-align: center;
  margin-bottom: 32px;
}

.memories-title {
  font-size: 28px;
  font-weight: 800;
  color: #fff;
  margin-bottom: 8px;
  background: linear-gradient(135deg, #1da1f2, #ff6b6b);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.memories-subtitle {
  font-size: 16px;
  color: #657786;
}

.loading-state {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 60px;
  color: #657786;
}

.loading-spinner {
  width: 32px;
  height: 32px;
  border: 4px solid #38444d;
  border-top-color: #1da1f2;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.empty-memories {
  text-align: center;
  padding: 60px 20px;
}

.empty-icon {
  font-size: 80px;
  margin-bottom: 20px;
}

.empty-text {
  font-size: 20px;
  font-weight: 600;
  color: #fff;
  margin-bottom: 8px;
}

.empty-hint {
  font-size: 15px;
  color: #657786;
}

.memories-list {
  display: flex;
  flex-direction: column;
  gap: 24px;
  margin-bottom: 32px;
}

.memory-card {
  background: linear-gradient(135deg, rgba(29, 161, 242, 0.1), rgba(255, 107, 107, 0.1));
  border-radius: 20px;
  padding: 24px;
  border: 1px solid rgba(29, 161, 242, 0.2);
}

.memory-badge {
  display: inline-block;
  background: #1da1f2;
  color: #fff;
  padding: 6px 16px;
  border-radius: 20px;
  font-size: 14px;
  font-weight: 600;
  margin-bottom: 16px;
}

.memory-content {
  margin-bottom: 16px;
}

.memory-emotion {
  font-size: 32px;
  margin-bottom: 12px;
}

.memory-text {
  color: #fff;
  font-size: 17px;
  line-height: 1.6;
  white-space: pre-wrap;
}

.memory-images {
  display: flex;
  gap: 12px;
  margin-top: 16px;
}

.memory-image {
  width: 80px;
  height: 80px;
  object-fit: cover;
  border-radius: 12px;
  cursor: pointer;
  transition: transform 0.2s ease;
}

.memory-image:hover {
  transform: scale(1.05);
}

.memory-actions {
  display: flex;
  gap: 12px;
}

.memory-btn {
  padding: 10px 20px;
  border: 1px solid #38444d;
  background: transparent;
  border-radius: 20px;
  color: #fff;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.memory-btn:hover {
  background: rgba(29, 161, 242, 0.1);
  border-color: #1da1f2;
}

.stats-title {
  font-size: 18px;
  font-weight: 700;
  color: #fff;
  margin-bottom: 16px;
}

.emotions-stats {
  margin-bottom: 32px;
}

.stats-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  background: #15202b;
  padding: 16px 24px;
  border-radius: 16px;
  min-width: 80px;
}

.stat-emoji {
  font-size: 28px;
  margin-bottom: 4px;
}

.stat-count {
  font-size: 24px;
  font-weight: 700;
  color: #1da1f2;
}

.stat-label {
  font-size: 12px;
  color: #657786;
  margin-top: 4px;
}

.year-stats {
  margin-top: 32px;
  padding-top: 24px;
  border-top: 1px solid #38444d;
}

.stats-cards {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}

.stat-card {
  background: linear-gradient(135deg, #1da1f2, #ff6b6b);
  border-radius: 16px;
  padding: 24px;
  text-align: center;
  color: #fff;
}

.stat-number {
  display: block;
  font-size: 36px;
  font-weight: 800;
}

.stat-card .stat-label {
  color: rgba(255, 255, 255, 0.8);
  margin-top: 8px;
}

/* 过渡动画 */
.memory-enter-active,
.memory-leave-active {
  transition: all 0.5s ease;
}

.memory-enter-from {
  opacity: 0;
  transform: translateX(-30px);
}

.memory-leave-to {
  opacity: 0;
  transform: translateX(30px);
}
</style>
