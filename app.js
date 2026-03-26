App({
  onLaunch() {
    if (wx.cloud) {
      wx.cloud.init({
        env: 'DYNAMIC_CURRENT_ENV',
        traceUser: true
      })
    }
  },

  globalData: {
    userInfo: null
  }
})
