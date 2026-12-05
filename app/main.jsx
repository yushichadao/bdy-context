// 独立宿主外壳，挂载 upstream/ 的 dsh-context 组件与样式。
// 上游源码文件在磁盘上保持原样；需要适配的行为在 vite.config.mjs 的构建期
// transform 中改写。本文件只负责宿主外壳、数据适配与路由应答。
import React, { createElement as h, useMemo, useState, useEffect, useRef, useCallback } from 'react'
import { createRoot } from 'react-dom/client'
import { Menu } from '@deepseek-ai/dsh-client-ui-primitives'
import { applyLiveSnapshot, startLiveUpdates } from './api-shim.js'
import { ensureFamilyDetail } from './detailLoader.js'
import { filterByProduct, getProductFilter, setProductFilter, subscribeProductFilter } from './productFilter.js'
import { resetListPage } from './list-pager.js'
import { installContentFace } from '../shims/contentFace.js'
import { setActiveOrigin, setTimestampLocale, fmtWallDateTime } from '../shims/activeTime.js'
import {
  conversationNodesOf as buildConversationNodes,
  mergedSessionOf as buildMergedSession,
} from './sessionModel.js'

import './host-vars.css'
import '../upstream/client/styles/tailwind.css'
import '../upstream/client/styles/base.css'
import '../upstream/client/styles/stats.css'
import '../upstream/client/styles/jump.css'
import '../upstream/client/styles/settings.css'
import '../upstream/client/styles/stackedBar.css'
import '../upstream/client/styles/timelineChart.css'
import '../upstream/client/styles/timelineMilestone.css'
import '../upstream/client/styles/requestDetail.css'
import '../upstream/client/styles/events.css'
import '../upstream/client/styles/fileCard.css'
import '../upstream/client/styles/commandPanel.css'
import '../upstream/client/styles/modal.css'
import '../upstream/client/styles/browser.css'
import '../upstream/client/styles/detailSections.css'
import '../upstream/client/styles/attachments.css'
import '../upstream/client/styles/agentGraph.css'
import '../upstream/client/styles/fleet.css'
import '../upstream/client/styles/pulse.css'
import '../upstream/client/styles/overview.css'
import '../upstream/client/styles/dateRange.css'
import '../upstream/client/styles/recom.css'
import './shell.css'

import { DICTS } from '../upstream/client/i18n.ts'
import { makeViewKit } from '../upstream/client/viewkit.ts'
import { createContextSettings } from '../upstream/client/settings.ts'
import { makePluginConfigCard } from '../upstream/client/components/settingsCard.tsx'
import { makePluginInfo } from '../upstream/client/components/pluginInfo.tsx'
import { PLUGIN_NAME, PLUGIN_VERSION } from '../upstream/client/meta.ts'
import { makeAgentHeads } from '../upstream/client/agentHeads.ts'
import { IconChevronDown } from '../upstream/client/primitives.ts'
import { makeContextView } from '../upstream/client/components/contextView.tsx'
import { makeFleetView } from '../upstream/client/components/fleetView.tsx'
import { makeOverviewPanel } from '../upstream/client/components/overviewPanel.tsx'
import { DATA } from './data/sessions.js'

const CREDITS = DATA.credits || {}

// Upstream calls these host faces to jump into a session or a sub-agent pane.
// The native shell has no DeepSeek workspace, so we route them back into our
// own session selector instead of leaving the buttons as silent no-ops.
const hostBridge = {
  openSession: () => {},
  openResource: () => false,
  openTab: () => {},
}

// 上游文案字典保持原样；适配层新增的积分措辞和外壳标签在下面八种语言里
// 全部给出，切换语言不会漏回中文或原始 key。积分来源文案来自实时 API，
// 按原设计跨语言共用。
const CREDIT_SOURCE = CREDITS.sourceText || '套餐基础 0 · 套餐赠送 0 · 平台奖励 0'
const CREDIT_PURCHASED = CREDITS.purchasedText || '购买积分 0'
// Human-readable label for where the displayed numbers came from. Kept next to
// the credit constants so both the tooltip and the settings note agree.
function creditOriginLabel(origin) {
  switch (origin) {
    case 'api:desktop-live': return '桌面应用登录态实时接口'
    case 'api:snapshot': return '本机上次成功获取的积分快照（非实时）'
    case 'api:token': return '访问令牌积分接口'
    case 'api:cookie': return '浏览器登录态积分接口'
    case 'env-json': return '手动提供的积分明细'
    case 'local-db': return '本机数据库（仅消耗记录，余额暂不可用）'
    case 'unavailable': return '无可用积分数据'
    default: return origin ? String(origin) : '未知来源'
  }
}

const ADAPT_TEXT = {
  zh: {
    'stats.cost': '积分消耗',
    'stats.costTip': '本会话及所有子 Agent 会话消耗的积分，来自 WorkBuddy / CodeBuddy 的 credit-usage 事件。',
    'stats.costTipCny': '积分余额来源：' + CREDIT_SOURCE,
    'stats.costTipDeepseek': '积分不按美元或人民币换算。',
    'stats.ownCostTip': '仅当前会话自身消耗的积分，不含子 Agent。',
    'stats.subCostTip': '全部层级子 Agent 会话消耗积分的合计。',
    'stats.billedTip': '按 transcript 中 credit-usage 事件统计。',
    'stats.costPriceHead': '积分来源',
    'stats.costUnavailable': '暂未记录到积分消耗。',
    'kind.credit': '积分',
    'form.credit': '积分消耗',
    'ov.kpi.pricedSub': '已统计积分的会话 {n}/{total}',
    'ov.usage.cost': '积分消耗',
    'ov.usage.costTip': '积分',
    'ov.usage.empty': '近 7 天暂无用量 — 会话产生模型请求后，这里会显示每日 Token 与积分',
    'ov.card.teamCost': '总积分消耗',
    'balance.title': '剩余积分',
    'balance.tip.granted': CREDIT_SOURCE,
    'balance.tip.toppedUp': CREDIT_PURCHASED,
    'adapt.theme': '主题', 'adapt.light': '浅色', 'adapt.dark': '深色',
    'adapt.language': '语言', 'adapt.credits': 'WorkBuddy 积分',
    'adapt.creditDetail': '查看积分明细', 'adapt.creditSpent': '本机累计消耗 ', 'adapt.creditSource': '数据来源', 'adapt.localOnly': '（仅本机，未与余额账号核对为同一人）', 'adapt.creditUpdated': '更新时间',
    'adapt.viewDetail': '查看明细', 'adapt.closeSettings': '关闭设置', 'adapt.close': '关闭',
    'adapt.prevPage': '上一页', 'adapt.nextPage': '下一页', 'adapt.page': '第',
    'adapt.ofPages': '/ 共 {n} 页', 'adapt.jumpPage': '跳转到页码',
    'adapt.switchSession': '切换会话', 'adapt.session': '会话', 'adapt.searchSession': '搜索会话…',
    'adapt.sessionList': '会话列表', 'adapt.requests': '{n} 次请求',
    'adapt.childLabel': '子会话', 'adapt.parentLabel': '父会话', 'adapt.returnParent': '返回父会话……',
    'adapt.totalSessions': '/ 共 {n} 页 · 共 {m} 个', 'adapt.systemInject': '系统注入',
    'adapt.system': '系统', 'adapt.tools': '工具', 'adapt.user': '用户', 'adapt.inject': '注入',
    'adapt.request': '请求 #{n}', 'adapt.command': '命令',
    'adapt.settings': '插件设置', 'adapt.settingsBack': '‹ 插件',
    'adapt.author': '原作者 ', 'adapt.maintainedBy': ' 维护',
    'adapt.checking': '正在检测实时服务…', 'adapt.refresh': '刷新', 'adapt.refreshing': '刷新中', 'adapt.refreshTitle': '立即刷新：重新采集所有会话', 'adapt.collectError': '刷新失败，请重试', 'adapt.synced': '已同步 ',
    'adapt.connected': '服务已连接', 'adapt.snapshotOnly': '显示最近一次采集快照（生成时间见上）',
    'adapt.workspaceFile': '工作区文件：',
    'adapt.openFailed': '无法打开文件：',
    'adapt.tabContext': '上下文',
    'adapt.tabFleet': '编队', 'adapt.tabInsights': '洞察',
    'adapt.settingsButton': '设置', 'adapt.dismiss': '点击关闭',
    'adapt.emptySessions': '没有找到会话记录。先运行 collect 命令。',
    'adapt.noTime': '无时间',
    'adapt.displayPrefs': '显示与偏好',
    'adapt.showProjects': '显示项目',
    'adapt.both': '两者',
    'adapt.workbuddyOnly': '仅 WorkBuddy',
    'adapt.codebuddyOnly': '仅 CodeBuddy',
    'adapt.spent': ' · 已用 ',
    'adapt.collecting': '收集中',
    'collect.start': '准备采集',
    'collect.discover-wb': '发现 WorkBuddy 会话',
    'collect.analyze-wb': '分析 WorkBuddy 会话',
    'collect.discover-cb': '发现 CodeBuddy 会话',
    'collect.analyze-cb': '分析 CodeBuddy 会话',
    'collect.credits': '刷新积分',
    'collect.assemble': '汇总快照',
    'collect.finalize': '写入索引',
    'collect.done': '采集完成',
    'adapt.productName': '上下文看板',
  },
  en: {
    'stats.cost': 'Credits Used',
    'stats.costTip': 'Credits consumed by this session and all sub-agent sessions, from WorkBuddy / CodeBuddy credit-usage events.',
    'stats.costTipCny': 'Credit balance source: ' + CREDIT_SOURCE,
    'stats.costTipDeepseek': 'Credits are not converted to USD or CNY.',
    'stats.ownCostTip': 'Credits consumed by this session only, excluding sub-agents.',
    'stats.subCostTip': 'Total credits consumed by sub-agent sessions at all levels.',
    'stats.billedTip': 'Counted from credit-usage events in the transcript.',
    'stats.costPriceHead': 'Credit source',
    'stats.costUnavailable': 'No credit usage recorded yet.',
    'kind.credit': 'Credits',
    'form.credit': 'Credits Used',
    'ov.kpi.pricedSub': '{n}/{total} sessions with credits counted',
    'ov.usage.cost': 'Credits Used',
    'ov.usage.costTip': 'Credits',
    'ov.usage.empty': 'No usage in the last 7 days — daily tokens and credits appear here once sessions make model requests',
    'ov.card.teamCost': 'Total Credits Used',
    'balance.title': 'Credits Remaining',
    'balance.tip.granted': CREDIT_SOURCE,
    'balance.tip.toppedUp': CREDIT_PURCHASED,
    'adapt.theme': 'Theme', 'adapt.light': 'Light', 'adapt.dark': 'Dark',
    'adapt.language': 'Language', 'adapt.credits': 'WorkBuddy Credits',
    'adapt.creditDetail': 'View credit details', 'adapt.creditSpent': 'Spent on this device ', 'adapt.creditSource': 'Source', 'adapt.localOnly': ' (local only, not matched to the balance account)', 'adapt.creditUpdated': 'Updated',
    'adapt.viewDetail': 'View details', 'adapt.closeSettings': 'Close settings', 'adapt.close': 'Close',
    'adapt.prevPage': 'Previous page', 'adapt.nextPage': 'Next page', 'adapt.page': 'Page',
    'adapt.ofPages': '/ {n} pages', 'adapt.jumpPage': 'Jump to page',
    'adapt.switchSession': 'Switch session', 'adapt.session': 'Session', 'adapt.searchSession': 'Search sessions…',
    'adapt.sessionList': 'Sessions', 'adapt.requests': '{n} requests',
    'adapt.childLabel': 'Subagent', 'adapt.parentLabel': 'Parent', 'adapt.returnParent': 'Back to parent session…',
    'adapt.totalSessions': '/ {n} pages · {m} sessions total', 'adapt.systemInject': 'System injection',
    'adapt.system': 'System', 'adapt.tools': 'Tools', 'adapt.user': 'User', 'adapt.inject': 'Injected',
    'adapt.request': 'Request #{n}', 'adapt.command': 'Command',
    'adapt.settings': 'Plugin Settings', 'adapt.settingsBack': '‹ Plugin',
    'adapt.author': 'By ', 'adapt.maintainedBy': ' adaptation',
    'adapt.checking': 'Checking live service…', 'adapt.refresh': 'Refresh', 'adapt.refreshing': 'Refreshing', 'adapt.refreshTitle': 'Refresh now: re-collect all sessions', 'adapt.collectError': 'Refresh failed, please retry', 'adapt.synced': 'Synced ',
    'adapt.connected': 'Service connected', 'adapt.snapshotOnly': 'Showing last collected snapshot (see generation time above)',
    'adapt.workspaceFile': 'Workspace file: ',
    'adapt.openFailed': 'Could not open file: ',
    'adapt.tabContext': 'Context',
    'adapt.tabFleet': 'Fleet', 'adapt.tabInsights': 'Insights',
    'adapt.settingsButton': 'Settings', 'adapt.dismiss': 'Click to close',
    'adapt.emptySessions': 'No sessions found. Run collect first.',
    'adapt.noTime': 'No time',
    'adapt.displayPrefs': 'Display & Preferences',
    'adapt.showProjects': 'Show projects',
    'adapt.both': 'Both',
    'adapt.workbuddyOnly': 'WorkBuddy only',
    'adapt.codebuddyOnly': 'CodeBuddy only',
    'adapt.spent': ' · spent ',
    'adapt.collecting': 'Collecting',
    'collect.start': 'Preparing',
    'collect.discover-wb': 'Discovering WorkBuddy sessions',
    'collect.analyze-wb': 'Analyzing WorkBuddy sessions',
    'collect.discover-cb': 'Discovering CodeBuddy sessions',
    'collect.analyze-cb': 'Analyzing CodeBuddy sessions',
    'collect.credits': 'Refreshing credits',
    'collect.assemble': 'Assembling snapshot',
    'collect.finalize': 'Writing index',
    'collect.done': 'Done',
    'adapt.productName': 'Context Dashboard',
  },
  ja: {
    'stats.cost': 'クレジット消費',
    'stats.costTip': 'このセッションとすべてのサブエージェントセッションで消費されたクレジット。WorkBuddy / CodeBuddy の credit-usage イベントによる。',
    'stats.costTipCny': 'クレジット残高の出典：' + CREDIT_SOURCE,
    'stats.costTipDeepseek': 'クレジットは米ドルや人民元に換算されません。',
    'stats.ownCostTip': 'このセッション自身が消費したクレジットのみ。サブエージェントは含みません。',
    'stats.subCostTip': 'すべての階層のサブエージェントセッションが消費したクレジットの合計。',
    'stats.billedTip': 'transcript の credit-usage イベントから集計。',
    'stats.costPriceHead': 'クレジット出典',
    'stats.costUnavailable': 'クレジット消費はまだ記録されていません。',
    'kind.credit': 'クレジット',
    'form.credit': 'クレジット消費',
    'ov.kpi.pricedSub': 'クレジット集計済みセッション {n}/{total}',
    'ov.usage.cost': 'クレジット消費',
    'ov.usage.costTip': 'クレジット',
    'ov.usage.empty': '過去 7 日間に使用量がありません — セッションでモデルリクエストが発生すると、日次のトークンとクレジットがここに表示されます',
    'ov.card.teamCost': 'クレジット消費合計',
    'balance.title': '残りクレジット',
    'balance.tip.granted': CREDIT_SOURCE,
    'balance.tip.toppedUp': CREDIT_PURCHASED,
    'adapt.theme': 'テーマ', 'adapt.light': 'ライト', 'adapt.dark': 'ダーク',
    'adapt.language': '言語', 'adapt.credits': 'WorkBuddy クレジット',
    'adapt.creditDetail': 'クレジット明細を見る', 'adapt.creditSpent': 'この端末の累計消費 ', 'adapt.creditSource': 'データ元', 'adapt.localOnly': '（ローカルのみ、残高アカウントと未照合）', 'adapt.creditUpdated': '更新時刻',
    'adapt.viewDetail': '明細を見る', 'adapt.closeSettings': '設定を閉じる', 'adapt.close': '閉じる',
    'adapt.prevPage': '前のページ', 'adapt.nextPage': '次のページ', 'adapt.page': 'ページ',
    'adapt.ofPages': '/ 全 {n} ページ', 'adapt.jumpPage': 'ページへ移動',
    'adapt.switchSession': 'セッションを切り替え', 'adapt.session': 'セッション', 'adapt.searchSession': 'セッションを検索…',
    'adapt.sessionList': 'セッション一覧', 'adapt.requests': '{n} 件のリクエスト',
    'adapt.childLabel': 'サブセッション', 'adapt.parentLabel': '親セッション', 'adapt.returnParent': '親セッションに戻る…',
    'adapt.totalSessions': '/ 全 {n} ページ · 全 {m} 件', 'adapt.systemInject': 'システム注入',
    'adapt.system': 'システム', 'adapt.tools': 'ツール', 'adapt.user': 'ユーザー', 'adapt.inject': '注入',
    'adapt.request': 'リクエスト #{n}', 'adapt.command': 'コマンド',
    'adapt.settings': 'プラグイン設定', 'adapt.settingsBack': '‹ プラグイン',
    'adapt.author': '原作者 ', 'adapt.maintainedBy': ' によるローカライズ',
    'adapt.checking': 'リアルタイムサービスを確認中…', 'adapt.refresh': '更新', 'adapt.refreshing': '更新中', 'adapt.refreshTitle': '今すぐ更新：すべてのセッションを再収集', 'adapt.collectError': '更新に失敗しました。再試行してください', 'adapt.synced': '同期済み ',
    'adapt.connected': 'サービス接続済み', 'adapt.snapshotOnly': '最後に収集したスナップショットを表示（生成時刻は上を参照）',
    'adapt.workspaceFile': 'ワークスペースファイル：',
    'adapt.openFailed': 'ファイルを開けませんでした：',
    'adapt.tabContext': 'コンテキスト',
    'adapt.tabFleet': 'フリート', 'adapt.tabInsights': 'インサイト',
    'adapt.settingsButton': '設定', 'adapt.dismiss': 'クリックして閉じる',
    'adapt.emptySessions': 'セッションが見つかりません。先に collect を実行してください。',
    'adapt.noTime': '時刻なし',
    'adapt.displayPrefs': '表示と設定',
    'adapt.showProjects': 'プロジェクトを表示',
    'adapt.both': '両方',
    'adapt.workbuddyOnly': 'WorkBuddy のみ',
    'adapt.codebuddyOnly': 'CodeBuddy のみ',
    'adapt.spent': ' · 消費 ',
    'adapt.collecting': '収集中',
    'collect.start': '準備中',
    'collect.discover-wb': 'WorkBuddy セッションを検出',
    'collect.analyze-wb': 'WorkBuddy セッションを分析中',
    'collect.discover-cb': 'CodeBuddy セッションを検出',
    'collect.analyze-cb': 'CodeBuddy セッションを分析中',
    'collect.credits': 'クレジットを更新',
    'collect.assemble': 'スナップショットをまとめ中',
    'collect.finalize': 'インデックスを書き込み中',
    'collect.done': '完了',
    'adapt.productName': 'コンテキストダッシュボード',
  },
  es: {
    'stats.cost': 'Créditos consumidos',
    'stats.costTip': 'Créditos consumidos por esta sesión y todas las sesiones subagente, procedentes de eventos credit-usage de WorkBuddy / CodeBuddy.',
    'stats.costTipCny': 'Origen del saldo de créditos: ' + CREDIT_SOURCE,
    'stats.costTipDeepseek': 'Los créditos no se convierten a USD ni CNY.',
    'stats.ownCostTip': 'Solo los créditos consumidos por esta sesión, sin incluir subagentes.',
    'stats.subCostTip': 'Total de créditos consumidos por las sesiones subagente de todos los niveles.',
    'stats.billedTip': 'Contado a partir de los eventos credit-usage del transcript.',
    'stats.costPriceHead': 'Origen de créditos',
    'stats.costUnavailable': 'Aún no se ha registrado consumo de créditos.',
    'kind.credit': 'Créditos',
    'form.credit': 'Créditos consumidos',
    'ov.kpi.pricedSub': 'Sesiones con créditos contabilizados {n}/{total}',
    'ov.usage.cost': 'Créditos consumidos',
    'ov.usage.costTip': 'Créditos',
    'ov.usage.empty': 'Sin uso en los últimos 7 días — los tokens y créditos diarios aparecerán aquí cuando las sesiones hagan solicitudes al modelo',
    'ov.card.teamCost': 'Total de créditos consumidos',
    'balance.title': 'Créditos restantes',
    'balance.tip.granted': CREDIT_SOURCE,
    'balance.tip.toppedUp': CREDIT_PURCHASED,
    'adapt.theme': 'Tema', 'adapt.light': 'Claro', 'adapt.dark': 'Oscuro',
    'adapt.language': 'Idioma', 'adapt.credits': 'Créditos de WorkBuddy',
    'adapt.creditDetail': 'Ver detalle de créditos', 'adapt.creditSpent': 'Consumido en este dispositivo ', 'adapt.creditSource': 'Origen', 'adapt.localOnly': ' (solo local, no verificado con la cuenta del saldo)', 'adapt.creditUpdated': 'Actualizado',
    'adapt.viewDetail': 'Ver detalle', 'adapt.closeSettings': 'Cerrar ajustes', 'adapt.close': 'Cerrar',
    'adapt.prevPage': 'Página anterior', 'adapt.nextPage': 'Página siguiente', 'adapt.page': 'Página',
    'adapt.ofPages': '/ {n} páginas', 'adapt.jumpPage': 'Ir a página',
    'adapt.switchSession': 'Cambiar sesión', 'adapt.session': 'Sesión', 'adapt.searchSession': 'Buscar sesiones…',
    'adapt.sessionList': 'Sesiones', 'adapt.requests': '{n} solicitudes',
    'adapt.childLabel': 'Subsesión', 'adapt.parentLabel': 'Sesión principal', 'adapt.returnParent': 'Volver a la sesión principal…',
    'adapt.totalSessions': '/ {n} páginas · {m} sesiones', 'adapt.systemInject': 'Inyección del sistema',
    'adapt.system': 'Sistema', 'adapt.tools': 'Herramientas', 'adapt.user': 'Usuario', 'adapt.inject': 'Inyectado',
    'adapt.request': 'Solicitud #{n}', 'adapt.command': 'Comando',
    'adapt.settings': 'Ajustes del plugin', 'adapt.settingsBack': '‹ Plugin',
    'adapt.author': 'Por ', 'adapt.maintainedBy': ' adaptación',
    'adapt.checking': 'Comprobando el servicio en vivo…', 'adapt.refresh': 'Actualizar', 'adapt.refreshing': 'Actualizando', 'adapt.refreshTitle': 'Actualizar ahora: recopilar todas las sesiones', 'adapt.collectError': 'Error al actualizar, reintente', 'adapt.synced': 'Sincronizado ',
    'adapt.connected': 'Servicio conectado', 'adapt.snapshotOnly': 'Mostrando la última instantánea (hora de generación arriba)',
    'adapt.workspaceFile': 'Archivo del espacio de trabajo: ',
    'adapt.openFailed': 'No se pudo abrir el archivo: ',
    'adapt.tabContext': 'Contexto',
    'adapt.tabFleet': 'Flota', 'adapt.tabInsights': 'Análisis',
    'adapt.settingsButton': 'Ajustes', 'adapt.dismiss': 'Clic para cerrar',
    'adapt.emptySessions': 'No se encontraron sesiones. Ejecuta collect primero.',
    'adapt.noTime': 'Sin hora',
    'adapt.displayPrefs': 'Visualización y preferencias',
    'adapt.showProjects': 'Mostrar proyectos',
    'adapt.both': 'Ambos',
    'adapt.workbuddyOnly': 'Solo WorkBuddy',
    'adapt.codebuddyOnly': 'Solo CodeBuddy',
    'adapt.spent': ' · gastado ',
    'adapt.collecting': 'Recopilando',
    'collect.start': 'Preparando',
    'collect.discover-wb': 'Detectando sesiones de WorkBuddy',
    'collect.analyze-wb': 'Analizando sesiones de WorkBuddy',
    'collect.discover-cb': 'Detectando sesiones de CodeBuddy',
    'collect.analyze-cb': 'Analizando sesiones de CodeBuddy',
    'collect.credits': 'Actualizando créditos',
    'collect.assemble': 'Ensamblando instantánea',
    'collect.finalize': 'Escribiendo índice',
    'collect.done': 'Listo',
    'adapt.productName': 'Panel de Contexto',
  },
  fr: {
    'stats.cost': 'Crédits consommés',
    'stats.costTip': 'Crédits consommés par cette session et toutes les sessions sous-agent, provenant des événements credit-usage de WorkBuddy / CodeBuddy.',
    'stats.costTipCny': 'Source du solde de crédits : ' + CREDIT_SOURCE,
    'stats.costTipDeepseek': 'Les crédits ne sont pas convertis en USD ni en CNY.',
    'stats.ownCostTip': 'Uniquement les crédits consommés par cette session, hors sous-agents.',
    'stats.subCostTip': 'Total des crédits consommés par les sessions sous-agent à tous les niveaux.',
    'stats.billedTip': 'Compté à partir des événements credit-usage de la transcription.',
    'stats.costPriceHead': 'Source des crédits',
    'stats.costUnavailable': 'Aucune consommation de crédits enregistrée.',
    'kind.credit': 'Crédits',
    'form.credit': 'Crédits consommés',
    'ov.kpi.pricedSub': 'Sessions avec crédits comptés {n}/{total}',
    'ov.usage.cost': 'Crédits consommés',
    'ov.usage.costTip': 'Crédits',
    'ov.usage.empty': 'Aucune utilisation ces 7 derniers jours — les jetons et crédits quotidiens apparaîtront ici après les requêtes au modèle',
    'ov.card.teamCost': 'Total des crédits consommés',
    'balance.title': 'Crédits restants',
    'balance.tip.granted': CREDIT_SOURCE,
    'balance.tip.toppedUp': CREDIT_PURCHASED,
    'adapt.theme': 'Thème', 'adapt.light': 'Clair', 'adapt.dark': 'Sombre',
    'adapt.language': 'Langue', 'adapt.credits': 'Crédits WorkBuddy',
    'adapt.creditDetail': 'Voir le détail des crédits', 'adapt.creditSpent': 'Dépensé sur cet appareil ', 'adapt.creditSource': 'Source', 'adapt.localOnly': ' (local uniquement, non vérifié avec le compte du solde)', 'adapt.creditUpdated': 'Mis à jour',
    'adapt.viewDetail': 'Voir détail', 'adapt.closeSettings': 'Fermer les paramètres', 'adapt.close': 'Fermer',
    'adapt.prevPage': 'Page précédente', 'adapt.nextPage': 'Page suivante', 'adapt.page': 'Page',
    'adapt.ofPages': '/ {n} pages', 'adapt.jumpPage': 'Aller à la page',
    'adapt.switchSession': 'Changer de session', 'adapt.session': 'Session', 'adapt.searchSession': 'Rechercher des sessions…',
    'adapt.sessionList': 'Sessions', 'adapt.requests': '{n} requêtes',
    'adapt.childLabel': 'Sous-session', 'adapt.parentLabel': 'Session parente', 'adapt.returnParent': 'Revenir à la session parente…',
    'adapt.totalSessions': '/ {n} pages · {m} sessions', 'adapt.systemInject': 'Injection système',
    'adapt.system': 'Système', 'adapt.tools': 'Outils', 'adapt.user': 'Utilisateur', 'adapt.inject': 'Injecté',
    'adapt.request': 'Requête #{n}', 'adapt.command': 'Commande',
    'adapt.settings': 'Paramètres du plugin', 'adapt.settingsBack': '‹ Plugin',
    'adapt.author': 'Par ', 'adapt.maintainedBy': ' adaptation',
    'adapt.checking': 'Vérification du service en direct…', 'adapt.refresh': 'Actualiser', 'adapt.refreshing': 'Actualisation', 'adapt.refreshTitle': 'Actualiser maintenant : recueillir toutes les sessions', 'adapt.collectError': 'Échec de l’actualisation, réessayez', 'adapt.synced': 'Synchronisé ',
    'adapt.connected': 'Service connecté', 'adapt.snapshotOnly': 'Affichage du dernier instantané (heure de génération ci-dessus)',
    'adapt.workspaceFile': 'Fichier de l’espace de travail : ',
    'adapt.openFailed': 'Impossible d’ouvrir le fichier : ',
    'adapt.tabContext': 'Contexte',
    'adapt.tabFleet': 'Flotte', 'adapt.tabInsights': 'Analyses',
    'adapt.settingsButton': 'Paramètres', 'adapt.dismiss': 'Clic pour fermer',
    'adapt.emptySessions': 'Aucune session trouvée. Exécutez collect d’abord.',
    'adapt.noTime': 'Sans heure',
    'adapt.displayPrefs': 'Affichage et préférences',
    'adapt.showProjects': 'Afficher les projets',
    'adapt.both': 'Les deux',
    'adapt.workbuddyOnly': 'WorkBuddy uniquement',
    'adapt.codebuddyOnly': 'CodeBuddy uniquement',
    'adapt.spent': ' · dépensé ',
    'adapt.collecting': 'Collecte',
    'collect.start': 'Préparation',
    'collect.discover-wb': 'Détection des sessions WorkBuddy',
    'collect.analyze-wb': 'Analyse des sessions WorkBuddy',
    'collect.discover-cb': 'Détection des sessions CodeBuddy',
    'collect.analyze-cb': 'Analyse des sessions CodeBuddy',
    'collect.credits': 'Actualisation des crédits',
    'collect.assemble': 'Assemblage de l’instantané',
    'collect.finalize': 'Écriture de l’index',
    'collect.done': 'Terminé',
    'adapt.productName': 'Tableau de bord du contexte',
  },
  de: {
    'stats.cost': 'Verbrauchte Credits',
    'stats.costTip': 'Von dieser Sitzung und allen Sub-Agent-Sitzungen verbrauchte Credits, aus WorkBuddy / CodeBuddy credit-usage-Ereignissen.',
    'stats.costTipCny': 'Quelle des Credit-Guthabens: ' + CREDIT_SOURCE,
    'stats.costTipDeepseek': 'Credits werden nicht in USD oder CNY umgerechnet.',
    'stats.ownCostTip': 'Nur von dieser Sitzung selbst verbrauchte Credits, ohne Sub-Agents.',
    'stats.subCostTip': 'Summe der von Sub-Agent-Sitzungen aller Ebenen verbrauchten Credits.',
    'stats.billedTip': 'Gezählt aus credit-usage-Ereignissen im Transcript.',
    'stats.costPriceHead': 'Credit-Quelle',
    'stats.costUnavailable': 'Noch kein Credit-Verbrauch erfasst.',
    'kind.credit': 'Credits',
    'form.credit': 'Verbrauchte Credits',
    'ov.kpi.pricedSub': 'Sitzungen mit erfassten Credits {n}/{total}',
    'ov.usage.cost': 'Verbrauchte Credits',
    'ov.usage.costTip': 'Credits',
    'ov.usage.empty': 'Keine Nutzung in den letzten 7 Tagen — tägliche Tokens und Credits erscheinen hier, sobald Sitzungen Modellanfragen stellen',
    'ov.card.teamCost': 'Gesamt verbrauchte Credits',
    'balance.title': 'Verbleibende Credits',
    'balance.tip.granted': CREDIT_SOURCE,
    'balance.tip.toppedUp': CREDIT_PURCHASED,
    'adapt.theme': 'Design', 'adapt.light': 'Hell', 'adapt.dark': 'Dunkel',
    'adapt.language': 'Sprache', 'adapt.credits': 'WorkBuddy Credits',
    'adapt.creditDetail': 'Credit-Details anzeigen', 'adapt.creditSpent': 'Auf diesem Gerät verbraucht ', 'adapt.creditSource': 'Quelle', 'adapt.localOnly': ' (nur lokal, nicht mit dem Guthaben-Konto abgeglichen)', 'adapt.creditUpdated': 'Aktualisiert',
    'adapt.viewDetail': 'Details anzeigen', 'adapt.closeSettings': 'Einstellungen schließen', 'adapt.close': 'Schließen',
    'adapt.prevPage': 'Vorherige Seite', 'adapt.nextPage': 'Nächste Seite', 'adapt.page': 'Seite',
    'adapt.ofPages': '/ {n} Seiten', 'adapt.jumpPage': 'Zur Seite springen',
    'adapt.switchSession': 'Sitzung wechseln', 'adapt.session': 'Sitzung', 'adapt.searchSession': 'Sitzungen suchen…',
    'adapt.sessionList': 'Sitzungen', 'adapt.requests': '{n} Anfragen',
    'adapt.childLabel': 'Untersitzung', 'adapt.parentLabel': 'Übersitzung', 'adapt.returnParent': 'Zurück zur Übersitzung…',
    'adapt.totalSessions': '/ {n} Seiten · {m} Sitzungen', 'adapt.systemInject': 'System-Injektion',
    'adapt.system': 'System', 'adapt.tools': 'Werkzeuge', 'adapt.user': 'Benutzer', 'adapt.inject': 'Injiziert',
    'adapt.request': 'Anfrage #{n}', 'adapt.command': 'Befehl',
    'adapt.settings': 'Plugin-Einstellungen', 'adapt.settingsBack': '‹ Plugin',
    'adapt.author': 'Von ', 'adapt.maintainedBy': ' Anpassung',
    'adapt.checking': 'Live-Dienst wird geprüft…', 'adapt.refresh': 'Aktualisieren', 'adapt.refreshing': 'Wird aktualisiert', 'adapt.refreshTitle': 'Jetzt aktualisieren: alle Sitzungen neu erfassen', 'adapt.collectError': 'Aktualisierung fehlgeschlagen, bitte erneut versuchen', 'adapt.synced': 'Synchronisiert ',
    'adapt.connected': 'Dienst verbunden', 'adapt.snapshotOnly': 'Letzten Snapshot anzeigen (Generierungszeit oben)',
    'adapt.workspaceFile': 'Arbeitsbereichsdatei: ',
    'adapt.openFailed': 'Datei konnte nicht geöffnet werden: ',
    'adapt.tabContext': 'Kontext',
    'adapt.tabFleet': 'Flotte', 'adapt.tabInsights': 'Analysen',
    'adapt.settingsButton': 'Einstellungen', 'adapt.dismiss': 'Zum Schließen klicken',
    'adapt.emptySessions': 'Keine Sitzungen gefunden. Zuerst collect ausführen.',
    'adapt.noTime': 'Keine Zeit',
    'adapt.displayPrefs': 'Anzeige und Einstellungen',
    'adapt.showProjects': 'Projekte anzeigen',
    'adapt.both': 'Beide',
    'adapt.workbuddyOnly': 'Nur WorkBuddy',
    'adapt.codebuddyOnly': 'Nur CodeBuddy',
    'adapt.spent': ' · verbraucht ',
    'adapt.collecting': 'Sammle',
    'collect.start': 'Vorbereitung',
    'collect.discover-wb': 'WorkBuddy-Sitzungen werden erkannt',
    'collect.analyze-wb': 'WorkBuddy-Sitzungen werden analysiert',
    'collect.discover-cb': 'CodeBuddy-Sitzungen werden erkannt',
    'collect.analyze-cb': 'CodeBuddy-Sitzungen werden analysiert',
    'collect.credits': 'Credits werden aktualisiert',
    'collect.assemble': 'Snapshot wird erstellt',
    'collect.finalize': 'Index wird geschrieben',
    'collect.done': 'Fertig',
    'adapt.productName': 'Kontext-Dashboard',
  },
  ru: {
    'stats.cost': 'Потрачено кредитов',
    'stats.costTip': 'Кредиты, потраченные этой сессией и всеми сессиями под-агентов, из событий credit-usage WorkBuddy / CodeBuddy.',
    'stats.costTipCny': 'Источник остатка кредитов: ' + CREDIT_SOURCE,
    'stats.costTipDeepseek': 'Кредиты не пересчитываются в USD или CNY.',
    'stats.ownCostTip': 'Только кредиты, потраченные самой этой сессией, без под-агентов.',
    'stats.subCostTip': 'Сумма кредитов, потраченных сессиями под-агентов всех уровней.',
    'stats.billedTip': 'Подсчитано по событиям credit-usage в транскрипте.',
    'stats.costPriceHead': 'Источник кредитов',
    'stats.costUnavailable': 'Расход кредитов пока не записан.',
    'kind.credit': 'Кредиты',
    'form.credit': 'Потрачено кредитов',
    'ov.kpi.pricedSub': 'Сессий с учтёнными кредитами {n}/{total}',
    'ov.usage.cost': 'Потрачено кредитов',
    'ov.usage.costTip': 'Кредиты',
    'ov.usage.empty': 'Нет использования за последние 7 дней — дневные токены и кредиты появятся здесь после запросов к модели',
    'ov.card.teamCost': 'Всего потрачено кредитов',
    'balance.title': 'Остаток кредитов',
    'balance.tip.granted': CREDIT_SOURCE,
    'balance.tip.toppedUp': CREDIT_PURCHASED,
    'adapt.theme': 'Тема', 'adapt.light': 'Светлая', 'adapt.dark': 'Тёмная',
    'adapt.language': 'Язык', 'adapt.credits': 'Кредиты WorkBuddy',
    'adapt.creditDetail': 'Показать детали кредитов', 'adapt.creditSpent': 'Потрачено на этом устройстве ', 'adapt.creditSource': 'Источник', 'adapt.localOnly': ' (только локально, не сверено с аккаунтом баланса)', 'adapt.creditUpdated': 'Обновлено',
    'adapt.viewDetail': 'Подробнее', 'adapt.closeSettings': 'Закрыть настройки', 'adapt.close': 'Закрыть',
    'adapt.prevPage': 'Предыдущая', 'adapt.nextPage': 'Следующая', 'adapt.page': 'Страница',
    'adapt.ofPages': '/ {n} стр.', 'adapt.jumpPage': 'Перейти к странице',
    'adapt.switchSession': 'Сменить сессию', 'adapt.session': 'Сессия', 'adapt.searchSession': 'Поиск сессий…',
    'adapt.sessionList': 'Сессии', 'adapt.requests': '{n} запросов',
    'adapt.childLabel': 'Дочерняя сессия', 'adapt.parentLabel': 'Родительская сессия', 'adapt.returnParent': 'Вернуться к родительской сессии…',
    'adapt.totalSessions': '/ {n} стр. · всего {m}', 'adapt.systemInject': 'Системная вставка',
    'adapt.system': 'Система', 'adapt.tools': 'Инструменты', 'adapt.user': 'Пользователь', 'adapt.inject': 'Вставка',
    'adapt.request': 'Запрос #{n}', 'adapt.command': 'Команда',
    'adapt.settings': 'Настройки плагина', 'adapt.settingsBack': '‹ Плагин',
    'adapt.author': 'Автор ', 'adapt.maintainedBy': ' адаптация',
    'adapt.checking': 'Проверка онлайн-сервиса…', 'adapt.refresh': 'Обновить', 'adapt.refreshing': 'Обновление', 'adapt.refreshTitle': 'Обновить сейчас: собрать все сеансы заново', 'adapt.collectError': 'Не удалось обновить, повторите', 'adapt.synced': 'Синхронизировано ',
    'adapt.connected': 'Сервис подключён', 'adapt.snapshotOnly': 'Показан последний снимок (время создания выше)',
    'adapt.workspaceFile': 'Файл рабочей области: ',
    'adapt.openFailed': 'Не удалось открыть файл: ',
    'adapt.tabContext': 'Контекст',
    'adapt.tabFleet': 'Группа', 'adapt.tabInsights': 'Аналитика',
    'adapt.settingsButton': 'Настройки', 'adapt.dismiss': 'Нажмите, чтобы закрыть',
    'adapt.emptySessions': 'Сессии не найдены. Сначала запустите collect.',
    'adapt.noTime': 'Без времени',
    'adapt.displayPrefs': 'Отображение и настройки',
    'adapt.showProjects': 'Показать проекты',
    'adapt.both': 'Оба',
    'adapt.workbuddyOnly': 'Только WorkBuddy',
    'adapt.codebuddyOnly': 'Только CodeBuddy',
    'adapt.spent': ' · потрачено ',
    'adapt.collecting': 'Сбор',
    'collect.start': 'Подготовка',
    'collect.discover-wb': 'Поиск сессий WorkBuddy',
    'collect.analyze-wb': 'Анализ сессий WorkBuddy',
    'collect.discover-cb': 'Поиск сессий CodeBuddy',
    'collect.analyze-cb': 'Анализ сессий CodeBuddy',
    'collect.credits': 'Обновление кредитов',
    'collect.assemble': 'Сборка снимка',
    'collect.finalize': 'Запись индекса',
    'collect.done': 'Готово',
    'adapt.productName': 'Панель контекста',
  },
  pt: {
    'stats.cost': 'Créditos consumidos',
    'stats.costTip': 'Créditos consumidos por esta sessão e todas as sessões de subagente, provenientes de eventos credit-usage do WorkBuddy / CodeBuddy.',
    'stats.costTipCny': 'Origem do saldo de créditos: ' + CREDIT_SOURCE,
    'stats.costTipDeepseek': 'Os créditos não são convertidos em USD nem CNY.',
    'stats.ownCostTip': 'Apenas os créditos consumidos por esta sessão, sem incluir subagentes.',
    'stats.subCostTip': 'Total de créditos consumidos pelas sessões de subagente de todos os níveis.',
    'stats.billedTip': 'Contado a partir dos eventos credit-usage da transcrição.',
    'stats.costPriceHead': 'Origem dos créditos',
    'stats.costUnavailable': 'Ainda não há consumo de créditos registrado.',
    'kind.credit': 'Créditos',
    'form.credit': 'Créditos consumidos',
    'ov.kpi.pricedSub': 'Sessões com créditos contabilizados {n}/{total}',
    'ov.usage.cost': 'Créditos consumidos',
    'ov.usage.costTip': 'Créditos',
    'ov.usage.empty': 'Sem uso nos últimos 7 dias — tokens e créditos diários aparecerão aqui após as sessões fazerem requisições ao modelo',
    'ov.card.teamCost': 'Total de créditos consumidos',
    'balance.title': 'Créditos restantes',
    'balance.tip.granted': CREDIT_SOURCE,
    'balance.tip.toppedUp': CREDIT_PURCHASED,
    'adapt.theme': 'Tema', 'adapt.light': 'Claro', 'adapt.dark': 'Escuro',
    'adapt.language': 'Idioma', 'adapt.credits': 'Créditos do WorkBuddy',
    'adapt.creditDetail': 'Ver detalhes dos créditos', 'adapt.creditSpent': 'Gasto neste dispositivo ', 'adapt.creditSource': 'Origem', 'adapt.localOnly': ' (apenas local, não verificado com a conta do saldo)', 'adapt.creditUpdated': 'Atualizado',
    'adapt.viewDetail': 'Ver detalhes', 'adapt.closeSettings': 'Fechar configurações', 'adapt.close': 'Fechar',
    'adapt.prevPage': 'Página anterior', 'adapt.nextPage': 'Próxima página', 'adapt.page': 'Página',
    'adapt.ofPages': '/ {n} páginas', 'adapt.jumpPage': 'Ir para página',
    'adapt.switchSession': 'Trocar sessão', 'adapt.session': 'Sessão', 'adapt.searchSession': 'Pesquisar sessões…',
    'adapt.sessionList': 'Sessões', 'adapt.requests': '{n} requisições',
    'adapt.childLabel': 'Subssessão', 'adapt.parentLabel': 'Sessão principal', 'adapt.returnParent': 'Voltar à sessão principal…',
    'adapt.totalSessions': '/ {n} páginas · {m} sessões', 'adapt.systemInject': 'Injeção do sistema',
    'adapt.system': 'Sistema', 'adapt.tools': 'Ferramentas', 'adapt.user': 'Usuário', 'adapt.inject': 'Injetado',
    'adapt.request': 'Requisição #{n}', 'adapt.command': 'Comando',
    'adapt.settings': 'Configurações do plugin', 'adapt.settingsBack': '‹ Plugin',
    'adapt.author': 'Por ', 'adapt.maintainedBy': ' adaptação',
    'adapt.checking': 'Verificando serviço em tempo real…', 'adapt.refresh': 'Atualizar', 'adapt.refreshing': 'Atualizando', 'adapt.refreshTitle': 'Atualizar agora: recopilar todas as sessões', 'adapt.collectError': 'Falha ao atualizar, tente novamente', 'adapt.synced': 'Sincronizado ',
    'adapt.connected': 'Serviço conectado', 'adapt.snapshotOnly': 'Mostrando o último snapshot (hora de geração acima)',
    'adapt.workspaceFile': 'Arquivo do espaço de trabalho: ',
    'adapt.openFailed': 'Não foi possível abrir o arquivo: ',
    'adapt.tabContext': 'Contexto',
    'adapt.tabFleet': 'Frota', 'adapt.tabInsights': 'Análises',
    'adapt.settingsButton': 'Configurações', 'adapt.dismiss': 'Clique para fechar',
    'adapt.emptySessions': 'Nenhuma sessão encontrada. Execute collect primeiro.',
    'adapt.noTime': 'Sem horário',
    'adapt.displayPrefs': 'Exibição e preferências',
    'adapt.showProjects': 'Mostrar projetos',
    'adapt.both': 'Ambos',
    'adapt.workbuddyOnly': 'Apenas WorkBuddy',
    'adapt.codebuddyOnly': 'Apenas CodeBuddy',
    'adapt.spent': ' · gasto ',
    'adapt.collecting': 'Coletando',
    'collect.start': 'Preparando',
    'collect.discover-wb': 'Detectando sessões do WorkBuddy',
    'collect.analyze-wb': 'Analisando sessões do WorkBuddy',
    'collect.discover-cb': 'Detectando sessões do CodeBuddy',
    'collect.analyze-cb': 'Analisando sessões do CodeBuddy',
    'collect.credits': 'Atualizando créditos',
    'collect.assemble': 'Montando snapshot',
    'collect.finalize': 'Escrevendo índice',
    'collect.done': 'Concluído',
    'adapt.productName': 'Painel de Contexto',
  },
}

const HERO_TEXT = {
  zh: 'WorkBuddy / CodeBuddy 上下文洞察与管理工作台 · 让上下文的构成与演变清晰可见',
  en: 'Context insight and management workbench for WorkBuddy / CodeBuddy · see how context is composed and evolves',
  ja: 'WorkBuddy / CodeBuddy のコンテキスト分析・管理ワークベンチ · 構成と変化を可視化',
  es: 'Panel de análisis y gestión de contexto para WorkBuddy / CodeBuddy · visualiza su composición y evolución',
  fr: 'Atelier d’analyse et de gestion du contexte pour WorkBuddy / CodeBuddy · visualisez sa composition et son évolution',
  de: 'Workbench für Kontext-Analyse und -Verwaltung in WorkBuddy / CodeBuddy · Zusammensetzung und Entwicklung sichtbar machen',
  ru: 'Рабочее место анализа контекста WorkBuddy / CodeBuddy · состав и динамика контекста наглядно',
  pt: 'Painel de análise e gestão de contexto para WorkBuddy / CodeBuddy · veja a composição e a evolução',
}
const MAINTAIN_TEXT = {
  zh: ['（Apache-2.0） · 本适配由 ', ' 维护'],
  en: [' (Apache-2.0) · adapted by ', ''],
  ja: [' (Apache-2.0) ローカライズ: ', ''],
  es: [' (Apache-2.0) · adaptado por ', ''],
  fr: [' (Apache-2.0) · adapté par ', ''],
  de: [' (Apache-2.0) · angepasst von ', ''],
  ru: [' (Apache-2.0) · адаптация: ', ''],
  pt: [' (Apache-2.0) · adaptado por ', ''],
}
// The placement row is repurposed as a live-data-read privacy switch.
const LIVE_READ_TEXT = {
  zh: ['实时读取数据', '自动读取', '仅用快照'],
  en: ['Live data reading', 'Read live', 'Snapshot only'],
  ja: ['リアルタイム読み取り', '自動読み取り', 'スナップショットのみ'],
  es: ['Lectura de datos en vivo', 'Leer en vivo', 'Solo instantánea'],
  fr: ['Lecture des données en direct', 'Lecture directe', 'Instantané seul'],
  de: ['Live-Datenlesen', 'Live lesen', 'Nur Momentaufnahme'],
  ru: ['Чтение живых данных', 'Читать вживую', 'Только снимок'],
  pt: ['Leitura de dados ao vivo', 'Ler ao vivo', 'Apenas snapshot'],
}
for (const code of Object.keys(ADAPT_TEXT)) {
  ADAPT_TEXT[code]['adapt.hero'] = HERO_TEXT[code] || HERO_TEXT.en
  ADAPT_TEXT[code]['adapt.maintainedBy'] = (MAINTAIN_TEXT[code] || MAINTAIN_TEXT.en)[0]
  ADAPT_TEXT[code]['adapt.maintainedSuffix'] = (MAINTAIN_TEXT[code] || MAINTAIN_TEXT.en)[1]
  const lr = LIVE_READ_TEXT[code] || LIVE_READ_TEXT.en
  ADAPT_TEXT[code]['settings.liveRead'] = lr[0]
  ADAPT_TEXT[code]['placement.liveOn'] = lr[1]
  ADAPT_TEXT[code]['placement.liveOff'] = lr[2]
}

// 八种上游语言包继续沿用。用户在设置页选择后写入 localStorage，刷新后保持。
// 积分货币口径与展示语言解耦：切换语言不会把积分误标成美元等法币。
const LOCALE_LABELS = {
  zh: '简体中文', en: 'English', ja: '日本語', es: 'Español',
  fr: 'Français', de: 'Deutsch', ru: 'Русский', pt: 'Português',
}
const LOCALE_KEY = 'bdy-context:locale'
const THEME_KEY = 'bdy-context:theme'

function readStored(key, fallback) {
  try {
    const value = localStorage.getItem(key)
    return value === null ? fallback : value
  } catch {
    return fallback
  }
}
function writeStored(key, value) {
  try { localStorage.setItem(key, String(value)) } catch {}
}

const localeListeners = new Set()
let activeLocaleCode = DICTS[readStored(LOCALE_KEY, 'zh')] ? readStored(LOCALE_KEY, 'zh') : 'zh'
// Keep absolute timestamps (hover tooltips, comms detail) in the same language.
setTimestampLocale(activeLocaleCode)

function translate(key, params) {
  const dict = DICTS[activeLocaleCode] || DICTS.zh
  const adapt = ADAPT_TEXT[activeLocaleCode] || ADAPT_TEXT.zh
  let text = adapt[key] ?? dict[key] ?? DICTS.zh[key] ?? key
  // Credit detail is live API data. The dictionaries are built once at module
  // load, so read these three strings from the current snapshot at render time
  // instead of freezing the first frame's balance breakdown.
  if (key === 'balance.tip.granted') text = DATA.credits?.sourceText || CREDIT_SOURCE
  else if (key === 'balance.tip.toppedUp') text = DATA.credits?.purchasedText || CREDIT_PURCHASED
  else if (key === 'stats.costTipCny') text = String(text).split(CREDIT_SOURCE).join(DATA.credits?.sourceText || CREDIT_SOURCE)
  if (params) {
    for (const [name, value] of Object.entries(params)) {
      text = text.split('{' + name + '}').join(String(value))
    }
  }
  return text
}

const locale = {
  register: () => () => {},
  bind: () => translate,
  getLocale: () => ({ active: activeLocaleCode }),
  subscribe: (listener) => { localeListeners.add(listener); return () => localeListeners.delete(listener) },
  currency: () => 'CNY',
  currencyCode: () => 'CNY',
  locale: () => 'zh-CN',
}
function setActiveLocale(code) {
  if (!DICTS[code] || code === activeLocaleCode) return
  activeLocaleCode = code
  writeStored(LOCALE_KEY, code)
  setTimestampLocale(code)
  for (const listener of localeListeners) listener()
}

function allSessions() {
  const base = Array.isArray(DATA.sessions)
    ? DATA.sessions.filter((s) => s?.source !== 'cloud' && s?.transport !== 'cloud')
    : []
  return filterByProduct(base)
}

function visibleSessions() {
  return allSessions().filter((s) => !s.isSubagent)
}

function byId(id) {
  return allSessions().find((s) => s.sessionId === id) || null
}

function descendantsOf(id, seen = new Set()) {
  const out = []
  const walk = (parent) => {
    for (const s of allSessions()) {
      if (!s.isSubagent || s.parentSessionId !== parent || seen.has(s.sessionId)) continue
      seen.add(s.sessionId)
      out.push(s)
      walk(s.sessionId)
    }
  }
  walk(id)
  return out
}

function tokenUsageOf(s) {
  const rows = s.requests || []
  const cached = rows.reduce((n, r) => n + numOf(r.cacheRead), 0)
  const prompt = rows.reduce((n, r) => n + numOf(r.prompt), 0)
  const output = rows.reduce((n, r) => n + numOf(r.output), 0)
  return {
    uncachedInputTokens: Math.max(0, prompt - cached),
    outputTokens: output,
    cacheReadTokens: cached,
    cacheWriteTokens: 0,
  }
}

// WorkBuddy / CodeBuddy show `session_usage.used / size` from their own DB as
// the session's context usage. The collector forwards that as s.contextUsage;
// prefer it over the transcript-derived heuristic total so the number and the
// percentage match what the app itself displays. Segments stay heuristic (the
// DB carries only a total), so they are rescaled upstream via anchoredParts.
function pressureOf(s, last) {
  const appUsed = numOf(s.contextUsage?.used)
  const appSize = numOf(s.contextUsage?.size)
  const window = appSize > 0 ? appSize : (numOf(s.contextWindow) || 200000)
  const total = appUsed > 0 ? appUsed : numOf(last?.total)
  return { window, total, authoritative: appUsed > 0 }
}

function projectionValuesOf(s) {
  const rows = s.requests || []
  const last = rows[rows.length - 1] || null
  const { window, total } = pressureOf(s, last)
  const firstTime = numOf(rows[0]?.time)
  const lastTime = numOf(last?.time)
  const sub = Boolean(s.isSubagent)
  const children = descendantsOf(s.sessionId)
  const team = s.agentTeam && Array.isArray(s.agentTeam.members)
    ? s.agentTeam
    : {
        enabled: true,
        members: [
          { id: s.sessionId, name: s.title || s.sessionId, role: 'lead', phase: 'active' },
          ...children.map((child) => ({
            id: child.sessionId,
            name: child.agentName || child.title || child.sessionId,
            role: 'teammate',
            phase: 'active',
          })),
        ],
        tasks: [],
      }
  return {
    subagent: sub ? { mode: 'continuable', label: s.agentName || s.title || s.sessionId } : undefined,
    contextTimeline: s,
    contextPressure: {
      contextWindow: window,
      pressureTokens: total,
      projectedTokens: total,
    },
    contextBreakdown: {
      systemTokens: numOf(last?.system),
      toolsTokens: numOf(last?.tools),
      messageTokens: numOf(last?.user) + numOf(last?.inject) + numOf(last?.skill)
        + numOf(last?.assistant) + numOf(last?.tool),
      // WB popover five-bucket weights from the collector (real algorithm).
      // When present the headline uses these instead of the seven-class guess.
      categoryWeights: typeof s !== 'undefined' ? (s?.contextUsage?.categoryWeights || null) : (session?.contextUsage?.categoryWeights || null),
    },
    tokenUsage: tokenUsageOf(s),
    subagentTiming: {
      settledMs: numOf(s.timing?.wallMs),
      active: firstTime && lastTime ? { since: firstTime, through: lastTime } : undefined,
      lastTurnCompleted: true,
    },
    agentTeam: team,
    subagentCatalog: Array.isArray(s.subagentCatalog)
      ? s.subagentCatalog
      : children.map((child) => ({
          id: child.sessionId,
          name: child.agentName || child.title || child.sessionId,
          mode: 'continuable',
        })),
  }
}

// The upstream snapshot is read through getters so live data replacements are
// visible without remounting the whole client.
const SESSION_SNAPSHOT = {
  get byId() {
    const map = {}
    for (const s of allSessions()) {
      const sub = Boolean(s.isSubagent)
      const title = s.agentName || s.title || s.sessionId
      map[s.sessionId] = {
        id: s.sessionId,
        title,
        displayTitle: title,
        cwd: s.cwd || s.project || '',
        group: s.project || '',
        // Upstream agentTree reads these exact fields to build the family tree.
        origin: sub ? 'subagent' : undefined,
        parentId: sub ? (s.parentSessionId || undefined) : undefined,
        running: false,
        blank: false,
        updatedAt: numOf(s.last?.time) || Date.now(),
        projectionValues: projectionValuesOf(s),
      }
    }
    return map
  },
  get order() {
    return allSessions().map((s) => s.sessionId)
  },
  list: {
    getSnapshot: () => SESSION_SNAPSHOT,
    subscribe: () => () => {},
  },
}

const ctx = {
  locale,
  slots: {
    inject: (_name, register) => register?.(),
    register: (meta) => meta,
    entries: () => [],
  },
  get: (name) => {
    if (name === 'sessions') return SESSION_SNAPSHOT
    if (name === 'locale') return locale
    if (name === 'pluginNavigation') {
      return {
        openBundle: () => {
          window.dispatchEvent(new CustomEvent('bdy-open-settings'))
          return true
        },
      }
    }
    if (name === 'uiWorkspace') {
      return { openSession: (id) => hostBridge.openSession(id) }
    }
    if (name === 'uiConversation') {
      // Upstream binds the session id as the first argument, then passes the
      // attachment. Accept both call shapes.
      return {
        imageUrl: async (sessionIdOrAttachment, maybeAttachment) => {
          const ref = maybeAttachment || sessionIdOrAttachment
          return mediaUrlOf(String(ref?.attachmentId || ''))
        },
      }
    }
    if (name === 'remote' || name === 'connection') return ctx[name]
    if (name === 'sidebarRight') {
      return {
        openResource: (address) => hostBridge.openResource(address),
        openTab: (kind) => hostBridge.openTab(kind),
      }
    }
    return undefined
  },
  effect: (fn) => {
    try { fn?.(ctx) } catch {}
    return () => {}
  },
  inject: (_keys, fn) => fn?.(ctx),
  on: () => () => {},
  emit: () => {},
}

// Upstream gates its content/header fetchers on a `remote.session` face and
// its path-open buttons on a `connection.rpc` face. Both are installed here
// from the collected snapshot so those controls are live, not silent no-ops.
installContentFace(ctx)

const kit = makeViewKit(translate, locale)
const settings = createContextSettings()

// 把上游 13 项偏好绑定到 localStorage 配置域，让它们在独立外壳里也能真正
// 读写并持久化；在 DSH 宿主中这些值来自 DeepSeek 的配置表单接口。
// 设置界面沿用上游 PluginConfigCard，源码文件不改动。
const PREFS_KEY = 'bdy-context:prefs'
// Live-data-read gate. The placement preference is repurposed in this host as
// a privacy switch: 'hide' means the user opted out of reading live session
// data, so the dashboard stays on the last collected snapshot. Read straight
// from localStorage so the polling timer always sees the latest choice.
function liveReadAllowed() {
  try {
    const value = JSON.parse(localStorage.getItem(PREFS_KEY) || '{}')
    return value?.defaultPlacement !== 'hide'
  } catch {
    return true
  }
}
function readPrefs() {
  try {
    const value = JSON.parse(localStorage.getItem(PREFS_KEY) || '{}')
    return value && typeof value === 'object' ? value : {}
  } catch {
    return {}
  }
}
const prefsListeners = new Set()
const prefsScope = {
  getSnapshot: () => ({ status: 'ready', value: readPrefs(), writable: true }),
  subscribe: (listener) => { prefsListeners.add(listener); return () => prefsListeners.delete(listener) },
  set: async (field, value) => {
    const next = readPrefs()
    next[field] = value
    try { localStorage.setItem(PREFS_KEY, JSON.stringify(next)) } catch {}
    for (const listener of prefsListeners) listener()
  },
}
settings.attach(prefsScope)

function useContextSettings(selector) {
  return React.useSyncExternalStore(settings.store.subscribe, () => selector(settings.store.getSnapshot()))
}
const PluginConfigCard = makePluginConfigCard(kit)
const PluginInfo = makePluginInfo(kit, ctx)

const heads = makeAgentHeads()
const ContextView = makeContextView(ctx, kit, settings, heads)
const FleetView = makeFleetView(ctx, kit, heads)
const OverviewPanel = makeOverviewPanel(ctx, kit, settings)

// Active-time timeline: every real event timestamp of the current session.
// The shim sums the gaps between consecutive events and skips any idle gap
// over 30 minutes, so a session resumed days later shows only the time actually
// spent working. The full timeline is needed here — the shim cannot infer idle
// gaps from a single origin. The upstream real-clock formatter is left untouched.
//
// Some records carry a bogus 1970 epoch (a step with no real timestamp). Filter
// those out or they would look like a multi-decade idle gap and skew the origin.
function activeTimelineOf(session) {
  const ts = []
  const add = (v) => {
    if (Number.isFinite(v) && v > 946684800000 && v < 8.64e15) ts.push(v) // 2000-01-01 floor
  }
  for (const r of (Array.isArray(session?.requests) ? session.requests : [])) add(r?.time)
  for (const e of (Array.isArray(session?.events) ? session.events : [])) add(e?.time)
  for (const n of (Array.isArray(session?.nodes) ? session.nodes : [])) add(n?.time)
  add(session?.firstTime)
  add(session?.lastTime)
  return ts
}

function mergedSessionOf(session) {
  setActiveOrigin(0, activeTimelineOf(session))
  return buildMergedSession(session)
}

function numOf(v) {
  return typeof v === 'number' && Number.isFinite(v) ? v : 0
}

function mediaUrlOf(attachmentId) {
  return '/api/dsh-context/media?id=' + encodeURIComponent(attachmentId)
}

function projectionsOf(session) {
  const requests = session.requests || []
  const definitions = Array.isArray(session.toolDefinitions) ? session.toolDefinitions : []
  const rawToolTokens = definitions.reduce((n, tool) => n + numOf(tool.tokens), 0)
  // Upstream reads system content and tool schemas from two different history
  // event types. The collector emits system epochs at request.seq - 0.5. Give
  // request headers their own slot at -0.25: if both epochs share one seq the
  // header fetcher's last-event-wins cache stores only the system payload, and
  // every tool row expands to "会话日志中未找到该条目的完整内容".
  const headers = requests.map((r) => ({
    seq: numOf(r.seq) - 0.25,
    time: r.time,
    systemTokens: numOf(r.system),
    tools: definitions.map((tool) => ({
      name: tool.name,
      tokens: rawToolTokens > 0
        ? Math.max(1, Math.round(numOf(r.tools) * numOf(tool.tokens) / rawToolTokens))
        : 0,
    })),
  }))
  const last = requests[requests.length - 1]
  const cached = requests.reduce((n, r) => n + numOf(r.cacheRead), 0)
  const input = requests.reduce((n, r) => n + numOf(r.prompt), 0)
  const output = requests.reduce((n, r) => n + numOf(r.output), 0)
  const { window, total } = pressureOf(session, last)
  return {
    contextTimeline: session,
    contextHeaders: { headers },
    contextPressure: {
      contextWindow: window,
      pressureTokens: total,
      projectedTokens: total,
    },
    contextBreakdown: {
      systemTokens: numOf(last?.system),
      toolsTokens: numOf(last?.tools),
      messageTokens: numOf(last?.user) + numOf(last?.inject) + numOf(last?.skill)
        + numOf(last?.assistant) + numOf(last?.tool),
      // WB popover five-bucket weights from the collector (real algorithm).
      // When present the headline uses these instead of the seven-class guess.
      categoryWeights: typeof s !== 'undefined' ? (s?.contextUsage?.categoryWeights || null) : (session?.contextUsage?.categoryWeights || null),
    },
    tokenUsage: {
      uncachedInputTokens: Math.max(0, input - cached),
      outputTokens: output,
      cacheReadTokens: cached,
      cacheWriteTokens: 0,
    },
    // Upstream's fleet view reads team + catalog through useProjection
    // (teamOfProjection). Without these two keys it falls back to inferring a
    // team from the conversation, which yields a single "主控" swimlane and
    // "0/0 条记录". The collector already emits both; pass them through so the
    // original fleet rendering sees the full roster.
    agentTeam: session.agentTeam,
    subagentCatalog: session.subagentCatalog,
  }
}

// Map collected transcript nodes onto the upstream ConversationNodeLike
// contract so the browser renders real conversation bodies instead of falling
// back to the misleading "content outside loaded window" note. This is the
// same shape upstream builds from a DeepSeek history page (see historyPage.ts).
function conversationNodesOf(session) {
  return buildConversationNodes(session)
}

function useSeats(session) {
  // The full dataset must reach upstream so its own filters, queries and
  // sorters see every row. The native paging layer limits only the rendered
  // row window after those operations (see shims/pagedRowWindow.jsx).
  return useMemo(() => {
    const p = projectionsOf(session)
    p.contextTimeline = { ...session }
    return {
      sessionId: session.sessionId || session.title,
      useProjection: (key) => p[key],
      useChat: (selector) => selector?.({ legacy: { nodes: conversationNodesOf(session) } }),
    }
  }, [session])
}

function timeText(time) {
  if (!time) return '—'
  const d = new Date(time)
  if (Number.isNaN(d.getTime())) return '—'
  return d.toLocaleString('zh-CN', { hour12: false })
}

// The server streams real PROGRESS stages on /live. Show that state, not a
// generic spinner: a running collect becomes a progress pill, an idle one
// becomes the refresh button again.
// Each stage owns a slice of the overall run so the pill always shows a real
// percentage, even for single-shot stages (discover/assemble/credits) whose
// detail is a bare count instead of x/y. Only analyze-wb/analyze-cb report a
// running x/y; interpolate inside their slice from that. The weights mirror
// the actual cost of each stage — analysis dominates, assembly is quick.
const COLLECT_STAGE_SPAN = {
  start: [0, 1],
  'discover-wb': [1, 5],
  'analyze-wb': [5, 45],
  'discover-cb': [45, 49],
  'analyze-cb': [49, 90],
  credits: [90, 94],
  assemble: [94, 97],
  finalize: [97, 99],
  done: [100, 100],
}

function collectPercent(collect) {
  const stage = String(collect?.stage || 'start')
  if (stage === 'done') return 100
  const [lo, hi] = COLLECT_STAGE_SPAN[stage] || [0, 1]
  const detail = String(collect?.detail || '')
  const match = /^(\d+)\/(\d+)$/.exec(detail)
  let within = 0
  if (match && Number(match[2]) > 0) {
    within = Math.min(1, Number(match[1]) / Number(match[2]))
  } else {
    // Bare count on a single-shot stage: mark the stage done, not 0%.
    within = 1
  }
  return Math.max(0, Math.min(100, Math.round(lo + (hi - lo) * within)))
}

function collectProgressText(collect) {
  const stage = String(collect?.stage || 'start')
  const label = COLLECT_STAGE_SPAN[stage] ? translate('collect.' + stage) : stage
  const percent = collectPercent(collect)
  return translate('adapt.collecting') + ' ' + percent + '% · ' + label
}

function shortTimeText(time) {
  if (!time) return translate('adapt.noTime')
  const d = new Date(time)
  if (Number.isNaN(d.getTime())) return translate('adapt.noTime')
  return d.toLocaleString('zh-CN', {
    month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false,
  })
}

function lastTimeOf(session) {
  const rows = Array.isArray(session?.requests) ? session.requests : []
  // A bad request.time can carry Number.MAX_SAFE_INTEGER (a step with no event
  // timestamp), which new Date() rejects. session.lastTime is computed from
  // real events and is reliable, so prefer it and only trust request times that
  // fall inside the valid Date range (±8.64e15 ms).
  const valid = (v) => {
    const n = numOf(v)
    return n > 0 && n < 8.64e15 ? n : 0
  }
  return valid(session?.lastTime)
    || valid(session?.time)
    || valid(session?.updatedAt)
    || valid(session?.last?.time)
    || valid(rows.length > 0 ? rows[rows.length - 1].time : 0)
    || valid(session?.meta?.generatedAt)
    || 0
}

// Reuse upstream's own session pager markup and classes so the native shell
// control is visually indistinguishable from the source project. The jump box
// lets the reader type a page number and press Enter to land there.
function NativePager({ page, pageCount, label, onJump, text }) {
  const [draft, setDraft] = useState(String(page + 1))
  useEffect(() => { setDraft(String(page + 1)) }, [page])
  if (pageCount <= 1) return null
  const commit = () => {
    const n = Math.round(Number(draft))
    if (Number.isFinite(n) && n >= 1) onJump(n - 1)
    else setDraft(String(page + 1))
  }
  return h('div', {
    className: 'lc-ov-pager bdy-pager', role: 'navigation', 'aria-label': label,
  },
    h('button', {
      type: 'button', className: 'lc-ov-pager-btn', disabled: page <= 0,
      'aria-label': translate('adapt.prevPage'), title: translate('adapt.prevPage'), onClick: () => onJump(page - 1),
    }, h('span', { className: 'lc-ov-pager-chev' }, '‹')),
    h('span', { className: 'lc-ov-pager-n' }, translate('adapt.page')),
    h('input', {
      className: 'lc-ov-pager-input', type: 'number', min: 1, max: pageCount,
      value: draft, 'aria-label': translate('adapt.jumpPage'),
      onChange: (e) => setDraft(e.target.value),
      onBlur: commit,
      onKeyDown: (e) => { if (e.key === 'Enter') { e.preventDefault(); commit() } },
    }),
    h('span', { className: 'lc-ov-pager-n' }, text || translate('adapt.ofPages', { n: pageCount })),
    h('button', {
      type: 'button', className: 'lc-ov-pager-btn', disabled: page >= pageCount - 1,
      'aria-label': translate('adapt.nextPage'), title: translate('adapt.nextPage'), onClick: () => onJump(page + 1),
    }, h('span', { className: 'lc-ov-pager-chev' }, '›')),
  )
}

// Source-project-style session dropdown. Uses the same lc-dp-trigger /
// lc-dp-panel / lc-dp-navbtn classes the upstream date picker uses, so it
// reads as native to the source UI instead of an OS-level <select>.
function SessionMenu({ list, value, onPick, currentSession = null, parentSession = null }) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(0)
  const rootRef = useRef(null)
  const triggerRef = useRef(null)
  const searchRef = useRef(null)
  const size = 12
  const ordered = useMemo(() => list.slice().sort((a, b) =>
    lastTimeOf(b) - lastTimeOf(a)
    || String(a.title || a.sessionId || '').localeCompare(String(b.title || b.sessionId || '')),
  ), [list])
  const matched = useMemo(() => {
    const q = String(query || '').trim().toLowerCase()
    if (!q) return ordered
    return ordered.filter((s) => String(s.title || s.sessionId || '').toLowerCase().includes(q))
  }, [ordered, query])
  const count = Math.max(1, Math.ceil(matched.length / size))
  const safe = Math.min(page, count - 1)
  const rows = matched.slice(safe * size, (safe + 1) * size)
  const current = list.find((s) => s.sessionId === value)
  const active = currentSession || current
  const activeTitle = active?.title || active?.sessionId || translate('adapt.session')
  const parentTitle = parentSession?.title || parentSession?.sessionId || ''
  const buttonLabel = active?.isSubagent
    ? (parentTitle ? parentTitle + ' · ' : '') + translate('adapt.childLabel') + ' ' + activeTitle
    : activeTitle

  useEffect(() => {
    const close = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(false)
    }
    if (open) document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [open])
  useEffect(() => { setPage(0) }, [query, open])
  useEffect(() => {
    if (!open) return undefined
    const frame = requestAnimationFrame(() => searchRef.current?.focus())
    return () => cancelAnimationFrame(frame)
  }, [open])

  return h('div', { className: 'bdy-menu-wrap', ref: rootRef },
    h('button', {
      ref: triggerRef, type: 'button',
      className: 'lc-dp-trigger' + (open ? ' lc-dp-trigger-on' : ''),
      'aria-haspopup': 'listbox', 'aria-expanded': open,
      onClick: () => setOpen((v) => !v), title: buttonLabel,
    },
      h('span', { className: 'lc-dp-half' }, buttonLabel),
      h('span', { className: 'lc-dp-sep' }, '▾'),
    ),
    open ? h('div', {
      className: 'lc-dp-panel bdy-menu-panel bdy-menu-panel-wide',
      onKeyDown: (e) => {
        if (e.key !== 'Escape') return
        e.preventDefault()
        e.stopPropagation()
        setOpen(false)
        requestAnimationFrame(() => triggerRef.current?.focus())
      },
    },
      h('div', { className: 'lc-dp-nav' },
        active?.isSubagent && parentSession
          ? h('button', {
            type: 'button', className: 'bdy-menu-item bdy-menu-item-parent',
            onClick: () => {
              onPick(parentSession.sessionId)
              setOpen(false)
              requestAnimationFrame(() => triggerRef.current?.focus())
            },
          },
            h('span', { className: 'bdy-menu-item-title' }, translate('adapt.returnParent')),
            h('span', { className: 'bdy-menu-item-meta' }, parentTitle),
          )
          : null,
        h('input', {
          ref: searchRef, className: 'bdy-menu-search', type: 'search', value: query,
          placeholder: translate('adapt.searchSession'), 'aria-label': translate('adapt.searchSession'),
          onChange: (e) => setQuery(e.target.value),
        }),
      ),
      h('div', { className: 'bdy-menu-list', role: 'listbox', 'aria-label': translate('adapt.sessionList') }, rows.map((s) =>
        h('button', {
          key: s.sessionId, type: 'button', role: 'option', 'aria-selected': s.sessionId === value,
          className: 'bdy-menu-item' + (s.sessionId === value ? ' on' : ''),
          onClick: () => {
            onPick(s.sessionId)
            setOpen(false)
            requestAnimationFrame(() => triggerRef.current?.focus())
          },
        },
          h('span', { className: 'bdy-menu-item-title' }, s.title || s.sessionId || translate('adapt.session')),
          h('span', { className: 'bdy-menu-item-meta' },
            shortTimeText(lastTimeOf(s)) + ' · ' + translate('adapt.requests', { n: s.requests?.length || 0 }),
          ),
        ),
      )),
      h(NativePager, {
        page: safe, pageCount: count, label: translate('adapt.sessionList'),
        text: translate('adapt.totalSessions', { n: count, m: matched.length }),
        onJump: (n) => setPage(Math.max(0, Math.min(n, count - 1))),
      }),
    ) : null,
  )
}

// 外壳偏好行复用上游的 Menu 和胶囊按钮，保证主题/语言与上游设置行观感一致。
// 展开空间的计算和翻转阈值沿用上游 settingsCard.tsx 的实现，靠近设置面板
// 底部的菜单会向上展开，不会被裁掉。
const MENU_ROW_HEIGHT = 34
const MENU_CHROME = 12

function roomAround(button) {
  const rect = button.getBoundingClientRect()
  let top = 0
  let bottom = window.innerHeight
  for (let node = button.parentElement; node !== null; node = node.parentElement) {
    const overflowY = getComputedStyle(node).overflowY
    if (overflowY !== 'auto' && overflowY !== 'scroll') continue
    const scrollport = node.getBoundingClientRect()
    top = scrollport.top
    bottom = scrollport.bottom
    break
  }
  return { above: rect.top - top - 4, below: bottom - rect.bottom - 4 }
}

function MenuRow({ label, value, options, onPick }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [side, setSide] = useState('bottom')
  const active = options.find((o) => o.id === value)?.label ?? value
  const toggle = (event) => {
    if (menuOpen) {
      setMenuOpen(false)
      return
    }
    const room = roomAround(event.currentTarget)
    setSide(room.below < options.length * MENU_ROW_HEIGHT + MENU_CHROME && room.above > room.below ? 'top' : 'bottom')
    setMenuOpen(true)
  }
  return h('div', { className: 'lc-settings-row' },
    h('span', { className: 'lc-settings-label' }, label),
    h(Menu, {
      open: menuOpen,
      onClose: () => setMenuOpen(false),
      items: options,
      selectedId: value,
      onSelect: (id) => { setMenuOpen(false); onPick(id) },
      align: 'end',
      side,
      anchor: h('button', {
        type: 'button',
        className: 'lc-settings-select hover:enabled:bg-(--dsw-alias-interactive-bg-hover)',
        'aria-haspopup': 'menu', 'aria-expanded': menuOpen,
        onClick: toggle,
      }, active, h(IconChevronDown)),
    }),
  )
}

function SettingsPage({ open, onClose, dark, onDark, localeCode, onLocale }) {
  useEffect(() => {
    if (!open) return undefined
    const onKey = (event) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null
  const c = DATA.credits || {}
  const creditLeft = numOf(c.remaining).toLocaleString('zh-CN')
  const creditTotal = numOf(c.total).toLocaleString('zh-CN')
  // Two separate truths. The API balance and the local cumulative spend are
  // shown side by side ONLY when the collector proved they belong to the same
  // account. Otherwise the local figure is reported on its own, labelled as
  // local-only, so a signed-out user or a second account can never be mistaken
  // for the signed-in balance.
  const matched = c.identity?.matched === true
  // An older snapshot has a `history` array but no identity proof. Never show
  // that number beside the balance: treat it as unverified until a fresh
  // collect writes the account check result.
  const creditSpent = matched && c.history && Number.isFinite(Number(c.history.totalSpent))
    ? numOf(c.history.totalSpent).toLocaleString('zh-CN') : null
  const unverifiedSpent = !c.identity && c.history && Number.isFinite(Number(c.history.totalSpent))
    ? numOf(c.history.totalSpent).toLocaleString('zh-CN') : null
  const localSpent = c.localOnly && Number.isFinite(Number(c.localOnly.totalSpent))
    ? numOf(c.localOnly.totalSpent).toLocaleString('zh-CN') : unverifiedSpent
  const creditOrigin = creditOriginLabel(c.origin)
  const creditReason = (c.origin === 'api:snapshot' ? c.note || '' : '')
    || c.identity?.reason
    || (!c.identity ? '该积分为旧快照，尚未记录账号核对结果；本机消耗未与余额并列。重新采集后将显示核对状态。' : (c.note || ''))

  // 先放上游设置行，再放一组沿用相同行与胶囊样式的 WorkBuddy 适配项，
  // 最后是插件信息卡。调试用的路由自检、实时状态和快照数字面板已移除。
  return h('div', {
    className: 'bdy-settings-page', role: 'dialog', 'aria-modal': 'true', 'aria-label': translate('adapt.settings'),
  },
    h('div', { className: 'bdy-settings-page-inner' },
      h('div', { className: 'bdy-settings-crumb' },
        h('button', { type: 'button', className: 'bdy-settings-back', onClick: onClose }, translate('adapt.settingsBack')),
      ),
      h('div', { className: 'bdy-settings-hero' },
        h('div', { className: 'bdy-settings-hero-icon' },
          h('img', { src: '/workbuddy-logo.svg', width: 36, height: 36, className: 'bdy-settings-icon', alt: '' }),
        ),
        h('div', { className: 'bdy-settings-hero-body' },
          h('div', { className: 'bdy-settings-hero-title' },
            h('h1', null, PLUGIN_NAME),
            h('span', { className: 'bdy-settings-version' }, 'v' + PLUGIN_VERSION),
          ),
          h('p', { className: 'bdy-settings-hero-desc' }, translate('adapt.hero')),
          h('p', { className: 'bdy-settings-hero-subtitle' },
            translate('adapt.author'),
            h('a', {
              href: 'https://github.com/bowenliang123/dsh-context',
              target: '_blank', rel: 'noreferrer',
            }, 'bowenliang123 / dsh-context'),
            translate('adapt.maintainedBy'),
            h('a', {
              href: 'https://github.com/yushichadao/bdy-context',
              target: '_blank', rel: 'noreferrer',
            }, 'yushichadao'),
            translate('adapt.maintainedSuffix'),
          ),
        ),
        h('div', { className: 'bdy-settings-hero-actions' },
          h('button', { type: 'button', className: 'bdy-settings-close', onClick: onClose, title: translate('adapt.closeSettings') }, translate('adapt.close')),
        ),
      ),
      h('div', { className: 'bdy-settings-prefs' },
        h(PluginConfigCard, {
          useContextSettings,
          set: (field, value) => { settings.set(field, value) },
        }),
          h('div', { className: 'lc-settings-group bdy-native-group' },
          h('div', { className: 'lc-settings-group-title' }, translate('adapt.displayPrefs')),
          h(MenuRow, {
            label: translate('adapt.showProjects'), value: getProductFilter(),
            options: [
              { id: 'both', label: translate('adapt.both') },
              { id: 'workbuddy', label: translate('adapt.workbuddyOnly') },
              { id: 'codebuddy', label: translate('adapt.codebuddyOnly') },
            ],
            onPick: setProductFilter,
          }),
          h(MenuRow, {
            label: translate('adapt.theme'), value: dark ? 'dark' : 'light',
            options: [{ id: 'light', label: translate('adapt.light') }, { id: 'dark', label: translate('adapt.dark') }],
            onPick: (id) => onDark(id === 'dark'),
          }),
          h(MenuRow, {
            label: translate('adapt.language'), value: localeCode,
            options: Object.entries(LOCALE_LABELS).map(([id, label]) => ({ id, label })),
            onPick: onLocale,
          }),
          h('div', { className: 'lc-settings-row' },
            h('span', { className: 'lc-settings-label' }, translate('adapt.credits')),
            h('a', {
              className: 'lc-settings-select',
              href: 'https://www.workbuddy.cn/profile/plans-usage',
              target: '_blank', rel: 'noreferrer',
              title: [c.sourceText, creditReason].filter(Boolean).join('\n'),
            }, c.balanceKnown === false
              ? (localSpent ? translate('adapt.creditSpent') + localSpent : translate('adapt.viewDetail'))
              : (creditLeft + ' / ' + creditTotal + (creditSpent ? translate('adapt.spent') + creditSpent : ''))),
          ),
          h('div', { className: 'bdy-credit-note', role: 'note' },
            h('div', null, translate('adapt.creditSource') + '：' + creditOrigin),
            creditReason ? h('div', null, creditReason) : null,
            localSpent && !matched
              ? h('div', null, translate('adapt.creditSpent') + localSpent + translate('adapt.localOnly'))
              : null,
            c.updatedAt ? h('div', null, translate('adapt.creditUpdated') + '：' + fmtWallDateTime(c.updatedAt)) : null,
          ),
        ),
      ),
      h('div', { className: 'bdy-settings-about' }, h(PluginInfo)),
    ),
  )
}

// Browser-style history for the native shell. The upstream plugin lives inside
// DeepSeek's conversation panel where the host owns back/forward navigation;
// the standalone shell has no such host, so a tab/session jump could strand the
// user with no way back. Track every navigation as an entry and expose
// back/forward so no view is ever a dead end.
function useNavHistory(initial) {
  const [stack, setStack] = useState([initial])
  const [index, setIndex] = useState(0)
  const current = stack[index] || initial
  const go = useCallback((next) => {
    setStack((prev) => {
      const head = prev.slice(0, index + 1)
      const last = head[head.length - 1]
      if (last && last.tab === next.tab && last.id === next.id) return prev
      const appended = [...head, next]
      const trimmed = appended.length > 50 ? appended.slice(appended.length - 50) : appended
      setIndex(trimmed.length - 1)
      return trimmed
    })
  }, [index])
  const back = useCallback(() => setIndex((i) => Math.max(0, i - 1)), [])
  const forward = useCallback(() => setIndex((i) => Math.min(stack.length - 1, i + 1)), [stack.length])
  return { current, go, back, forward, canBack: index > 0, canForward: index < stack.length - 1 }
}

function Shell() {
  const list = visibleSessions()
  // 上游入口设置依赖 DSH 宿主的槽位开关。独立外壳自己拥有 tab 栏，所以在这里
  // 保留对应的本地映射，避免上游设置卡里的三个入口变成无效项。
  const prefs = useContextSettings((s) => s)
  const nav = useNavHistory({ tab: 'context', id: null })
  const [selectedId, setSelectedId] = useState(null)
  // A sub-agent session is not part of the normal picker. When a fleet button
  // asks to open one, hold it here so its own context view can be displayed.
  const [agentSession, setAgentSession] = useState(null)
  const [tab, setTab] = useState('context')
  const [dark, setDark] = useState(() => readStored(THEME_KEY, 'light') === 'dark')
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [localeCode, setLocaleCode] = useState(activeLocaleCode)
  const [live, setLive] = useState({ online: false, text: translate('adapt.checking') })
  const [refreshing, setRefreshing] = useState(false)
  const [pathNotice, setPathNotice] = useState('')
  const [, forceLiveRender] = useState(0)
  // While the live service reports an active collect (or our own refresh just
  // started), the top-bar pill shows the real stage/percentage. Otherwise it
  // is the plain refresh button again.
  const activeCollect = live.collect?.active
    ? live.collect
    : (refreshing ? { active: true, stage: 'start', detail: '' } : null)
  const collecting = Boolean(activeCollect)

  // Manual refresh: re-collect every session on demand. The busy state lives
  // only on the button; normal opening just reads the stored snapshot and the
  // watcher handles quiet incremental updates. No permanent status text.
  const refreshNow = useCallback(async () => {
    if (refreshing) return
    setRefreshing(true)
    setLive((prev) => ({ ...prev, text: translate('adapt.refreshing') }))
    try {
      const response = await fetch('api/dsh-context/collect', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ force: true }),
      })
      const payload = response.ok ? await response.json() : null
      // A full collect may still be running in the background; poll until it
      // finishes, then pull the refreshed snapshot once.
      for (let i = 0; i < 90; i++) {
        const liveRes = await fetch('api/dsh-context/live', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: '{}',
        })
        const livePayload = liveRes.ok ? await liveRes.json() : null
        if (livePayload?.collect) setLive((prev) => ({ ...prev, collect: livePayload.collect }))
        if (livePayload?.collect?.active) {
          await new Promise((resolve) => setTimeout(resolve, 2000))
          continue
        }
        const snapshot = livePayload?.ok ? livePayload.value : livePayload
        if (snapshot && Array.isArray(snapshot.sessions)) applyLiveSnapshot(snapshot)
        setLive({ online: true, text: translate('adapt.synced') + timeText(snapshot?.meta?.generatedAt || Date.now()) })
        forceLiveRender((n) => n + 1)
        break
      }
    } catch {
      setLive((prev) => ({ ...prev, text: translate('adapt.collectError') }))
    } finally {
      // Never leave the pill stuck on a stale "collecting" state if the poll
      // failed or the server finished between two ticks.
      setLive((prev) => prev.collect?.active
        ? ({ ...prev, collect: { ...prev.collect, active: false } })
        : prev)
      setRefreshing(false)
    }
  }, [refreshing])
  // A product-filter change re-scopes every session list and detail route.
  // Re-render the shell so all three data entry points read the new filter.
  useEffect(() => subscribeProductFilter(() => forceLiveRender((n) => n + 1)), [])
  // Sessions are re-sorted by request count on each live refresh, so an index
  // would silently point at a different session. Track the stable id instead.
  // History is authoritative: whenever the user steps back/forward, reflect the
  // stored tab + session into the live view state.
  useEffect(() => {
    const entry = nav.current
    if (entry && typeof entry === 'object') {
      setTab(entry.tab)
      setSelectedId(entry.id ?? null)
    }
  }, [nav.current])
  const navigateTo = useCallback((nextTab, nextId) => {
    const resolvedId = nextId === undefined ? selectedId : nextId
    const resolvedTab = nextTab === undefined ? tab : nextTab
    setTab(resolvedTab)
    setSelectedId(resolvedId)
    nav.go({ tab: resolvedTab, id: resolvedId })
  }, [selectedId, tab, nav.go])
  const visibleTabs = [
    { key: 'context', label: translate('adapt.tabContext'), visible: true },
    { key: 'fleet', label: translate('adapt.tabFleet'), visible: prefs.fleetTab === 'show' },
    { key: 'insight', label: translate('adapt.tabInsights'), visible: prefs.insightsEntry === 'show' },
  ].filter((item) => item.visible)
  const visibleKeys = visibleTabs.map((item) => item.key)
  const visibleTab = useCallback((key) => visibleKeys.includes(key) ? key : (visibleKeys[0] || 'context'), [visibleKeys])
  const activeTab = visibleTab(tab)
  const pickSession = useCallback((id) => { setAgentSession(null); navigateTo(activeTab, id) }, [navigateTo, activeTab])
  const pickTab = useCallback((key) => navigateTo(key, selectedId), [navigateTo, selectedId])
  // Fleet detail buttons ("只看该 Agent", split pane, open) must reach the
  // sub-agent's own view instead of silently changing a filter. Resolve the
  // short agent id used by the fleet graph against the collected sessions.
  const openAgentView = useCallback((rawId) => {
    const key = String(rawId || '')
    if (!key) return false
    const target = allSessions().find((item) =>
      item.sessionId === key || item.agentId === key || item.agentName === key
      || item.sessionId.endsWith(key) || String(item.agentId || '').endsWith(key))
    if (!target) return false
    setAgentSession(target)
    navigateTo('context', target.sessionId)
    return true
  }, [navigateTo])

  useEffect(() => {
    if (!visibleKeys.includes(tab)) navigateTo(visibleTab(tab), selectedId)
  }, [visibleKeys, tab, visibleTab, selectedId, navigateTo])

  const selectedIndex = Math.max(0, list.findIndex((s) => s.sessionId === selectedId))
  const safeIndex = Math.min(selectedIndex, Math.max(0, list.length - 1))
  const session = agentSession || list[safeIndex]
  // The light index holds no per-turn body. Fetch the selected conversation's
  // detail on demand and re-render once it is merged onto the session object.
  // Until then the list, cards and statistics are already usable.
  useEffect(() => {
    let alive = true
    const id = session?.sessionId
    if (id) {
      ensureFamilyDetail(id).then((changed) => {
        if (alive && changed) forceLiveRender((n) => n + 1)
      })
    }
    return () => { alive = false }
  }, [session?.sessionId])
  // Page 1 on every session switch. The row-window shim owns the live totals
  // and resets again whenever a filter/query/sort changes the visible keys.
  useEffect(() => {
    for (const key of ['commands', 'events', 'files']) resetListPage(key)
  }, [session?.sessionId])

  // Upstream's "打开会话 / 在侧边栏打开" buttons call host faces that only
  // exist in DeepSeek. The native shell maps them to its own session picker.
  useEffect(() => {
    const openSessionById = (id) => {
      const key = String(id || '')
      if (!key) return false
      // Prefer the exact sub-agent view. Fall back to the normal picker only
      // when no collected session matches the requested id at all.
      return openAgentView(key) || (() => {
        const target = byId(key) || allSessions().find((item) => item.title === key)
        if (!target) return false
        setAgentSession(null)
        navigateTo(visibleTab('context'), target.sessionId)
        return true
      })()
    }
    hostBridge.openSession = openSessionById
    const onFocusAgent = (event) => { openAgentView(event?.detail?.id) }
    window.addEventListener('bdy-focus-agent', onFocusAgent)
    window.__bdyOpenAgent = openAgentView
    hostBridge.openResource = (address) => {
      const rawAddress = String(address || '')
      // Every suffix — and folders — go through the same loopback bridge so
      // the OS picks the right application. There is no extension allowlist
      // and no in-browser preview branch that can silently fail.
      const openLocal = (file) => {
        if (!file) return false
        fetch('/api/dsh-context/open', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ path: file }),
        }).then(async (r) => {
          // The loopback host may answer with the static HTML shell when its
          // /open route has not been loaded yet. Parse defensively so a click
          // never disappears silently — surface a clear failure instead.
          let result = null
          try { result = await r.json() } catch { result = null }
          if (!r.ok || result?.ok !== true) {
            window.dispatchEvent(new CustomEvent('bdy-empty-result', {
              detail: { text: translate('adapt.openFailed') + file },
            }))
          }
        }).catch(() => {
          window.dispatchEvent(new CustomEvent('bdy-empty-result', {
            detail: { text: translate('adapt.openFailed') + file },
          }))
        })
        return true
      }
      // Upstream routes media suffixes through the in-page media URL. Resolve
      // the original path from that URL and use the same system opener.
      if (rawAddress.startsWith('/api/dsh-context/media?')) {
        try {
          const id = new URL(rawAddress, window.location.href).searchParams.get('id') || ''
          if (id.startsWith('file:')) return openLocal(decodeURIComponent(id.slice(5)))
        } catch {}
      }
      // DSH used to open these in its right sidebar; the standalone shell has
      // no such surface. Ask the loopback host to hand the path to the OS
      // default application instead of silently returning false.
      //
      // fileAddressFor() already stores the path as encodeURIComponent(path).
      // Let searchParams decode that ONE layer. Never decodeURIComponent the
      // whole address first: a literal '&' in a filename (%26) would turn into
      // a real separator and truncate the path, so .md files under folders
      // like `a&b` silently failed to open.
      if (rawAddress.includes('attachment?') || /^[A-Za-z]:[\\/]|^\\\\/.test(rawAddress)) {
        let file = rawAddress
        if (rawAddress.includes('attachment?')) {
          try { file = new URL(rawAddress, window.location.href).searchParams.get('path') || '' } catch {}
        }
        if (file !== '') return openLocal(file)
      }
      // Subagent/session addresses are encoded whole; decode exactly once here.
      let decoded = rawAddress
      try { decoded = decodeURIComponent(rawAddress) } catch {}
      const match = /subagentchat\/session\/([^?]+)/.exec(decoded) || /agent-[0-9a-f]{8}/i.exec(decoded)
      if (!match) return false
      const childId = match[1]
      return openSessionById(childId) || openSessionById('agent-' + childId)
    }
    hostBridge.openTab = (kind) => {
      const wanted = kind === 'subagentchat' || kind === 'context' || kind === 'dsh-context'
        ? 'context'
        : kind === 'fleet'
          ? 'fleet'
          : kind === 'overview' || kind === 'insight'
            ? 'insight'
            : tab
      navigateTo(visibleTab(wanted), selectedId)
    }
    return () => {
      hostBridge.openSession = () => {}
      hostBridge.openResource = () => false
      hostBridge.openTab = () => {}
      window.removeEventListener('bdy-focus-agent', onFocusAgent)
      delete window.__bdyOpenAgent
    }
  }, [list, navigateTo, selectedId, tab, visibleTab, openAgentView])

  useEffect(() => {
    if (dark) document.body.setAttribute('data-ds-dark-theme', '')
    else document.body.removeAttribute('data-ds-dark-theme')
    writeStored(THEME_KEY, dark ? 'dark' : 'light')
  }, [dark])

  const pickLocale = (code) => {
    setActiveLocale(code)
    setLocaleCode(code)
  }

  useEffect(() => {
    const onKey = (e) => {
      if (e.altKey && e.key === 'ArrowLeft') { e.preventDefault(); nav.back() }
      else if (e.altKey && e.key === 'ArrowRight') { e.preventDefault(); nav.forward() }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [nav.back, nav.forward])

  useEffect(() => {
    const open = () => setSettingsOpen(true)
    window.addEventListener('bdy-open-settings', open)
    const onPath = (event) => {
      const path = event?.detail?.path
      if (typeof path === 'string' && path !== '') setPathNotice(translate('adapt.workspaceFile') + path)
    }
    const onEmpty = (event) => {
      const text = event?.detail?.text
      if (typeof text === 'string' && text !== '') setPathNotice(text)
    }
    window.addEventListener('bdy-open-path', onPath)
    window.addEventListener('bdy-empty-result', onEmpty)
    const stop = startLiveUpdates(
      (snapshot) => {
        setLive({ online: true, text: translate('adapt.synced') + timeText(snapshot?.meta?.generatedAt || Date.now()) })
        forceLiveRender((n) => n + 1)
      },
      10000,
      (online, collect) => setLive((prev) => ({
        online,
        collect,
        text: online
          ? (prev.text && !prev.online ? prev.text : translate('adapt.connected'))
          : translate('adapt.snapshotOnly'),
      })),
      liveReadAllowed,
    )
    return () => {
      window.removeEventListener('bdy-open-settings', open)
      window.removeEventListener('bdy-open-path', onPath)
      window.removeEventListener('bdy-empty-result', onEmpty)
      stop?.()
    }
  }, [])

  const seats = useSeats(mergedSessionOf(session))

  // Align the browser card's bottom with the timeline card above it. The
  // previous version observed the whole row: writing --bdy-browser-window
  // resized that row, which re-fired the observer, twice per resize — the
  // stutter the user saw. Observe only the timeline card (whose height does
  // not depend on the browser window) and throttle to one animation frame,
  // so a resize is a single immediate correction with no feedback loop.
  useEffect(() => {
    if (settingsOpen || tab !== 'context') return undefined
    let frame = 0
    const align = () => {
      frame = 0
      const shell = document.querySelector('.native-shell')
      const row = shell?.querySelector('.lc-cols-main')
      const tl = row?.querySelector('.lc-col:first-child > .lc-card:last-child')
      const br = row?.querySelector('.lc-col-browser > .lc-card.lc-br')
      const scroll = br?.querySelector('.lc-br-scroll')
      if (!shell || !tl || !br || !scroll) return
      const delta = tl.getBoundingClientRect().bottom - br.getBoundingClientRect().bottom
      if (Math.abs(delta) <= 1) return
      const current = parseFloat(getComputedStyle(shell).getPropertyValue('--bdy-browser-window'))
        || scroll.getBoundingClientRect().height
      shell.style.setProperty('--bdy-browser-window', Math.max(120, Math.round(current + delta)) + 'px')
    }
    const schedule = () => {
      if (frame) return
      frame = requestAnimationFrame(align)
    }
    schedule()
    const timeline = document.querySelector('.native-shell .lc-cols-main .lc-col:first-child > .lc-card:last-child')
    // ResizeObserver on the timeline card only. Writing the browser window
    // never changes the timeline, so this cannot loop back into itself.
    const ro = typeof ResizeObserver !== 'undefined' && timeline ? new ResizeObserver(schedule) : null
    ro?.observe(timeline)
    window.addEventListener('resize', schedule)
    return () => {
      if (frame) cancelAnimationFrame(frame)
      ro?.disconnect()
      window.removeEventListener('resize', schedule)
    }
  }, [settingsOpen, tab, session?.sessionId])

  const settingsProps = {
    open: true,
    onClose: () => setSettingsOpen(false),
    dark, onDark: setDark,
    localeCode, onLocale: pickLocale,
  }

  return h('div', { className: 'native-shell' + (settingsOpen ? ' settings-open' : '') },
    settingsOpen ? null : h('header', { className: 'native-bar' },
      h('div', { className: 'native-brand' },
        h('img', { src: '/workbuddy-logo.svg', width: 18, height: 18, alt: '' }),
        h('span', null, PLUGIN_NAME),
        h('span', { className: 'native-sub' }, 'v' + PLUGIN_VERSION),
      ),
      h('nav', { className: 'native-tabs' },
        visibleTabs.map(({ key, label }) => h('button', {
          key, type: 'button', role: 'tab', 'aria-selected': activeTab === key,
          className: 'native-tab' + (activeTab === key ? ' on' : ''),
          onClick: () => pickTab(key),
        }, label)),
      ),
      h('div', { className: 'native-actions' },
        h('button', {
          type: 'button',
          className: 'native-refresh' + (collecting ? ' busy' : ''),
          onClick: refreshNow,
          disabled: collecting,
          title: collecting
            ? collectProgressText(activeCollect)
            : translate('adapt.refreshTitle'),
        },
          h('span', { className: 'native-refresh-icon' + (collecting ? ' on' : '') }, '\u21bb'),
          collecting ? collectProgressText(activeCollect) : translate('adapt.refresh'),
        ),
        h(SessionMenu, {
          list,
          value: session?.sessionId || '',
          onPick: pickSession,
          currentSession: session,
          parentSession: session?.isSubagent ? byId(session.parentSessionId) : null,
        }),
        h('button', { type: 'button', className: 'native-theme', onClick: () => setSettingsOpen(true) }, translate('adapt.settingsButton')),
      ),
    ),
    h('main', {
      className: 'native-body' + (settingsOpen ? ' is-settings' : ''),
      'data-conversation-scroll': '',
    },
      settingsOpen
        ? h(SettingsPage, settingsProps)
        : session === undefined
          ? h('div', { className: 'native-empty' }, translate('adapt.emptySessions'))
          : activeTab === 'fleet'
            ? h(FleetView, seats)
            : activeTab === 'insight'
              ? h(OverviewPanel, {})
              : h(ContextView, seats),
    ),
    pathNotice
      ? h('div', {
          className: 'bdy-path-toast', role: 'status',
          onClick: () => setPathNotice(''),
          title: translate('adapt.dismiss'),
        }, pathNotice)
      : null,
  )
}

// 首屏节奏（对齐 dsh）：bundle 只含代码，不含任何会话数据。加载页期间先取
// 轻量基础索引（sessionId/标题/时间/计数等），注入后立即挂载，用户马上能用；
// 深层数组（commands/spans/requests/events/fileOps/timing）由挂载后的
// startLiveUpdates 在后台拉完整索引补齐，已加载的详情会被保留复用。
async function boot() {
  try {
    const res = await fetch('api/dsh-context/live', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ tier: 'base' }),
    })
    const payload = res.ok ? await res.json() : null
    const snapshot = payload?.ok ? payload.value : payload
    if (snapshot && Array.isArray(snapshot.sessions)) applyLiveSnapshot(snapshot)
  } catch {
    // 无本机服务时保持空壳，界面显示空状态而非空白卡片。
  }
  createRoot(document.getElementById('root')).render(h(Shell))
}
void boot()
