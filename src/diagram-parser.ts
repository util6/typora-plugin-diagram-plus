/**
 * 图表解析器基类
 * 封装代码块图表并列显示的核心功能
 * 
 * @author util6
 * @version 0.1.0
 */

import { logger } from './utils'
import type DiagramPlusPlugin from './main'

/**
 * 图表渲染器配置接口
 */
export interface DiagramRendererConfig<T = any> {
  /** 语言标识（如 'echarts', 'mermaid'） */
  lang: string
  
  /** 映射到的语言（用于语法高亮） */
  mappingLang?: string
  
  /** 更新时是否销毁实例 */
  destroyWhenUpdate?: boolean
  
  /** 是否启用交互模式 */
  interactiveMode?: boolean
  
  /** 检查图表元素的选择器 */
  checkSelector: string
  
  /** 包装元素HTML或生成函数 */
  wrapElement: string | (($pre: JQuery) => string)
  
  /** 懒加载资源函数 */
  lazyLoadFunc: () => Promise<void>
  
  /** 渲染前处理函数 */
  beforeRenderFunc?: (cid: string, content: string, $pre: JQuery) => any
  
  /** 设置样式函数 */
  setStyleFunc?: ($pre: JQuery, $wrap: JQuery, content: string, meta: any) => void
  
  /** 创建图表实例函数 */
  createFunc: ($wrap: JQuery, content: string, meta: any) => T | Promise<T>
  
  /** 更新图表实例函数 */
  updateFunc?: ($wrap: JQuery, content: string, instance: T, meta: any) => T | Promise<T>
  
  /** 销毁图表实例函数 */
  destroyFunc?: (instance: T) => void
  
  /** 获取版本信息 */
  versionGetter?: () => string
}

/**
 * 图表解析器类
 * 管理图表的注册、渲染、更新和销毁
 */
export class DiagramParser {
  /** 已注册的渲染器 */
  private renderers = new Map<string, DiagramRendererConfig & { instanceMap: Map<string, any> }>()
  
  /** 默认高度 */
  private defaultHeight = '230px'
  
  /** 默认背景色 */
  private defaultBackgroundColor = '#F8F8F8'

  constructor(private plugin: DiagramPlusPlugin) { }

  /**
   * 注册图表渲染器
   */
  register<T = any>(config: DiagramRendererConfig<T>): void {
    const lang = config.lang.toLowerCase()
    
    logger(`注册图表渲染器: ${lang}`, 'info')
    
    // 包装 lazyLoadFunc，确保只执行一次
    const lazyLoadFunc = this.once(config.lazyLoadFunc)
    
    // 保存渲染器配置
    this.renderers.set(lang, {
      ...config,
      lang,
      mappingLang: config.mappingLang || '',
      destroyWhenUpdate: config.destroyWhenUpdate ?? false,
      interactiveMode: config.interactiveMode ?? true,
      lazyLoadFunc,
      instanceMap: new Map(),
    })
    
    // 注册到 Typora 的图表解析系统
    this.registerToTypora(lang, config)
  }

  /**
   * 注销图表渲染器
   */
  unregister(lang: string): void {
    const renderer = this.renderers.get(lang.toLowerCase())
    if (renderer) {
      // 销毁所有实例
      this.destroyAll(lang)
      this.renderers.delete(lang.toLowerCase())
      logger(`注销图表渲染器: ${lang}`, 'info')
    }
  }

  /**
   * 渲染图表
   */
  async render(cid: string, content: string, $pre: JQuery, lang: string): Promise<void> {
    const renderer = this.renderers.get(lang.toLowerCase())
    if (!renderer) {
      logger(`未找到渲染器: ${lang}`, 'warn')
      return
    }

    try {
      // 懒加载资源
      await renderer.lazyLoadFunc()
      
      // 获取或创建包装元素
      const $wrap = this.getWrap(renderer, $pre)
      
      // 渲染前处理
      const meta = renderer.beforeRenderFunc 
        ? renderer.beforeRenderFunc(cid, content, $pre)
        : undefined
      
      // 设置样式
      if (renderer.setStyleFunc) {
        renderer.setStyleFunc($pre, $wrap, content, meta)
      }
      
      // 创建或更新实例
      let instance = await this.createOrUpdate(renderer, cid, content, $wrap, meta)
      
      // 保存实例
      if (instance) {
        renderer.instanceMap.set(cid, instance)
      }
      
      logger(`图表渲染成功: ${lang} (cid: ${cid})`, 'debug')
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : String(error)
      logger(`图表渲染失败: ${lang} - ${errorMsg}`, 'error', error)
      throw error
    }
  }

  /**
   * 创建或更新图表实例
   */
  private async createOrUpdate<T>(
    renderer: DiagramRendererConfig<T> & { instanceMap: Map<string, T> },
    cid: string,
    content: string,
    $wrap: JQuery,
    meta: any
  ): Promise<T | null> {
    const oldInstance = renderer.instanceMap.get(cid)
    
    if (oldInstance && renderer.updateFunc) {
      // 更新已存在的实例
      const newInstance = await renderer.updateFunc($wrap, content, oldInstance, meta)
      return newInstance || oldInstance
    } else {
      // 销毁旧实例（如果存在）
      if (oldInstance && renderer.destroyFunc) {
        renderer.destroyFunc(oldInstance)
        renderer.instanceMap.delete(cid)
      }
      // 创建新实例
      return await renderer.createFunc($wrap, content, meta)
    }
  }

  /**
   * 获取或创建包装元素
   */
  private getWrap(renderer: DiagramRendererConfig, $pre: JQuery): JQuery {
    let $wrap = $pre.find(renderer.checkSelector)
    
    if ($wrap.length === 0) {
      // 创建包装元素
      const wrapHtml = typeof renderer.wrapElement === 'function'
        ? renderer.wrapElement($pre)
        : renderer.wrapElement
      
      $wrap = $(wrapHtml)
      
      // 插入到预览区域
      const $preview = $pre.find('.md-diagram-panel-preview')
      if ($preview.length > 0) {
        $preview.empty().append($wrap)
      } else {
        // 如果没有预览区域，创建一个
        const $panel = $('<div class="md-diagram-panel md-fences-adv-panel">')
          .append('<div class="md-diagram-panel-header"></div>')
          .append($('<div class="md-diagram-panel-preview">').append($wrap))
          .append('<div class="md-diagram-panel-error"></div>')
        $pre.append($panel)
      }
    }
    
    return $wrap
  }

  /**
   * 取消渲染（销毁实例）
   */
  cancel(cid: string, lang: string): void {
    const renderer = this.renderers.get(lang.toLowerCase())
    if (!renderer) return

    const instance = renderer.instanceMap.get(cid)
    if (!instance) return

    if (renderer.destroyFunc) {
      renderer.destroyFunc(instance)
    }
    renderer.instanceMap.delete(cid)
    
    logger(`取消图表渲染: ${lang} (cid: ${cid})`, 'debug')
  }

  /**
   * 销毁所有实例
   */
  destroyAll(lang?: string): void {
    if (lang) {
      // 销毁指定语言的所有实例
      const renderer = this.renderers.get(lang.toLowerCase())
      if (renderer) {
        for (const instance of renderer.instanceMap.values()) {
          if (renderer.destroyFunc) {
            renderer.destroyFunc(instance)
          }
        }
        renderer.instanceMap.clear()
      }
    } else {
      // 销毁所有实例
      for (const renderer of this.renderers.values()) {
        for (const instance of renderer.instanceMap.values()) {
          if (renderer.destroyFunc) {
            renderer.destroyFunc(instance)
          }
        }
        renderer.instanceMap.clear()
      }
    }
  }

  /**
   * 注册到 Typora 的图表解析系统
   */
  private registerToTypora(lang: string, config: DiagramRendererConfig): void {
    // TODO: 实现与 Typora 的集成
    // 这里需要调用 Typora 的 API 来注册图表解析器
    logger(`TODO: 注册到 Typora 系统: ${lang}`, 'debug')
  }

  /**
   * 确保函数只执行一次
   */
  private once<T extends (...args: any[]) => any>(fn: T): T {
    let called = false
    let result: any
    
    return ((...args: any[]) => {
      if (!called) {
        called = true
        result = fn(...args)
      }
      return result
    }) as T
  }
}
