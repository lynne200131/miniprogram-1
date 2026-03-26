const {
  GRADE_OPTIONS,
  STATUS_OPTIONS,
  formatRecordList,
  getStoredRecords,
  persistRecord,
  saveWaitlistEntry
} = require('../../utils/climb.js')

Page({
  data: {
    gradeOptions: GRADE_OPTIONS,
    statusOptions: STATUS_OPTIONS,
    gradeIndex: 0,
    statusIndex: 0,
    currentGrade: GRADE_OPTIONS[0],
    currentStatus: STATUS_OPTIONS[0],
    gymName: '',
    climbDate: '',
    mediaPath: '',
    mediaType: '',
    recordsCount: 0,
    showSmartModal: false,
    saving: false
  },

  onShow() {
    const today = this.data.climbDate || this.getToday()
    this.setData({
      climbDate: today,
      recordsCount: getStoredRecords().length
    })
  },

  getToday() {
    const now = new Date()
    const year = now.getFullYear()
    const month = `${now.getMonth() + 1}`.padStart(2, '0')
    const day = `${now.getDate()}`.padStart(2, '0')
    return `${year}-${month}-${day}`
  },

  onGymInput(e) {
    this.setData({
      gymName: e.detail.value.trim()
    })
  },

  onGradeChange(e) {
    const gradeIndex = Number(e.detail.value)
    this.setData({
      gradeIndex,
      currentGrade: this.data.gradeOptions[gradeIndex]
    })
  },

  onStatusChange(e) {
    const statusIndex = Number(e.detail.value)
    this.setData({
      statusIndex,
      currentStatus: this.data.statusOptions[statusIndex]
    })
  },

  onDateChange(e) {
    this.setData({
      climbDate: e.detail.value
    })
  },

  async chooseMedia() {
    try {
      const result = await new Promise((resolve, reject) => {
        wx.chooseMedia({
          count: 1,
          mediaType: ['image', 'video'],
          sourceType: ['album', 'camera'],
          maxDuration: 30,
          success: resolve,
          fail: reject
        })
      })
      const file = result.tempFiles[0]
      const saved = await new Promise((resolve, reject) => {
        wx.saveFile({
          tempFilePath: file.tempFilePath,
          success: resolve,
          fail: reject
        })
      })

      this.setData({
        mediaPath: saved.savedFilePath,
        mediaType: file.fileType || 'image'
      })
    } catch (error) {
      if (!error || !error.errMsg || error.errMsg.indexOf('cancel') === -1) {
        wx.showToast({
          title: '\u5a92\u4f53\u9009\u62e9\u5931\u8d25\uff0c\u8bf7\u91cd\u8bd5',
          icon: 'none'
        })
      }
    }
  },

  removeMedia() {
    this.setData({
      mediaPath: '',
      mediaType: ''
    })
  },

  previewImage() {
    if (!this.data.mediaPath || this.data.mediaType !== 'image') {
      return
    }

    wx.previewImage({
      current: this.data.mediaPath,
      urls: [this.data.mediaPath]
    })
  },

  async submitRecord() {
    if (this.data.saving) {
      return
    }

    if (!this.data.gymName) {
      wx.showToast({
        title: '\u8bf7\u586b\u5199\u5ca9\u9986\u540d\u79f0',
        icon: 'none'
      })
      return
    }

    if (!this.data.climbDate) {
      wx.showToast({
        title: '\u8bf7\u9009\u62e9\u6500\u722c\u65e5\u671f',
        icon: 'none'
      })
      return
    }

    const grade = this.data.gradeOptions[this.data.gradeIndex]
    const status = this.data.statusOptions[this.data.statusIndex]

    this.setData({ saving: true })

    try {
      await persistRecord({
        grade: grade.value,
        status: status.value,
        gymName: this.data.gymName,
        climbDate: this.data.climbDate,
        mediaPath: this.data.mediaPath,
        mediaType: this.data.mediaType
      })

      wx.showToast({
        title: '\u8bb0\u5f55\u5df2\u4fdd\u5b58',
        icon: 'success'
      })

      this.setData({
        gradeIndex: 0,
        statusIndex: 0,
        currentGrade: this.data.gradeOptions[0],
        currentStatus: this.data.statusOptions[0],
        gymName: '',
        climbDate: this.getToday(),
        mediaPath: '',
        mediaType: '',
        recordsCount: formatRecordList(getStoredRecords()).length
      })

      setTimeout(() => {
        wx.redirectTo({
          url: '/pages/index/index'
        })
      }, 300)
    } catch (error) {
      wx.showToast({
        title: error.message || '\u4fdd\u5b58\u5931\u8d25\uff0c\u8bf7\u7a0d\u540e\u518d\u8bd5',
        icon: 'none'
      })
    } finally {
      this.setData({ saving: false })
    }
  },

  goToTimeline() {
    wx.redirectTo({
      url: '/pages/index/index'
    })
  },

  openSmartModal() {
    this.setData({ showSmartModal: true })
  },

  closeSmartModal() {
    this.setData({ showSmartModal: false })
  },

  async joinWaitlist() {
    try {
      await saveWaitlistEntry()
      this.setData({ showSmartModal: false })
      wx.showToast({
        title: '\u5df2\u767b\u8bb0\u6210\u529f\uff0c\u6211\u4eec\u4f1a\u7b2c\u4e00\u65f6\u95f4\u901a\u77e5\u4f60\uff5e',
        icon: 'none',
        duration: 2200
      })
    } catch (error) {
      wx.showToast({
        title: error.message || '\u767b\u8bb0\u5931\u8d25\uff0c\u8bf7\u7a0d\u540e\u518d\u8bd5',
        icon: 'none'
      })
    }
  }
})
