import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useDiaryStore = defineStore('diary', () => {
  const posts = ref([])
  const STORAGE_KEY = 'diary-posts'

  function loadFromStorage() {
    try {
      const data = localStorage.getItem(STORAGE_KEY)
      if (data) {
        posts.value = JSON.parse(data)
      }
    } catch (e) {
      console.error('Failed to load posts:', e)
    }
  }

  function saveToStorage() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(posts.value))
    } catch (e) {
      console.error('Failed to save posts:', e)
    }
  }

  function addPost(postData) {
    const newPost = {
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...postData
    }
    posts.value.unshift(newPost)
    saveToStorage()
    return newPost
  }

  function deletePost(id) {
    const index = posts.value.findIndex(p => p.id === id)
    if (index !== -1) {
      posts.value.splice(index, 1)
      saveToStorage()
    }
  }

  function updatePost(postData) {
    const index = posts.value.findIndex(p => p.id === postData.id)
    if (index !== -1) {
      posts.value[index] = {
        ...posts.value[index],
        ...postData,
        updatedAt: new Date().toISOString()
      }
      saveToStorage()
    }
  }

  function getPostsByDate(date) {
    const targetDate = new Date(date).toDateString()
    return posts.value.filter(p => 
      new Date(p.createdAt).toDateString() === targetDate
    )
  }

  function getMemoriesFromLastYear() {
    const today = new Date()
    const lastYear = new Date(today)
    lastYear.setFullYear(lastYear.getFullYear() - 1)
    
    return posts.value.filter(post => {
      const postDate = new Date(post.createdAt)
      return postDate.getMonth() === lastYear.getMonth() &&
             postDate.getDate() === lastYear.getDate()
    })
  }

  const stats = computed(() => ({
    total: posts.value.length,
    thisWeek: posts.value.filter(p => {
      const weekAgo = new Date()
      weekAgo.setDate(weekAgo.getDate() - 7)
      return new Date(p.createdAt) > weekAgo
    }).length,
    emotions: posts.value.reduce((acc, post) => {
      if (post.emotion) {
        acc[post.emotion] = (acc[post.emotion] || 0) + 1
      }
      return acc
    }, {})
  }))

  return {
    posts,
    loadFromStorage,
    addPost,
    deletePost,
    updatePost,
    getPostsByDate,
    getMemoriesFromLastYear,
    stats
  }
})
