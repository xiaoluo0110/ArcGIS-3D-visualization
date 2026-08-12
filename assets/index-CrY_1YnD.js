import{_ as he,o as Se,m as P,a as ke,c as we,w as le,u as Me,r as m,b as _e,d as i,e as l,f as G,g as d,F as M,h as F,n as oe,t as v,j as T,L as N,W as Oe,i as te,k as j,E as se,l as Le}from"./index-BkBnj0TF.js";import{w as Fe}from"./waitForMapView-tLU6yz8E.js";const Ie=`<!--\r
 * @Author: luobr\r
 * @Date: 2026-08-12\r
 * @Description: 专题渲染 — UniqueValue / ClassBreaks / visualVariables（可选属性字段）\r
-->\r
<template>\r
  <WidgetShell title="专题渲染" position="left-top" :max-width="420" :source="source">\r
    <p class="hint">\r
      同一套兴趣点样例，切换 <code>UniqueValueRenderer</code>、<code>ClassBreaksRenderer</code> 与\r
      <code>visualVariables</code>；下方可选择用于渲染的属性字段。\r
    </p>\r
\r
    <div class="field">\r
      <span>渲染方式</span>\r
      <div class="seg" role="group" aria-label="渲染方式">\r
        <button\r
          v-for="opt in renderModes"\r
          :key="opt.value"\r
          type="button"\r
          class="seg-btn"\r
          :class="{ active: renderMode === opt.value }"\r
          :disabled="!mapReady || !loaded || applying"\r
          @click="setRenderMode(opt.value)"\r
        >\r
          {{ opt.label }}\r
        </button>\r
      </div>\r
    </div>\r
\r
    <label v-if="renderMode === 'unique'" class="field">\r
      <span>分类字段</span>\r
      <select v-model="uniqueField" :disabled="!mapReady || !loaded || applying" @change="reapply">\r
        <option v-for="f in stringFields" :key="f.name" :value="f.name">{{ f.alias }}</option>\r
      </select>\r
    </label>\r
\r
    <label v-else-if="renderMode === 'classBreaks'" class="field">\r
      <span>数值字段</span>\r
      <select v-model="numericField" :disabled="!mapReady || !loaded || applying" @change="reapply">\r
        <option v-for="f in numberFields" :key="f.name" :value="f.name">{{ f.alias }}</option>\r
      </select>\r
    </label>\r
\r
    <template v-else>\r
      <label class="field">\r
        <span>大小字段</span>\r
        <select v-model="sizeField" :disabled="!mapReady || !loaded || applying" @change="reapply">\r
          <option v-for="f in numberFields" :key="f.name" :value="f.name">{{ f.alias }}</option>\r
        </select>\r
      </label>\r
      <label class="field">\r
        <span>颜色字段</span>\r
        <select v-model="colorField" :disabled="!mapReady || !loaded || applying" @change="reapply">\r
          <option v-for="f in numberFields" :key="f.name" :value="f.name">{{ f.alias }}</option>\r
        </select>\r
      </label>\r
    </template>\r
\r
    <div v-if="loaded" class="legend">\r
      <div class="legend__title">图例 · {{ legendTitle }}</div>\r
      <ul class="legend__list">\r
        <li v-for="item in legendItems" :key="item.key" class="legend__item">\r
          <span class="swatch" :style="item.style"></span>\r
          <span>{{ item.label }}</span>\r
        </li>\r
      </ul>\r
    </div>\r
\r
    <p v-if="statusText" class="status" :class="statusType">{{ statusText }}</p>\r
\r
    <template #footer>\r
      <div class="actions">\r
        <button\r
          type="button"\r
          class="theme-btn theme-btn--ghost"\r
          :disabled="!mapReady || (!loaded && !loading)"\r
          @click="clearAll"\r
        >\r
          清除\r
        </button>\r
        <button\r
          type="button"\r
          class="theme-btn theme-btn--primary"\r
          :disabled="!mapReady || loading || loaded"\r
          @click="loadSample"\r
        >\r
          {{ loading ? '加载中…' : '加载样例' }}\r
        </button>\r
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
import source from './index.vue?raw'\r
\r
defineOptions({ name: 'themeRenderer' })\r
\r
const LAYER_ID_PREFIX = 'widget-themeRenderer-'\r
const CATEGORIES = ['景区', '学校', '医院', '商场', '交通', '公园']\r
const REGIONS = ['东城', '西城', '南城', '北城']\r
const CATEGORY_COLORS = [\r
  [64, 158, 255],\r
  [103, 194, 58],\r
  [245, 108, 108],\r
  [230, 162, 60],\r
  [144, 147, 153],\r
  [155, 89, 182],\r
]\r
const REGION_COLORS = [\r
  [64, 158, 255],\r
  [103, 194, 58],\r
  [230, 162, 60],\r
  [245, 108, 108],\r
]\r
const BREAK_COLORS = [\r
  [198, 219, 239],\r
  [158, 202, 225],\r
  [107, 174, 214],\r
  [49, 130, 189],\r
  [8, 81, 156],\r
]\r
\r
const stringFields = [\r
  { name: 'category', alias: '类别 (category)' },\r
  { name: 'region', alias: '区域 (region)' },\r
]\r
const numberFields = [\r
  { name: 'score', alias: '评分 (score)', min: 0, max: 100 },\r
  { name: 'visitors', alias: '客流 (visitors)', min: 100, max: 5000 },\r
]\r
\r
const renderModes = [\r
  { value: 'unique', label: '唯一值' },\r
  { value: 'classBreaks', label: '分级色' },\r
  { value: 'visual', label: '视觉变量' },\r
]\r
\r
let view = null\r
let map = null\r
let featureLayer = null\r
let modules = null\r
\r
const mapReady = ref(false)\r
const loading = ref(false)\r
const loaded = ref(false)\r
const applying = ref(false)\r
const renderMode = ref('unique')\r
const uniqueField = ref('category')\r
const numericField = ref('score')\r
const sizeField = ref('visitors')\r
const colorField = ref('score')\r
const statusText = ref('')\r
const statusType = ref('info')\r
\r
const currentModeLabel = computed(\r
  () => renderModes.find((item) => item.value === renderMode.value)?.label || ''\r
)\r
\r
const fieldAlias = (name) =>\r
  [...stringFields, ...numberFields].find((f) => f.name === name)?.alias || name\r
\r
const legendTitle = computed(() => {\r
  if (renderMode.value === 'unique') return \`\${currentModeLabel.value} · \${fieldAlias(uniqueField.value)}\`\r
  if (renderMode.value === 'classBreaks')\r
    return \`\${currentModeLabel.value} · \${fieldAlias(numericField.value)}\`\r
  return \`\${currentModeLabel.value} · 大小:\${fieldAlias(sizeField.value)} / 颜色:\${fieldAlias(colorField.value)}\`\r
})\r
\r
const legendItems = computed(() => {\r
  if (renderMode.value === 'unique') {\r
    const values = uniqueField.value === 'region' ? REGIONS : CATEGORIES\r
    const colors = uniqueField.value === 'region' ? REGION_COLORS : CATEGORY_COLORS\r
    return values.map((val, idx) => ({\r
      key: \`u-\${val}\`,\r
      label: val,\r
      style: { background: rgb(colors[idx % colors.length]) },\r
    }))\r
  }\r
  if (renderMode.value === 'classBreaks') {\r
    return getBreakDefs(numericField.value).map((item, idx) => ({\r
      key: \`c-\${idx}\`,\r
      label: item.label,\r
      style: { background: rgb(item.color) },\r
    }))\r
  }\r
  return [\r
    {\r
      key: 'v-size',\r
      label: \`\${fieldAlias(sizeField.value)}：值越大点越大\`,\r
      style: {\r
        background: 'radial-gradient(circle, #409eff 0%, #409eff 40%, transparent 42%)',\r
        backgroundSize: '100% 100%',\r
      },\r
    },\r
    {\r
      key: 'v-color-low',\r
      label: \`\${fieldAlias(colorField.value)}：低 → 冷色\`,\r
      style: { background: rgb([49, 130, 189]) },\r
    },\r
    {\r
      key: 'v-color-high',\r
      label: \`\${fieldAlias(colorField.value)}：高 → 暖色\`,\r
      style: { background: rgb([215, 48, 39]) },\r
    },\r
  ]\r
})\r
\r
function setStatus(text, type = 'info') {\r
  statusText.value = text\r
  statusType.value = type\r
}\r
\r
function rgb(arr) {\r
  const [r, g, b, a = 1] = arr\r
  return \`rgba(\${r}, \${g}, \${b}, \${a})\`\r
}\r
\r
function getNumberMeta(name) {\r
  return numberFields.find((f) => f.name === name) || numberFields[0]\r
}\r
\r
function getBreakDefs(fieldName) {\r
  const meta = getNumberMeta(fieldName)\r
  if (fieldName === 'visitors') {\r
    return [\r
      { min: 0, max: 1000, color: BREAK_COLORS[0], label: '< 1000' },\r
      { min: 1000, max: 2000, color: BREAK_COLORS[1], label: '1000 – 2000' },\r
      { min: 2000, max: 3000, color: BREAK_COLORS[2], label: '2000 – 3000' },\r
      { min: 3000, max: 4000, color: BREAK_COLORS[3], label: '3000 – 4000' },\r
      { min: 4000, max: meta.max + 1, color: BREAK_COLORS[4], label: '≥ 4000' },\r
    ]\r
  }\r
  return [\r
    { min: 0, max: 50, color: BREAK_COLORS[0], label: '< 50' },\r
    { min: 50, max: 60, color: BREAK_COLORS[1], label: '50 – 60' },\r
    { min: 60, max: 70, color: BREAK_COLORS[2], label: '60 – 70' },\r
    { min: 70, max: 80, color: BREAK_COLORS[3], label: '70 – 80' },\r
    { min: 80, max: meta.max + 1, color: BREAK_COLORS[4], label: '≥ 80' },\r
  ]\r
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
async function loadModulesOnce() {\r
  if (modules) return modules\r
  const loadedMods = await loadModules([\r
    'esri/layers/FeatureLayer',\r
    'esri/Graphic',\r
    'esri/geometry/Point',\r
    'esri/renderers/UniqueValueRenderer',\r
    'esri/renderers/ClassBreaksRenderer',\r
    'esri/renderers/SimpleRenderer',\r
    'esri/symbols/PointSymbol3D',\r
    'esri/symbols/IconSymbol3DLayer',\r
  ])\r
  modules = {\r
    FeatureLayer: loadedMods[0],\r
    Graphic: loadedMods[1],\r
    Point: loadedMods[2],\r
    UniqueValueRenderer: loadedMods[3],\r
    ClassBreaksRenderer: loadedMods[4],\r
    SimpleRenderer: loadedMods[5],\r
    PointSymbol3D: loadedMods[6],\r
    IconSymbol3DLayer: loadedMods[7],\r
  }\r
  return modules\r
}\r
\r
function iconSymbol(PointSymbol3D, IconSymbol3DLayer, color, size = 10) {\r
  return new PointSymbol3D({\r
    symbolLayers: [\r
      new IconSymbol3DLayer({\r
        resource: { primitive: 'circle' },\r
        material: { color },\r
        size,\r
      }),\r
    ],\r
  })\r
}\r
\r
function buildGraphics(Graphic, Point) {\r
  const center = view?.center\r
  let lon = 116.397\r
  let lat = 39.908\r
  if (center) {\r
    try {\r
      const c = center.clone?.().toJSON?.() || center\r
      if (Number.isFinite(c.x) && Math.abs(c.x) <= 180) {\r
        lon = c.x\r
        lat = c.y\r
      } else if (Number.isFinite(center.longitude)) {\r
        lon = center.longitude\r
        lat = center.latitude\r
      }\r
    } catch {\r
      /* default */\r
    }\r
  }\r
\r
  const list = []\r
  for (let i = 0; i < 60; i += 1) {\r
    const category = CATEGORIES[i % CATEGORIES.length]\r
    const region = REGIONS[i % REGIONS.length]\r
    const score = Math.round(35 + Math.random() * 65)\r
    const visitors = Math.round(80 + Math.random() * 4920)\r
    list.push(\r
      new Graphic({\r
        geometry: new Point({\r
          longitude: lon + (Math.random() - 0.5) * 0.09,\r
          latitude: lat + (Math.random() - 0.5) * 0.07,\r
          spatialReference: { wkid: 4326 },\r
        }),\r
        attributes: {\r
          ObjectID: i + 1,\r
          name: \`\${category}-\${String(i + 1).padStart(2, '0')}\`,\r
          category,\r
          region,\r
          score,\r
          visitors,\r
        },\r
      })\r
    )\r
  }\r
  return list\r
}\r
\r
function createUniqueRenderer(UniqueValueRenderer, PointSymbol3D, IconSymbol3DLayer) {\r
  const field = uniqueField.value\r
  const values = field === 'region' ? REGIONS : CATEGORIES\r
  const colors = field === 'region' ? REGION_COLORS : CATEGORY_COLORS\r
  return new UniqueValueRenderer({\r
    field,\r
    defaultSymbol: iconSymbol(PointSymbol3D, IconSymbol3DLayer, [160, 160, 160], 9),\r
    uniqueValueInfos: values.map((val, idx) => ({\r
      value: val,\r
      label: val,\r
      symbol: iconSymbol(PointSymbol3D, IconSymbol3DLayer, colors[idx % colors.length], 10),\r
    })),\r
  })\r
}\r
\r
function createClassBreaksRenderer(ClassBreaksRenderer, PointSymbol3D, IconSymbol3DLayer) {\r
  const field = numericField.value\r
  const breaks = getBreakDefs(field)\r
  return new ClassBreaksRenderer({\r
    field,\r
    defaultSymbol: iconSymbol(PointSymbol3D, IconSymbol3DLayer, [200, 200, 200], 8),\r
    classBreakInfos: breaks.map((item) => ({\r
      minValue: item.min,\r
      maxValue: item.max,\r
      label: item.label,\r
      symbol: iconSymbol(PointSymbol3D, IconSymbol3DLayer, item.color, 10),\r
    })),\r
  })\r
}\r
\r
function createVisualRenderer(SimpleRenderer, PointSymbol3D, IconSymbol3DLayer) {\r
  const sizeMeta = getNumberMeta(sizeField.value)\r
  const colorMeta = getNumberMeta(colorField.value)\r
  return new SimpleRenderer({\r
    symbol: iconSymbol(PointSymbol3D, IconSymbol3DLayer, [49, 130, 189], 10),\r
    visualVariables: [\r
      {\r
        type: 'size',\r
        field: sizeField.value,\r
        minDataValue: sizeMeta.min,\r
        maxDataValue: sizeMeta.max,\r
        minSize: 6,\r
        maxSize: 22,\r
      },\r
      {\r
        type: 'color',\r
        field: colorField.value,\r
        stops: [\r
          { value: colorMeta.min, color: [49, 130, 189, 0.9] },\r
          { value: (colorMeta.min + colorMeta.max) / 2, color: [253, 174, 97, 0.95] },\r
          { value: colorMeta.max, color: [215, 48, 39, 0.95] },\r
        ],\r
      },\r
    ],\r
  })\r
}\r
\r
function buildRenderer(mode = renderMode.value) {\r
  const {\r
    UniqueValueRenderer,\r
    ClassBreaksRenderer,\r
    SimpleRenderer,\r
    PointSymbol3D,\r
    IconSymbol3DLayer,\r
  } = modules\r
  if (mode === 'classBreaks') {\r
    return createClassBreaksRenderer(ClassBreaksRenderer, PointSymbol3D, IconSymbol3DLayer)\r
  }\r
  if (mode === 'visual') {\r
    return createVisualRenderer(SimpleRenderer, PointSymbol3D, IconSymbol3DLayer)\r
  }\r
  return createUniqueRenderer(UniqueValueRenderer, PointSymbol3D, IconSymbol3DLayer)\r
}\r
\r
async function applyRenderer(mode = renderMode.value, tip) {\r
  if (!featureLayer || !modules) return\r
  applying.value = true\r
  try {\r
    featureLayer.renderer = markRaw(buildRenderer(mode))\r
    setStatus(tip || \`已按「\${legendTitle.value}」渲染\`, 'ok')\r
  } catch (err) {\r
    console.error('[themeRenderer] renderer', err)\r
    setStatus(\`渲染失败：\${err?.message || err}\`, 'error')\r
  } finally {\r
    applying.value = false\r
  }\r
}\r
\r
async function setRenderMode(mode) {\r
  renderMode.value = mode\r
  await applyRenderer(mode, \`已切换为「\${currentModeLabel.value}」\`)\r
}\r
\r
async function reapply() {\r
  await applyRenderer(renderMode.value)\r
}\r
\r
async function loadSample() {\r
  if (!map || !view) {\r
    ElMessage.warning('地图尚未就绪')\r
    return\r
  }\r
\r
  loading.value = true\r
  setStatus('正在生成样例点…')\r
  clearAll(false)\r
\r
  try {\r
    const { FeatureLayer, Graphic, Point } = await loadModulesOnce()\r
    const graphics = buildGraphics(Graphic, Point)\r
    const layer = markRaw(\r
      new FeatureLayer({\r
        id: \`\${LAYER_ID_PREFIX}sample\`,\r
        title: '专题渲染样例',\r
        source: graphics,\r
        objectIdField: 'ObjectID',\r
        geometryType: 'point',\r
        spatialReference: { wkid: 4326 },\r
        fields: [\r
          { name: 'ObjectID', type: 'oid' },\r
          { name: 'name', type: 'string', alias: '名称' },\r
          { name: 'category', type: 'string', alias: '类别' },\r
          { name: 'region', type: 'string', alias: '区域' },\r
          { name: 'score', type: 'integer', alias: '评分' },\r
          { name: 'visitors', type: 'integer', alias: '客流' },\r
        ],\r
        outFields: ['*'],\r
        popupTemplate: {\r
          title: '{name}',\r
          content: '类别：{category}<br>区域：{region}<br>评分：{score}<br>客流：{visitors}',\r
        },\r
        renderer: buildRenderer(renderMode.value),\r
        labelingInfo: [\r
          {\r
            labelExpressionInfo: { expression: '$feature.name' },\r
            symbol: {\r
              type: 'label-3d',\r
              symbolLayers: [\r
                {\r
                  type: 'text',\r
                  material: { color: [48, 49, 51, 0.92] },\r
                  size: 9,\r
                  halo: { color: [255, 255, 255, 0.9], size: 1 },\r
                },\r
              ],\r
            },\r
          },\r
        ],\r
      })\r
    )\r
    featureLayer = layer\r
    map.add(layer)\r
    await layer.when()\r
    const extent = await layer.queryExtent()\r
    if (extent?.extent && !extent.extent.isEmpty) {\r
      await view.goTo(extent.extent.expand?.(1.5) || extent.extent).catch(() => {})\r
    }\r
    loaded.value = true\r
    setStatus(\`已加载 \${graphics.length} 个点，可切换方式与属性字段\`, 'ok')\r
  } catch (err) {\r
    console.error('[themeRenderer]', err)\r
    clearAll(false)\r
    setStatus(\`加载失败：\${err?.message || err}\`, 'error')\r
    ElMessage.error('专题样例加载失败')\r
  } finally {\r
    loading.value = false\r
  }\r
}\r
\r
function clearAll(showStatus = true) {\r
  removeByPrefix()\r
  featureLayer = null\r
  loaded.value = false\r
  if (showStatus) setStatus('已清除专题图层')\r
}\r
\r
onMounted(async () => {\r
  try {\r
    const ready = await waitForMapView()\r
    view = markRaw(ready.view)\r
    map = markRaw(ready.map)\r
    mapReady.value = true\r
    setStatus('地图就绪，点击「加载样例」后切换渲染方式与字段')\r
  } catch (err) {\r
    console.error('[themeRenderer]', err)\r
    setStatus(err?.message || '地图未就绪', 'error')\r
  }\r
})\r
\r
onBeforeUnmount(() => {\r
  clearAll(false)\r
  view = null\r
  map = null\r
  modules = null\r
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
  select {\r
    height: 34px;\r
    padding: 0 10px;\r
    border-radius: 8px;\r
    border: 1px solid var(--border-color, #d0d7de);\r
    background: var(--bg-panel, #fff);\r
    color: var(--color-text, #303133);\r
    font-size: 12px;\r
    font-weight: 500;\r
    outline: none;\r
\r
    &:focus {\r
      border-color: var(--color-accent, #409eff);\r
    }\r
\r
    &:disabled {\r
      opacity: 0.55;\r
      cursor: not-allowed;\r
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
  min-width: 64px;\r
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
.legend {\r
  margin-bottom: 10px;\r
  padding: 10px;\r
  border-radius: 8px;\r
  border: 1px solid var(--border-color, #d0d7de);\r
  background: color-mix(in srgb, var(--bg-panel, #fff) 92%, #eef2f7);\r
}\r
\r
.legend__title {\r
  margin-bottom: 8px;\r
  font-size: 12px;\r
  font-weight: 700;\r
  color: var(--color-text, #303133);\r
}\r
\r
.legend__list {\r
  margin: 0;\r
  padding: 0;\r
  list-style: none;\r
  display: flex;\r
  flex-direction: column;\r
  gap: 6px;\r
}\r
\r
.legend__item {\r
  display: flex;\r
  align-items: center;\r
  gap: 8px;\r
  font-size: 12px;\r
  font-weight: 500;\r
  color: var(--color-text, #303133);\r
}\r
\r
.swatch {\r
  width: 14px;\r
  height: 14px;\r
  border-radius: 50%;\r
  border: 1px solid rgba(0, 0, 0, 0.12);\r
  flex-shrink: 0;\r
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
.actions {\r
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
`,Ee={class:"field"},Ce={class:"seg",role:"group","aria-label":"渲染方式"},De=["disabled","onClick"],Be={key:0,class:"field"},$e=["disabled"],Ae=["value"],Ve={key:1,class:"field"},ze=["disabled"],qe=["value"],Pe={class:"field"},Ge=["disabled"],Te=["value"],Ne={class:"field"},Ue=["disabled"],Ke=["value"],je={key:3,class:"legend"},Ye={class:"legend__title"},We={class:"legend__list"},Xe={class:"actions"},Je=["disabled"],He=["disabled"],ie="widget-themeRenderer-",Qe=Object.assign({name:"themeRenderer"},{__name:"index",setup(Ze){const D=["景区","学校","医院","商场","交通","公园"],B=["东城","西城","南城","北城"],Y=[[64,158,255],[103,194,58],[245,108,108],[230,162,60],[144,147,153],[155,89,182]],W=[[64,158,255],[103,194,58],[230,162,60],[245,108,108]],p=[[198,219,239],[158,202,225],[107,174,214],[49,130,189],[8,81,156]],X=[{name:"category",alias:"类别 (category)"},{name:"region",alias:"区域 (region)"}],_=[{name:"score",alias:"评分 (score)",min:0,max:100},{name:"visitors",alias:"客流 (visitors)",min:100,max:5e3}],J=[{value:"unique",label:"唯一值"},{value:"classBreaks",label:"分级色"},{value:"visual",label:"视觉变量"}];let R=null,y=null,$=null,h=null;const g=m(!1),I=m(!1),b=m(!1),S=m(!1),s=m("unique"),O=m("category"),E=m("score"),L=m("visitors"),k=m("score"),U=m(""),H=m("info"),A=j(()=>{var r;return((r=J.find(e=>e.value===s.value))==null?void 0:r.label)||""}),w=r=>{var e;return((e=[...X,..._].find(a=>a.name===r))==null?void 0:e.alias)||r},Q=j(()=>s.value==="unique"?`${A.value} · ${w(O.value)}`:s.value==="classBreaks"?`${A.value} · ${w(E.value)}`:`${A.value} · 大小:${w(L.value)} / 颜色:${w(k.value)}`),de=j(()=>{if(s.value==="unique"){const r=O.value==="region"?B:D,e=O.value==="region"?W:Y;return r.map((a,n)=>({key:`u-${a}`,label:a,style:{background:V(e[n%e.length])}}))}return s.value==="classBreaks"?Z(E.value).map((r,e)=>({key:`c-${e}`,label:r.label,style:{background:V(r.color)}})):[{key:"v-size",label:`${w(L.value)}：值越大点越大`,style:{background:"radial-gradient(circle, #409eff 0%, #409eff 40%, transparent 42%)",backgroundSize:"100% 100%"}},{key:"v-color-low",label:`${w(k.value)}：低 → 冷色`,style:{background:V([49,130,189])}},{key:"v-color-high",label:`${w(k.value)}：高 → 暖色`,style:{background:V([215,48,39])}}]});function x(r,e="info"){U.value=r,H.value=e}function V(r){const[e,a,n,o=1]=r;return`rgba(${e}, ${a}, ${n}, ${o})`}function K(r){return _.find(e=>e.name===r)||_[0]}function Z(r){const e=K(r);return r==="visitors"?[{min:0,max:1e3,color:p[0],label:"< 1000"},{min:1e3,max:2e3,color:p[1],label:"1000 – 2000"},{min:2e3,max:3e3,color:p[2],label:"2000 – 3000"},{min:3e3,max:4e3,color:p[3],label:"3000 – 4000"},{min:4e3,max:e.max+1,color:p[4],label:"≥ 4000"}]:[{min:0,max:50,color:p[0],label:"< 50"},{min:50,max:60,color:p[1],label:"50 – 60"},{min:60,max:70,color:p[2],label:"60 – 70"},{min:70,max:80,color:p[3],label:"70 – 80"},{min:80,max:e.max+1,color:p[4],label:"≥ 80"}]}function ue(){var e,a;if(!(y!=null&&y.layers))return;(((a=(e=y.layers.filter(n=>String(n.id||"").startsWith(ie)))==null?void 0:e.toArray)==null?void 0:a.call(e))||[]).forEach(n=>y.remove(n))}async function ce(){if(h)return h;const r=await Le(["esri/layers/FeatureLayer","esri/Graphic","esri/geometry/Point","esri/renderers/UniqueValueRenderer","esri/renderers/ClassBreaksRenderer","esri/renderers/SimpleRenderer","esri/symbols/PointSymbol3D","esri/symbols/IconSymbol3DLayer"]);return h={FeatureLayer:r[0],Graphic:r[1],Point:r[2],UniqueValueRenderer:r[3],ClassBreaksRenderer:r[4],SimpleRenderer:r[5],PointSymbol3D:r[6],IconSymbol3DLayer:r[7]},h}function C(r,e,a,n=10){return new r({symbolLayers:[new e({resource:{primitive:"circle"},material:{color:a},size:n})]})}function me(r,e){var f,u,ne;const a=R==null?void 0:R.center;let n=116.397,o=39.908;if(a)try{const c=((ne=(f=a.clone)==null?void 0:(u=f.call(a)).toJSON)==null?void 0:ne.call(u))||a;Number.isFinite(c.x)&&Math.abs(c.x)<=180?(n=c.x,o=c.y):Number.isFinite(a.longitude)&&(n=a.longitude,o=a.latitude)}catch{}const t=[];for(let c=0;c<60;c+=1){const ae=D[c%D.length],ge=B[c%B.length],xe=Math.round(35+Math.random()*65),Re=Math.round(80+Math.random()*4920);t.push(new r({geometry:new e({longitude:n+(Math.random()-.5)*.09,latitude:o+(Math.random()-.5)*.07,spatialReference:{wkid:4326}}),attributes:{ObjectID:c+1,name:`${ae}-${String(c+1).padStart(2,"0")}`,category:ae,region:ge,score:xe,visitors:Re}}))}return t}function pe(r,e,a){const n=O.value,o=n==="region"?B:D,t=n==="region"?W:Y;return new r({field:n,defaultSymbol:C(e,a,[160,160,160],9),uniqueValueInfos:o.map((f,u)=>({value:f,label:f,symbol:C(e,a,t[u%t.length],10)}))})}function be(r,e,a){const n=E.value,o=Z(n);return new r({field:n,defaultSymbol:C(e,a,[200,200,200],8),classBreakInfos:o.map(t=>({minValue:t.min,maxValue:t.max,label:t.label,symbol:C(e,a,t.color,10)}))})}function fe(r,e,a){const n=K(L.value),o=K(k.value);return new r({symbol:C(e,a,[49,130,189],10),visualVariables:[{type:"size",field:L.value,minDataValue:n.min,maxDataValue:n.max,minSize:6,maxSize:22},{type:"color",field:k.value,stops:[{value:o.min,color:[49,130,189,.9]},{value:(o.min+o.max)/2,color:[253,174,97,.95]},{value:o.max,color:[215,48,39,.95]}]}]})}function ee(r=s.value){const{UniqueValueRenderer:e,ClassBreaksRenderer:a,SimpleRenderer:n,PointSymbol3D:o,IconSymbol3DLayer:t}=h;return r==="classBreaks"?be(a,o,t):r==="visual"?fe(n,o,t):pe(e,o,t)}async function re(r=s.value,e){if(!(!$||!h)){S.value=!0;try{$.renderer=P(ee(r)),x(e||`已按「${Q.value}」渲染`,"ok")}catch(a){console.error("[themeRenderer] renderer",a),x(`渲染失败：${(a==null?void 0:a.message)||a}`,"error")}finally{S.value=!1}}}async function ye(r){s.value=r,await re(r,`已切换为「${A.value}」`)}async function z(){await re(s.value)}async function ve(){var r,e;if(!y||!R){se.warning("地图尚未就绪");return}I.value=!0,x("正在生成样例点…"),q(!1);try{const{FeatureLayer:a,Graphic:n,Point:o}=await ce(),t=me(n,o),f=P(new a({id:`${ie}sample`,title:"专题渲染样例",source:t,objectIdField:"ObjectID",geometryType:"point",spatialReference:{wkid:4326},fields:[{name:"ObjectID",type:"oid"},{name:"name",type:"string",alias:"名称"},{name:"category",type:"string",alias:"类别"},{name:"region",type:"string",alias:"区域"},{name:"score",type:"integer",alias:"评分"},{name:"visitors",type:"integer",alias:"客流"}],outFields:["*"],popupTemplate:{title:"{name}",content:"类别：{category}<br>区域：{region}<br>评分：{score}<br>客流：{visitors}"},renderer:ee(s.value),labelingInfo:[{labelExpressionInfo:{expression:"$feature.name"},symbol:{type:"label-3d",symbolLayers:[{type:"text",material:{color:[48,49,51,.92]},size:9,halo:{color:[255,255,255,.9],size:1}}]}}]}));$=f,y.add(f),await f.when();const u=await f.queryExtent();u!=null&&u.extent&&!u.extent.isEmpty&&await R.goTo(((e=(r=u.extent).expand)==null?void 0:e.call(r,1.5))||u.extent).catch(()=>{}),b.value=!0,x(`已加载 ${t.length} 个点，可切换方式与属性字段`,"ok")}catch(a){console.error("[themeRenderer]",a),q(!1),x(`加载失败：${(a==null?void 0:a.message)||a}`,"error"),se.error("专题样例加载失败")}finally{I.value=!1}}function q(r=!0){ue(),$=null,b.value=!1,r&&x("已清除专题图层")}return Se(async()=>{try{const r=await Fe();R=P(r.view),y=P(r.map),g.value=!0,x("地图就绪，点击「加载样例」后切换渲染方式与字段")}catch(r){console.error("[themeRenderer]",r),x((r==null?void 0:r.message)||"地图未就绪","error")}}),ke(()=>{q(!1),R=null,y=null,h=null}),(r,e)=>{const a=_e("WidgetShell");return i(),we(a,{title:"专题渲染",position:"left-top","max-width":420,source:Me(Ie)},{footer:le(()=>[l("div",Xe,[l("button",{type:"button",class:"theme-btn theme-btn--ghost",disabled:!g.value||!b.value&&!I.value,onClick:q}," 清除 ",8,Je),l("button",{type:"button",class:"theme-btn theme-btn--primary",disabled:!g.value||I.value||b.value,onClick:ve},v(I.value?"加载中…":"加载样例"),9,He)])]),default:le(()=>[e[9]||(e[9]=l("p",{class:"hint"},[G(" 同一套兴趣点样例，切换 "),l("code",null,"UniqueValueRenderer"),G("、"),l("code",null,"ClassBreaksRenderer"),G(" 与 "),l("code",null,"visualVariables"),G("；下方可选择用于渲染的属性字段。 ")],-1)),l("div",Ee,[e[4]||(e[4]=l("span",null,"渲染方式",-1)),l("div",Ce,[(i(),d(M,null,F(J,n=>l("button",{key:n.value,type:"button",class:oe(["seg-btn",{active:s.value===n.value}]),disabled:!g.value||!b.value||S.value,onClick:o=>ye(n.value)},v(n.label),11,De)),64))])]),s.value==="unique"?(i(),d("label",Be,[e[5]||(e[5]=l("span",null,"分类字段",-1)),T(l("select",{"onUpdate:modelValue":e[0]||(e[0]=n=>O.value=n),disabled:!g.value||!b.value||S.value,onChange:z},[(i(),d(M,null,F(X,n=>l("option",{key:n.name,value:n.name},v(n.alias),9,Ae)),64))],40,$e),[[N,O.value]])])):s.value==="classBreaks"?(i(),d("label",Ve,[e[6]||(e[6]=l("span",null,"数值字段",-1)),T(l("select",{"onUpdate:modelValue":e[1]||(e[1]=n=>E.value=n),disabled:!g.value||!b.value||S.value,onChange:z},[(i(),d(M,null,F(_,n=>l("option",{key:n.name,value:n.name},v(n.alias),9,qe)),64))],40,ze),[[N,E.value]])])):(i(),d(M,{key:2},[l("label",Pe,[e[7]||(e[7]=l("span",null,"大小字段",-1)),T(l("select",{"onUpdate:modelValue":e[2]||(e[2]=n=>L.value=n),disabled:!g.value||!b.value||S.value,onChange:z},[(i(),d(M,null,F(_,n=>l("option",{key:n.name,value:n.name},v(n.alias),9,Te)),64))],40,Ge),[[N,L.value]])]),l("label",Ne,[e[8]||(e[8]=l("span",null,"颜色字段",-1)),T(l("select",{"onUpdate:modelValue":e[3]||(e[3]=n=>k.value=n),disabled:!g.value||!b.value||S.value,onChange:z},[(i(),d(M,null,F(_,n=>l("option",{key:n.name,value:n.name},v(n.alias),9,Ke)),64))],40,Ue),[[N,k.value]])])],64)),b.value?(i(),d("div",je,[l("div",Ye,"图例 · "+v(Q.value),1),l("ul",We,[(i(!0),d(M,null,F(de.value,n=>(i(),d("li",{key:n.key,class:"legend__item"},[l("span",{class:"swatch",style:Oe(n.style)},null,4),l("span",null,v(n.label),1)]))),128))])])):te("",!0),U.value?(i(),d("p",{key:4,class:oe(["status",H.value])},v(U.value),3)):te("",!0)]),_:1},8,["source"])}}}),nr=he(Qe,[["__scopeId","data-v-0b38184f"]]);export{nr as default};
