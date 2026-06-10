App({
  onLaunch() {
    this.initSystemInfo();
    console.log('中华朝代图鉴小程序启动 v' + this.globalData.version);
  },

  initSystemInfo() {
    try {
      const info = wx.getWindowInfo ? wx.getWindowInfo() : wx.getSystemInfoSync();
      const statusBarHeight = info.statusBarHeight || 20;
      const safeArea = info.safeArea || {};
      const screenHeight = info.screenHeight || 0;
      const safeAreaBottom = screenHeight - (safeArea.bottom || screenHeight);

      this.globalData.statusBarHeight = statusBarHeight;
      this.globalData.safeAreaBottom = safeAreaBottom;
      this.globalData.windowWidth = info.windowWidth || 375;
    } catch (e) {
      console.warn('获取系统信息失败', e);
    }
  },

  globalData: {
    version: '2.1.0',
    statusBarHeight: 20,
    safeAreaBottom: 0,
    windowWidth: 375
  }
});
