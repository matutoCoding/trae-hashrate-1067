// 基础类型定义

// 通用状态枚举
export type Status = '待审核' | '审核中' | '已通过' | '已驳回' | '进行中' | '已完成' | '已取消';

// 树种枚举
export type TreeSpecies =
  | '杉木'
  | '马尾松'
  | '湿地松'
  | '樟树'
  | '楠木'
  | '栎树'
  | '枫树'
  | '桦树'
  | '杨树'
  | '桉树';

// 车辆状态
export type VehicleStatus = '空闲' | '运输中' | '维修中';

// 订单状态
export type OrderStatus = '待确认' | '待发货' | '已发货' | '已完成' | '已退款';

// 基础实体接口
export interface BaseEntity {
  id: string;
  createdAt: string;
  updatedAt: string;
}

// 林班
export interface Compartment extends BaseEntity {
  code: string; // 林班编号
  name: string; // 林班名称
  location: string; // 地理位置
  area: number; // 面积(公顷)
  elevation: number; // 海拔(米)
  slope: number; // 坡度(度)
  aspect: string; // 坡向
  soilType: string; // 土壤类型
  forestType: string; // 林分类型
  dominantSpecies: TreeSpecies; // 优势树种
  stockVolume: number; // 总蓄积量(立方米)
  treeCount: number; // 总株数
  manager: string; // 负责人
  remark?: string; // 备注
}

// 小班
export interface SubCompartment extends BaseEntity {
  compartmentId: string; // 所属林班ID
  code: string; // 小班编号
  name: string; // 小班名称
  area: number; // 面积(公顷)
  ageClass: string; // 龄组
  age: number; // 林龄(年)
  density: number; // 郁闭度
  avgDbh: number; // 平均胸径(cm)
  avgHeight: number; // 平均树高(m)
  species: TreeSpecies; // 主要树种
  stockVolume: number; // 蓄积量(立方米)
  treeCount: number; // 株数
  siteIndex: number; // 地位指数
  protectionLevel: string; // 保护等级
  landType: string; // 地类
  remark?: string;
}

// 采伐限额
export interface HarvestQuota extends BaseEntity {
  year: number; // 年度
  compartmentId: string; // 林班ID
  subCompartmentIds: string[]; // 涉及小班IDs
  harvestType: '主伐' | '抚育伐' | '更新伐' | '其他'; // 采伐类型
  harvestMethod: '皆伐' | '择伐' | '渐伐' | '带状采伐'; // 采伐方式
  approvedArea: number; // 批准面积(公顷)
  approvedVolume: number; // 批准蓄积(立方米)
  approvedCount: number; // 批准株数
  usedVolume: number; // 已用蓄积(立方米)
  usedCount: number; // 已用株数
  applicant: string; // 申请人
  approveDate: string; // 批准日期
  expireDate: string; // 有效期至
  status: Status;
  remark?: string;
}

// 蓄积测算
export interface VolumeCalculate extends BaseEntity {
  subCompartmentId: string; // 小班ID
  quotaId: string; // 限额ID
  calculateDate: string; // 测算日期
  sampleArea: number; // 样地面积(公顷)
  sampleTrees: SampleTree[]; // 样木数据
  calculatedVolume: number; // 测算蓄积(立方米)
  calculatedCount: number; // 测算株数
  avgDbh: number; // 平均胸径
  avgHeight: number; // 平均树高
  volumePerHectare: number; // 每公顷蓄积
  countPerHectare: number; // 每公顷株数
  surveyor: string; // 调查人
  status: Status;
  remark?: string;
}

// 样木数据
export interface SampleTree {
  treeNumber: number; // 样木号
  species: TreeSpecies; // 树种
  dbh: number; // 胸径(cm)
  height: number; // 树高(m)
  volume: number; // 单株材积(立方米)
  quality: string; // 材质等级
}

// 号树挂牌
export interface MarkedTree extends BaseEntity {
  subCompartmentId: string; // 小班ID
  quotaId: string; // 限额ID
  serialNumber: string; // 牌号
  species: TreeSpecies; // 树种
  dbh: number; // 胸径(cm)
  height: number; // 树高(m)
  volume: number; // 单株材积(立方米)
  quality: '一等材' | '二等材' | '三等材' | '等外材'; // 材质等级
  markDate: string; // 号树日期
  marker: string; // 号树人员
  isCut: boolean; // 是否已伐
  cutDate?: string; // 伐倒日期
  remark?: string;
}

// 伐倒造材
export interface CuttingRecord extends BaseEntity {
  markedTreeId: string; // 号树ID
  quotaId: string; // 限额ID
  cutDate: string; // 伐倒日期
  cutter: string; // 采伐人员
  logs: LogSpec[]; // 造材规格
  totalVolume: number; // 总出材量(立方米)
  outturnRate: number; // 出材率(%)
  wasteVolume: number; // 废材量(立方米)
  status: Status;
  remark?: string;
}

// 造材规格
export interface LogSpec {
  specName: string; // 规格名称
  smallEndDiameter: number; // 检尺径(cm)
  length: number; // 长度(m)
  count: number; // 根数
  volume: number; // 材积(立方米)
  use: string; // 用途
}

// 集材道
export interface SkiddingRoad extends BaseEntity {
  name: string; // 道路名称
  code: string; // 道路编号
  startPoint: string; // 起点
  endPoint: string; // 终点
  length: number; // 长度(km)
  width: number; // 宽度(m)
  roadType: '主干道' | '支道' | '临时道'; // 道路类型
  surfaceType: '土路' | '碎石路' | '水泥路' | '板车道'; // 路面类型
  capacity: number; // 承载能力(吨)
  condition: '优' | '良' | '中' | '差'; // 路况
  buildDate: string; // 修建日期
  manager: string; // 管护人
  remark?: string;
}

// 车辆派单
export interface DispatchOrder extends BaseEntity {
  orderNo: string; // 派单号
  roadId: string; // 集材道ID
  vehicleNo: string; // 车牌号
  driver: string; // 驾驶员
  phone: string; // 联系电话
  vehicleType: string; // 车辆类型
  loadCapacity: number; // 载重(吨)
  fromLocation: string; // 装车地点
  toLocation: string; // 卸车地点
  cargoType: string; // 货物类型
  cargoVolume: number; // 货物体积(立方米)
  cargoWeight: number; // 货物重量(吨)
  planDate: string; // 计划日期
  actualDeparture?: string; // 实际出发时间
  actualArrival?: string; // 实际到达时间
  distance: number; // 运输距离(km)
  freight: number; // 运费(元)
  status: VehicleStatus | '已完成';
  remark?: string;
}

// 检尺记录
export interface ScalingRecord extends BaseEntity {
  recordNo: string; // 检尺单号
  dispatchId?: string; // 派单ID
  yardId: string; // 楞场ID
  species: TreeSpecies; // 树种
  grade: '特等' | '一等' | '二等' | '三等' | '等外'; // 等级
  logs: ScalingLog[]; // 检尺明细
  totalCount: number; // 总根数
  totalVolume: number; // 总材积(立方米)
  scaler: string; // 检尺员
  checkDate: string; // 检尺日期
  checker?: string; // 复核人
  status: Status;
  remark?: string;
}

// 检尺明细
export interface ScalingLog {
  logNumber: number; // 序号
  smallEndDiameter: number; // 检尺径(cm)
  length: number; // 检尺长(m)
  volume: number; // 材积(立方米)
  defect?: string; // 缺陷描述
}

// 楞场
export interface Yard extends BaseEntity {
  code: string; // 楞场编号
  name: string; // 楞场名称
  location: string; // 位置
  area: number; // 面积(平方米)
  capacity: number; // 容量(立方米)
  usedCapacity: number; // 已用容量(立方米)
  manager: string; // 负责人
  phone: string; // 联系电话
  yardPositions: YardPosition[]; // 楞位信息
  establishDate: string; // 设立日期
  status: '正常' | '停用' | '已满';
  remark?: string;
}

// 楞位
export interface YardPosition {
  positionNo: string; // 楞位号
  species: TreeSpecies | ''; // 树种
  grade: string; // 等级
  stockVolume: number; // 存量(立方米)
  stockCount: number; // 存量(根)
  lastInbound: string; // 最近入库
  lastOutbound?: string; // 最近出库
}

// 迹地清理
export interface SiteCleaning extends BaseEntity {
  subCompartmentId: string; // 小班ID
  quotaId: string; // 限额ID
  planDate: string; // 计划日期
  actualDate: string; // 实际日期
  cleanArea: number; // 清理面积(公顷)
  cleanType: '全面清理' | '带状清理' | '块状清理'; // 清理方式
  wasteTreatment: '堆腐' | '外运' | '焚烧' | '综合利用'; // 废弃物处理
  slashPileCount: number; // 枝桠堆数
  cost: number; // 清理费用(元)
  worker: string; // 施工人员
  inspector: string; // 验收人
  inspectDate: string; // 验收日期
  quality: '优' | '良' | '合格' | '不合格';
  status: Status;
  remark?: string;
}

// 苗木栽植
export interface Planting extends BaseEntity {
  subCompartmentId: string; // 小班ID
  cleaningId?: string; // 迹地清理ID
  planDate: string; // 计划日期
  actualDate: string; // 实际栽植日期
  plantArea: number; // 栽植面积(公顷)
  species: TreeSpecies; // 栽植树种
  seedlingType: '裸根苗' | '容器苗' | '插条'; // 苗木类型
  seedlingAge: string; // 苗龄
  spacing: string; // 株行距
  plantCount: number; // 栽植株数
  survivalCount?: number; // 存活株数
  survivalRate?: number; // 成活率(%)
  seedlingCost: number; // 苗木费(元)
  laborCost: number; // 人工费(元)
  totalCost: number; // 总费用(元)
  worker: string; // 施工人员
  inspector: string; // 验收人
  inspectDate: string; // 验收日期
  status: Status;
  remark?: string;
}

// 销售订单
export interface SalesOrder extends BaseEntity {
  orderNo: string; // 订单号
  customerName: string; // 客户名称
  customerPhone: string; // 联系电话
  customerAddress: string; // 客户地址
  items: SalesItem[]; // 商品明细
  totalVolume: number; // 总材积(立方米)
  totalAmount: number; // 总金额(元)
  discountAmount: number; // 优惠金额(元)
  actualAmount: number; // 实付金额(元)
  paidAmount: number; // 已付金额(元)
  unpaidAmount: number; // 未付金额(元)
  salesperson: string; // 销售员
  orderDate: string; // 下单日期
  deliveryDate?: string; // 发货日期
  deliveryMethod: '自提' | '送货上门' | '物流配送'; // 交货方式
  deliveryAddress?: string; // 收货地址
  paymentMethod: '现金' | '银行转账' | '微信' | '支付宝'; // 支付方式
  status: OrderStatus;
  remark?: string;
}

// 销售明细
export interface SalesItem {
  itemNo: number; // 明细号
  species: TreeSpecies; // 树种
  grade: string; // 等级
  spec: string; // 规格
  volume: number; // 材积(立方米)
  count: number; // 根数
  unitPrice: number; // 单价(元/立方米)
  amount: number; // 金额(元)
}

// 统计数据类型
export interface DashboardStats {
  totalCompartments: number;
  totalSubCompartments: number;
  totalArea: number;
  totalStockVolume: number;
  yearQuota: number;
  usedQuota: number;
  yearHarvestVolume: number;
  yearSalesVolume: number;
  yearSalesAmount: number;
  pendingDispatch: number;
  yardStock: number;
}
