const {
  formatRecordList,
  getStoredRecords
} = require('../../utils/climb.js')

Page({
  data: {
    record: null
  },

  onLoad(options) {
    const id = options && options.id
    const records = formatRecordList(getStoredRecords())
    const record = records.find(item => item.id === id)

    if (!record) {
      wx.showToast({
        title: '记录不存在',
        icon: 'none'
      })
      setTimeout(() => {
        wx.navigateBack({
          delta: 1
        })
      }, 300)
      return
    }

    this.setData({ record })
  },

  previewImage() {
    const { record } = this.data
    if (!record || record.mediaType !== 'image' || !record.mediaPath) {
      return
    }
    wx.previewImage({
      current: record.mediaPath,
      urls: [record.mediaPath]
    })
  }
})