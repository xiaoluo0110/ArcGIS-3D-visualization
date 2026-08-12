import{_ as pr,r as a,o as vr,m as C,a as gr,c as yr,w as j,u as mr,k as br,b as hr,d as B,e as t,f as V,g as F,F as X,h as K,n as L,t as m,j as q,v as xr,K as Sr,i as J,E as f,l as Z}from"./index-DicjBakf.js";import{w as wr}from"./waitForMapView-tLU6yz8E.js";import{z as Q}from"./zoomToLayer-RXG33FUT.js";import{d as Br}from"./destroyEsriWidget-CqISPuEC.js";const Er=`<!--\r
 * @Author: luobr\r
 * @Date: 2026-08-12\r
 * @Description: 室内楼层 — BuildingFilter 楼层切换 + BuildingExplorer 专业浏览\r
-->\r
<template>\r
  <WidgetShell title="室内楼层" position="left-top" :max-width="420" :source="source">\r
    <p class="hint">\r
      公开 BIM 样例有限；竖向结构（柱/框架）在 Revit 导出时经常只标一个\r
      <code>BldgLevel</code>，并非过滤逻辑错误。可切换样例或勾选「浏览时隐藏结构专业」减轻干扰。\r
    </p>\r
\r
    <div class="field">\r
      <span>样例模型</span>\r
      <div class="seg" role="group" aria-label="样例模型">\r
        <button\r
          v-for="item in SAMPLE_PRESETS"\r
          :key="item.id"\r
          type="button"\r
          class="seg-btn"\r
          :class="{ active: presetId === item.id }"\r
          :disabled="loading"\r
          @click="selectPreset(item.id)"\r
        >\r
          {{ item.short }}\r
        </button>\r
      </div>\r
      <p class="tip">{{ currentPreset.note }}</p>\r
    </div>\r
\r
    <label class="field">\r
      <span>BIM 服务 URL</span>\r
      <input v-model.trim="serviceUrl" type="text" spellcheck="false" :disabled="loading" />\r
    </label>\r
\r
    <label class="check">\r
      <input v-model="hideStructural" type="checkbox" :disabled="!mapReady" @change="onHideStructuralChange" />\r
      <span>浏览时隐藏结构专业（柱 / 框架等）</span>\r
    </label>\r
\r
    <div v-if="loaded" class="field">\r
      <span>楼层</span>\r
      <div class="seg" role="group" aria-label="楼层">\r
        <button\r
          type="button"\r
          class="seg-btn"\r
          :class="{ active: selectedFloor === null }"\r
          :disabled="!mapReady || applyingFloor"\r
          @click="setFloor(null)"\r
        >\r
          全部\r
        </button>\r
        <button\r
          v-for="lv in floorLevels"\r
          :key="lv"\r
          type="button"\r
          class="seg-btn"\r
          :class="{ active: selectedFloor === lv }"\r
          :disabled="!mapReady || applyingFloor"\r
          @click="setFloor(lv)"\r
        >\r
          {{ formatFloorLabel(lv) }}\r
        </button>\r
      </div>\r
      <p class="tip">\r
        过滤规则：当前层实体；有跨层属性时用\r
        <code>BaseLevel ≤ N ≤ TopLevel</code>；下层线框，上层隐藏。\r
      </p>\r
    </div>\r
\r
    <p v-if="statusText" class="status" :class="statusType">{{ statusText }}</p>\r
\r
    <template #footer>\r
      <div class="actions actions--stack">\r
        <div class="actions__row">\r
          <button\r
            type="button"\r
            class="theme-btn theme-btn--ghost"\r
            :disabled="!loaded || loading || locating"\r
            @click="clearAll"\r
          >\r
            清除\r
          </button>\r
          <button\r
            type="button"\r
            class="theme-btn theme-btn--ghost"\r
            :disabled="!loaded || loading || locating"\r
            @click="locateLayer"\r
          >\r
            {{ locating ? '定位中…' : '定位' }}\r
          </button>\r
          <button\r
            type="button"\r
            class="theme-btn theme-btn--primary"\r
            :disabled="loading || locating || !serviceUrl || !mapReady"\r
            @click="loadLayer"\r
          >\r
            {{ loading ? '加载中…' : '加载 BIM' }}\r
          </button>\r
        </div>\r
        <div class="actions__row">\r
          <button\r
            type="button"\r
            class="theme-btn"\r
            :class="explorerActive ? 'theme-btn--primary' : 'theme-btn--ghost'"\r
            :disabled="!mapReady || !loaded || loading"\r
            @click="toggleExplorer"\r
          >\r
            {{ explorerActive ? '关闭专业浏览' : '打开专业浏览' }}\r
          </button>\r
        </div>\r
      </div>\r
    </template>\r
  </WidgetShell>\r
</template>\r
\r
<script setup>\r
import { computed, ref, onMounted, onBeforeUnmount, markRaw } from 'vue'\r
import { loadModules } from 'esri-loader'\r
import { ElMessage } from 'element-plus'\r
import { waitForMapView } from '@/sdk/waitForMapView.js'\r
import { zoomToLayer } from '@/sdk/zoomToLayer.js'\r
import { destroyEsriUiWidget } from '@/sdk/destroyEsriWidget.js'\r
import source from './index.vue?raw'\r
\r
defineOptions({ name: 'indoorFloor' })\r
\r
const LAYER_ID_PREFIX = 'widget-indoorFloor-'\r
\r
/**\r
 * 公开可访问的 BuildingSceneLayer 样例。\r
 * 目前没有「竖向钢筋按层拆开」的更精细公开模型；有更好服务时可加到此列表。\r
 */\r
const SAMPLE_PRESETS = [\r
  {\r
    id: 'admin',\r
    short: 'Admin',\r
    label: 'Esri Admin Building',\r
    url: 'https://tiles.arcgis.com/tiles/V6ZHFr6zdgNZuVG0/arcgis/rest/services/Esri_Admin_Building/SceneServer',\r
    floors: [0, 1, 2, 3, 4, 5, 6],\r
    note: '经典公开样例，楼层字段齐全；结构柱常整根标在同一层。',\r
  },\r
  {\r
    id: 'bldge',\r
    short: 'Building E',\r
    label: 'Esri Building E',\r
    url: 'https://tiles.arcgis.com/tiles/V6ZHFr6zdgNZuVG0/arcgis/rest/services/Bldg_E_Color_UC2020_demo/SceneServer',\r
    floors: [0, 1, 2, 3, 4, 5],\r
    note: '官方 BuildingExplorer 演示建筑，室内更完整；同样存在跨层构件单层标注。',\r
  },\r
  {\r
    id: 'admin-demo',\r
    short: 'Admin 新版',\r
    label: 'Admin Public Demo',\r
    url: 'https://tiles.arcgis.com/tiles/V6ZHFr6zdgNZuVG0/arcgis/rest/services/BSL__4326__US_Redlands__EsriAdminBldg_PublicDemo/SceneServer',\r
    floors: [0, 1, 2, 3, 4, 5, 6],\r
    note: '较新的 Admin 公开版（官方 Slice 示例）；楼层精度与旧版相近。',\r
  },\r
]\r
\r
let view = null\r
let map = null\r
let buildingLayer = null\r
let explorerWidget = null\r
let BuildingFilterCtor = null\r
\r
const presetId = ref('bldge')\r
const currentPreset = computed(\r
  () => SAMPLE_PRESETS.find((item) => item.id === presetId.value) || SAMPLE_PRESETS[0]\r
)\r
const serviceUrl = ref(currentPreset.value.url)\r
const mapReady = ref(false)\r
const loading = ref(false)\r
const locating = ref(false)\r
const loaded = ref(false)\r
const applyingFloor = ref(false)\r
const explorerActive = ref(false)\r
const hideStructural = ref(true)\r
const selectedFloor = ref(null)\r
const floorLevels = ref([...currentPreset.value.floors])\r
const statusText = ref('')\r
const statusType = ref('info')\r
\r
function setStatus(text, type = 'info') {\r
  statusText.value = text\r
  statusType.value = type\r
}\r
\r
function formatFloorLabel(level) {\r
  if (level === 0) return 'B1/0'\r
  return \`\${level}F\`\r
}\r
\r
function selectPreset(id) {\r
  const preset = SAMPLE_PRESETS.find((item) => item.id === id)\r
  if (!preset) return\r
  presetId.value = id\r
  serviceUrl.value = preset.url\r
  floorLevels.value = [...preset.floors]\r
  setStatus(\`已选样例：\${preset.label}，请重新加载 BIM\`)\r
}\r
\r
function removeByPrefix() {\r
  if (!map?.layers) return\r
  const leftovers =\r
    map.layers\r
      .filter((layer) => String(layer.id || '').startsWith(LAYER_ID_PREFIX))\r
      ?.toArray?.() || []\r
  leftovers.forEach((layer) => map.remove(layer))\r
}\r
\r
function destroyExplorer() {\r
  if (!explorerWidget) {\r
    explorerActive.value = false\r
    return\r
  }\r
  explorerWidget = destroyEsriUiWidget(view, explorerWidget)\r
  explorerActive.value = false\r
}\r
\r
function findLoadedLayer() {\r
  if (buildingLayer) return buildingLayer\r
  if (!map?.layers) return null\r
  return (\r
    map.layers\r
      .filter((layer) => String(layer.id || '').startsWith(LAYER_ID_PREFIX))\r
      ?.toArray?.()?.[0] || null\r
  )\r
}\r
\r
function revealFullModel(layer) {\r
  const list =\r
    typeof layer?.allSublayers?.toArray === 'function'\r
      ? layer.allSublayers.toArray()\r
      : [...(layer?.allSublayers || [])]\r
  list.forEach((sub) => {\r
    const name = String(sub?.modelName || '')\r
    if (name === 'Overview') sub.visible = false\r
    if (name === 'FullModel') sub.visible = true\r
  })\r
}\r
\r
function applyStructuralVisibility(layer) {\r
  const list =\r
    typeof layer?.allSublayers?.toArray === 'function'\r
      ? layer.allSublayers.toArray()\r
      : [...(layer?.allSublayers || [])]\r
  list.forEach((sub) => {\r
    const name = String(sub?.modelName || '')\r
    const discipline = String(sub?.discipline || '')\r
    if (name === 'Structural' || discipline === 'Structural') {\r
      sub.visible = !hideStructural.value\r
    }\r
  })\r
}\r
\r
function onHideStructuralChange() {\r
  const layer = findLoadedLayer()\r
  if (!layer) return\r
  applyStructuralVisibility(layer)\r
  setStatus(hideStructural.value ? '已隐藏结构专业' : '已显示结构专业', 'ok')\r
}\r
\r
async function ensureBuildingFilter() {\r
  if (BuildingFilterCtor) return BuildingFilterCtor\r
  const [BuildingFilter] = await loadModules(['esri/layers/support/BuildingFilter'])\r
  BuildingFilterCtor = BuildingFilter\r
  return BuildingFilterCtor\r
}\r
\r
function fieldKey(row) {\r
  return row?.fieldName || row?.name || row?.modelName || ''\r
}\r
\r
function readFloorsFromStats(layer) {\r
  try {\r
    const stats = layer?.attributeStatistics || layer?.statistics\r
    const rows = Array.isArray(stats) ? stats : stats?.summary || []\r
    const levelStat = rows.find((item) => {\r
      const key = String(fieldKey(item))\r
      return key === 'BldgLevel' || key === 'bldgLevel'\r
    })\r
    const values = levelStat?.mostFrequentValues\r
    if (!Array.isArray(values) || !values.length) return null\r
    const nums = [...new Set(values.map((v) => Number(v)).filter((n) => Number.isFinite(n)))].sort(\r
      (a, b) => a - b\r
    )\r
    return nums.length ? nums : null\r
  } catch {\r
    return null\r
  }\r
}\r
\r
async function refreshFloorLevels(layer) {\r
  const fromStats = readFloorsFromStats(layer)\r
  if (fromStats?.length) {\r
    floorLevels.value = fromStats\r
    return\r
  }\r
  await new Promise((r) => setTimeout(r, 800))\r
  const again = readFloorsFromStats(layer)\r
  floorLevels.value = again?.length ? again : [...currentPreset.value.floors]\r
}\r
\r
/** 当前层：BldgLevel 命中，或跨层 Base/Top 覆盖该层 */\r
function exprOnLevel(level) {\r
  return \`(BldgLevel = \${level}) OR (BaseLevel <= \${level} AND TopLevel >= \${level})\`\r
}\r
\r
function exprBelowLevel(level) {\r
  return \`(BldgLevel < \${level}) OR (TopLevel < \${level})\`\r
}\r
\r
async function setFloor(level) {\r
  const layer = findLoadedLayer()\r
  if (!layer) {\r
    ElMessage.warning('请先加载 BIM')\r
    return\r
  }\r
\r
  applyingFloor.value = true\r
  selectedFloor.value = level\r
  try {\r
    const BuildingFilter = await ensureBuildingFilter()\r
    if (level === null || level === undefined) {\r
      layer.activeFilterId = null\r
      setStatus('已显示全部楼层', 'ok')\r
      return\r
    }\r
\r
    const filter = new BuildingFilter({\r
      filterBlocks: [\r
        {\r
          filterExpression: exprOnLevel(level),\r
          filterMode: { type: 'solid' },\r
        },\r
        {\r
          filterExpression: exprBelowLevel(level),\r
          filterMode: {\r
            type: 'wire-frame',\r
            edges: { type: 'solid', color: [50, 50, 50, 0.55] },\r
          },\r
        },\r
      ],\r
    })\r
    layer.filters = [filter]\r
    layer.activeFilterId = filter.id\r
    setStatus(\`已切换到 \${formatFloorLabel(level)}\`, 'ok')\r
  } catch (err) {\r
    console.error('[indoorFloor] setFloor', err)\r
    setStatus(\`楼层切换失败：\${err?.message || err}\`, 'error')\r
    ElMessage.error('楼层过滤失败')\r
  } finally {\r
    applyingFloor.value = false\r
  }\r
}\r
\r
async function locateLayer() {\r
  const layer = findLoadedLayer()\r
  if (!layer) {\r
    ElMessage.warning('请先加载 BIM')\r
    return\r
  }\r
  locating.value = true\r
  try {\r
    const ok = await zoomToLayer(view, layer)\r
    setStatus(\r
      ok\r
        ? selectedFloor.value == null\r
          ? '已定位到建筑，可在上方切换楼层'\r
          : \`已定位到建筑（当前 \${formatFloorLabel(selectedFloor.value)}）\`\r
        : '未获取到图层范围',\r
      ok ? 'ok' : 'error'\r
    )\r
  } finally {\r
    locating.value = false\r
  }\r
}\r
\r
async function loadLayer() {\r
  if (!map || !view) {\r
    ElMessage.warning('地图尚未就绪')\r
    return\r
  }\r
  const url = serviceUrl.value\r
  if (!url) {\r
    ElMessage.warning('请输入服务 URL')\r
    return\r
  }\r
\r
  loading.value = true\r
  setStatus('正在加载 BIM…')\r
  destroyExplorer()\r
  removeByPrefix()\r
  buildingLayer = null\r
  loaded.value = false\r
  selectedFloor.value = null\r
\r
  try {\r
    const [BuildingSceneLayer] = await loadModules(['esri/layers/BuildingSceneLayer'])\r
    const layer = markRaw(\r
      new BuildingSceneLayer({\r
        url,\r
        id: \`\${LAYER_ID_PREFIX}building\`,\r
        title: currentPreset.value.label || '室内楼层 BIM',\r
      })\r
    )\r
    buildingLayer = layer\r
    map.add(layer)\r
    await view.when()\r
    await layer.when()\r
    revealFullModel(layer)\r
    applyStructuralVisibility(layer)\r
    await refreshFloorLevels(layer)\r
    await zoomToLayer(view, layer)\r
    loaded.value = true\r
    const mid = floorLevels.value[Math.floor(floorLevels.value.length / 2)]\r
    if (mid != null) {\r
      await setFloor(mid)\r
    } else {\r
      setStatus('BIM 已加载，可切换楼层', 'ok')\r
    }\r
  } catch (err) {\r
    console.error('[indoorFloor]', err)\r
    removeByPrefix()\r
    buildingLayer = null\r
    loaded.value = false\r
    setStatus(\`加载失败：\${err?.message || err}\`, 'error')\r
    ElMessage.error('BIM 图层加载失败')\r
  } finally {\r
    loading.value = false\r
  }\r
}\r
\r
async function openExplorer() {\r
  if (!view) {\r
    ElMessage.warning('地图尚未就绪')\r
    return\r
  }\r
  const layer = findLoadedLayer()\r
  if (!layer) {\r
    ElMessage.warning('请先加载 BIM')\r
    return\r
  }\r
\r
  destroyExplorer()\r
  try {\r
    const [BuildingExplorer] = await loadModules(['esri/widgets/BuildingExplorer'])\r
    revealFullModel(layer)\r
    applyStructuralVisibility(layer)\r
    const widget = markRaw(\r
      new BuildingExplorer({\r
        view,\r
        layers: [layer],\r
        visibleElements: {\r
          levels: false,\r
          phases: true,\r
          disciplines: true,\r
        },\r
      })\r
    )\r
    explorerWidget = widget\r
    view.ui.add(widget, 'top-right')\r
    explorerActive.value = true\r
    setStatus('已打开专业浏览（右上角）；楼层请继续用左侧面板切换', 'ok')\r
  } catch (err) {\r
    console.error('[indoorFloor] BuildingExplorer', err)\r
    destroyExplorer()\r
    setStatus(\`打开失败：\${err?.message || err}\`, 'error')\r
    ElMessage.error('BuildingExplorer 初始化失败')\r
  }\r
}\r
\r
function closeExplorer() {\r
  destroyExplorer()\r
  setStatus(loaded.value ? '已关闭专业浏览；楼层过滤仍有效' : '已关闭专业浏览')\r
}\r
\r
function toggleExplorer() {\r
  if (explorerActive.value) closeExplorer()\r
  else openExplorer()\r
}\r
\r
function clearAll() {\r
  destroyExplorer()\r
  removeByPrefix()\r
  buildingLayer = null\r
  loaded.value = false\r
  selectedFloor.value = null\r
  floorLevels.value = [...currentPreset.value.floors]\r
  setStatus('已清除 BIM 与浏览控件')\r
}\r
\r
onMounted(async () => {\r
  try {\r
    const ready = await waitForMapView()\r
    view = markRaw(ready.view)\r
    map = markRaw(ready.map)\r
    mapReady.value = true\r
    setStatus('地图就绪：建议先用 Building E，加载后切换楼层')\r
  } catch (err) {\r
    console.error('[indoorFloor]', err)\r
    setStatus(err?.message || '地图未就绪', 'error')\r
  }\r
})\r
\r
onBeforeUnmount(() => {\r
  destroyExplorer()\r
  removeByPrefix()\r
  buildingLayer = null\r
  view = null\r
  map = null\r
})\r
<\/script>\r
\r
<style scoped lang="scss">\r
.hint {\r
  margin: 0 0 10px;\r
  font-size: 12px;\r
  line-height: 1.5;\r
  color: var(--color-text-secondary, #656d76);\r
\r
  code {\r
    font-size: 11px;\r
  }\r
}\r
\r
.field {\r
  display: flex;\r
  flex-direction: column;\r
  gap: 6px;\r
  margin-bottom: 10px;\r
  font-size: 12px;\r
  font-weight: 600;\r
  color: var(--color-text, #303133);\r
\r
  input[type='text'] {\r
    height: 34px;\r
    padding: 0 10px;\r
    border-radius: 8px;\r
    border: 1px solid var(--border-color, #d0d7de);\r
    background: var(--bg-panel, #fff);\r
    color: var(--color-text, #303133);\r
    font-size: 12px;\r
    font-weight: 400;\r
    outline: none;\r
\r
    &:focus {\r
      border-color: var(--color-accent, #409eff);\r
    }\r
\r
    &:disabled {\r
      opacity: 0.6;\r
    }\r
  }\r
}\r
\r
.seg {\r
  display: flex;\r
  flex-wrap: wrap;\r
  gap: 6px;\r
}\r
\r
.seg-btn {\r
  min-width: 40px;\r
  height: 30px;\r
  padding: 0 10px;\r
  border-radius: 8px;\r
  border: 1px solid var(--border-color, #d0d7de);\r
  background: var(--bg-panel, #fff);\r
  color: var(--color-text, #303133);\r
  font-size: 12px;\r
  font-weight: 600;\r
  cursor: pointer;\r
\r
  &.active {\r
    color: #fff;\r
    background: var(--color-accent-strong, #409eff);\r
    border-color: var(--color-accent-strong, #409eff);\r
  }\r
\r
  &:disabled {\r
    opacity: 0.45;\r
    cursor: not-allowed;\r
  }\r
}\r
\r
.check {\r
  display: inline-flex;\r
  align-items: center;\r
  gap: 6px;\r
  margin-bottom: 10px;\r
  font-size: 12px;\r
  font-weight: 500;\r
  color: var(--color-text, #303133);\r
  cursor: pointer;\r
\r
  input {\r
    margin: 0;\r
  }\r
}\r
\r
.tip {\r
  margin: 0;\r
  font-size: 11px;\r
  font-weight: 400;\r
  line-height: 1.4;\r
  color: var(--color-text-secondary, #656d76);\r
\r
  code {\r
    font-size: 10px;\r
  }\r
}\r
\r
.status {\r
  margin: 0;\r
  font-size: 12px;\r
  line-height: 1.4;\r
\r
  &.ok {\r
    color: #2da44e;\r
  }\r
\r
  &.error {\r
    color: #cf222e;\r
  }\r
\r
  &.info {\r
    color: var(--color-text-secondary, #656d76);\r
  }\r
}\r
\r
.actions--stack {\r
  display: flex;\r
  flex-direction: column;\r
  gap: 8px;\r
}\r
\r
.actions__row {\r
  display: flex;\r
  gap: 8px;\r
}\r
\r
.theme-btn {\r
  flex: 1;\r
  height: 34px;\r
  border-radius: 999px;\r
  border: 1px solid transparent;\r
  font-size: 13px;\r
  font-weight: 600;\r
  cursor: pointer;\r
  transition:\r
    transform 0.15s ease,\r
    opacity 0.2s ease;\r
\r
  &:disabled {\r
    opacity: 0.45;\r
    cursor: not-allowed;\r
  }\r
\r
  &:not(:disabled):hover {\r
    transform: translateY(-1px);\r
  }\r
}\r
\r
.theme-btn--ghost {\r
  color: var(--color-text, #303133);\r
  background: transparent;\r
  border-color: var(--border-color, #d0d7de);\r
}\r
\r
.theme-btn--primary {\r
  color: #fff;\r
  background: var(--color-accent-strong, #409eff);\r
  border-color: var(--color-accent-strong, #409eff);\r
  box-shadow: 0 6px 16px color-mix(in srgb, var(--color-accent) 35%, transparent);\r
}\r
</style>\r
`,Fr={class:"field"},Lr={class:"seg",role:"group","aria-label":"样例模型"},_r=["disabled","onClick"],kr={class:"tip"},Mr={class:"field"},Ar=["disabled"],Ir={class:"check"},Rr=["disabled"],Pr={key:0,class:"field"},Tr={class:"seg",role:"group","aria-label":"楼层"},$r=["disabled"],Cr=["disabled","onClick"],Vr={class:"actions actions--stack"},Nr={class:"actions__row"},zr=["disabled"],Ur=["disabled"],Wr=["disabled"],Dr={class:"actions__row"},Zr=["disabled"],O="widget-indoorFloor-",Or=Object.assign({name:"indoorFloor"},{__name:"index",setup(Hr){const _=[{id:"admin",short:"Admin",label:"Esri Admin Building",url:"https://tiles.arcgis.com/tiles/V6ZHFr6zdgNZuVG0/arcgis/rest/services/Esri_Admin_Building/SceneServer",floors:[0,1,2,3,4,5,6],note:"经典公开样例，楼层字段齐全；结构柱常整根标在同一层。"},{id:"bldge",short:"Building E",label:"Esri Building E",url:"https://tiles.arcgis.com/tiles/V6ZHFr6zdgNZuVG0/arcgis/rest/services/Bldg_E_Color_UC2020_demo/SceneServer",floors:[0,1,2,3,4,5],note:"官方 BuildingExplorer 演示建筑，室内更完整；同样存在跨层构件单层标注。"},{id:"admin-demo",short:"Admin 新版",label:"Admin Public Demo",url:"https://tiles.arcgis.com/tiles/V6ZHFr6zdgNZuVG0/arcgis/rest/services/BSL__4326__US_Redlands__EsriAdminBldg_PublicDemo/SceneServer",floors:[0,1,2,3,4,5,6],note:"较新的 Admin 公开版（官方 Slice 示例）；楼层精度与旧版相近。"}];let s=null,i=null,p=null,k=null,M=null;const N=a("bldge"),b=br(()=>_.find(r=>r.id===N.value)||_[0]),E=a(b.value.url),h=a(!1),d=a(!1),x=a(!1),c=a(!1),A=a(!1),S=a(!1),I=a(!0),v=a(null),g=a([...b.value.floors]),z=a(""),H=a("info");function o(r,e="info"){z.value=r,H.value=e}function U(r){return r===0?"B1/0":`${r}F`}function rr(r){const e=_.find(l=>l.id===r);e&&(N.value=r,E.value=e.url,g.value=[...e.floors],o(`已选样例：${e.label}，请重新加载 BIM`))}function R(){var e,l;if(!(i!=null&&i.layers))return;(((l=(e=i.layers.filter(n=>String(n.id||"").startsWith(O)))==null?void 0:e.toArray)==null?void 0:l.call(e))||[]).forEach(n=>i.remove(n))}function w(){if(!k){S.value=!1;return}k=Br(s,k),S.value=!1}function P(){var r,e,l;return p||i!=null&&i.layers&&((l=(e=(r=i.layers.filter(n=>String(n.id||"").startsWith(O)))==null?void 0:r.toArray)==null?void 0:e.call(r))==null?void 0:l[0])||null}function G(r){var l;(typeof((l=r==null?void 0:r.allSublayers)==null?void 0:l.toArray)=="function"?r.allSublayers.toArray():[...(r==null?void 0:r.allSublayers)||[]]).forEach(n=>{const u=String((n==null?void 0:n.modelName)||"");u==="Overview"&&(n.visible=!1),u==="FullModel"&&(n.visible=!0)})}function W(r){var l;(typeof((l=r==null?void 0:r.allSublayers)==null?void 0:l.toArray)=="function"?r.allSublayers.toArray():[...(r==null?void 0:r.allSublayers)||[]]).forEach(n=>{const u=String((n==null?void 0:n.modelName)||""),T=String((n==null?void 0:n.discipline)||"");(u==="Structural"||T==="Structural")&&(n.visible=!I.value)})}function er(){const r=P();r&&(W(r),o(I.value?"已隐藏结构专业":"已显示结构专业","ok"))}async function nr(){if(M)return M;const[r]=await Z(["esri/layers/support/BuildingFilter"]);return M=r,M}function lr(r){return(r==null?void 0:r.fieldName)||(r==null?void 0:r.name)||(r==null?void 0:r.modelName)||""}function Y(r){try{const e=(r==null?void 0:r.attributeStatistics)||(r==null?void 0:r.statistics),n=(Array.isArray(e)?e:(e==null?void 0:e.summary)||[]).find(y=>{const $=String(lr(y));return $==="BldgLevel"||$==="bldgLevel"}),u=n==null?void 0:n.mostFrequentValues;if(!Array.isArray(u)||!u.length)return null;const T=[...new Set(u.map(y=>Number(y)).filter(y=>Number.isFinite(y)))].sort((y,$)=>y-$);return T.length?T:null}catch{return null}}async function tr(r){const e=Y(r);if(e!=null&&e.length){g.value=e;return}await new Promise(n=>setTimeout(n,800));const l=Y(r);g.value=l!=null&&l.length?l:[...b.value.floors]}function or(r){return`(BldgLevel = ${r}) OR (BaseLevel <= ${r} AND TopLevel >= ${r})`}function ir(r){return`(BldgLevel < ${r}) OR (TopLevel < ${r})`}async function D(r){const e=P();if(!e){f.warning("请先加载 BIM");return}A.value=!0,v.value=r;try{const l=await nr();if(r==null){e.activeFilterId=null,o("已显示全部楼层","ok");return}const n=new l({filterBlocks:[{filterExpression:or(r),filterMode:{type:"solid"}},{filterExpression:ir(r),filterMode:{type:"wire-frame",edges:{type:"solid",color:[50,50,50,.55]}}}]});e.filters=[n],e.activeFilterId=n.id,o(`已切换到 ${U(r)}`,"ok")}catch(l){console.error("[indoorFloor] setFloor",l),o(`楼层切换失败：${(l==null?void 0:l.message)||l}`,"error"),f.error("楼层过滤失败")}finally{A.value=!1}}async function ar(){const r=P();if(!r){f.warning("请先加载 BIM");return}x.value=!0;try{const e=await Q(s,r);o(e?v.value==null?"已定位到建筑，可在上方切换楼层":`已定位到建筑（当前 ${U(v.value)}）`:"未获取到图层范围",e?"ok":"error")}finally{x.value=!1}}async function sr(){if(!i||!s){f.warning("地图尚未就绪");return}const r=E.value;if(!r){f.warning("请输入服务 URL");return}d.value=!0,o("正在加载 BIM…"),w(),R(),p=null,c.value=!1,v.value=null;try{const[e]=await Z(["esri/layers/BuildingSceneLayer"]),l=C(new e({url:r,id:`${O}building`,title:b.value.label||"室内楼层 BIM"}));p=l,i.add(l),await s.when(),await l.when(),G(l),W(l),await tr(l),await Q(s,l),c.value=!0;const n=g.value[Math.floor(g.value.length/2)];n!=null?await D(n):o("BIM 已加载，可切换楼层","ok")}catch(e){console.error("[indoorFloor]",e),R(),p=null,c.value=!1,o(`加载失败：${(e==null?void 0:e.message)||e}`,"error"),f.error("BIM 图层加载失败")}finally{d.value=!1}}async function ur(){if(!s){f.warning("地图尚未就绪");return}const r=P();if(!r){f.warning("请先加载 BIM");return}w();try{const[e]=await Z(["esri/widgets/BuildingExplorer"]);G(r),W(r);const l=C(new e({view:s,layers:[r],visibleElements:{levels:!1,phases:!0,disciplines:!0}}));k=l,s.ui.add(l,"top-right"),S.value=!0,o("已打开专业浏览（右上角）；楼层请继续用左侧面板切换","ok")}catch(e){console.error("[indoorFloor] BuildingExplorer",e),w(),o(`打开失败：${(e==null?void 0:e.message)||e}`,"error"),f.error("BuildingExplorer 初始化失败")}}function dr(){w(),o(c.value?"已关闭专业浏览；楼层过滤仍有效":"已关闭专业浏览")}function cr(){S.value?dr():ur()}function fr(){w(),R(),p=null,c.value=!1,v.value=null,g.value=[...b.value.floors],o("已清除 BIM 与浏览控件")}return vr(async()=>{try{const r=await wr();s=C(r.view),i=C(r.map),h.value=!0,o("地图就绪：建议先用 Building E，加载后切换楼层")}catch(r){console.error("[indoorFloor]",r),o((r==null?void 0:r.message)||"地图未就绪","error")}}),gr(()=>{w(),R(),p=null,s=null,i=null}),(r,e)=>{const l=hr("WidgetShell");return B(),yr(l,{title:"室内楼层",position:"left-top","max-width":420,source:mr(Er)},{footer:j(()=>[t("div",Vr,[t("div",Nr,[t("button",{type:"button",class:"theme-btn theme-btn--ghost",disabled:!c.value||d.value||x.value,onClick:fr}," 清除 ",8,zr),t("button",{type:"button",class:"theme-btn theme-btn--ghost",disabled:!c.value||d.value||x.value,onClick:ar},m(x.value?"定位中…":"定位"),9,Ur),t("button",{type:"button",class:"theme-btn theme-btn--primary",disabled:d.value||x.value||!E.value||!h.value,onClick:sr},m(d.value?"加载中…":"加载 BIM"),9,Wr)]),t("div",Dr,[t("button",{type:"button",class:L(["theme-btn",S.value?"theme-btn--primary":"theme-btn--ghost"]),disabled:!h.value||!c.value||d.value,onClick:cr},m(S.value?"关闭专业浏览":"打开专业浏览"),11,Zr)])])]),default:j(()=>[e[8]||(e[8]=t("p",{class:"hint"},[V(" 公开 BIM 样例有限；竖向结构（柱/框架）在 Revit 导出时经常只标一个 "),t("code",null,"BldgLevel"),V("，并非过滤逻辑错误。可切换样例或勾选「浏览时隐藏结构专业」减轻干扰。 ")],-1)),t("div",Fr,[e[3]||(e[3]=t("span",null,"样例模型",-1)),t("div",Lr,[(B(),F(X,null,K(_,n=>t("button",{key:n.id,type:"button",class:L(["seg-btn",{active:N.value===n.id}]),disabled:d.value,onClick:u=>rr(n.id)},m(n.short),11,_r)),64))]),t("p",kr,m(b.value.note),1)]),t("label",Mr,[e[4]||(e[4]=t("span",null,"BIM 服务 URL",-1)),q(t("input",{"onUpdate:modelValue":e[0]||(e[0]=n=>E.value=n),type:"text",spellcheck:"false",disabled:d.value},null,8,Ar),[[xr,E.value,void 0,{trim:!0}]])]),t("label",Ir,[q(t("input",{"onUpdate:modelValue":e[1]||(e[1]=n=>I.value=n),type:"checkbox",disabled:!h.value,onChange:er},null,40,Rr),[[Sr,I.value]]),e[5]||(e[5]=t("span",null,"浏览时隐藏结构专业（柱 / 框架等）",-1))]),c.value?(B(),F("div",Pr,[e[6]||(e[6]=t("span",null,"楼层",-1)),t("div",Tr,[t("button",{type:"button",class:L(["seg-btn",{active:v.value===null}]),disabled:!h.value||A.value,onClick:e[2]||(e[2]=n=>D(null))}," 全部 ",10,$r),(B(!0),F(X,null,K(g.value,n=>(B(),F("button",{key:n,type:"button",class:L(["seg-btn",{active:v.value===n}]),disabled:!h.value||A.value,onClick:u=>D(n)},m(U(n)),11,Cr))),128))]),e[7]||(e[7]=t("p",{class:"tip"},[V(" 过滤规则：当前层实体；有跨层属性时用 "),t("code",null,"BaseLevel ≤ N ≤ TopLevel"),V("；下层线框，上层隐藏。 ")],-1))])):J("",!0),z.value?(B(),F("p",{key:1,class:L(["status",H.value])},m(z.value),3)):J("",!0)]),_:1},8,["source"])}}}),Kr=pr(Or,[["__scopeId","data-v-e6281125"]]);export{Kr as default};
