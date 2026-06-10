const dynastyData = require('../data/dynasties.js');

const TAB_LIST = [
  { key: 'overview', label: '概况' },
  { key: 'rulers', label: '帝王' },
  { key: 'events', label: '大事' },
  { key: 'culture', label: '文化' },
  { key: 'summary', label: '评价' }
];

const DEFAULT_DYNASTY_ID = 'xia';
const STORAGE_KEY = 'last_dynasty_id';
const SEARCH_HINTS = ['唐', '宋', '秦始皇', '武则天', '赤壁之战', '丝绸之路'];

function getAllDynasties() {
  return dynastyData;
}

function getDynastyById(id) {
  return dynastyData.find(item => item.id === id) || dynastyData[0];
}

function getDefaultDynastyId() {
  try {
    const saved = wx.getStorageSync(STORAGE_KEY);
    if (saved && getDynastyById(saved)) {
      return saved;
    }
  } catch (e) {
    console.warn('读取本地朝代记录失败', e);
  }
  return DEFAULT_DYNASTY_ID;
}

function saveDynastyId(id) {
  try {
    wx.setStorageSync(STORAGE_KEY, id);
  } catch (e) {
    console.warn('保存朝代记录失败', e);
  }
}

function buildSearchText(dynasty) {
  const rulerText = dynasty.rulers.map(r => `${r.name}${r.title}`).join(' ');
  const eventText = dynasty.events.map(e => `${e.title}${e.desc}`).join(' ');
  const cultureText = dynasty.culture.map(c => `${c.name}${c.desc}`).join(' ');
  const achievementText = (dynasty.achievements || []).join(' ');
  return `${dynasty.name} ${dynasty.period} ${dynasty.overview} ${rulerText} ${eventText} ${cultureText} ${achievementText}`.toLowerCase();
}

function searchDynasties(query) {
  const keyword = (query || '').trim().toLowerCase();
  if (!keyword) {
    return dynastyData.slice();
  }
  return dynastyData.filter(d => buildSearchText(d).includes(keyword));
}

function formatDynastySummary(dynasty) {
  return {
    id: dynasty.id,
    name: dynasty.name,
    period: dynasty.period,
    duration: dynasty.duration,
    capital: dynasty.capital,
    founder: dynasty.founder,
    lastRuler: dynasty.lastRuler,
    rulerCount: dynasty.rulers.length,
    eventCount: dynasty.events.length
  };
}

function getDynastyIndex(id) {
  return dynastyData.findIndex(item => item.id === id);
}

function getAdjacentDynasties(id) {
  const index = getDynastyIndex(id);
  if (index < 0) {
    return { prev: null, next: null, index: 0, total: dynastyData.length };
  }
  return {
    prev: index > 0 ? dynastyData[index - 1] : null,
    next: index < dynastyData.length - 1 ? dynastyData[index + 1] : null,
    index,
    total: dynastyData.length
  };
}

module.exports = {
  TAB_LIST,
  SEARCH_HINTS,
  DEFAULT_DYNASTY_ID,
  getAllDynasties,
  getDynastyById,
  getDefaultDynastyId,
  saveDynastyId,
  searchDynasties,
  formatDynastySummary,
  getAdjacentDynasties
};
