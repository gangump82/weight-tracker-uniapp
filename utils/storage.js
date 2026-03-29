/**
 * 数据存储工具
 */

const STORAGE_KEYS = {
  PROFILE: 'profile',
  RECORDS: 'weightRecords',
  CHECKINS: 'checkIns',
  ACHIEVEMENTS: 'achievements',
  MEAL_PLANS: 'mealPlans'
}

/**
 * 获取用户配置
 */
export function getProfile() {
  return uni.getStorageSync(STORAGE_KEYS.PROFILE) || {
    nickname: '',
    targetWeight: 0,
    startWeight: 0,
    height: 0,
    age: 0,
    gender: 'male',
    createdAt: new Date().toISOString()
  }
}

/**
 * 保存用户配置
 */
export function saveProfile(profile) {
  uni.setStorageSync(STORAGE_KEYS.PROFILE, profile)
}

/**
 * 获取体重记录
 */
export function getWeightRecords() {
  return uni.getStorageSync(STORAGE_KEYS.RECORDS) || []
}

/**
 * 添加体重记录
 */
export function addWeightRecord(record) {
  const records = getWeightRecords()
  records.unshift({
    ...record,
    id: Date.now(),
    createdAt: new Date().toISOString()
  })
  uni.setStorageSync(STORAGE_KEYS.RECORDS, records)
  return records
}

/**
 * 删除体重记录
 */
export function deleteWeightRecord(id) {
  const records = getWeightRecords()
  const index = records.findIndex(r => r.id === id)
  if (index > -1) {
    records.splice(index, 1)
    uni.setStorageSync(STORAGE_KEYS.RECORDS, records)
  }
  return records
}

/**
 * 获取打卡记录
 */
export function getCheckIns() {
  return uni.getStorageSync(STORAGE_KEYS.CHECKINS) || {}
}

/**
 * 今日是否已打卡
 */
export function isTodayCheckedIn() {
  const today = new Date().toISOString().split('T')[0]
  const checkIns = getCheckIns()
  return !!checkIns[today]
}

/**
 * 打卡
 */
export function checkIn() {
  const today = new Date().toISOString().split('T')[0]
  const checkIns = getCheckIns()
  checkIns[today] = {
    date: today,
    time: new Date().toISOString()
  }
  uni.setStorageSync(STORAGE_KEYS.CHECKINS, checkIns)
  return checkIns
}

/**
 * 获取连续打卡天数
 */
export function getStreak() {
  const checkIns = getCheckIns()
  const dates = Object.keys(checkIns).sort().reverse()
  
  if (dates.length === 0) return 0
  
  let streak = 0
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  
  for (let i = 0; i < dates.length; i++) {
    const checkDate = new Date(dates[i])
    checkDate.setHours(0, 0, 0, 0)
    
    const diffDays = Math.floor((today - checkDate) / (1000 * 60 * 60 * 24))
    
    if (diffDays === i) {
      streak++
    } else {
      break
    }
  }
  
  return streak
}

/**
 * 获取成就列表
 */
export function getAchievements() {
  return uni.getStorageSync(STORAGE_KEYS.ACHIEVEMENTS) || []
}

/**
 * 解锁成就
 */
export function unlockAchievement(achievement) {
  const achievements = getAchievements()
  if (!achievements.find(a => a.id === achievement.id)) {
    achievements.push({
      ...achievement,
      unlockedAt: new Date().toISOString()
    })
    uni.setStorageSync(STORAGE_KEYS.ACHIEVEMENTS, achievements)
    return true
  }
  return false
}

/**
 * 计算BMI
 */
export function calculateBMI(weight, height) {
  if (!weight || !height) return 0
  const heightM = height / 100
  return (weight / (heightM * heightM)).toFixed(1)
}

/**
 * 获取BMI状态
 */
export function getBMIStatus(bmi) {
  if (bmi < 18.5) return { status: '偏瘦', color: '#2196f3', advice: '适当增加营养摄入' }
  if (bmi < 24) return { status: '正常', color: '#4CAF50', advice: '保持健康生活方式' }
  if (bmi < 28) return { status: '偏胖', color: '#ff9800', advice: '注意饮食，增加运动' }
  return { status: '肥胖', color: '#f44336', advice: '建议咨询医生，制定减重计划' }
}

/**
 * 格式化日期
 */
export function formatDate(date, format = 'YYYY-MM-DD') {
  const d = new Date(date)
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  const hour = String(d.getHours()).padStart(2, '0')
  const minute = String(d.getMinutes()).padStart(2, '0')
  
  return format
    .replace('YYYY', year)
    .replace('MM', month)
    .replace('DD', day)
    .replace('HH', hour)
    .replace('mm', minute)
}

/**
 * 格式化体重变化
 */
export function formatWeightChange(change) {
  if (change > 0) return `+${change.toFixed(1)}kg`
  if (change < 0) return `${change.toFixed(1)}kg`
  return '0kg'
}
