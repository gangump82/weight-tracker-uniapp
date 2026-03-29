<template>
  <view class="container">
    <!-- 人群选择 -->
    <view class="category-card card">
      <text class="card-title">选择你的类型</text>
      <scroll-view scroll-x class="category-scroll">
        <view 
          v-for="cat in categories" 
          :key="cat.id" 
          class="category-item"
          :class="{ 'active': selectedCategory === cat.id }"
          @click="selectCategory(cat.id)"
        >
          <text class="category-icon">{{ cat.icon }}</text>
          <text class="category-name">{{ cat.name }}</text>
        </view>
      </scroll-view>
    </view>
    
    <!-- 营养需求 -->
    <view class="nutrition-card card">
      <text class="card-title">每日营养需求</text>
      <view class="nutrition-grid">
        <view class="nutrition-item">
          <view class="nutrition-circle">
            <text class="nutrition-value">{{ nutritionNeeds.calories }}</text>
            <text class="nutrition-unit">kcal</text>
          </view>
          <text class="nutrition-label">热量</text>
        </view>
        <view class="nutrition-item">
          <view class="nutrition-circle protein">
            <text class="nutrition-value">{{ nutritionNeeds.protein }}</text>
            <text class="nutrition-unit">g</text>
          </view>
          <text class="nutrition-label">蛋白质</text>
        </view>
        <view class="nutrition-item">
          <view class="nutrition-circle carbs">
            <text class="nutrition-value">{{ nutritionNeeds.carbs }}</text>
            <text class="nutrition-unit">g</text>
          </view>
          <text class="nutrition-label">碳水</text>
        </view>
        <view class="nutrition-item">
          <view class="nutrition-circle fat">
            <text class="nutrition-value">{{ nutritionNeeds.fat }}</text>
            <text class="nutrition-unit">g</text>
          </view>
          <text class="nutrition-label">脂肪</text>
        </view>
      </view>
    </view>
    
    <!-- 生成食谱按钮 -->
    <button class="generate-btn btn-primary" @click="generateMealPlan">
      🍽️ 生成一周食谱
    </button>
    
    <!-- 食谱展示 -->
    <view v-if="mealPlan" class="meal-plan-card card">
      <view class="plan-header">
        <text class="card-title">一周食谱</text>
        <text class="regenerate" @click="generateMealPlan">换一批</text>
      </view>
      
      <view class="day-tabs">
        <view 
          v-for="(day, index) in ['一','二','三','四','五','六','日']" 
          :key="index" 
          class="day-tab"
          :class="{ 'active': selectedDay === index }"
          @click="selectedDay = index"
        >
          周{{ day }}
        </view>
      </view>
      
      <view class="meal-list">
        <view v-for="meal in currentDayMeals" :key="meal.type" class="meal-item">
          <view class="meal-header">
            <text class="meal-type">{{ meal.type }}</text>
            <text class="meal-cal">{{ meal.calories }} kcal</text>
          </view>
          <view class="meal-dishes">
            <view v-for="(dish, index) in meal.dishes" :key="index" class="dish-item">
              <text class="dish-name">{{ dish.name }}</text>
              <text class="dish-portion">{{ dish.portion }}</text>
            </view>
          </view>
        </view>
      </view>
      
      <!-- 营养统计 -->
      <view class="day-nutrition">
        <text class="nutrition-title">当日营养摄入</text>
        <view class="nutrition-bar">
          <view class="bar-item">
            <view class="bar-fill" :style="{ width: dayNutrition.caloriesPercent + '%' }"></view>
            <text class="bar-label">热量 {{ dayNutrition.calories }}/{{ nutritionNeeds.calories }}</text>
          </view>
          <view class="bar-item">
            <view class="bar-fill protein" :style="{ width: dayNutrition.proteinPercent + '%' }"></view>
            <text class="bar-label">蛋白质 {{ dayNutrition.protein }}/{{ nutritionNeeds.protein }}g</text>
          </view>
          <view class="bar-item">
            <view class="bar-fill carbs" :style="{ width: dayNutrition.carbsPercent + '%' }"></view>
            <text class="bar-label">碳水 {{ dayNutrition.carbs }}/{{ nutritionNeeds.carbs }}g</text>
          </view>
        </view>
      </view>
    </view>
    
    <!-- 饮食建议 -->
    <view class="tips-card card">
      <text class="card-title">💡 饮食建议</text>
      <view class="tips-list">
        <view v-for="(tip, index) in tips" :key="index" class="tip-item">
          <text class="tip-bullet">•</text>
          <text class="tip-text">{{ tip }}</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { getProfile } from '@/utils/storage.js'

export default {
  data() {
    return {
      selectedCategory: 'normal',
      selectedDay: 0,
      categories: [
        { id: 'normal', name: '普通成人', icon: '👤' },
        { id: 'office', name: '久坐办公', icon: '💼' },
        { id: 'fitness', name: '健身人群', icon: '💪' },
        { id: 'pregnant', name: '孕妇', icon: '🤰' },
        { id: 'elderly', name: '中老年', icon: '👴' },
        { id: 'teenager', name: '青少年', icon: '👦' },
        { id: 'lose_weight', name: '减脂', icon: '📉' },
        { id: 'diabetes', name: '糖尿病', icon: '🏥' }
      ],
      nutritionNeeds: {
        calories: 2000,
        protein: 60,
        carbs: 250,
        fat: 65
      },
      mealPlan: null,
      tips: [
        '每天保证8杯水的摄入量',
        '尽量在晚上8点前完成晚餐',
        '多吃蔬菜水果，补充膳食纤维',
        '控制盐分摄入，每天不超过6克'
      ]
    }
  },
  
  computed: {
    currentDayMeals() {
      if (!this.mealPlan || !this.mealPlan[this.selectedDay]) return []
      return this.mealPlan[this.selectedDay]
    },
    
    dayNutrition() {
      if (this.currentDayMeals.length === 0) {
        return { calories: 0, protein: 0, carbs: 0, caloriesPercent: 0, proteinPercent: 0, carbsPercent: 0 }
      }
      
      const calories = this.currentDayMeals.reduce((sum, m) => sum + m.calories, 0)
      const protein = Math.round(calories * 0.15 / 4)
      const carbs = Math.round(calories * 0.55 / 4)
      
      return {
        calories,
        protein,
        carbs,
        caloriesPercent: Math.min(100, (calories / this.nutritionNeeds.calories) * 100),
        proteinPercent: Math.min(100, (protein / this.nutritionNeeds.protein) * 100),
        carbsPercent: Math.min(100, (carbs / this.nutritionNeeds.carbs) * 100)
      }
    }
  },
  
  onShow() {
    this.calculateNutrition()
  },
  
  methods: {
    selectCategory(id) {
      this.selectedCategory = id
      this.calculateNutrition()
    },
    
    calculateNutrition() {
      const profile = getProfile()
      const baseCalories = 2000
      
      // 根据人群类型调整
      const adjustments = {
        normal: 1,
        office: 0.9,
        fitness: 1.2,
        pregnant: 1.15,
        elderly: 0.85,
        teenager: 1.1,
        lose_weight: 0.8,
        diabetes: 0.9
      }
      
      const multiplier = adjustments[this.selectedCategory] || 1
      const calories = Math.round(baseCalories * multiplier)
      
      this.nutritionNeeds = {
        calories,
        protein: Math.round(calories * 0.15 / 4),
        carbs: Math.round(calories * 0.55 / 4),
        fat: Math.round(calories * 0.30 / 9)
      }
    },
    
    generateMealPlan() {
      // 模拟生成一周食谱
      const breakfasts = [
        { name: '燕麦粥', portion: '200g' },
        { name: '水煮蛋', portion: '2个' },
        { name: '牛奶', portion: '250ml' },
        { name: '全麦面包', portion: '2片' },
        { name: '豆浆', portion: '300ml' },
        { name: '小米粥', portion: '200g' },
        { name: '煎蛋', portion: '2个' },
        { name: '玉米', portion: '1根' },
        { name: '酸奶', portion: '200g' },
        { name: '蔬菜沙拉', portion: '150g' }
      ]
      
      const lunches = [
        { name: '米饭', portion: '150g' },
        { name: '清蒸鱼', portion: '150g' },
        { name: '炒青菜', portion: '200g' },
        { name: '番茄炒蛋', portion: '150g' },
        { name: '宫保鸡丁', portion: '150g' },
        { name: '麻婆豆腐', portion: '150g' },
        { name: '青椒肉丝', portion: '150g' },
        { name: '红烧肉', portion: '100g' },
        { name: '紫菜蛋汤', portion: '200ml' },
        { name: '凉拌黄瓜', portion: '100g' }
      ]
      
      const dinners = [
        { name: '杂粮粥', portion: '200g' },
        { name: '蒸蛋羹', portion: '150g' },
        { name: '清炒时蔬', portion: '200g' },
        { name: '白灼虾', portion: '100g' },
        { name: '冬瓜汤', portion: '200ml' },
        { name: '蒸南瓜', portion: '150g' },
        { name: '清蒸排骨', portion: '100g' },
        { name: '炒豆芽', portion: '150g' },
        { name: '紫薯', portion: '100g' },
        { name: '豆腐汤', portion: '200ml' }
      ]
      
      const randomPick = (arr, count) => {
        const shuffled = [...arr].sort(() => 0.5 - Math.random())
        return shuffled.slice(0, count)
      }
      
      this.mealPlan = Array.from({ length: 7 }, (_, dayIndex) => {
        const breakfastCals = Math.round(this.nutritionNeeds.calories * 0.3)
        const lunchCals = Math.round(this.nutritionNeeds.calories * 0.4)
        const dinnerCals = Math.round(this.nutritionNeeds.calories * 0.3)
        
        return [
          {
            type: '早餐',
            calories: breakfastCals,
            dishes: randomPick(breakfasts, 3)
          },
          {
            type: '午餐',
            calories: lunchCals,
            dishes: randomPick(lunches, 4)
          },
          {
            type: '晚餐',
            calories: dinnerCals,
            dishes: randomPick(dinners, 3)
          }
        ]
      })
      
      // 更新建议
      this.updateTips()
    },
    
    updateTips() {
      const tipsMap = {
        normal: ['保持均衡饮食', '适量运动', '保证充足睡眠'],
        office: ['多起身活动', '避免久坐', '注意颈椎保护'],
        fitness: ['训练后补充蛋白质', '注意碳水摄入时机', '保证充足睡眠'],
        pregnant: ['补充叶酸', '少食多餐', '避免生冷食物'],
        elderly: ['低盐低脂', '多补充钙质', '易消化食物'],
        teenager: ['保证营养充足', '多吃蔬果', '规律作息'],
        lose_weight: ['控制热量摄入', '增加蛋白质比例', '减少精制碳水'],
        diabetes: ['控制碳水摄入', '选择低GI食物', '定时定量进餐']
      }
      
      this.tips = tipsMap[this.selectedCategory] || tipsMap.normal
    }
  }
}
</script>

<style scoped>
.container {
  padding: 20rpx;
  padding-bottom: 40rpx;
}

.card-title {
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
  display: block;
  margin-bottom: 20rpx;
}

/* 人群选择 */
.category-card {
  padding: 24rpx;
  margin-bottom: 24rpx;
}

.category-scroll {
  white-space: nowrap;
}

.category-item {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  padding: 20rpx 24rpx;
  margin-right: 16rpx;
  background: #f5f5f5;
  border-radius: 16rpx;
}

.category-item.active {
  background: #e8f5e9;
  border: 2rpx solid #4CAF50;
}

.category-icon {
  font-size: 40rpx;
}

.category-name {
  font-size: 24rpx;
  color: #666;
  margin-top: 8rpx;
}

/* 营养需求 */
.nutrition-card {
  padding: 24rpx;
  margin-bottom: 24rpx;
}

.nutrition-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16rpx;
}

.nutrition-item {
  text-align: center;
}

.nutrition-circle {
  width: 120rpx;
  height: 120rpx;
  border-radius: 50%;
  background: linear-gradient(135deg, #4CAF50 0%, #81C784 100%);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  margin: 0 auto;
  color: #fff;
}

.nutrition-circle.protein {
  background: linear-gradient(135deg, #2196f3 0%, #64B5F6 100%);
}

.nutrition-circle.carbs {
  background: linear-gradient(135deg, #ff9800 0%, #FFB74D 100%);
}

.nutrition-circle.fat {
  background: linear-gradient(135deg, #9c27b0 0%, #BA68C8 100%);
}

.nutrition-value {
  font-size: 28rpx;
  font-weight: bold;
}

.nutrition-unit {
  font-size: 20rpx;
  opacity: 0.8;
}

.nutrition-label {
  font-size: 24rpx;
  color: #666;
  margin-top: 12rpx;
  display: block;
}

/* 生成按钮 */
.generate-btn {
  width: 100%;
  margin-bottom: 24rpx;
  padding: 28rpx;
  font-size: 32rpx;
}

/* 食谱展示 */
.meal-plan-card {
  padding: 24rpx;
  margin-bottom: 24rpx;
}

.plan-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.regenerate {
  font-size: 24rpx;
  color: #4CAF50;
}

.day-tabs {
  display: flex;
  justify-content: space-between;
  margin: 20rpx 0;
  padding: 12rpx;
  background: #f5f5f5;
  border-radius: 12rpx;
}

.day-tab {
  flex: 1;
  text-align: center;
  padding: 12rpx 0;
  font-size: 24rpx;
  color: #666;
  border-radius: 8rpx;
}

.day-tab.active {
  background: #4CAF50;
  color: #fff;
}

.meal-list {
  margin-top: 20rpx;
}

.meal-item {
  padding: 20rpx 0;
  border-bottom: 1rpx solid #f5f5f5;
}

.meal-item:last-child {
  border-bottom: none;
}

.meal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16rpx;
}

.meal-type {
  font-size: 28rpx;
  font-weight: bold;
  color: #333;
}

.meal-cal {
  font-size: 24rpx;
  color: #4CAF50;
}

.dish-item {
  display: flex;
  justify-content: space-between;
  padding: 8rpx 0;
}

.dish-name {
  font-size: 26rpx;
  color: #666;
}

.dish-portion {
  font-size: 24rpx;
  color: #999;
}

/* 营养统计 */
.day-nutrition {
  margin-top: 24rpx;
  padding-top: 24rpx;
  border-top: 1rpx solid #eee;
}

.nutrition-title {
  font-size: 28rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 16rpx;
  display: block;
}

.nutrition-bar {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
}

.bar-item {
  height: 40rpx;
  background: #f5f5f5;
  border-radius: 20rpx;
  position: relative;
  overflow: hidden;
}

.bar-fill {
  height: 100%;
  background: linear-gradient(90deg, #4CAF50 0%, #81C784 100%);
  border-radius: 20rpx;
}

.bar-fill.protein {
  background: linear-gradient(90deg, #2196f3 0%, #64B5F6 100%);
}

.bar-fill.carbs {
  background: linear-gradient(90deg, #ff9800 0%, #FFB74D 100%);
}

.bar-label {
  position: absolute;
  left: 16rpx;
  top: 50%;
  transform: translateY(-50%);
  font-size: 22rpx;
  color: #333;
}

/* 饮食建议 */
.tips-card {
  padding: 24rpx;
}

.tips-list {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
}

.tip-item {
  display: flex;
  align-items: flex-start;
}

.tip-bullet {
  color: #4CAF50;
  margin-right: 12rpx;
}

.tip-text {
  font-size: 26rpx;
  color: #666;
  line-height: 1.5;
}
</style>
