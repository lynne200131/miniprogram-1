const {
  GRADE_OPTIONS,
  formatRecordList,
  getStoredRecords,
  saveWaitlistEntry
} = require('../../utils/climb.js')

Page({
  data: {
    records: [],
    recentRecords: [],
    gradeProgress: {
      levels: [],
      litCount: 0,
      totalCount: 0
    },
    showSmartModal: false
  },

  onShow() {
    this.loadRecords()
  },

  loadRecords() {
    const records = formatRecordList(getStoredRecords())
    const attemptedSet = new Set(records.map(item => item.grade))
    const levels = GRADE_OPTIONS.map(item => ({
      ...item,
      lit: attemptedSet.has(item.value)
    }))

    this.setData({
      records,
      recentRecords: records.slice(0, 1),
      gradeProgress: {
        levels,
        litCount: levels.filter(item => item.lit).length,
        totalCount: levels.length
      }
    })
  },

  goToCreate() {
    wx.navigateTo({
      url: '/pages/logs/logs'
    })
  },

  goToTimeline() {},

  goToRoute(e) {
    const { id } = e.currentTarget.dataset
    if (!id) {
      return
    }
    wx.navigateTo({
      url: `/pages/route/route?id=${id}`
    })
  },

  openSmartModal() {
    this.setData({ showSmartModal: true })
  },

  closeSmartModal() {
    this.setData({ showSmartModal: false })
  },

  previewImage(e) {
    const current = e.currentTarget.dataset.src
    wx.previewImage({
      current,
      urls: [current]
    })
  },

  async joinWaitlist() {
    try {
      await saveWaitlistEntry()
      this.setData({ showSmartModal: false })
      wx.showToast({
        title: '已登记成功，我们会第一时间通知你～',
        icon: 'none',
        duration: 2200
      })
    } catch (error) {
      wx.showToast({
        title: error.message || '登记失败，请稍后再试',
        icon: 'none'
      })
    }
  }
})