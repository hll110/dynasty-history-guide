const {
  TAB_LIST,
  SEARCH_HINTS,
  getAllDynasties,
  getDynastyById,
  getDefaultDynastyId,
  saveDynastyId,
  searchDynasties,
  formatDynastySummary,
  getAdjacentDynasties
} = require('../../utils/dynasty.js');
const { debounce } = require('../../utils/debounce.js');

const allDynasties = getAllDynasties();
const SWIPE_THRESHOLD = 50;

Page({
  data: {
    tabs: TAB_LIST,
    searchHints: SEARCH_HINTS,
    timelineList: allDynasties.map(formatDynastySummary),
    filteredTimeline: allDynasties.map(formatDynastySummary),
    currentDynastyId: '',
    currentDynasty: null,
    currentTab: 'overview',
    currentTabIndex: 0,
    searchQuery: '',
    searchFocused: false,
    isEmptySearch: false,
    timelineCollapsed: false,
    eventExpanded: false,
    expandedEvents: {},
    showBackToTop: false,
    detailScrollTop: 0,
    timelineScrollIntoView: '',
    tabScrollIntoView: 'tab-overview',
    prevDynasty: null,
    nextDynasty: null,
    dynastyProgress: '1/16',
    safeAreaBottom: 0,
    contentEnter: false
  },

  onLoad(options) {
    const app = getApp();
    this.setData({
      safeAreaBottom: app.globalData.safeAreaBottom
    });
    const dynastyId = (options && options.id) || getDefaultDynastyId();
    this.initDynasty(dynastyId, false);
    this.debouncedSearch = debounce(this.applySearch.bind(this), 250);
  },

  onPullDownRefresh() {
    this.initDynasty(this.data.currentDynastyId, false);
    wx.stopPullDownRefresh();
  },

  onShareAppMessage() {
    const dynasty = this.data.currentDynasty;
    if (!dynasty) {
      return {
        title: '中华朝代图鉴 - 上下五千年华夏文明史',
        path: '/pages/index/index'
      };
    }
    return {
      title: `${dynasty.name}朝 · ${dynasty.period}`,
      path: `/pages/index/index?id=${dynasty.id}`
    };
  },

  onShareTimeline() {
    const dynasty = this.data.currentDynasty;
    return {
      title: dynasty
        ? `${dynasty.name}朝历史图鉴 - 中华朝代图鉴`
        : '中华朝代图鉴 - 上下五千年华夏文明史'
    };
  },

  initDynasty(id, animate = true) {
    const dynasty = getDynastyById(id);
    if (!dynasty) return;

    const { prev, next, index, total } = getAdjacentDynasties(id);
    saveDynastyId(dynasty.id);

    this.setData({
      currentDynastyId: dynasty.id,
      currentDynasty: dynasty,
      currentTab: 'overview',
      currentTabIndex: 0,
      eventExpanded: false,
      expandedEvents: {},
      detailScrollTop: 0,
      showBackToTop: false,
      timelineScrollIntoView: `timeline-${dynasty.id}`,
      tabScrollIntoView: 'tab-overview',
      prevDynasty: prev ? { id: prev.id, name: prev.name } : null,
      nextDynasty: next ? { id: next.id, name: next.name } : null,
      dynastyProgress: `${index + 1}/${total}`,
      contentEnter: false
    });

    if (animate) {
      setTimeout(() => {
        this.setData({ contentEnter: true });
      }, 30);
    } else {
      this.setData({ contentEnter: true });
    }
  },

  onSelectDynasty(e) {
    const id = e.currentTarget.dataset.id;
    if (id === this.data.currentDynastyId) return;
    this.initDynasty(id);
    wx.vibrateShort({ type: 'light' });
  },

  onPrevDynasty() {
    const prev = this.data.prevDynasty;
    if (!prev) {
      wx.showToast({ title: '已是第一个朝代', icon: 'none' });
      return;
    }
    this.initDynasty(prev.id);
    wx.vibrateShort({ type: 'light' });
  },

  onNextDynasty() {
    const next = this.data.nextDynasty;
    if (!next) {
      wx.showToast({ title: '已是最后一个朝代', icon: 'none' });
      return;
    }
    this.initDynasty(next.id);
    wx.vibrateShort({ type: 'light' });
  },

  onToggleTimeline() {
    this.setData({ timelineCollapsed: !this.data.timelineCollapsed });
  },

  onSwitchTab(e) {
    const tab = e.currentTarget.dataset.tab;
    const index = TAB_LIST.findIndex(item => item.key === tab);
    if (tab === this.data.currentTab) return;

    this.setData({
      currentTab: tab,
      currentTabIndex: index,
      tabScrollIntoView: `tab-${tab}`,
      detailScrollTop: 0,
      showBackToTop: false,
      contentEnter: false
    });

    setTimeout(() => {
      this.setData({ contentEnter: true });
    }, 30);
  },

  onToggleEventExpand() {
    this.setData({ eventExpanded: !this.data.eventExpanded });
  },

  onToggleEventCard(e) {
    const index = e.currentTarget.dataset.index;
    const key = `expandedEvents.${index}`;
    this.setData({
      [key]: !this.data.expandedEvents[index]
    });
  },

  onSearchInput(e) {
    const query = e.detail.value;
    this.setData({ searchQuery: query });
    this.debouncedSearch(query);
  },

  onSearchFocus() {
    this.setData({ searchFocused: true, timelineCollapsed: false });
  },

  onSearchBlur() {
    this.setData({ searchFocused: false });
  },

  onClearSearch() {
    this.setData({
      searchQuery: '',
      filteredTimeline: this.data.timelineList,
      isEmptySearch: false
    });
  },

  onTapSearchHint(e) {
    const hint = e.currentTarget.dataset.hint;
    this.setData({ searchQuery: hint, timelineCollapsed: false });
    this.applySearch(hint);
  },

  applySearch(query) {
    const filtered = searchDynasties(query).map(formatDynastySummary);
    this.setData({
      filteredTimeline: filtered,
      isEmptySearch: !!query.trim() && filtered.length === 0
    });

    if (filtered.length === 1) {
      const only = filtered[0];
      if (only.id !== this.data.currentDynastyId) {
        this.initDynasty(only.id);
      }
    }
  },

  onDetailScroll(e) {
    const scrollTop = e.detail.scrollTop;
    const showBackToTop = scrollTop > 400;
    if (showBackToTop !== this.data.showBackToTop) {
      this.setData({ showBackToTop });
    }
  },

  onScrollToTop() {
    this.setData({ detailScrollTop: 0 });
    setTimeout(() => {
      this.setData({ detailScrollTop: undefined });
    }, 300);
  },

  onTouchStart(e) {
    this._touchStartX = e.touches[0].clientX;
    this._touchStartY = e.touches[0].clientY;
  },

  onTouchEnd(e) {
    const touch = e.changedTouches[0];
    const deltaX = touch.clientX - this._touchStartX;
    const deltaY = touch.clientY - this._touchStartY;

    if (Math.abs(deltaX) < SWIPE_THRESHOLD || Math.abs(deltaX) < Math.abs(deltaY)) {
      return;
    }

    if (deltaX < 0) {
      this.onNextDynasty();
    } else {
      this.onPrevDynasty();
    }
  }
});
