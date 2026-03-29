<template>
  <view class="container">
    <!-- 顶部统计卡片 -->
    <view class="stats-card">
      <view class="stats-header">
        <view class="greeting">
          <text class="greeting-text">{{ greeting }}</text>
          <text class="nickname">{{ profile.nickname || '小伙伴' }}</text>
        </view>
        <view class="date">{{ today }}</view>
      </view>
      
      <view class="weight-display">
        <text class="current-weight">{{ currentWeight }}</text>
        <text class="unit">kg</text>
      </view>
      
      <view class="weight-info">
        <view class="info-item">
          <text class="label">目标</text>
          <text class="value">{{ profile.targetWeight || '--' }} kg</text>
        </view>
        <view class="divider"></view>
        <view class="info-item">
          <text class="label">已减</text>
          <text class="value highlight" :class="weightLossClass">{{ weightLoss }}</text>
        </view>
        <view class="divider"></view>
        <view class="info-item">
          <text class="label">距离目标</text>
          <text class="value">{{ distanceToGoal }}</text>
        </view>
      </view>
    </view>
    
    <!-- 打卡区域 -->
    <view class="checkin-card card">
      <view class="checkin-header">
        <view class="streak">
          <text class="streak-num">{{ streak }}</text>
          <text class="streak-label">天连续打卡</text>
        </view>
        <button 
          class="checkin-btn" 
          :class="{ 'checked': isTodayCheckedIn }"
          @click="handleCheckIn"
        >
          {{ isTodayCheckedIn ? '已打卡 ✓' : '今日打卡' }}
        </button>
      </view>
      
      <!-- 本周打卡日历 -->
      <view class="week-calendar">
        <view 
          v-for="(day, index) in weekDays" 
          :key="index" 
          class="day-item"
          :class="{ 'checked': day.checked, 'today': day.isToday }"
        >
          <text class="day-name">{{ day.name }}</text>
          <view class="day-dot"></view>
        </view>
      </view>
    </view>
    
    <!-- 记录体重 -->
    <view class="record-card card">
      <view class="record-header">
        <text class="title">记录今日体重</text>
      </view>
      
      <view class="weight-input-area">
        <input 
          type="digit" 
          v-model="inputWeight" 
          class="weight-input"
          placeholder="输入体重"
          :value="currentWeight"
        />
        <text class="input-unit">kg</text>
      </view>
      
      <button class="record-btn btn-primary" @click="saveWeight">
        保存记录
      </button>
    </view>
    
    <!-- 最近记录 -->
    <view class="history-card card">
      <view class="history-header">
        <text class="title">最近记录</text>
        <text class="more" @click="goToChart">查看全部</text>
      </view>
      
      <view class="record-list">
        <view 
          v-for="record in recentRecords" 
          :key="record.id" 
          class="record-item"
        >
          <view class="record-left">
            <text class="record-weight">{{ record.weight }} kg</text>
            <text class="record-change" :class="getChangeClass(record.change)">
              {{ formatChange(record.change) }}
            </text>
          </view>
          <text class="record-date">{{ formatDate(record.createdAt) }}</text>
        </view>
        
        <view v-if="recentRecords.length === 0" class="empty-tip">
          暂无记录，开始记录你的体重吧~
        </view>
      </view>
    </view>
    
    <!-- 每日激励 -->
    <view class="motivation-card card">
      <text class="motivation-text">{{ motivation }}</text>
    </view>
  </view>
</template>

<script>
import { 
  getProfile, 
  getWeightRecords, 
  addWeightRecord,
  isTodayCheckedIn,
  checkIn,
  getStreak,
  formatDate as formatDateUtil
} from '@/utils/storage.js'

export default {
  data() {
    return {
      profile: {},
      records: [],
      inputWeight: '',
      isTodayCheckedIn: false,
      streak: 0,
      motivations: [
        '每一天的努力，都是为了遇见更好的自己 💪',
        '坚持就是胜利，你已经做得很棒了！🌟',
        '健康的身体是最大的财富 🏃',
        '今天的选择，决定明天的你 ✨',
        '别放弃，你离目标越来越近了！🎯',
        '自律给我自由 🔥',
        '今天的汗水，是明天的骄傲 💧'
      ]
    }
  },
  
  computed: {
    greeting() {
      const hour = new Date().getHours()
      if (hour < 6) return '夜深了'
      if (hour < 12) return '早上好'
      if (hour < 14) return '中午好'
      if (hour < 18) return '下午好'
      return '晚上好'
    },
    
    today() {
      return formatDateUtil(new Date(), 'MM月DD日')
    },
    
    currentWeight() {
      if (this.records.length > 0) {
        return this.records[0].weight
      }
      return this.profile.startWeight || '--'
    },
    
    weightLoss() {
      if (!this.profile.startWeight || !this.currentWeight || this.currentWeight === '--') {
        return '-- kg'
      }
      const loss = this.profile.startWeight - parseFloat(this.currentWeight)
      if (loss > 0) return `-${loss.toFixed(1)} kg`
      if (loss < 0) return `+${Math.abs(loss).toFixed(1)} kg`
      return '0 kg'
    },
    
    weightLossClass() {
      if (!this.profile.startWeight) return ''
      const loss = this.profile.startWeight - parseFloat(this.currentWeight)
      return loss > 0 ? 'positive' : loss < 0 ? 'negative' : ''
    },
    
    distanceToGoal() {
      if (!this.profile.targetWeight || !this.currentWeight || this.currentWeight === '--') {
        return '-- kg'
      }
      const distance = parseFloat(this.currentWeight) - this.profile.targetWeight
      if (distance > 0) return `${distance.toFixed(1)} kg`
      return '已达成 🎉'
    },
    
    weekDays() {
      const days = ['日', '一', '二', '三', '四', '五', '六']
      const today = new Date()
      const todayIndex = today.getDay()
      const checkIns = uni.getStorageSync('checkIns') || {}
      
      return days.map((name, index) => {
        const date = new Date(today)
        date.setDate(today.getDate() - todayIndex + index)
        const dateStr = date.toISOString().split('T')[0]
        
        return {
          name,
          isToday: index === todayIndex,
          checked: !!checkIns[dateStr]
        }
      })
    },
    
    recentRecords() {
      return this.records.slice(0, 5).map((record, index, arr) => {
        if (index < arr.length - 1) {
          record.change = record.weight - arr[index + 1].weight
        }
        return record
      })
    },
    
    motivation() {
      const index = new Date().getDate() % this.motivations.length
      return this.motivations[index]
    }
  },
  
  onShow() {
    this.loadData()
  },
  
  onPullDownRefresh() {
    this.loadData()
    uni.stopPullDownRefresh()
  },
  
  methods: {
    loadData() {
      this.profile = getProfile()
      this.records = getWeightRecords()
      this.isTodayCheckedIn = isTodayCheckedIn()
      this.streak = getStreak()
      
      // 设置输入框默认值
      if (this.records.length > 0) {
        this.inputWeight = this.records[0].weight
      }
    },
    
    handleCheckIn() {
      if (this.isTodayCheckedIn) {
        uni.showToast({ title: '今日已打卡', icon: 'none' })
        return
      }
      
      checkIn()
      this.isTodayCheckedIn = true
      this.streak = getStreak()
      
      uni.showToast({ title: '打卡成功！', icon: 'success' })
      
      // 检查成就
      this.checkAchievements()
    },
    
    saveWeight() {
      if (!this.inputWeight) {
        uni.showToast({ title: '请输入体重', icon: 'none' })
        return
      }
      
      const weight = parseFloat(this.inputWeight)
      if (isNaN(weight) || weight <= 0 || weight > 500) {
        uni.showToast({ title: '请输入有效体重', icon: 'none' })
        return
      }
      
      addWeightRecord({ weight })
      this.records = getWeightRecords()
      this.inputWeight = weight.toString()
      
      uni.showToast({ title: '记录成功！', icon: 'success' })
      
      // 检查成就
      this.checkAchievements()
    },
    
    checkAchievements() {
      // TODO: 检查并解锁成就
    },
    
    formatDate(date) {
      return formatDateUtil(date, 'MM-DD')
    },
    
    formatChange(change) {
      if (change === undefined || change === null) return ''
      if (change > 0) return `+${change.toFixed(1)}`
      return change.toFixed(1)
    },
    
    getChangeClass(change) {
      if (!change) return ''
      return change > 0 ? 'up' : change < 0 ? 'down' : ''
    },
    
    goToChart() {
      uni.switchTab({ url: '/pages/chart/chart' })
    }
  }
}
</script>

<style scoped>
.container {
  padding: 20rpx;
  padding-bottom: 40rpx;
}

/* 统计卡片 */
.stats-card {
  background: linear-gradient(135deg, #4CAF50 0%, #81C784 100%);
  border-radius: 24rpx;
  padding: 32rpx;
  margin-bottom: 24rpx;
  color: #fff;
}

.stats-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24rpx;
}

.greeting-text {
  font-size: 28rpx;
  opacity: 0.9;
}

.nickname {
  font-size: 32rpx;
  font-weight: bold;
  margin-left: 12rpx;
}

.date {
  font-size: 24rpx;
  opacity: 0.8;
}

.weight-display {
  display: flex;
  align-items: baseline;
  justify-content: center;
  margin: 24rpx 0;
}

.current-weight {
  font-size: 96rpx;
  font-weight: bold;
}

.unit {
  font-size: 32rpx;
  margin-left: 12rpx;
  opacity: 0.8;
}

.weight-info {
  display: flex;
  justify-content: space-around;
  align-items: center;
  margin-top: 24rpx;
  padding-top: 24rpx;
  border-top: 1rpx solid rgba(255, 255, 255, 0.2);
}

.info-item {
  text-align: center;
}

.info-item .label {
  font-size: 24rpx;
  opacity: 0.8;
  display: block;
}

.info-item .value {
  font-size: 32rpx;
  font-weight: bold;
  margin-top: 8rpx;
  display: block;
}

.info-item .value.highlight.positive {
  color: #fff;
}

.info-item .value.highlight.negative {
  color: #ffcdd2;
}

.divider {
  width: 1rpx;
  height: 48rpx;
  background: rgba(255, 255, 255, 0.2);
}

/* 打卡卡片 */
.checkin-card {
  padding: 24rpx;
}

.checkin-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24rpx;
}

.streak {
  display: flex;
  align-items: baseline;
}

.streak-num {
  font-size: 48rpx;
  font-weight: bold;
  color: #4CAF50;
}

.streak-label {
  font-size: 24rpx;
  color: #999;
  margin-left: 12rpx;
}

.checkin-btn {
  background: linear-gradient(135deg, #4CAF50 0%, #81C784 100%);
  color: #fff;
  border: none;
  border-radius: 40rpx;
  padding: 16rpx 32rpx;
  font-size: 28rpx;
}

.checkin-btn.checked {
  background: #e8f5e9;
  color: #4CAF50;
}

.week-calendar {
  display: flex;
  justify-content: space-between;
}

.day-item {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.day-name {
  font-size: 24rpx;
  color: #999;
  margin-bottom: 12rpx;
}

.day-dot {
  width: 32rpx;
  height: 32rpx;
  border-radius: 50%;
  background: #f5f5f5;
}

.day-item.today .day-name {
  color: #4CAF50;
  font-weight: bold;
}

.day-item.today .day-dot {
  border: 2rpx solid #4CAF50;
}

.day-item.checked .day-dot {
  background: #4CAF50;
}

/* 记录卡片 */
.record-card {
  padding: 24rpx;
}

.record-header {
  margin-bottom: 24rpx;
}

.title {
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
}

.weight-input-area {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 24rpx;
}

.weight-input {
  font-size: 64rpx;
  font-weight: bold;
  text-align: center;
  width: 300rpx;
  background: transparent;
}

.input-unit {
  font-size: 32rpx;
  color: #999;
  margin-left: 12rpx;
}

.record-btn {
  width: 100%;
}

/* 历史记录 */
.history-card {
  padding: 24rpx;
}

.history-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20rpx;
}

.more {
  font-size: 24rpx;
  color: #4CAF50;
}

.record-list {
  max-height: 400rpx;
  overflow-y: auto;
}

.record-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20rpx 0;
  border-bottom: 1rpx solid #f5f5f5;
}

.record-item:last-child {
  border-bottom: none;
}

.record-left {
  display: flex;
  align-items: center;
}

.record-weight {
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
}

.record-change {
  font-size: 24rpx;
  margin-left: 16rpx;
  padding: 4rpx 12rpx;
  border-radius: 8rpx;
  background: #f5f5f5;
}

.record-change.up {
  background: #ffebee;
  color: #f44336;
}

.record-change.down {
  background: #e8f5e9;
  color: #4CAF50;
}

.record-date {
  font-size: 24rpx;
  color: #999;
}

.empty-tip {
  text-align: center;
  padding: 40rpx;
  color: #999;
  font-size: 28rpx;
}

/* 激励卡片 */
.motivation-card {
  padding: 32rpx;
  text-align: center;
}

.motivation-text {
  font-size: 28rpx;
  color: #666;
  line-height: 1.6;
}
</style>
