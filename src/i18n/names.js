/**
 * Display names for words which also act as identifiers in the code or in save files. Those have to stay in English
 * where they are defined, so they are only translated at the moment they are shown.
 */
const NAMES = {
  // Celestials, also stored in player.celestials.ra.petWithRemembrance
  "Teresa": "特蕾莎",
  "Effarig": "鹿颈长",
  "The Nameless Ones": "无名氏",
  "Nameless": "无名氏",
  "V": "薇",
  "Ra": "太阳神",
  "Lai'tela": "莱特拉",
  "Pelle": "佩勒",
  // Prestige layers, also keys of player.shownRuns
  "Infinity": "无限",
  "Eternity": "永恒",
  "Reality": "现实",
  // Glyph types and basic alchemy resources
  "Power": "力量",
  "Time": "时间",
  "Replication": "复制",
  "Dilation": "膨胀",
  "Cursed": "诅咒",
  "Companion": "伙伴",
  // Offline progress entries, which are generated from property names
  "Antimatter": "反物质",
  "Dimension Boosts": "维度提升",
  "Antimatter Galaxies": "反物质星系",
  "Infinities": "无限次数",
  "Infinity Points": "无限点数",
  "Replicanti": "复制器",
  "Replicanti Galaxies": "复制星系",
  "Eternities": "永恒次数",
  "Eternity Points": "永恒点数",
  "Tachyon Particles": "超光速粒子",
  "Dilated Time": "膨胀时间",
  "Time Theorems": "时间之理",
  "Tachyon Galaxies": "超光速星系",
  "Achievement Amount": "成就数量",
  "Realities": "现实次数",
  "Reality Machines": "现实机器",
  "Black Hole": "黑洞",
  "First Black Hole": "第一黑洞",
  "Second Black Hole": "第二黑洞",
  "Relic Shards": "遗物碎片",
  "Celestial Memories": "天神记忆",
  "Teresa Memories": "特蕾莎的记忆",
  "Effarig Memories": "鹿颈长的记忆",
  "V Memories": "薇的记忆",
  "Imaginary Machines": "虚幻机器",
  "Dark Matter": "暗物质",
  "Dark Energy": "暗能量",
  "Singularities": "奇点",
  "Reality Shards": "现实碎片",
  // Time study paths
  "Active": "主动",
  "Passive": "被动",
  "Idle": "挂机",
  // Themes and notations, stored in player.options
  "Normal": "默认",
  "Dark": "暗色",
  "Dark Metro": "暗色 Metro",
  "Inverted": "反色",
  "Inverted Metro": "反色 Metro",
  "Scientific": "科学计数法",
  "Engineering": "工程计数法",
  "Letters": "字母",
  "Standard": "标准（英文缩写）",
  "Mixed scientific": "混合科学",
  "Mixed engineering": "混合工程",
  "Logarithm": "对数",
  "Brackets": "括号",
  "Roman": "罗马数字",
  "Dots": "点阵",
  "Hex": "十六进制",
  "Imperial": "英制",
  "Clock": "时钟",
  "Prime": "质数",
  "Bar": "条形",
  "Shi": "史",
  "Blind": "盲文（空白）",
  "Blobs": "Blob",
  "All": "全部",
  "ALL": "全部",
  // Glyph rarities, also used as CSS keys
  "Celestial": "天神",
  "Transcendent": "超凡",
  "Mythical": "神话",
  "Legendary": "传说",
  "Epic": "史诗",
  "Rare": "稀有",
  "Uncommon": "罕见",
  "Common": "普通",
  // Automator templates
  "Climb EP": "提升 EP",
  "Grind Eternities": "刷取永恒次数",
  "Grind Infinities": "刷取无限次数",
  "Complete Eternity Challenge": "完成永恒挑战",
  "Unlock Dilation": "解锁膨胀",
  // Glyph sorting and cosmetics
  "NONE": "无",
  "LEVEL": "等级",
  "POWER": "力量",
  "EFFECT": "效果",
  "SCORE": "评分",
  "symbol": "符号",
  "color": "颜色",
  // Lower case glyph types
  "power": "力量",
  "infinity": "无限",
  "replication": "复制",
  "dilation": "膨胀",
  "effarig": "鹿颈长",
  "reality": "现实",
  "cursed": "诅咒",
  "companion": "伙伴",
  // Words passed to quantify() in lower case
  "time": "次",
  "purchase": "次购买",
  "completion": "次完成",
  "EC completion": "次永恒挑战完成",
  "constant": "个常量",
  "defined constant": "个已定义的常量",
  "preset": "个预设",
  "line": "行",
  "row": "行",
  "set": "套",
  "study": "个研究",
  "thing": "件事",
  "level": "级",
  "second": "秒",
  "year": "年",
  "command": "条命令",
  "error": "处错误",
  "speedrun": "次速通",
  "paperclip": "个回形针",
};

// Challenge names in the records of past runs, which are saved in English
const CHALLENGES = [
  [/Normal Challenge /gu, "普通挑战 "],
  [/Infinity Challenge /gu, "无限挑战 "],
  [/Eternity Challenge /gu, "永恒挑战 "],
  [/Time Dilation/gu, "时间膨胀"],
  [/Dilated EC/gu, "膨胀 EC"],
];

export function localizedName(name) {
  return window.__ZH__ && NAMES[name] || name;
}

export function localizedChallenge(name) {
  if (!window.__ZH__) return name;
  return CHALLENGES.reduce((text, [match, replacement]) => text.replace(match, replacement), localizedName(name));
}

window.localizedName = localizedName;
window.localizedChallenge = localizedChallenge;
