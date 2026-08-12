import{_ as ir,o as cr,m as L,a as ur,g as O,p as dr,w as H,u as pr,c as br,n as N,e as o,t as S,i as D,T as hr,F as fr,r as d,b as yr,E as G,d as F,f as W,j as gr,v as mr,l as vr,H as X}from"./index-BkBnj0TF.js";import{w as xr}from"./waitForMapView-tLU6yz8E.js";const wr=`<!--\r
 * @Author: luobr\r
 * @Date: 2026-08-12\r
 * @Description: 属性表 — FeatureTable 表选图 / 图选表联动高亮\r
-->\r
<template>\r
  <WidgetShell title="属性表" position="left-top" :max-width="400" :source="source">\r
    <p class="hint">\r
      加载兴趣点后打开右上角 <code>FeatureTable</code>：点选表格行高亮地图要素；点击地图要素同步选中表格行。\r
    </p>\r
\r
    <div class="field">\r
      <span>样例点数：{{ pointCount }}</span>\r
      <input\r
        v-model.number="pointCount"\r
        type="range"\r
        min="20"\r
        max="80"\r
        step="10"\r
        :disabled="!mapReady || loading || tableOpen"\r
      />\r
    </div>\r
\r
    <p v-if="selectedCount > 0" class="result">当前选中：{{ selectedCount }} 条</p>\r
    <p v-if="statusText" class="status" :class="statusType">{{ statusText }}</p>\r
\r
    <template #footer>\r
      <div class="actions actions--stack">\r
        <div class="actions__row">\r
          <button\r
            type="button"\r
            class="theme-btn theme-btn--ghost"\r
            :disabled="!mapReady || loading || (!tableOpen && !layerLoaded)"\r
            @click="clearAll"\r
          >\r
            清除\r
          </button>\r
          <button\r
            type="button"\r
            class="theme-btn theme-btn--ghost"\r
            :disabled="!mapReady || !tableOpen || selectedCount === 0"\r
            @click="clearSelection"\r
          >\r
            清除选中\r
          </button>\r
        </div>\r
        <div class="actions__row">\r
          <button\r
            type="button"\r
            class="theme-btn theme-btn--primary"\r
            :disabled="!mapReady || loading || tableOpen"\r
            @click="startDemo"\r
          >\r
            {{ loading ? '加载中…' : '打开属性表' }}\r
          </button>\r
        </div>\r
      </div>\r
    </template>\r
  </WidgetShell>\r
\r
  <Teleport to="body">\r
    <div\r
      v-if="tableOpen"\r
      :key="tableMountKey"\r
      class="table-dock"\r
      :class="{ collapsed: tableCollapsed }"\r
    >\r
      <div class="table-dock__bar">\r
        <div class="table-dock__titles">\r
          <strong>属性表 · FeatureTable</strong>\r
          <span class="table-dock__meta">点击行 ↔ 地图高亮</span>\r
        </div>\r
        <div class="table-dock__actions">\r
          <button type="button" class="dock-btn" @click="tableCollapsed = !tableCollapsed">\r
            {{ tableCollapsed ? '展开' : '收起' }}\r
          </button>\r
          <button\r
            type="button"\r
            class="dock-btn"\r
            :disabled="selectedCount === 0"\r
            @click="zoomToSelection"\r
          >\r
            缩放到选中\r
          </button>\r
          <button type="button" class="dock-btn danger" @click="clearAll">关闭</button>\r
        </div>\r
      </div>\r
      <div ref="tableContainer" class="table-dock__body"></div>\r
    </div>\r
  </Teleport>\r
</template>\r
\r
<script setup>\r
import { ref, onMounted, onBeforeUnmount, nextTick, markRaw } from 'vue'\r
import { loadModules } from 'esri-loader'\r
import { ElMessage } from 'element-plus'\r
import { waitForMapView } from '@/sdk/waitForMapView.js'\r
import source from './index.vue?raw'\r
\r
defineOptions({ name: 'featureTable' })\r
\r
const LAYER_ID_PREFIX = 'widget-featureTable-'\r
const CATEGORIES = ['景区', '学校', '医院', '商场', '交通', '公园']\r
\r
let view = null\r
let map = null\r
let featureLayer = null\r
let featureTable = null\r
let clickHandle = null\r
let highlightChangeHandle = null\r
let modules = null\r
\r
const tableContainer = ref(null)\r
const mapReady = ref(false)\r
const loading = ref(false)\r
const layerLoaded = ref(false)\r
const tableOpen = ref(false)\r
const tableCollapsed = ref(false)\r
const tableMountKey = ref(0)\r
const pointCount = ref(40)\r
const selectedCount = ref(0)\r
const statusText = ref('')\r
const statusType = ref('info')\r
\r
function setStatus(text, type = 'info') {\r
  statusText.value = text\r
  statusType.value = type\r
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
function detachClick() {\r
  try {\r
    clickHandle?.remove?.()\r
  } catch {\r
    /* ignore */\r
  }\r
  clickHandle = null\r
}\r
\r
function detachHighlightWatch() {\r
  try {\r
    highlightChangeHandle?.remove?.()\r
  } catch {\r
    /* ignore */\r
  }\r
  highlightChangeHandle = null\r
}\r
\r
function destroyTable() {\r
  detachHighlightWatch()\r
  const widget = featureTable\r
  featureTable = null\r
  selectedCount.value = 0\r
\r
  if (widget) {\r
    try {\r
      widget.highlightIds?.removeAll?.()\r
    } catch {\r
      /* ignore */\r
    }\r
    try {\r
      // destroy 可能拆掉 container；先解除引用，再用 v-if 卸掉整块面板\r
      widget.container = null\r
      widget.destroy?.()\r
    } catch {\r
      /* ignore */\r
    }\r
  }\r
\r
  tableOpen.value = false\r
  tableCollapsed.value = false\r
}\r
\r
async function loadModulesOnce() {\r
  if (modules) return modules\r
  const loaded = await loadModules([\r
    'esri/layers/FeatureLayer',\r
    'esri/Graphic',\r
    'esri/geometry/Point',\r
    'esri/widgets/FeatureTable',\r
  ])\r
  modules = {\r
    FeatureLayer: loaded[0],\r
    Graphic: loaded[1],\r
    Point: loaded[2],\r
    FeatureTable: loaded[3],\r
  }\r
  return modules\r
}\r
\r
function buildSampleGraphics(Graphic, Point, count) {\r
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
      /* keep default Beijing */\r
    }\r
  }\r
\r
  const list = []\r
  for (let i = 0; i < count; i += 1) {\r
    const dx = (Math.random() - 0.5) * 0.08\r
    const dy = (Math.random() - 0.5) * 0.06\r
    const category = CATEGORIES[i % CATEGORIES.length]\r
    list.push(\r
      new Graphic({\r
        geometry: new Point({\r
          longitude: lon + dx,\r
          latitude: lat + dy,\r
          spatialReference: { wkid: 4326 },\r
        }),\r
        attributes: {\r
          ObjectID: i + 1,\r
          name: \`\${category}-\${String(i + 1).padStart(2, '0')}\`,\r
          category,\r
          score: Math.round(40 + Math.random() * 60),\r
          visitors: Math.round(100 + Math.random() * 4900),\r
        },\r
      })\r
    )\r
  }\r
  return list\r
}\r
\r
function createSampleLayer(FeatureLayer, Graphic, Point) {\r
  const graphics = buildSampleGraphics(Graphic, Point, pointCount.value)\r
  return markRaw(\r
    new FeatureLayer({\r
      id: \`\${LAYER_ID_PREFIX}sample\`,\r
      title: '兴趣点样例',\r
      source: graphics,\r
      objectIdField: 'ObjectID',\r
      geometryType: 'point',\r
      spatialReference: { wkid: 4326 },\r
      fields: [\r
        { name: 'ObjectID', type: 'oid' },\r
        { name: 'name', type: 'string', alias: '名称' },\r
        { name: 'category', type: 'string', alias: '类别' },\r
        { name: 'score', type: 'integer', alias: '评分' },\r
        { name: 'visitors', type: 'integer', alias: '客流' },\r
      ],\r
      outFields: ['*'],\r
      popupTemplate: {\r
        title: '{name}',\r
        content: '类别：{category}<br>评分：{score}<br>客流：{visitors}',\r
      },\r
      renderer: {\r
        type: 'unique-value',\r
        field: 'category',\r
        defaultSymbol: {\r
          type: 'point-3d',\r
          symbolLayers: [\r
            {\r
              type: 'icon',\r
              resource: { primitive: 'circle' },\r
              material: { color: [64, 158, 255, 0.95] },\r
              size: 10,\r
            },\r
          ],\r
        },\r
        uniqueValueInfos: CATEGORIES.map((cat, idx) => {\r
          const colors = [\r
            [64, 158, 255],\r
            [103, 194, 58],\r
            [245, 108, 108],\r
            [230, 162, 60],\r
            [144, 147, 153],\r
            [155, 89, 182],\r
          ]\r
          const color = colors[idx % colors.length]\r
          return {\r
            value: cat,\r
            symbol: {\r
              type: 'point-3d',\r
              symbolLayers: [\r
                {\r
                  type: 'icon',\r
                  resource: { primitive: 'circle' },\r
                  material: { color: [...color, 0.95] },\r
                  size: 10,\r
                },\r
              ],\r
            },\r
          }\r
        }),\r
      },\r
      labelingInfo: [\r
        {\r
          labelExpressionInfo: { expression: '$feature.name' },\r
          symbol: {\r
            type: 'label-3d',\r
            symbolLayers: [\r
              {\r
                type: 'text',\r
                material: { color: [48, 49, 51, 0.95] },\r
                size: 10,\r
                halo: { color: [255, 255, 255, 0.9], size: 1 },\r
              },\r
            ],\r
          },\r
        },\r
      ],\r
    })\r
  )\r
}\r
\r
function syncSelectedCount() {\r
  selectedCount.value = featureTable?.highlightIds?.length || 0\r
}\r
\r
function wireMapClick() {\r
  detachClick()\r
  if (!view || !featureLayer || !featureTable) return\r
  clickHandle = view.on('click', async (event) => {\r
    try {\r
      const hit = await view.hitTest(event)\r
      const results = hit?.results || []\r
      const candidate = results.find(\r
        (item) => item.graphic?.layer && item.graphic.layer === featureLayer\r
      )\r
      if (!candidate?.graphic) return\r
      const objectId = candidate.graphic.getObjectId?.() ?? candidate.graphic.attributes?.ObjectID\r
      if (objectId == null) return\r
      if (featureTable.highlightIds.includes(objectId)) {\r
        featureTable.highlightIds.remove(objectId)\r
      } else {\r
        featureTable.highlightIds.add(objectId)\r
      }\r
      syncSelectedCount()\r
    } catch (err) {\r
      console.error('[featureTable] hitTest', err)\r
    }\r
  })\r
}\r
\r
function wireHighlightChange() {\r
  detachHighlightWatch()\r
  if (!featureTable?.highlightIds) return\r
  highlightChangeHandle = featureTable.highlightIds.on('change', () => {\r
    syncSelectedCount()\r
  })\r
}\r
\r
async function zoomToSelection() {\r
  if (!featureLayer || !featureTable || !featureTable.highlightIds?.length) {\r
    ElMessage.warning('请先选中表格或地图要素')\r
    return\r
  }\r
  try {\r
    const objectIds = featureTable.highlightIds.toArray?.() || [...featureTable.highlightIds]\r
    const query = featureLayer.createQuery()\r
    query.objectIds = objectIds\r
    const { features } = await featureLayer.queryFeatures(query)\r
    if (!features?.length) {\r
      setStatus('未查询到选中要素几何', 'error')\r
      return\r
    }\r
    await view.goTo(features.length === 1 ? features[0] : features)\r
    setStatus(\`已缩放到 \${features.length} 个选中要素\`, 'ok')\r
  } catch (err) {\r
    console.error('[featureTable] zoom', err)\r
    setStatus(\`缩放失败：\${err?.message || err}\`, 'error')\r
  }\r
}\r
\r
function clearSelection() {\r
  try {\r
    featureTable?.highlightIds?.removeAll?.()\r
  } catch {\r
    /* ignore */\r
  }\r
  syncSelectedCount()\r
  setStatus('已清除选中', 'ok')\r
}\r
\r
function clearAll() {\r
  detachClick()\r
  destroyTable()\r
  removeByPrefix()\r
  featureLayer = null\r
  layerLoaded.value = false\r
  setStatus('已关闭属性表并清除样例图层')\r
}\r
\r
async function mountFeatureTable(FeatureTable, layer) {\r
  tableMountKey.value += 1\r
  tableOpen.value = true\r
  tableCollapsed.value = false\r
  await nextTick()\r
  await nextTick()\r
  if (!tableContainer.value) {\r
    throw new Error('属性表容器未就绪')\r
  }\r
\r
  const table = markRaw(\r
    new FeatureTable({\r
      view,\r
      layer,\r
      container: tableContainer.value,\r
      highlightEnabled: true,\r
      multiSortEnabled: true,\r
      visibleElements: {\r
        selectionColumn: true,\r
        columnMenus: true,\r
        menu: true,\r
        clearSelection: true,\r
      },\r
    })\r
  )\r
  featureTable = table\r
  wireHighlightChange()\r
  wireMapClick()\r
  syncSelectedCount()\r
}\r
\r
async function startDemo() {\r
  if (!map || !view) {\r
    ElMessage.warning('地图尚未就绪')\r
    return\r
  }\r
\r
  loading.value = true\r
  setStatus('正在创建样例图层与属性表…')\r
  clearAll()\r
\r
  try {\r
    const { FeatureLayer, Graphic, Point, FeatureTable } = await loadModulesOnce()\r
    const layer = createSampleLayer(FeatureLayer, Graphic, Point)\r
    featureLayer = layer\r
    map.add(layer)\r
    await layer.when()\r
    layerLoaded.value = true\r
\r
    const extent = await layer.queryExtent()\r
    if (extent?.extent && !extent.extent.isEmpty) {\r
      await view.goTo(extent.extent.expand?.(1.4) || extent.extent).catch(() => {})\r
    }\r
\r
    await mountFeatureTable(FeatureTable, layer)\r
    setStatus('属性表已打开：点表格行或地图要素可联动高亮', 'ok')\r
  } catch (err) {\r
    console.error('[featureTable]', err)\r
    clearAll()\r
    setStatus(\`打开失败：\${err?.message || err}\`, 'error')\r
    ElMessage.error('属性表初始化失败')\r
  } finally {\r
    loading.value = false\r
  }\r
}\r
\r
onMounted(async () => {\r
  try {\r
    const ready = await waitForMapView()\r
    view = markRaw(ready.view)\r
    map = markRaw(ready.map)\r
    mapReady.value = true\r
    setStatus('地图就绪，点击「打开属性表」')\r
  } catch (err) {\r
    console.error('[featureTable]', err)\r
    setStatus(err?.message || '地图未就绪', 'error')\r
  }\r
})\r
\r
onBeforeUnmount(() => {\r
  clearAll()\r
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
  input[type='range'] {\r
    width: 100%;\r
  }\r
}\r
\r
.result {\r
  margin: 0 0 8px;\r
  font-size: 12px;\r
  font-weight: 600;\r
  color: var(--color-accent-strong, #409eff);\r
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
\r
.table-dock {\r
  position: fixed;\r
  top: calc(60px + 12px);\r
  right: 12px;\r
  z-index: 4001;\r
  display: flex;\r
  flex-direction: column;\r
  width: min(480px, calc(100vw - 48px));\r
  height: min(70vh, calc(100vh - 92px));\r
  border-radius: 12px;\r
  overflow: hidden;\r
  border: 1px solid var(--border-color, #d0d7de);\r
  background: color-mix(in srgb, var(--bg-panel, #fff) 96%, transparent);\r
  box-shadow:\r
    0 8px 24px rgba(0, 0, 0, 0.12),\r
    0 2px 8px rgba(0, 0, 0, 0.06);\r
  backdrop-filter: blur(8px);\r
  animation: table-dock-in 0.2s ease;\r
\r
  &.collapsed {\r
    height: auto;\r
\r
    .table-dock__body {\r
      /* 避免 display:none 导致 Esri 表格再展开时空白 */\r
      height: 0;\r
      min-height: 0;\r
      overflow: hidden;\r
      visibility: hidden;\r
      pointer-events: none;\r
    }\r
  }\r
}\r
\r
@keyframes table-dock-in {\r
  from {\r
    opacity: 0;\r
    transform: translateX(12px);\r
  }\r
  to {\r
    opacity: 1;\r
    transform: translateX(0);\r
  }\r
}\r
\r
.table-dock__bar {\r
  display: flex;\r
  align-items: flex-start;\r
  justify-content: space-between;\r
  gap: 10px;\r
  padding: 10px 12px;\r
  border-bottom: 1px solid var(--border-color, #d0d7de);\r
  background: color-mix(in srgb, var(--bg-panel, #fff) 92%, #eef2f7);\r
}\r
\r
.table-dock__titles {\r
  display: flex;\r
  flex-direction: column;\r
  gap: 2px;\r
  min-width: 0;\r
\r
  strong {\r
    font-size: 13px;\r
    color: var(--color-text, #303133);\r
  }\r
}\r
\r
.table-dock__meta {\r
  font-size: 11px;\r
  color: var(--color-text-secondary, #656d76);\r
}\r
\r
.table-dock__actions {\r
  display: flex;\r
  flex-wrap: wrap;\r
  justify-content: flex-end;\r
  gap: 6px;\r
  flex-shrink: 0;\r
}\r
\r
.dock-btn {\r
  height: 28px;\r
  padding: 0 10px;\r
  border-radius: 999px;\r
  border: 1px solid var(--border-color, #d0d7de);\r
  background: transparent;\r
  color: var(--color-text, #303133);\r
  font-size: 12px;\r
  font-weight: 600;\r
  cursor: pointer;\r
\r
  &:disabled {\r
    opacity: 0.45;\r
    cursor: not-allowed;\r
  }\r
\r
  &.danger {\r
    color: #cf222e;\r
    border-color: color-mix(in srgb, #cf222e 35%, var(--border-color, #d0d7de));\r
  }\r
}\r
\r
.table-dock__body {\r
  flex: 1;\r
  min-height: 0;\r
  background: #fff;\r
}\r
\r
:deep(.esri-feature-table) {\r
  height: 100%;\r
  border: none;\r
}\r
</style>\r
`,kr={class:"field"},_r=["disabled"],Tr={key:0,class:"result"},Ir={class:"actions actions--stack"},Cr={class:"actions__row"},Sr=["disabled"],Fr=["disabled"],Er={class:"actions__row"},Mr=["disabled"],Lr={class:"table-dock__bar"},Or={class:"table-dock__actions"},Rr=["disabled"],Y="widget-featureTable-",jr=Object.assign({name:"featureTable"},{__name:"index",setup(Ar){const R=["景区","学校","医院","商场","交通","公园"];let u=null,h=null,f=null,a=null,y=null,g=null,k=null;const j=d(null),_=d(!1),v=d(!1),A=d(!1),m=d(!1),x=d(!1),P=d(0),E=d(40),w=d(0),z=d(""),$=d("info");function p(r,e="info"){z.value=r,$.value=e}function K(){var e,t;if(!(h!=null&&h.layers))return;(((t=(e=h.layers.filter(n=>String(n.id||"").startsWith(Y)))==null?void 0:e.toArray)==null?void 0:t.call(e))||[]).forEach(n=>h.remove(n))}function q(){var r;try{(r=y==null?void 0:y.remove)==null||r.call(y)}catch{}y=null}function B(){var r;try{(r=g==null?void 0:g.remove)==null||r.call(g)}catch{}g=null}function U(){var e,t,n;B();const r=a;if(a=null,w.value=0,r){try{(t=(e=r.highlightIds)==null?void 0:e.removeAll)==null||t.call(e)}catch{}try{r.container=null,(n=r.destroy)==null||n.call(r)}catch{}}m.value=!1,x.value=!1}async function J(){if(k)return k;const r=await vr(["esri/layers/FeatureLayer","esri/Graphic","esri/geometry/Point","esri/widgets/FeatureTable"]);return k={FeatureLayer:r[0],Graphic:r[1],Point:r[2],FeatureTable:r[3]},k}function Q(r,e,t){var c,I,C;const n=u==null?void 0:u.center;let s=116.397,i=39.908;if(n)try{const b=((C=(c=n.clone)==null?void 0:(I=c.call(n)).toJSON)==null?void 0:C.call(I))||n;Number.isFinite(b.x)&&Math.abs(b.x)<=180?(s=b.x,i=b.y):Number.isFinite(n.longitude)&&(s=n.longitude,i=n.latitude)}catch{}const l=[];for(let b=0;b<t;b+=1){const lr=(Math.random()-.5)*.08,sr=(Math.random()-.5)*.06,V=R[b%R.length];l.push(new r({geometry:new e({longitude:s+lr,latitude:i+sr,spatialReference:{wkid:4326}}),attributes:{ObjectID:b+1,name:`${V}-${String(b+1).padStart(2,"0")}`,category:V,score:Math.round(40+Math.random()*60),visitors:Math.round(100+Math.random()*4900)}}))}return l}function Z(r,e,t){const n=Q(e,t,E.value);return L(new r({id:`${Y}sample`,title:"兴趣点样例",source:n,objectIdField:"ObjectID",geometryType:"point",spatialReference:{wkid:4326},fields:[{name:"ObjectID",type:"oid"},{name:"name",type:"string",alias:"名称"},{name:"category",type:"string",alias:"类别"},{name:"score",type:"integer",alias:"评分"},{name:"visitors",type:"integer",alias:"客流"}],outFields:["*"],popupTemplate:{title:"{name}",content:"类别：{category}<br>评分：{score}<br>客流：{visitors}"},renderer:{type:"unique-value",field:"category",defaultSymbol:{type:"point-3d",symbolLayers:[{type:"icon",resource:{primitive:"circle"},material:{color:[64,158,255,.95]},size:10}]},uniqueValueInfos:R.map((s,i)=>{const l=[[64,158,255],[103,194,58],[245,108,108],[230,162,60],[144,147,153],[155,89,182]],c=l[i%l.length];return{value:s,symbol:{type:"point-3d",symbolLayers:[{type:"icon",resource:{primitive:"circle"},material:{color:[...c,.95]},size:10}]}}})},labelingInfo:[{labelExpressionInfo:{expression:"$feature.name"},symbol:{type:"label-3d",symbolLayers:[{type:"text",material:{color:[48,49,51,.95]},size:10,halo:{color:[255,255,255,.9],size:1}}]}}]}))}function M(){var r;w.value=((r=a==null?void 0:a.highlightIds)==null?void 0:r.length)||0}function rr(){q(),!(!u||!f||!a)&&(y=u.on("click",async r=>{var e,t,n;try{const s=await u.hitTest(r),l=((s==null?void 0:s.results)||[]).find(I=>{var C;return((C=I.graphic)==null?void 0:C.layer)&&I.graphic.layer===f});if(!(l!=null&&l.graphic))return;const c=((t=(e=l.graphic).getObjectId)==null?void 0:t.call(e))??((n=l.graphic.attributes)==null?void 0:n.ObjectID);if(c==null)return;a.highlightIds.includes(c)?a.highlightIds.remove(c):a.highlightIds.add(c),M()}catch(s){console.error("[featureTable] hitTest",s)}}))}function er(){B(),a!=null&&a.highlightIds&&(g=a.highlightIds.on("change",()=>{M()}))}async function nr(){var r,e,t;if(!f||!a||!((r=a.highlightIds)!=null&&r.length)){G.warning("请先选中表格或地图要素");return}try{const n=((t=(e=a.highlightIds).toArray)==null?void 0:t.call(e))||[...a.highlightIds],s=f.createQuery();s.objectIds=n;const{features:i}=await f.queryFeatures(s);if(!(i!=null&&i.length)){p("未查询到选中要素几何","error");return}await u.goTo(i.length===1?i[0]:i),p(`已缩放到 ${i.length} 个选中要素`,"ok")}catch(n){console.error("[featureTable] zoom",n),p(`缩放失败：${(n==null?void 0:n.message)||n}`,"error")}}function tr(){var r,e;try{(e=(r=a==null?void 0:a.highlightIds)==null?void 0:r.removeAll)==null||e.call(r)}catch{}M(),p("已清除选中","ok")}function T(){q(),U(),K(),f=null,A.value=!1,p("已关闭属性表并清除样例图层")}async function ar(r,e){if(P.value+=1,m.value=!0,x.value=!1,await X(),await X(),!j.value)throw new Error("属性表容器未就绪");a=L(new r({view:u,layer:e,container:j.value,highlightEnabled:!0,multiSortEnabled:!0,visibleElements:{selectionColumn:!0,columnMenus:!0,menu:!0,clearSelection:!0}})),er(),rr(),M()}async function or(){var r,e;if(!h||!u){G.warning("地图尚未就绪");return}v.value=!0,p("正在创建样例图层与属性表…"),T();try{const{FeatureLayer:t,Graphic:n,Point:s,FeatureTable:i}=await J(),l=Z(t,n,s);f=l,h.add(l),await l.when(),A.value=!0;const c=await l.queryExtent();c!=null&&c.extent&&!c.extent.isEmpty&&await u.goTo(((e=(r=c.extent).expand)==null?void 0:e.call(r,1.4))||c.extent).catch(()=>{}),await ar(i,l),p("属性表已打开：点表格行或地图要素可联动高亮","ok")}catch(t){console.error("[featureTable]",t),T(),p(`打开失败：${(t==null?void 0:t.message)||t}`,"error"),G.error("属性表初始化失败")}finally{v.value=!1}}return cr(async()=>{try{const r=await xr();u=L(r.view),h=L(r.map),_.value=!0,p("地图就绪，点击「打开属性表」")}catch(r){console.error("[featureTable]",r),p((r==null?void 0:r.message)||"地图未就绪","error")}}),ur(()=>{T(),u=null,h=null,k=null}),(r,e)=>{const t=yr("WidgetShell");return F(),O(fr,null,[dr(t,{title:"属性表",position:"left-top","max-width":400,source:pr(wr)},{footer:H(()=>[o("div",Ir,[o("div",Cr,[o("button",{type:"button",class:"theme-btn theme-btn--ghost",disabled:!_.value||v.value||!m.value&&!A.value,onClick:T}," 清除 ",8,Sr),o("button",{type:"button",class:"theme-btn theme-btn--ghost",disabled:!_.value||!m.value||w.value===0,onClick:tr}," 清除选中 ",8,Fr)]),o("div",Er,[o("button",{type:"button",class:"theme-btn theme-btn--primary",disabled:!_.value||v.value||m.value,onClick:or},S(v.value?"加载中…":"打开属性表"),9,Mr)])])]),default:H(()=>[e[2]||(e[2]=o("p",{class:"hint"},[W(" 加载兴趣点后打开右上角 "),o("code",null,"FeatureTable"),W("：点选表格行高亮地图要素；点击地图要素同步选中表格行。 ")],-1)),o("div",kr,[o("span",null,"样例点数："+S(E.value),1),gr(o("input",{"onUpdate:modelValue":e[0]||(e[0]=n=>E.value=n),type:"range",min:"20",max:"80",step:"10",disabled:!_.value||v.value||m.value},null,8,_r),[[mr,E.value,void 0,{number:!0}]])]),w.value>0?(F(),O("p",Tr,"当前选中："+S(w.value)+" 条",1)):D("",!0),z.value?(F(),O("p",{key:1,class:N(["status",$.value])},S(z.value),3)):D("",!0)]),_:1},8,["source"]),(F(),br(hr,{to:"body"},[m.value?(F(),O("div",{key:P.value,class:N(["table-dock",{collapsed:x.value}])},[o("div",Lr,[e[3]||(e[3]=o("div",{class:"table-dock__titles"},[o("strong",null,"属性表 · FeatureTable"),o("span",{class:"table-dock__meta"},"点击行 ↔ 地图高亮")],-1)),o("div",Or,[o("button",{type:"button",class:"dock-btn",onClick:e[1]||(e[1]=n=>x.value=!x.value)},S(x.value?"展开":"收起"),1),o("button",{type:"button",class:"dock-btn",disabled:w.value===0,onClick:nr}," 缩放到选中 ",8,Rr),o("button",{type:"button",class:"dock-btn danger",onClick:T},"关闭")])]),o("div",{ref_key:"tableContainer",ref:j,class:"table-dock__body"},null,512)],2)):D("",!0)]))],64)}}}),Gr=ir(jr,[["__scopeId","data-v-65edb898"]]);export{Gr as default};
