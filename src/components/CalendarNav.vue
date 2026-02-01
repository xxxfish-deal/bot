<template>
  <div class="calendar-nav">
    <div class="calendar-header">
      <button class="nav-btn prev" @click="$emit('navigate', -1)">
        ‹
      </button>
      <h2 class="calendar-title">{{ formattedMonth }}</h2>
      <button class="nav-btn next" @click="$emit('navigate', 1)">
        ›
      </button>
      <button class="today-btn" @click="goToToday">今天</button>
    </div>

    <div class="calendar-grid">
      <!-- 星期标题 -->
      <div class="weekdays">
        <span v-for="day in weekDays" :key="day">{{ day }}</span>
      </div>

      <!-- 日期格子 -->
      <div class="days-grid">
        <button
          v-for="(day, index) in calendarDays"
          :key="index"
          class="day-cell"
          :class="{
            'other-month': !day.isCurrentMonth,
            'today': day.isToday,
            'has-posts': day.hasPosts,
            'selected': day.isSelected
          }"
          @click="selectDate(day)"
        >
          <span class="day-number">{{ day.date }}</span>
          <span v-if="day.hasPosts" class="post-indicator"></span>
        </button>
      </div>
    </div>

    <!-- 日期详情 -->
    <div v-if="selectedDate" class="date-detail">
      <h3 class="detail-title">{{ formatSelectedDate }}</h3>
      <div class="date-posts">
        <div v-if="datePosts.length === 0" class="no-posts">
          <p>这一天还没有日记</p>
        </div>
        <div 
          v-for="post in datePosts" 
          :key="post.id" 
          class="date-post-item"
        >
          <p class="post-content">{{ post.content }}</p>
          <div v-if="post.emotionEmoji" class="post-emotion">
            {{ post.emotionEmoji }}
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, eachDayOfInterval, isSameMonth, isToday, isSameDay, addMonths, subMonths } from 'date-fns'
import { zhCN } from 'date-fns/locale'
import { useDiaryStore } from '../stores/diary'

const props = defineProps({
  currentDate: {
    type: Date,
    default: () => new Date()
  }
})

const emit = defineEmits(['navigate', 'select'])

const store = useDiaryStore()
const selectedDate = ref(null)

const weekDays = ['日', '一', '二', '三', '四', '五', '六']

const formattedMonth = computed(() => {
  return format(props.currentDate, 'yyyy年M月', { locale: zhCN })
})

const calendarDays = computed(() => {
  const monthStart = startOfMonth(props.currentDate)
  const monthEnd = endOfMonth(props.currentDate)
  const calendarStart = startOfWeek(monthStart, { weekStartsOn: 0 })
  const calendarEnd = endOfWeek(monthEnd, { weekStartsOn: 0 })
  
  const days = eachDayOfInterval({ start: calendarStart, end: calendarEnd })
  
  return days.map(day => {
    const dateStr = day.toISOString()
    const dayPosts = store.getPostsByDate(dateStr)
    
    return {
      date: day.getDate(),
      fullDate: day,
      isCurrentMonth: isSameMonth(day, props.currentDate),
      isToday: isToday(day),
      isSelected: selectedDate.value && isSameDay(day, selectedDate.value),
      hasPosts: dayPosts.length > 0,
      posts: dayPosts
    }
  })
})

const formatSelectedDate = computed(() => {
  if (!selectedDate.value) return ''
  return format(selectedDate.value, 'yyyy年M月d日 EEEE', { locale: zhCN })
})

const datePosts = computed(() => {
  if (!selectedDate.value) return []
  return store.getPostsByDate(selectedDate.value.toISOString())
})

function selectDate(day) {
  selectedDate.value = day.fullDate
  emit('select', day.fullDate)
}

function goToToday() {
  const today = new Date()
  emit('navigate', today.getMonth() - props.currentDate.getMonth())
}
</script>

<style scoped>
.calendar-nav {
  background: #192734;
  border-radius: 20px;
  padding: 24px;
}

.calendar-header {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 24px;
}

.nav-btn {
  width: 40px;
  height: 40px;
  border: none;
  background: #38444d;
  border-radius: 50%;
  color: #fff;
  font-size: 24px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.nav-btn:hover {
  background: #1da1f2;
}

.calendar-title {
  flex: 1;
  text-align: center;
  font-size: 20px;
  font-weight: 700;
  color: #fff;
}

.today-btn {
  padding: 8px 16px;
  border: 1px solid #38444d;
  background: transparent;
  border-radius: 20px;
  color: #1da1f2;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.today-btn:hover {
  background: rgba(29, 161, 242, 0.1);
}

.calendar-grid {
  margin-bottom: 24px;
}

.weekdays {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 4px;
  margin-bottom: 8px;
}

.weekdays span {
  text-align: center;
  padding: 12px;
  font-size: 13px;
  font-weight: 600;
  color: #657786;
}

.days-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 4px;
}

.day-cell {
  aspect-ratio: 1;
  border: none;
  background: transparent;
  border-radius: 12px;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  transition: all 0.2s ease;
  position: relative;
}

.day-cell:hover {
  background: #38444d;
}

.day-cell.other-month {
  color: #3d5466;
}

.day-cell.today {
  background: rgba(29, 161, 242, 0.2);
}

.day-cell.today .day-number {
  color: #1da1f2;
  font-weight: 700;
}

.day-cell.selected {
  background: #1da1f2;
}

.day-cell.selected .day-number {
  color: #fff;
}

.day-number {
  font-size: 15px;
  color: #fff;
}

.post-indicator {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #1da1f2;
  position: absolute;
  bottom: 6px;
}

.day-cell.has-posts .post-indicator {
  background: #ff6b6b;
}

.date-detail {
  border-top: 1px solid #38444d;
  padding-top: 24px;
}

.detail-title {
  font-size: 18px;
  font-weight: 600;
  color: #fff;
  margin-bottom: 16px;
}

.date-posts {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.no-posts {
  text-align: center;
  padding: 24px;
  color: #657786;
}

.date-post-item {
  background: #15202b;
  border-radius: 16px;
  padding: 16px;
}

.date-post-item .post-content {
  color: #fff;
  font-size: 15px;
  line-height: 1.5;
  margin-bottom: 8px;
}

.post-emotion {
  font-size: 20px;
}
</style>
