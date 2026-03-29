<script>
export default {
  onLaunch: function() {
    console.log('App Launch')
    // 初始化数据
    this.initData()
  },
  onShow: function() {
    console.log('App Show')
  },
  onHide: function() {
    console.log('App Hide')
  },
  methods: {
    initData() {
      // 初始化用户数据
      const profile = uni.getStorageSync('profile')
      if (!profile) {
        uni.setStorageSync('profile', {
          nickname: '',
          targetWeight: 0,
          startWeight: 0,
          height: 0,
          age: 0,
          gender: 'male',
          createdAt: new Date().toISOString()
        })
      }
      
      // 初始化记录
      const records = uni.getStorageSync('weightRecords')
      if (!records) {
        uni.setStorageSync('weightRecords', [])
      }
      
      // 初始化打卡记录
      const checkIns = uni.getStorageSync('checkIns')
      if (!checkIns) {
        uni.setStorageSync('checkIns', {})
      }
      
      // 初始化成就
      const achievements = uni.getStorageSync('achievements')
      if (!achievements) {
        uni.setStorageSync('achievements', [])
      }
    }
  }
}
</script>

<style>
/* 全局样式 */
page {
  background-color: #f8f8f8;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, sans-serif;
}

.container {
  padding: 20rpx;
}

/* 主色调 */
.text-primary {
  color: #4CAF50;
}

.bg-primary {
  background-color: #4CAF50;
}

/* 卡片样式 */
.card {
  background-color: #ffffff;
  border-radius: 16rpx;
  padding: 24rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.05);
}

/* 按钮样式 */
.btn-primary {
  background-color: #4CAF50;
  color: #ffffff;
  border: none;
  border-radius: 12rpx;
  padding: 20rpx 40rpx;
  font-size: 28rpx;
}

.btn-primary:active {
  background-color: #45a049;
}

/* 输入框样式 */
.input {
  background-color: #f5f5f5;
  border-radius: 12rpx;
  padding: 20rpx 24rpx;
  font-size: 28rpx;
}
</style>
