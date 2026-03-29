<template>
  <view class="container">
    <!-- 时间选择 -->
    <view class="time-tabs">
      <view 
        v-for="tab in timeTabs" 
        :key="tab.value" 
        class="tab-item"
        :class="{ 'active': activeTab === tab.value }"
        @click="switchTab(tab.value)"
      >
        {{ tab.label }}
      </view>
    </view>
    
    <!-- 体重趋势图 -->
    <view class="chart-card card">
      <view class="chart-header">
        <text class="title">体重趋势</text>
        <view class="chart-summary">
          <text class="summary-item">
            最高: {{ maxWeight }} kg
          </text>
          <text class="summary-item">
            最低: {{ minWeight }} kg
          </text>
          <text class="summary-item highlight">
            变化: {{ weightChange }}
          </text>
        </view>
      </view>
      
      <!-- 简易图表 -->
      <view class="chart-container">
        <view class="chart-y-axis">
          <text v-for="(label, index) in yLabels" :key="index" class="y-label">
            {{ label }}
          </text>
        </view>
        <view class="chart-area">
          <view class="chart-bars">
            <view 
              v-for="(point, index) in chartPoints" 
              :key="index" 
              class="chart-bar"
              :style="{ height: point.height + '%', background: point.color }"
            >
              <view class="bar-tooltip">{{ point.weight }}kg</view>
            </view>
          </view>
          <view class="chart-x-axis">
            <text v-for="(label, index) in xLabels" :key="index" class="x-label">
              {{ label }}
            </text>
          </view>
        </view>
      </view>
    </view>
    
    <!-- 统计数据 -->
    <view class="stats-grid">
      <view class="stat-item card">
        <text class="stat-value">{{ avgWeight }}</text>
        <text class="stat-label">平均体重</text>
      </view>
      <view class="stat-item card">
        <text class="stat-value">{{ recordCount }}</text>
        <text class="stat-label">记录次数</text>
      </view>
      <view class="stat-item card">
        <text class="stat-value">{{ streakDays }}</text>
        <text class="stat-label">连续打卡</text>
      </view>
      <view class="stat-item card">
        <text class="stat-value">{{ bmi }}</text>
        <text class="stat-label">BMI</text>
      </view>
    </view>
    
    <!-- BMI 分析 -->
    <view class="bmi-card card">
      <view class="bmi-header">
        <text class="title">BMI 分析</text>
        <text class="bmi-status" :style="{ color: bmiStatus.color }">
          {{ bmiStatus.status }}
        </text>
      </view>
      
      <view class="bmi-bar">
        <view class="bmi-range">
          <text class="range-label">偏瘦</text>
          <text class="range-label">正常</text>
          <text class="range-label">偏胖</text>
          <text class="range-label">肥胖</text>
        </view>
        <view class="bmi-progress">
          <view class="bmi-indicator" :style="{ left: bmiPosition + '%' }"></view>
        </view>
      </view>
      
      <text class="bmi-advice">{{ bmiStatus.advice }}</text>
    </view>
    
    <!-- 成就展示 -->
    <view class="achievement-card card">
      <view class="achievement-header">
        <text class="title">我的成就</text>
        <text class="achievement-count">{{ achievements.length }}/{{ totalAchievements }}</text>
      </view>
      
      <view class="achievement-list">
        <view 
          v-for="item in allAchievements" 
          :key="item.id" 
          class="achievement-item"
          :class="{ 'unlocked': item.unlocked }"
        >
          <text class="achievement-icon">{{ item.icon }}</text>
          <text class="achievement-name">{{ item.name }}</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { 
  getWeightRecords, 
  getProfile, 
  getStreak,
  getAchievements,
  calculateBMI,
  getBMIStatus
} from '@/utils/storage.js'

export default {
  data() {
    return {
      activeTab: 'week',
      timeTabs: [
        { label: '周', value: 'week' },
        { label: '月', value: 'month' },
        { label: '年', value: 'year' },
        { label: '全部', value: 'all' }
      ],
      records: [],
      profile: {},
      achievements: [],
      totalAchievements: 8,
      allAchievementsList: [
        { id: 1, icon: '🎯', name: '初次记录' },
        { id: 2, icon: '🔥', name: '连续7天' },
        { id: 3, icon: '💪', name: '连续30天' },
        { id: 4, icon: '📉', name: '减重1kg' },
        { id: 5, icon: '🏅', name: '减重5kg' },
        { id: 6, icon: '🏆', name: '达成目标' },
        { id: 7, icon: '📝', name: '记录50次' },
        { id: 8, icon: '⭐', name: '记录100次' }
      ]
    }
  },
  
  computed: {
    filteredRecords() {
      const now = new Date()
      const records = this.records.filter(r => {
        const date = new Date(r.createdAt)
        switch (this.activeTab) {
          case 'week':
            return (now - date) < 7 * 24 * 60 * 60 * 1000
          case 'month':
            return (now - date) < 30 * 24 * 60 * 60 * 1000
          case 'year':
            return (now - date) < 365 * 24 * 60 * 60 * 1000
          default:
            return true
        }
      })
      return records.reverse() // 按时间正序
    },
    
    maxWeight() {
      if (this.filteredRecords.length === 0) return '--'
      return Math.max(...this.filteredRecords.map(r => r.weight)).toFixed(1)
    },
    
    minWeight() {
      if (this.filteredRecords.length === 0) return '--'
      return Math.min(...this.filteredRecords.map(r => r.weight)).toFixed(1)
    },
    
    weightChange() {
      if (this.filteredRecords.length < 2) return '-- kg'
      const change = this.filteredRecords[this.filteredRecords.length - 1].weight - this.filteredRecords[0].weight
      if (change > 0) return `+${change.toFixed(1)} kg`
      return `${change.toFixed(1)} kg`
    },
    
    avgWeight() {
      if (this.filteredRecords.length === 0) return '--'
      const sum = this.filteredRecords.reduce((a, b) => a + b.weight, 0)
      return (sum / this.filteredRecords.length).toFixed(1)
    },
    
    recordCount() {
      return this.records.length
    },
    
    streakDays() {
      return getStreak()
    },
    
    bmi() {
      if (!this.profile.height || !this.filteredRecords.length) return '--'
      const bmi = calculateBMI(this.filteredRecords[this.filteredRecords.length - 1].weight, this.profile.height)
      return bmi
    },
    
    bmiStatus() {
      if (this.bmi === '--') return { status: '--', color: '#999', advice: '请先设置身高' }
      return getBMIStatus(this.bmi)
    },
    
    bmiPosition() {
      if (this.bmi === '--') return 25
      // BMI 15-35 映射到 0-100%
      const pos = ((parseFloat(this.bmi) - 15) / 20) * 100
      return Math.min(100, Math.max(0, pos))
    },
    
    chartPoints() {
      if (this.filteredRecords.length === 0) return []
      
      const weights = this.filteredRecords.map(r => r.weight)
      const min = Math.min(...weights) - 1
      const max = Math.max(...weights) + 1
      const range = max - min
      
      return this.filteredRecords.map(r => {
        const height = ((r.weight - min) / range) * 80 + 10
        const change = this.filteredRecords.indexOf(r) > 0 
          ? r.weight - this.filteredRecords[this.filteredRecords.indexOf(r) - 1].weight 
          : 0
        let color = '#4CAF50'
        if (change > 0) color = '#f44336'
        else if (change < 0) color = '#2196f3'
        
        return {
          weight: r.weight.toFixed(1),
          height,
          color
        }
      })
    },
    
    yLabels() {
      if (this.filteredRecords.length === 0) return ['--', '--', '--', '--', '--']
      const weights = this.filteredRecords.map(r => r.weight)
      const min = Math.floor(Math.min(...weights) - 1)
      const max = Math.ceil(Math.max(...weights) + 1)
      const step = (max - min) / 4
      return [max, (max - step).toFixed(1), (max - step * 2).toFixed(1), (max - step * 3).toFixed(1), min]
    },
    
    xLabels() {
      const count = Math.min(this.filteredRecords.length, 7)
      if (count === 0) return []
      
      const step = Math.max(1, Math.floor(this.filteredRecords.length / count))
      const labels = []
      for (let i = 0; i < count; i++) {
        const index = i * step
        if (index < this.filteredRecords.length) {
          const date = new Date(this.filteredRecords[index].createdAt)
          labels.push(`${date.getMonth() + 1}/${date.getDate()}`)
        }
      }
      return labels
    },
    
    allAchievements() {
      return this.allAchievementsList.map(a => ({
        ...a,
        unlocked: this.achievements.some(ua => ua.id === a.id)
      }))
    }
  },
  
  onShow() {
    this.loadData()
  },
  
  methods: {
    loadData() {
      this.records = getWeightRecords()
      this.profile = getProfile()
      this.achievements = getAchievements()
    },
    
    switchTab(value) {
      this.activeTab = value
    }
  }
}
</script>

<style scoped>
.container {
  padding: 20rpx;
  padding-bottom: 40rpx;
}

/* 时间选择 */
.time-tabs {
  display: flex;
  background: #fff;
  border-radius: 16rpx;
  padding: 8rpx;
  margin-bottom: 24rpx;
}

.tab-item {
  flex: 1;
  text-align: center;
  padding: 16rpx 0;
  font-size: 28rpx;
  color: #666;
  border-radius: 12rpx;
}

.tab-item.active {
  background: #4CAF50;
  color: #fff;
}

/* 图表卡片 */
.chart-card {
  padding: 24rpx;
  margin-bottom: 24rpx;
}

.chart-header {
  margin-bottom: 24rpx;
}

.chart-summary {
  display: flex;
  margin-top: 12rpx;
}

.summary-item {
  font-size: 24rpx;
  color: #999;
  margin-right: 24rpx;
}

.summary-item.highlight {
  color: #4CAF50;
  font-weight: bold;
}

.chart-container {
  display: flex;
  height: 300rpx;
}

.chart-y-axis {
  width: 60rpx;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding-right: 12rpx;
}

.y-label {
  font-size: 20rpx;
  color: #999;
  text-align: right;
}

.chart-area {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.chart-bars {
  flex: 1;
  display: flex;
  align-items: flex-end;
  justify-content: space-around;
  padding: 0 12rpx;
}

.chart-bar {
  width: 32rpx;
  border-radius: 8rpx 8rpx 0 0;
  position: relative;
  min-height: 20rpx;
}

.bar-tooltip {
  position: absolute;
  top: -40rpx;
  left: 50%;
  transform: translateX(-50%);
  font-size: 18rpx;
  color: #333;
  white-space: nowrap;
  opacity: 0;
  transition: opacity 0.2s;
}

.chart-bar:active .bar-tooltip {
  opacity: 1;
}

.chart-x-axis {
  display: flex;
  justify-content: space-around;
  padding-top: 12rpx;
  border-top: 1rpx solid #eee;
}

.x-label {
  font-size: 20rpx;
  color: #999;
}

/* 统计网格 */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20rpx;
  margin-bottom: 24rpx;
}

.stat-item {
  text-align: center;
  padding: 32rpx 24rpx;
}

.stat-value {
  font-size: 40rpx;
  font-weight: bold;
  color: #333;
  display: block;
}

.stat-label {
  font-size: 24rpx;
  color: #999;
  margin-top: 8rpx;
  display: block;
}

/* BMI 卡片 */
.bmi-card {
  padding: 24rpx;
  margin-bottom: 24rpx;
}

.bmi-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24rpx;
}

.bmi-status {
  font-size: 28rpx;
  font-weight: bold;
}

.bmi-bar {
  margin-bottom: 24rpx;
}

.bmi-range {
  display: flex;
  justify-content: space-between;
  margin-bottom: 12rpx;
}

.range-label {
  font-size: 22rpx;
  color: #999;
}

.bmi-progress {
  height: 12rpx;
  background: linear-gradient(to right, #2196f3 0%, #4CAF50 25%, #ff9800 50%, #f44336 75%, #f44336 100%);
  border-radius: 6rpx;
  position: relative;
}

.bmi-indicator {
  position: absolute;
  top: -8rpx;
  width: 28rpx;
  height: 28rpx;
  background: #fff;
  border: 4rpx solid #333;
  border-radius: 50%;
  transform: translateX(-50%);
}

.bmi-advice {
  font-size: 26rpx;
  color: #666;
  line-height: 1.5;
}

/* 成就卡片 */
.achievement-card {
  padding: 24rpx;
}

.achievement-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24rpx;
}

.achievement-count {
  font-size: 24rpx;
  color: #999;
}

.achievement-list {
  display: flex;
  flex-wrap: wrap;
  gap: 20rpx;
}

.achievement-item {
  width: calc(25% - 15rpx);
  text-align: center;
  padding: 20rpx 12rpx;
  background: #f5f5f5;
  border-radius: 12rpx;
  opacity: 0.4;
}

.achievement-item.unlocked {
  opacity: 1;
  background: #e8f5e9;
}

.achievement-icon {
  font-size: 40rpx;
  display: block;
}

.achievement-name {
  font-size: 22rpx;
  color: #666;
  margin-top: 8rpx;
  display: block;
}
</style>
