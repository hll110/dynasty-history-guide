const dynastyData = require('../../data/dynasties.js');

Page({
  data: {
    dynastyData: dynastyData,
    filteredData: dynastyData,
    currentDynastyId: 'xia',
    currentDynasty: dynastyData[0],
    currentTab: 'overview',
    searchQuery: '',
    eventExpanded: false,
    expandedEvents: {},
    showBackToTop: false,
    detailScrollTop: 0
  },

  onLoad() {
    this.setCurrentDynasty('xia');
  },

  setCurrentDynasty(id) {
    const d = dynastyData.find(x => x.id === id);
    if (!d) return;
    this.setData({
      currentDynastyId: id,
      currentDynasty: d,
      currentTab: 'overview',
      eventExpanded: false,
      expandedEvents: {},
      detailScrollTop: 0,
      showBackToTop: false
    });
  },

  onSelectDynasty(e) {
    const id = e.currentTarget.dataset.id;
    this.setCurrentDynasty(id);
  },

  onSwitchTab(e) {
    const tab = e.currentTarget.dataset.tab;
    this.setData({ currentTab: tab });
  },

  onToggleEventExpand() {
    this.setData({ eventExpanded: !this.data.eventExpanded });
  },

  onToggleEventCard(e) {
    const index = e.currentTarget.dataset.index;
    const expandedEvents = { ...this.data.expandedEvents };
    expandedEvents[index] = !expandedEvents[index];
    this.setData({ expandedEvents });
  },

  onSearchInput(e) {
    const query = e.detail.value.trim().toLowerCase();
    if (!query) {
      this.setData({ filteredData: dynastyData, searchQuery: '' });
      return;
    }
    const filtered = dynastyData.filter(d => {
      const text = `${d.name} ${d.period} ${d.overview} ${d.rulers.map(r => r.name + r.title).join(' ')} ${d.events.map(ev => ev.title + ev.desc).join(' ')}`.toLowerCase();
      return text.includes(query);
    });
    this.setData({ filteredData: filtered, searchQuery: query });
  },

  onDetailScroll(e) {
    const scrollTop = e.detail.scrollTop;
    this.setData({
      showBackToTop: scrollTop > 300
    });
  },

  onScrollToTop() {
    this.setData({ detailScrollTop: 0 });
    setTimeout(() => {
      this.setData({ detailScrollTop: undefined });
    }, 300);
  }
});
