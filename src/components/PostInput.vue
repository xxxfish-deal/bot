<template>
  <div class="post-input" :class="{ 'is-modal': isModal }">
    <div class="input-header">
      <div class="avatar">😀</div>
      <textarea
        ref="textareaRef"
        v-model="content"
        placeholder="今天发生了什么..."
        @input="autoResize"
        @keydown.ctrl.enter="handleSubmit"
        @keydown.meta.enter="handleSubmit"
      ></textarea>
    </div>

    <div v-if="uploadedImages.length > 0" class="images-preview">
      <div v-for="(img, index) in uploadedImages" :key="index" class="image-item">
        <img :src="img" alt="上传的图片" />
        <button class="remove-image" @click="removeImage(index)">✕</button>
      </div>
    </div>

    <div class="input-footer">
      <div class="input-actions">
        <!-- 图片上传 -->
        <label class="action-btn image-upload">
          <input 
            type="file" 
            accept="image/*" 
            multiple 
            @change="handleImageUpload"
            hidden
          />
          <span>📷</span>
        </label>

        <!-- 情绪选择 -->
        <div class="emotion-selector">
          <button class="action-btn emotion-btn" @click="showEmotions = !showEmotions">
            {{ selectedEmotion?.emoji || '😊' }}
          </button>
          <div v-if="showEmotions" class="emotion-dropdown">
            <button 
              v-for="emo in emotions" 
              :key="emo.value"
              class="emotion-option"
              :class="{ active: selectedEmotion?.value === emo.value }"
              @click="selectEmotion(emo)"
            >
              {{ emo.emoji }} {{ emo.label }}
            </button>
          </div>
        </div>
      </div>

      <div class="input-meta">
        <span class="char-count" :class="{ warning: content.length > 500 }">
          {{ content.length }}
        </span>
        <button 
          class="submit-btn" 
          :disabled="!canSubmit"
          @click="handleSubmit"
        >
          发布
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'

const props = defineProps({
  isModal: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['submit', 'close'])

const content = ref('')
const selectedEmotion = ref(null)
const uploadedImages = ref([])
const showEmotions = ref(false)
const textareaRef = ref(null)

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

const canSubmit = computed(() => {
  return content.value.trim().length > 0 || uploadedImages.value.length > 0
})

function autoResize() {
  if (textareaRef.value) {
    textareaRef.value.style.height = 'auto'
    textareaRef.value.style.height = Math.min(textareaRef.value.scrollHeight, 200) + 'px'
  }
}

function selectEmotion(emotion) {
  selectedEmotion.value = emotion
  showEmotions.value = false
}

function handleImageUpload(event) {
  const files = Array.from(event.target.files)
  files.forEach(file => {
    const reader = new FileReader()
    reader.onload = (e) => {
      uploadedImages.value.push(e.target.result)
    }
    reader.readAsDataURL(file)
  })
  event.target.value = ''
}

function removeImage(index) {
  uploadedImages.value.splice(index, 1)
}

function handleSubmit() {
  if (!canSubmit.value) return
  
  emit('submit', {
    content: content.value.trim(),
    emotion: selectedEmotion.value?.value || null,
    emotionEmoji: selectedEmotion.value?.emoji || null,
    images: uploadedImages.value
  })
  
  // 重置表单
  content.value = ''
  selectedEmotion.value = null
  uploadedImages.value = []
  if (textareaRef.value) {
    textareaRef.value.style.height = 'auto'
  }
}

function handleClickOutside(event) {
  if (showEmotions.value && !event.target.closest('.emotion-selector')) {
    showEmotions.value = false
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
  autoResize()
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>

<style scoped>
.post-input {
  background: #192734;
  border-radius: 20px;
  padding: 20px;
  margin-bottom: 20px;
}

.post-input.is-modal {
  border-radius: 0;
  margin: 0;
}

.input-header {
  display: flex;
  gap: 16px;
}

.avatar {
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

textarea {
  flex: 1;
  background: transparent;
  border: none;
  outline: none;
  color: #fff;
  font-size: 20px;
  resize: none;
  min-height: 60px;
  font-family: inherit;
  line-height: 1.4;
}

textarea::placeholder {
  color: #657786;
}

.input-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid #38444d;
}

.input-actions {
  display: flex;
  gap: 8px;
}

.action-btn {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: none;
  background: transparent;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  transition: background 0.2s ease;
}

.action-btn:hover {
  background: rgba(29, 161, 242, 0.1);
}

.emotion-selector {
  position: relative;
}

.emotion-dropdown {
  position: absolute;
  bottom: 100%;
  left: 0;
  background: #192734;
  border: 1px solid #38444d;
  border-radius: 16px;
  padding: 12px;
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px;
  margin-bottom: 8px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3);
  min-width: 240px;
}

.emotion-option {
  padding: 10px 12px;
  border: none;
  background: transparent;
  color: #fff;
  border-radius: 12px;
  cursor: pointer;
  transition: background 0.2s ease;
  text-align: left;
}

.emotion-option:hover,
.emotion-option.active {
  background: rgba(29, 161, 242, 0.1);
}

.input-meta {
  display: flex;
  align-items: center;
  gap: 16px;
}

.char-count {
  font-size: 14px;
  color: #657786;
}

.char-count.warning {
  color: #ff6b6b;
}

.submit-btn {
  padding: 10px 24px;
  background: linear-gradient(135deg, #1da1f2, #ff6b6b);
  border: none;
  border-radius: 25px;
  color: white;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: opacity 0.2s ease;
}

.submit-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.images-preview {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 16px;
  padding-left: 64px;
}

.image-item {
  position: relative;
  width: 120px;
  height: 120px;
  border-radius: 16px;
  overflow: hidden;
}

.image-item img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.remove-image {
  position: absolute;
  top: 8px;
  right: 8px;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  border: none;
  background: rgba(0, 0, 0, 0.7);
  color: white;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
}
</style>
