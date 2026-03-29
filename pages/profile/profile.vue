<template>
  <view class="container">
    <!-- 用户信息卡片 -->
    <view class="user-card">
      <view class="user-avatar">
        <text class="avatar-text">{{ avatarText }}</text>
      </view>
      <view class="user-info">
        <text class="user-name">{{ profile.nickname || '未设置昵称' }}</text>
        <text class="user-desc">{{ userDesc }}</text>
      </view>
      <view class="edit-btn" @click="editProfile">
        <text class="edit-text">编辑</text>
      </view>
    </view>
    
    <!-- 目标进度 -->
    <view class="goal-card card">
      <view class="goal-header">
        <text class="card-title">目标进度</text>
        <text class="goal-percent">{{ goalPercent }}%</text>
      </view>
      <view class="progress-bar">
        <view class="progress-fill" :style="{ width: goalPercent + '%' }"></view>
      </view>
      <view class="goal-detail">
        <text class="goal-item">起始: {{ profile.startWeight || '--' }} kg</text>
        <text class="goal-item">当前: {{ currentWeight }} kg</text>
        <text class="goal-item">目标: {{ profile.targetWeight || '--' }} kg</text>
      </view>
    </view>
    
    <!-- 数据统计 -->
    <view class="stats-card card">
      <text class="card-title">我的数据</text>
      <view class="stats-grid">
        <view class="stats-item">
          <text class="stats-value">{{ recordDays }}</text>
          <text class="stats-label">记录天数</text>
        </view>
        <view class="stats-item">
          <text class="stats-value">{{ totalRecords }}</text>
          <text class="stats-label">总记录</text>
        </view>
        <view class="stats-item">
          <text class="stats-value">{{ streakDays }}</text>
          <text class="stats-label">连续打卡</text>
        </view>
        <view class="stats-item">
          <text class="stats-value">{{ achievements }}</text>
          <text class="stats-label">成就</text>
        </view>
      </view>
    </view>
    
    <!-- 设置列表 -->
    <view class="menu-card card">
      <view class="menu-item" @click="editProfile">
        <text class="menu-icon">👤</text>
        <text class="menu-text">个人资料</text>
        <text class="menu-arrow">›</text>
      </view>
      <view class="menu-item" @click="setReminder">
        <text class="menu-icon">⏰</text>
        <text class="menu-text">提醒设置</text>
        <text class="menu-arrow">›</text>
      </view>
      <view class="menu-item" @click="exportData">
        <text class="menu-icon">📤</text>
        <text class="menu-text">导出数据</text>
        <text class="menu-arrow">›</text>
      </view>
      <view class="menu-item" @click="clearData">
        <text class="menu-icon">🗑️</text>
        <text class="menu-text">清除数据</text>
        <text class="menu-arrow">›</text>
      </view>
    </view>
    
    <!-- 关于 -->
    <view class="about-card card">
      <view class="menu-item" @click="showAbout">
        <text class="menu-icon">ℹ️</text>
        <text class="menu-text">关于我们</text>
        <text class="menu-arrow">›</text>
      </view>
      <view class="menu-item">
        <text class="menu-icon">📱</text>
        <text class="menu-text">版本</text>
        <text class="menu-value">v1.0.0</text>
      </view>
    </view>
    
    <!-- 编辑资料弹窗 -->
    <uni-popup ref="profilePopup" type="bottom">
      <view class="popup-content">
        <view class="popup-header">
          <text class="popup-title">编辑个人资料</text>
          <text class="popup-close" @click="closePopup">✕</text>
        </view>
        
        <view class="form-item">
          <text class="form-label">昵称</text>
          <input 
            v-model="editForm.nickname" 
            class="form-input"
            placeholder="请输入昵称"
            maxlength="20"
          />
        </view>
        
        <view class="form-item">
          <text class="form-label">性别</text>
          <view class="form-radio">
            <view 
              class="radio-item" 
              :class="{ 'active': editForm.gender === 'male' }"
              @click="editForm.gender = 'male'"
            >
              男
            </view>
            <view 
              class="radio-item" 
              :class="{ 'active': editForm.gender === 'female' }"
              @click="editForm.gender = 'female'"
            >
              女
            </view>
          </view>
        </view>
        
        <view class="form-item">
          <text class="form-label">年龄</text>
          <input 
            v-model="editForm.age" 
            type="number"
            class="form-input"
            placeholder="请输入年龄"
          />
        </view>
        
        <view class="form-item">
          <text class="form-label">身高 (cm)</text>
          <input 
            v-model="editForm.height" 
            type="digit"
            class="form-input"
            placeholder="请输入身高"
          />
        </view>
        
        <view class="form-item">
          <text class="form-label">起始体重 (kg)</text>
          <input 
            v-model="editForm.startWeight" 
            type="digit"
            class="form-input"
            placeholder="请输入起始体重"
          />
        </view>
        
        <view class="form-item">
          <text class="form-label">目标体重 (kg)</text>
          <input 
            v-model="editForm.targetWeight" 
            type="digit"
            class="form-input"
            placeholder="请输入目标体重"
          />
        </view>
        
        <button class="save-btn btn-primary" @click="saveProfile">保存</button>
      </view>
    </uni-popup>
  </view>
</template>

<script>
import { 
  getProfile, 
  saveProfile as saveStorage,
  getWeightRecords,
  getStreak,
  getAchievements
} from '@/utils/storage.js'

export default {
  data() {
    return {
      profile: {},
      editForm: {
        nickname: '',
        gender: 'male',
        age: '',
        height: '',
        startWeight: '',
        targetWeight: ''
      }
    }
  },
  
  computed: {
    avatarText() {
      return this.profile.nickname ? this.profile.nickname[0] : '我'
    },
    
    userDesc() {
      if (!this.profile.height) return '设置资料，开启健康之旅'
      return `身高 ${this.profile.height}cm | ${this.profile.gender === 'male' ? '男' : '女'}`
    },
    
    currentWeight() {
      const records = getWeightRecords()
      if (records.length > 0) {
        return records[0].weight
      }
      return this.profile.startWeight || '--'
    },
    
    goalPercent() {
      if (!this.profile.startWeight || !this.profile.targetWeight || !this.currentWeight || this.currentWeight === '--') {
        return 0
      }
      const total = this.profile.startWeight - this.profile.targetWeight
      const current = this.profile.startWeight - parseFloat(this.currentWeight)
      if (total <= 0) return 0
      return Math.min(100, Math.max(0, Math.round((current / total) * 100)))
    },
    
    recordDays() {
      const records = getWeightRecords()
      const days = new Set(records.map(r => r.createdAt.split('T')[0]))
      return days.size
    },
    
    totalRecords() {
      return getWeightRecords().length
    },
    
    streakDays() {
      return getStreak()
    },
    
    achievements() {
      return getAchievements().length
    }
  },
  
  onShow() {
    this.loadData()
  },
  
  methods: {
    loadData() {
      this.profile = getProfile()
    },
    
    editProfile() {
      this.editForm = {
        nickname: this.profile.nickname || '',
        gender: this.profile.gender || 'male',
        age: this.profile.age || '',
        height: this.profile.height || '',
        startWeight: this.profile.startWeight || '',
        targetWeight: this.profile.targetWeight || ''
      }
      this.$refs.profilePopup.open()
    },
    
    closePopup() {
      this.$refs.profilePopup.close()
    },
    
    saveProfile() {
      const profile = {
        ...this.profile,
        nickname: this.editForm.nickname,
        gender: this.editForm.gender,
        age: parseInt(this.editForm.age) || 0,
        height: parseFloat(this.editForm.height) || 0,
        startWeight: parseFloat(this.editForm.startWeight) || 0,
        targetWeight: parseFloat(this.editForm.targetWeight) || 0,
        updatedAt: new Date().toISOString()
      }
      
      saveStorage(profile)
      this.profile = profile
      this.closePopup()
      
      uni.showToast({ title: '保存成功', icon: 'success' })
    },
    
    setReminder() {
      uni.showModal({
        title: '提醒设置',
        content: '是否开启每日记录提醒？',
        success: (res) => {
          if (res.confirm) {
            // #ifdef MP-WEIXIN
            uni.requestSubscribeMessage({
              tmplIds: ['模板ID'],
              success: () => {
                uni.showToast({ title: '设置成功', icon: 'success' })
              }
            })
            // #endif
            // #ifndef MP-WEIXIN
            uni.showToast({ title: '功能开发中', icon: 'none' })
            // #endif
          }
        }
      })
    },
    
    exportData() {
      const records = getWeightRecords()
      if (records.length === 0) {
        uni.showToast({ title: '暂无数据可导出', icon: 'none' })
        return
      }
      
      // 生成 CSV
      let csv = '日期,体重(kg),备注\n'
      records.forEach(r => {
        csv += `${r.createdAt.split('T')[0]},${r.weight},\n`
      })
      
      // #ifdef H5
      // H5 端下载
      const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `体重记录_${new Date().toISOString().split('T')[0]}.csv`
      a.click()
      URL.revokeObjectURL(url)
      // #endif
      
      // #ifndef H5
      uni.showToast({ title: '已复制到剪贴板', icon: 'success' })
      uni.setClipboardData({
        data: csv,
        success: () => {
          uni.showToast({ title: '已复制到剪贴板', icon: 'success' })
        }
      })
      // #endif
    },
    
    clearData() {
      uni.showModal({
        title: '确认清除',
        content: '清除后数据将无法恢复，确定要清除吗？',
        confirmColor: '#f44336',
        success: (res) => {
          if (res.confirm) {
            uni.clearStorageSync()
            this.loadData()
            uni.showToast({ title: '已清除', icon: 'success' })
          }
        }
      })
    },
    
    showAbout() {
      uni.showModal({
        title: '关于减肥记录',
        content: '减肥记录是一款帮助你健康减重的工具应用。\n\n功能：\n• 体重记录与趋势分析\n• 打卡激励系统\n• 营养师食谱推荐\n• 成就徽章系统\n\n愿你遇见更好的自己 💪',
        showCancel: false,
        confirmText: '知道了'
      })
    }
  }
}
</script>

<style scoped>
.container {
  padding: 20rpx;
  padding-bottom: 40rpx;
}

/* 用户卡片 */
.user-card {
  display: flex;
  align-items: center;
  padding: 32rpx 24rpx;
  background: linear-gradient(135deg, #4CAF50 0%, #81C784 100%);
  border-radius: 24rpx;
  margin-bottom: 24rpx;
}

.user-avatar {
  width: 100rpx;
  height: 100rpx;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.3);
  display: flex;
  align-items: center;
  justify-content: center;
}

.avatar-text {
  font-size: 48rpx;
  color: #fff;
  font-weight: bold;
}

.user-info {
  flex: 1;
  margin-left: 24rpx;
}

.user-name {
  font-size: 36rpx;
  font-weight: bold;
  color: #fff;
  display: block;
}

.user-desc {
  font-size: 24rpx;
  color: rgba(255, 255, 255, 0.8);
  margin-top: 8rpx;
  display: block;
}

.edit-btn {
  padding: 12rpx 24rpx;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 24rpx;
}

.edit-text {
  font-size: 24rpx;
  color: #fff;
}

/* 目标进度 */
.goal-card {
  padding: 24rpx;
  margin-bottom: 24rpx;
}

.goal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16rpx;
}

.goal-percent {
  font-size: 32rpx;
  font-weight: bold;
  color: #4CAF50;
}

.progress-bar {
  height: 16rpx;
  background: #f5f5f5;
  border-radius: 8rpx;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #4CAF50 0%, #81C784 100%);
  border-radius: 8rpx;
  transition: width 0.3s;
}

.goal-detail {
  display: flex;
  justify-content: space-between;
  margin-top: 16rpx;
}

.goal-item {
  font-size: 24rpx;
  color: #666;
}

/* 数据统计 */
.stats-card {
  padding: 24rpx;
  margin-bottom: 24rpx;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16rpx;
}

.stats-item {
  text-align: center;
}

.stats-value {
  font-size: 36rpx;
  font-weight: bold;
  color: #333;
  display: block;
}

.stats-label {
  font-size: 22rpx;
  color: #999;
  margin-top: 8rpx;
  display: block;
}

/* 菜单卡片 */
.menu-card {
  padding: 0;
  margin-bottom: 24rpx;
  overflow: hidden;
}

.menu-item {
  display: flex;
  align-items: center;
  padding: 28rpx 24rpx;
  border-bottom: 1rpx solid #f5f5f5;
}

.menu-item:last-child {
  border-bottom: none;
}

.menu-icon {
  font-size: 36rpx;
  margin-right: 20rpx;
}

.menu-text {
  flex: 1;
  font-size: 28rpx;
  color: #333;
}

.menu-arrow {
  font-size: 32rpx;
  color: #ccc;
}

.menu-value {
  font-size: 26rpx;
  color: #999;
}

/* 关于卡片 */
.about-card {
  padding: 0;
  overflow: hidden;
}

/* 弹窗样式 */
.popup-content {
  background: #fff;
  border-radius: 24rpx 24rpx 0 0;
  padding: 32rpx;
  max-height: 80vh;
  overflow-y: auto;
}

.popup-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 32rpx;
}

.popup-title {
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
}

.popup-close {
  font-size: 32rpx;
  color: #999;
  padding: 8rpx;
}

.form-item {
  margin-bottom: 24rpx;
}

.form-label {
  font-size: 26rpx;
  color: #666;
  margin-bottom: 12rpx;
  display: block;
}

.form-input {
  width: 100%;
  padding: 20rpx 24rpx;
  background: #f5f5f5;
  border-radius: 12rpx;
  font-size: 28rpx;
}

.form-radio {
  display: flex;
  gap: 20rpx;
}

.radio-item {
  flex: 1;
  text-align: center;
  padding: 20rpx 0;
  background: #f5f5f5;
  border-radius: 12rpx;
  font-size: 28rpx;
  color: #666;
}

.radio-item.active {
  background: #e8f5e9;
  color: #4CAF50;
  border: 2rpx solid #4CAF50;
}

.save-btn {
  width: 100%;
  margin-top: 32rpx;
}
</style>
