/**
 * Typora Diagram Plus 插件主入口文件
 *
 * 功能说明：
 * - 为 Typora 添加统一的图表渲染功能
 * - 支持多种图表库：ECharts, Chart.js, Mermaid, Draw.io, WaveDrom, ABC Notation 等
 * - 提供可扩展的图表渲染器架构
 * - 实现代码块与图表并列显示
 *
 * @author util6
 * @version 0.1.0
 */

// 导入 Typora 插件核心库
import { Plugin, PluginSettings } from '@typora-community-plugin/core'
import { editor } from 'typora'

// 导入并列编辑样式
import './style/side-by-side.scss'

// 导入日志工具和图表解析器
import { logger } from './utils'
import { DiagramParser } from './diagram-parser'
import { DEFAULT_SETTINGS, DiagramSettingTab } from './settings'

/**
 * 图表插件设置项类型定义
 */
export interface DiagramSettings extends PluginSettings<DiagramSettings> {
  // 通用设置
  enableDebugMode: boolean
  
  // 各图表库的启用开关
  enableECharts: boolean
  enableChartJS: boolean
  enableMermaid: boolean
  enableDrawIO: boolean
  enableWaveDrom: boolean
  enableABC: boolean
  enableMarp: boolean
  enableMarkmap: boolean
  enableKanban: boolean
  enableTimeline: boolean
  enableChat: boolean
  enableCalendar: boolean
}

/**
 * Diagram Plus 插件主类
 * 负责初始化和管理各种图表渲染器
 */
export default class DiagramPlusPlugin extends Plugin<DiagramSettings> {
  /** 图表解析器实例 */
  private diagramParser: DiagramParser

  /**
   * 插件加载时的初始化方法
   * 在 Typora 启动时自动调用
   */
  async onload() {
    try {
      logger('Diagram Plus 插件开始加载...', 'info')
      
      // 初始化设置
      this.registerSettings(new PluginSettings(this.app, this.manifest, { version: 1 }));
      this.settings.setDefault(DEFAULT_SETTINGS);
      await this.settings.load();
      this.registerSettingTab(new DiagramSettingTab(this.settings));
      
      // 创建图表解析器
      this.diagramParser = new DiagramParser(this)
      
      // 注册各种图表渲染器
      this.registerRenderers()
      
      logger('Diagram Plus 插件加载完成', 'info')
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : String(error)
      logger(`插件初始化失败: ${errorMsg}`, 'error', error)
    }
  }

  /**
   * 注册所有图表渲染器
   */
  private registerRenderers(): void {
    logger('开始注册图表渲染器...', 'info')
    
    // TODO: 按需注册各种图表渲染器
    // if (this.settings.enableECharts) {
    //   this.registerEChartsRenderer()
    // }
    // if (this.settings.enableChartJS) {
    //   this.registerChartJSRenderer()
    // }
    // ...
    
    logger('图表渲染器注册完成', 'info')
  }

  /**
   * 插件卸载时的清理方法
   * 在 Typora 关闭或插件被禁用时调用
   */
  onunload() {
    logger('Diagram Plus 插件开始卸载...', 'info')
    
    // 销毁所有图表实例
    if (this.diagramParser) {
      this.diagramParser.destroyAll()
    }
    
    logger('Diagram Plus 插件已卸载', 'info')
  }
}
