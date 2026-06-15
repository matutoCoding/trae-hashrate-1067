// 材积计算公式工具

/**
 * 中央断面积公式（立木材积）
 * 公式: V = g₁·₃ × h × f
 * 其中: g₁·₃ = π × (D₁·₃ / 2)²  (胸高1.3m处断面积)
 * D: 胸径(cm), H: 树高(m), f: 实验形数(默认0.42)
 * @param dbh 胸径(cm)
 * @param height 树高(m)
 * @param formFactor 实验形数(可选，默认0.42)
 * @returns 单株立木材积(立方米)
 */
export function calcCentralAreaVolume(dbh: number, height: number, formFactor: number = 0.42): number {
  if (dbh <= 0 || height <= 0) return 0;
  const d = dbh / 100; // 转换为米
  const basalArea = Math.PI * Math.pow(d / 2, 2); // 胸高断面积 m²
  return basalArea * height * formFactor;
}

/**
 * 原木材积公式 (中华人民共和国国家标准 GB 4814-84)
 * 适用于检尺径4-120cm，检尺长2-10m
 *
 * 1) 检尺径自14cm以上:
 *    V = 0.00007854 × L × (D + 0.5L + 0.005L² + 0.000125L × (14 - L)² × (D - 10))²
 *
 * 2) 检尺径4-12cm:
 *    V = 0.00007854 × L × (0.005L² × (D - 10) + D + 0.5L)²
 *
 * @param smallEndDiameter 检尺径(cm) - 小头直径
 * @param length 检尺长(m)
 * @returns 原木材积(立方米)
 */
export function calcLogVolume(smallEndDiameter: number, length: number): number {
  if (smallEndDiameter <= 0 || length <= 0) return 0;

  const D = Math.round(smallEndDiameter); // 检尺径(cm) 取整
  const L = length; // 检尺长(m)

  let V: number;

  if (D >= 14) {
    // 检尺径自14cm以上的公式
    const term = D + 0.5 * L + 0.005 * L * L + 0.000125 * L * Math.pow(14 - L, 2) * (D - 10);
    V = 0.00007854 * L * term * term;
  } else if (D >= 4 && D <= 12) {
    // 检尺径4-12cm的公式
    const term = 0.005 * L * L * (D - 10) + D + 0.5 * L;
    V = 0.00007854 * L * term * term;
  } else {
    // 小于4cm 按简单圆柱近似
    const d = D / 100;
    V = Math.PI * Math.pow(d / 2, 2) * L * 0.7;
  }

  return Math.max(0, V);
}

/**
 * 杉木材积专用公式（简化版）
 * 基于南方林区杉木经验公式
 * @param dbh 胸径(cm)
 * @param height 树高(m)
 * @returns 单株立木材积(立方米)
 */
export function calcFirVolume(dbh: number, height: number): number {
  if (dbh <= 0 || height <= 0) return 0;
  // 杉木二元材积表公式
  return 0.00005877 * Math.pow(dbh, 1.96998) * Math.pow(height, 0.89646);
}

/**
 * 松木材积专用公式（简化版）
 * @param dbh 胸径(cm)
 * @param height 树高(m)
 * @returns 单株立木材积(立方米)
 */
export function calcPineVolume(dbh: number, height: number): number {
  if (dbh <= 0 || height <= 0) return 0;
  // 马尾松二元材积公式
  return 0.0000623 * Math.pow(dbh, 1.855) * Math.pow(height, 0.957);
}

/**
 * 阔叶树材积公式（简化版）
 * @param dbh 胸径(cm)
 * @param height 树高(m)
 * @returns 单株立木材积(立方米)
 */
export function calcHardwoodVolume(dbh: number, height: number): number {
  if (dbh <= 0 || height <= 0) return 0;
  // 阔叶树通用经验公式
  return 0.0000515 * Math.pow(dbh, 2.019) * Math.pow(height, 0.89);
}

/**
 * 根据树种选择对应材积公式
 * @param species 树种
 * @param dbh 胸径(cm)
 * @param height 树高(m)
 * @returns 单株立木材积(立方米)
 */
export function calcVolumeBySpecies(species: string, dbh: number, height: number): number {
  switch (species) {
    case '杉木':
      return calcFirVolume(dbh, height);
    case '马尾松':
    case '湿地松':
      return calcPineVolume(dbh, height);
    case '樟树':
    case '楠木':
    case '栎树':
    case '枫树':
    case '桦树':
    case '杨树':
    case '桉树':
      return calcHardwoodVolume(dbh, height);
    default:
      return calcCentralAreaVolume(dbh, height);
  }
}

/**
 * 计算出材率
 * @param logVolume 出材量(立方米)
 * @param treeVolume 原木材积/立木材积(立方米)
 * @returns 出材率(%)
 */
export function calcOutturnRate(logVolume: number, treeVolume: number): number {
  if (treeVolume <= 0) return 0;
  return (logVolume / treeVolume) * 100;
}

/**
 * 每公顷蓄积量计算
 * @param totalVolume 样地总蓄积(立方米)
 * @param sampleArea 样地面积(公顷)
 * @returns 每公顷蓄积(立方米/公顷)
 */
export function calcVolumePerHectare(totalVolume: number, sampleArea: number): number {
  if (sampleArea <= 0) return 0;
  return totalVolume / sampleArea;
}

/**
 * 每公顷株数计算
 * @param totalCount 样地总株数
 * @param sampleArea 样地面积(公顷)
 * @returns 每公顷株数(株/公顷)
 */
export function calcCountPerHectare(totalCount: number, sampleArea: number): number {
  if (sampleArea <= 0) return 0;
  return totalCount / sampleArea;
}
