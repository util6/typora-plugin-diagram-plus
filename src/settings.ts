/**
 * Typora Diagram Plus 插件设置模块
 *
 * 功能说明：
 * - 定义插件的所有配置项
 * - 提供设置界面的构建逻辑
 * - 管理默认值和约束条件
 *
 * @author util6
 * @version 0.1.0
 */

import { SettingTab } from '@typora-community-plugin/core'
import type { PluginSettings } from '@typora-community-plugin/core'
import type { DiagramSettings } from './main'

/**
 * 设置项的约束条件
 * 定义每个设置项的最小值、最大值和默认值
 */
export const SETTING_CONSTRAINTS = {
  // 后续根据具体图表需求添加约束
}

/**
 * 插件设置的默认值
 */
export const DEFAULT_SETTINGS: Partial<DiagramSettings> = {
  enableDebugMode: true,
  enableECharts: true,
  enableChartJS: true,
  enableMermaid: true,
  enableDrawIO: true,
  enableWaveDrom: true,
  enableABC: true,
  enableMarp: true,
  enableMarkmap: true,
  enableKanban: true,
  enableTimeline: true,
  enableChat: true,
  enableCalendar: true,
}

/**
 * 插件设置页面类
 * 负责在 Typora 的设置界面中显示插件的配置选项
 */
export class DiagramSettingTab extends SettingTab {
  /** 插件设置实例 */
  private settings: PluginSettings<DiagramSettings>

  /**
   * 构造函数
   * @param settings 插件设置实例
   */
  constructor(settings: PluginSettings<DiagramSettings>) {
    super()
    this.settings = settings
  }

  /**
   * 获取设置页面的显示名称
   * 在 Typora 设置界面的侧边栏中显示
   */
  get name(): string {
    return 'Diagram-Plus'
  }

  /**
   * 显示设置页面内容
   * 当用户点击设置页面时调用此方法
   */
  onshow(): void {
    // TODO: 后续实现设置界面
  }
}
