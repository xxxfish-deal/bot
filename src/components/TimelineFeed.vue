<template>
  <div class="timeline-feed" ref="feedRef">
    <div v-if="posts.length === 0" class="empty-state">
      <div class="empty-icon">📭</div>
      <p class="empty-text">还没有日记</p>
      <p class="empty-hint">开始记录你的日常生活吧！</p>
    </div>

    <TransitionGroup name="post">
      <div 
        v-for="post in posts" 
        :key="post.id" 
        class="post-item"
        ref="postRefs"
      >
        <div class="post-avatar">😀</div>
        
        <div class="post-content">
          <div class="post-header">
            <span class="post-author">我</span>
            <span class="post-time">{{ formatTime(post.createdAt) }}</span>
            <span v-if="post.emotionEmoji" class="post-emotion">
              {{ post.emotionEmoji }}
            </span>
          </div>
          
          <p class="post-text">{{ post.content }}</p>
          
          <div v-if="post.images?.length" class="post-images">
            <div 
              v-for="(img, index) in post.images" 
              :key="index"
              class="post-image"
              :class="{ 'single': post.images.length === 1 }"
            >
              <img :src="img" alt="日记图片" loading="lazy" />
            </div>
          </div>
          
          <div class="post-actions">
            <button class="action-btn" @click="handleEdit(post)">
              ✏️
            </button>
            <button class="action-btn" @click="handleDelete(post.id)">
              🗑️
            </button>
          </div>
        </div>
      </div>
    </TransitionGroup>

    <div v-if="loading" class="loading-more">
      <div class="loading-spinner"></div>
      <span>加载中...</span>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { formatDistanceToNow } from 'date-fns'
import { zhCN } from 'date-fns/locale'

const props = defineProps({
  posts: {
    type: Array,
    default: () => []
  }
})

const emit = defineEmits(['delete', 'update'])

const feedRef = ref(null)
const postRefs = ref([])
const loading = ref(false)
const page = ref(1)
const hasMore = ref(true)

function formatTime(date) {
  try {
    return formatDistanceToNow(new Date(date), { 
      addSuffix: true,
      locale: zhCN 
    })
  } catch (e) {
    return '刚刚'
  }
}

function handleDelete(id) {
  if (confirm('确定要删除这条日记吗？')) {
    emit('delete', id)
  }
}

function handleEdit(post) {
  emit('update', {
    id: post.id,
    content: post.content,
    emotion: post.emotion,
    emotionEmoji: post.emotionEmoji,
    images: post.images
  })
}

function handleIntersect(entries) {
  const lastEntry = entries[entries.length - 1]
  if (lastEntry.isIntersecting && hasMore.value && !loading.value) {
    loadMore()
  }
}

function loadMore() {
  loading.value = true
  // 模拟加载更多
  setTimeout(() => {
    loading.value = false
    hasMore.value = false // 暂时禁用无限滚动
  }, 500)
}

let observer = null

onMounted(() => {
  if (feedRef.value && props.posts.length > 5) {
    observer = new IntersectionObserver(handleIntersect, {
      root: feedRef.value,
      threshold: 0.1
    })
    
    const lastPost = postRefs.value[postRefs.value.length - 1]
    if (lastPost) {
      observer.observe(lastPost)
    }
  }
})

onUnmounted(() => {
  if (observer) {
    observer.disconnect()
  }
})
</script>

<style scoped>
.timeline-feed {
  display: flex;
  flex-direction: column;
}

.empty-state {
  text-align: center;
  padding: 60px 20px;
  color: #657786;
}

.empty-icon {
  font-size: 64px;
  margin-bottom: 16px;
}

.empty-text {
  font-size: 20px;
  font-weight: 600;
  color: #fff;
  margin-bottom: 8px;
}

.empty-hint {
  font-size: 15px;
}

.post-item {
  display: flex;
  gap: 16px;
  padding: 20px;
  border-bottom: 1px solid #38444d;
  transition: background 0.2s ease;
}

.post-item:hover {
  background: rgba(255, 255, 255, 0.02);
}

.post-avatar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: linear-gradient(135deg, #1da1f2, #ff6b6b);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  flex-shrink: 0;
}

.post-content {
  flex: 1;
  min-width: 0;
}

.post-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.post-author {
  font-weight: 700;
  color: #fff;
}

.post-time {
  color: #657786;
  font-size: 15px;
}

.post-emotion {
  font-size: 18px;
}

.post-text {
  color: #fff;
  font-size: 17px;
  line-height: 1.5;
  white-space: pre-wrap;
  word-break: break-word;
}

.post-images {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  margin-top: 16px;
}

.post-image {
  border-radius: 16px;
  overflow: hidden;
  aspect-ratio: 1;
}

.post-image.single {
  max-width: 300px;
}

.post-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  cursor: pointer;
  transition: transform 0.2s ease;
}

.post-image img:hover {
  transform: scale(1.02);
}

.post-actions {
  display: flex;
  gap: 8px;
  margin-top: 16px;
}

.action-btn {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  border: none;
  background: transparent;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  transition: all 0.2s ease;
}

.action-btn:hover {
  background: rgba(29, 161, 242, 0.1);
}

.loading-more {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 20px;
  color: #657786;
}

.loading-spinner {
  width: 24px;
  height: 24px;
  border: 3px solid #38444d;
  border-top-color: #1da1f2;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

/* 过渡动画 */
.post-enter-active,
.post-leave-active {
  transition: all 0.3s ease;
}

.post-enter-from {
  opacity: 0;
  transform: translateY(-20px);
}

.post-leave-to {
  opacity: 0;
  transform: translateX(-20px);
}
</style>
