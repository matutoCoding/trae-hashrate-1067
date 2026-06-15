// 通用工具函数

import type { TreeSpecies, Status } from '@/types';

/**
 * 生成唯一ID
 * @param prefix 前缀，如 cmp, sub, qt 等
 * @returns 唯一字符串ID
 */
export function generateId(prefix: string = 'id'): string {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substring(2, 10);
  return `${prefix}_${timestamp}${random}`;
}

/**
 * 日期格式化
 * @param date 日期对象/时间戳/字符串
 * @param format 格式化模式，默认 YYYY-MM-DD HH:mm:ss
 * @returns 格式化后的日期字符串
 */
export function formatDate(
  date: Date | string | number,
  format: string = 'YYYY-MM-DD HH:mm:ss'
): string {
  if (!date) return '';

  let d: Date;
  if (date instanceof Date) {
    d = date;
  } else if (typeof date === 'number') {
    d = new Date(date);
  } else {
    d = new Date(date);
  }

  if (isNaN(d.getTime())) return '';

  const pad = (n: number) => n.toString().padStart(2, '0');

  const year = d.getFullYear();
  const month = pad(d.getMonth() + 1);
  const day = pad(d.getDate());
  const hours = pad(d.getHours());
  const minutes = pad(d.getMinutes());
  const seconds = pad(d.getSeconds());

  return format
    .replace(/YYYY/g, year.toString())
    .replace(/MM/g, month)
    .replace(/DD/g, day)
    .replace(/HH/g, hours)
    .replace(/mm/g, minutes)
    .replace(/ss/g, seconds);
}

/**
 * 获取相对时间描述（如"3天前"）
 * @param date 日期
 * @returns 相对时间字符串
 */
export function getRelativeTime(date: Date | string | number): string {
  if (!date) return '';

  const d = date instanceof Date ? date : new Date(date);
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHour = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHour / 24);
  const diffMonth = Math.floor(diffDay / 30);
  const diffYear = Math.floor(diffDay / 365);

  if (diffMs < 0) return formatDate(d, 'YYYY-MM-DD');
  if (diffYear > 0) return `${diffYear}年前`;
  if (diffMonth > 0) return `${diffMonth}个月前`;
  if (diffDay > 0) return `${diffDay}天前`;
  if (diffHour > 0) return `${diffHour}小时前`;
  if (diffMin > 0) return `${diffMin}分钟前`;
  return '刚刚';
}

/**
 * 金额格式化
 * @param amount 金额数值（单位：元）
 * @param decimals 小数位数，默认2
 * @param withSymbol 是否带¥符号
 * @returns 格式化后的金额字符串
 */
export function formatMoney(
  amount: number,
  decimals: number = 2,
  withSymbol: boolean = true
): string {
  if (amount === null || amount === undefined || isNaN(amount)) return withSymbol ? '¥0.00' : '0.00';

  const formatted = Number(amount)
    .toFixed(decimals)
    .replace(/\B(?=(\d{3})+(?!\d))/g, ',');

  return withSymbol ? `¥${formatted}` : formatted;
}

/**
 * 体积格式化
 * @param volume 体积（立方米）
 * @param decimals 小数位数，默认4
 * @returns 格式化后的体积字符串（带单位）
 */
export function formatVolume(volume: number, decimals: number = 4): string {
  if (volume === null || volume === undefined || isNaN(volume)) return '0 m³';
  return `${Number(volume).toFixed(decimals)} m³`;
}

/**
 * 面积格式化
 * @param area 面积（公顷）
 * @returns 格式化后的面积字符串
 */
export function formatArea(area: number): string {
  if (area === null || area === undefined || isNaN(area)) return '0 公顷';
  if (area >= 100) {
    return `${(area / 100).toFixed(2)} km² (${area.toFixed(2)} 公顷)`;
  }
  return `${area.toFixed(2)} 公顷`;
}

/**
 * 数量格式化（带千分位）
 * @param count 数量
 * @returns 格式化后的数字字符串
 */
export function formatCount(count: number): string {
  if (count === null || count === undefined || isNaN(count)) return '0';
  return Math.round(count).toLocaleString('zh-CN');
}

/**
 * 百分比格式化
 * @param value 百分比值
 * @param decimals 小数位数
 * @returns 格式化后的百分比
 */
export function formatPercent(value: number, decimals: number = 1): string {
  if (value === null || value === undefined || isNaN(value)) return '0%';
  return `${value.toFixed(decimals)}%`;
}

/**
 * 状态映射 - 获取状态对应的颜色样式类
 */
export const statusColorMap: Record<string, string> = {
  '待审核': 'bg-gray-100 text-gray-700 border-gray-300',
  '审核中': 'bg-blue-50 text-blue-700 border-blue-300',
  '已通过': 'bg-green-100 text-green-700 border-green-300',
  '已驳回': 'bg-red-100 text-red-700 border-red-300',
  '进行中': 'bg-osmanthus-400/20 text-osmanthus-600 border-osmanthus-400',
  '已完成': 'bg-forest-100 text-forest-700 border-forest-300',
  '已取消': 'bg-gray-100 text-gray-500 border-gray-200',
  '空闲': 'bg-green-100 text-green-700 border-green-300',
  '运输中': 'bg-blue-100 text-blue-700 border-blue-300',
  '维修中': 'bg-orange-100 text-orange-700 border-orange-300',
  '待确认': 'bg-gray-100 text-gray-700 border-gray-300',
  '待发货': 'bg-blue-50 text-blue-700 border-blue-300',
  '已发货': 'bg-purple-100 text-purple-700 border-purple-300',
  '已退款': 'bg-red-100 text-red-700 border-red-300',
  '正常': 'bg-green-100 text-green-700 border-green-300',
  '停用': 'bg-gray-100 text-gray-500 border-gray-200',
  '已满': 'bg-red-100 text-red-700 border-red-300',
  '优': 'bg-forest-100 text-forest-700 border-forest-300',
  '良': 'bg-green-100 text-green-700 border-green-300',
  '中': 'bg-osmanthus-400/20 text-osmanthus-600 border-osmanthus-400',
  '差': 'bg-orange-100 text-orange-700 border-orange-300',
  '合格': 'bg-blue-50 text-blue-700 border-blue-300',
  '不合格': 'bg-red-100 text-red-700 border-red-300',
};

/**
 * 获取状态颜色类名
 * @param status 状态文字
 * @returns Tailwind类名字符串
 */
export function getStatusColor(status: string): string {
  return statusColorMap[status] || 'bg-gray-100 text-gray-700 border-gray-300';
}

/**
 * 树种列表
 */
export const TREE_SPECIES_LIST: TreeSpecies[] = [
  '杉木',
  '马尾松',
  '湿地松',
  '樟树',
  '楠木',
  '栎树',
  '枫树',
  '桦树',
  '杨树',
  '桉树',
];

/**
 * 树种颜色映射
 */
export const speciesColorMap: Record<TreeSpecies, string> = {
  '杉木': '#4CAF50',
  '马尾松': '#2E7D32',
  '湿地松': '#388E3C',
  '樟树': '#8D6E63',
  '楠木': '#6D4C41',
  '栎树': '#795548',
  '枫树': '#D84315',
  '桦树': '#F5F5F5',
  '杨树': '#9E9E9E',
  '桉树': '#00695C',
};

/**
 * 获取树种对应颜色
 */
export function getSpeciesColor(species: TreeSpecies | string): string {
  return (speciesColorMap as Record<string, string>)[species] || '#78909C';
}

/**
 * 通用状态列表
 */
export const GENERAL_STATUS_LIST: Status[] = [
  '待审核',
  '审核中',
  '已通过',
  '已驳回',
  '进行中',
  '已完成',
  '已取消',
];

/**
 * 采伐类型列表
 */
export const HARVEST_TYPE_LIST = ['主伐', '抚育伐', '更新伐', '其他'] as const;

/**
 * 采伐方式列表
 */
export const HARVEST_METHOD_LIST = ['皆伐', '择伐', '渐伐', '带状采伐'] as const;

/**
 * 龄组列表
 */
export const AGE_CLASS_LIST = ['幼龄林', '中龄林', '近熟林', '成熟林', '过熟林'] as const;

/**
 * 材质等级列表
 */
export const QUALITY_LIST = ['一等材', '二等材', '三等材', '等外材'] as const;

/**
 * 道路类型列表
 */
export const ROAD_TYPE_LIST = ['主干道', '支道', '临时道'] as const;

/**
 * 路面类型列表
 */
export const SURFACE_TYPE_LIST = ['土路', '碎石路', '水泥路', '板车道'] as const;

/**
 * 车辆类型列表
 */
export const VEHICLE_TYPE_LIST = ['自卸货车', '平板货车', '集材拖拉机', '牵引车', '其他'] as const;

/**
 * 原木等级列表
 */
export const LOG_GRADE_LIST = ['特等', '一等', '二等', '三等', '等外'] as const;

/**
 * 清理方式列表
 */
export const CLEAN_TYPE_LIST = ['全面清理', '带状清理', '块状清理'] as const;

/**
 * 废弃物处理方式
 */
export const WASTE_TREATMENT_LIST = ['堆腐', '外运', '焚烧', '综合利用'] as const;

/**
 * 苗木类型
 */
export const SEEDLING_TYPE_LIST = ['裸根苗', '容器苗', '插条'] as const;

/**
 * 交货方式
 */
export const DELIVERY_METHOD_LIST = ['自提', '送货上门', '物流配送'] as const;

/**
 * 支付方式
 */
export const PAYMENT_METHOD_LIST = ['现金', '银行转账', '微信', '支付宝'] as const;

/**
 * 订单状态列表
 */
export const ORDER_STATUS_LIST = ['待确认', '待发货', '已发货', '已完成', '已退款'] as const;

/**
 * 深拷贝对象（JSON序列化方式，适用于普通数据对象）
 */
export function deepClone<T>(obj: T): T {
  if (obj === null || obj === undefined) return obj;
  return JSON.parse(JSON.stringify(obj));
}

/**
 * 数组去重
 */
export function uniqueArray<T>(arr: T[], key?: keyof T): T[] {
  if (!key) {
    return Array.from(new Set(arr));
  }
  const seen = new Set();
  return arr.filter((item) => {
    const val = item[key];
    if (seen.has(val)) return false;
    seen.add(val);
    return true;
  });
}

/**
 * 根据ID在数组中查找
 */
export function findById<T extends { id: string }>(arr: T[], id: string): T | undefined {
  return arr.find((item) => item.id === id);
}

/**
 * 根据ID在数组中查找索引
 */
export function findIndexById<T extends { id: string }>(arr: T[], id: string): number {
  return arr.findIndex((item) => item.id === id);
}

/**
 * 根据字段值分组
 */
export function groupBy<T, K extends keyof T>(arr: T[], key: K): Record<string, T[]> {
  return arr.reduce((groups, item) => {
    const k = String(item[key]);
    if (!groups[k]) groups[k] = [];
    groups[k].push(item);
    return groups;
  }, {} as Record<string, T[]>);
}

/**
 * 安全解析JSON
 */
export function safeParseJSON<T = any>(str: string | null, defaultValue: T | null = null): T | null {
  if (!str) return defaultValue;
  try {
    return JSON.parse(str) as T;
  } catch {
    return defaultValue;
  }
}

/**
 * 截断字符串并添加省略号
 */
export function truncateString(str: string, maxLength: number = 20): string {
  if (!str) return '';
  if (str.length <= maxLength) return str;
  return str.substring(0, maxLength) + '...';
}

/**
 * 生成随机数 [min, max]
 */
export function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * 随机从数组中选一个
 */
export function randomPick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}
