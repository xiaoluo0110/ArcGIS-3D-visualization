const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/index-DGUZ2yWZ.js","assets/index-KPTzmcoZ.js","assets/index-hyToQIaK.css"])))=>i.map(i=>d[i]);
import{_ as tr,o as lr,m as _,a as or,c as sr,w as $,u as ir,b as cr,r as s,d as x,e as n,g as I,F as M,h as P,n as O,t as p,j as f,v as N,s as E,x as ur,i as dr,E as y,k as pr,l as R,y as fr}from"./index-KPTzmcoZ.js";import{w as yr}from"./waitForMapView-tLU6yz8E.js";const vr=`<!--\r
 * @Author: luobr\r
 * @Date: 2026-07-16 18:20:00\r
 * @LastEditors: luobr\r
 * @LastEditTime: 2026-07-16 21:20:00\r
 * @Description: 多数据源加载：Portal / URL / 本地 Shape 合一页\r
-->\r
<template>\r
  <WidgetShell title="多数据源加载" position="left-top" :max-width="560" :source="source">\r
    <div class="tabs">\r
      <button\r
        v-for="tab in tabs"\r
        :key="tab.id"\r
        type="button"\r
        class="tab"\r
        :class="{ active: activeTab === tab.id }"\r
        @click="switchTab(tab.id)"\r
      >\r
        {{ tab.label }}\r
      </button>\r
    </div>\r
\r
    <!-- Portal -->\r
    <div v-show="activeTab === 'portal'" class="panel">\r
      <p class="hint">通过 ArcGIS Online Portal Item ID 加载图层。</p>\r
      <label class="field">\r
        <span>Portal Item ID</span>\r
        <input v-model.trim="portalId" type="text" placeholder="例如：33fc2fa407ab40f9add12fe38d5801f5" />\r
      </label>\r
      <div class="presets">\r
        <button\r
          v-for="item in portalPresets"\r
          :key="item.id"\r
          type="button"\r
          class="preset"\r
          @click="portalId = item.id"\r
        >\r
          {{ item.label }}\r
        </button>\r
      </div>\r
    </div>\r
\r
    <!-- URL -->\r
    <div v-show="activeTab === 'url'" class="panel">\r
      <p class="hint">粘贴 ArcGIS REST 服务地址，可自动识别图层类型。</p>\r
      <label class="field">\r
        <span>服务 URL</span>\r
        <input\r
          v-model.trim="serviceUrl"\r
          type="text"\r
          placeholder="https://.../FeatureServer/0"\r
        />\r
      </label>\r
      <label class="field">\r
        <span>图层类型</span>\r
        <select v-model="urlLayerType">\r
          <option value="auto">自动识别</option>\r
          <option value="FeatureLayer">FeatureLayer</option>\r
          <option value="MapImageLayer">MapImageLayer</option>\r
          <option value="SceneLayer">SceneLayer</option>\r
          <option value="TileLayer">TileLayer</option>\r
          <option value="ImageryLayer">ImageryLayer</option>\r
        </select>\r
      </label>\r
      <div class="presets">\r
        <button\r
          v-for="item in urlPresets"\r
          :key="item.url"\r
          type="button"\r
          class="preset"\r
          @click="applyUrlPreset(item)"\r
        >\r
          {{ item.label }}\r
        </button>\r
      </div>\r
    </div>\r
\r
    <!-- Shape -->\r
    <div v-show="activeTab === 'shape'" class="panel">\r
      <p class="hint">上传 Shapefile 压缩包（.zip，需含 .shp / .dbf / .prj）。</p>\r
      <label class="upload">\r
        <input\r
          type="file"\r
          accept=".zip,application/zip"\r
          @change="onShapeFileChange"\r
        />\r
        <span>{{ shapeFileName || '选择 .zip 文件' }}</span>\r
      </label>\r
    </div>\r
\r
    <p v-if="statusText" class="status" :class="statusType">{{ statusText }}</p>\r
\r
    <template #footer>\r
      <div class="actions">\r
        <button\r
          type="button"\r
          class="theme-btn theme-btn--ghost"\r
          :disabled="!hasLoadedLayer || loading"\r
          @click="clearLoaded"\r
        >\r
          清除\r
        </button>\r
        <button\r
          type="button"\r
          class="theme-btn theme-btn--primary"\r
          :disabled="loading || !canLoad"\r
          @click="loadCurrent"\r
        >\r
          {{ loading ? '加载中…' : '加载' }}\r
        </button>\r
      </div>\r
    </template>\r
  </WidgetShell>\r
</template>\r
\r
<script setup>\r
import { ref, computed, onMounted, onBeforeUnmount, markRaw } from 'vue'\r
import { loadModules } from 'esri-loader'\r
import { ElMessage } from 'element-plus'\r
import { waitForMapView } from '@/sdk/waitForMapView.js'\r
import source from './index.vue?raw'\r
\r
const LAYER_ID_PREFIX = 'widget-loadDataSource-'\r
\r
const tabs = [\r
  { id: 'portal', label: 'Portal' },\r
  { id: 'url', label: 'URL' },\r
  { id: 'shape', label: 'Shape' },\r
]\r
\r
const portalPresets = [\r
  {\r
    label: '步道起点',\r
    id: '33fc2fa407ab40f9add12fe38d5801f5',\r
  },\r
  {\r
    label: '步道线路',\r
    id: '52a162056a2d48409fc3b3cbb672e7da',\r
  },\r
  {\r
    label: '公园绿地',\r
    id: '83cf97eea04e4a699689c250dd07b975',\r
  },\r
]\r
\r
const urlPresets = [\r
  {\r
    label: 'USA 要素',\r
    type: 'FeatureLayer',\r
    url: 'https://sampleserver6.arcgisonline.com/arcgis/rest/services/USA/MapServer/0',\r
  },\r
  {\r
    label: 'USA 动态图',\r
    type: 'MapImageLayer',\r
    url: 'https://sampleserver6.arcgisonline.com/arcgis/rest/services/USA/MapServer',\r
  },\r
  {\r
    label: '建筑 Scene',\r
    type: 'SceneLayer',\r
    url: 'https://tiles.arcgis.com/tiles/V6ZHFr6zdgNZuVG0/arcgis/rest/services/Buildings_Frankfurt/SceneServer',\r
  },\r
]\r
\r
let view = null\r
let map = null\r
/** @type {import('@arcgis/core/layers/Layer').default[]} */\r
let loadedLayers = []\r
let objectUrl = null\r
\r
const activeTab = ref('portal')\r
const portalId = ref(portalPresets[0].id)\r
const serviceUrl = ref(urlPresets[0].url)\r
const urlLayerType = ref('auto')\r
const shapeFile = ref(null)\r
const shapeFileName = ref('')\r
const loading = ref(false)\r
const statusText = ref('')\r
const statusType = ref('info')\r
const hasLoadedLayer = ref(false)\r
\r
const canLoad = computed(() => {\r
  if (activeTab.value === 'portal') return Boolean(portalId.value)\r
  if (activeTab.value === 'url') return Boolean(serviceUrl.value)\r
  if (activeTab.value === 'shape') return Boolean(shapeFile.value)\r
  return false\r
})\r
\r
function setStatus(text, type = 'info') {\r
  statusText.value = text\r
  statusType.value = type\r
}\r
\r
function revokeObjectUrl() {\r
  if (objectUrl) {\r
    URL.revokeObjectURL(objectUrl)\r
    objectUrl = null\r
  }\r
}\r
\r
function clearLoaded({ silent = false } = {}) {\r
  if (!map) return\r
\r
  loadedLayers.forEach((layer) => {\r
    try {\r
      map.remove(layer)\r
    } catch {\r
      // ignore\r
    }\r
  })\r
  loadedLayers = []\r
\r
  // 兜底：按 id 前缀再扫一遍\r
  const leftovers =\r
    map.layers\r
      ?.filter?.((layer) => String(layer.id || '').startsWith(LAYER_ID_PREFIX))\r
      ?.toArray?.() || []\r
  leftovers.forEach((layer) => map.remove(layer))\r
\r
  revokeObjectUrl()\r
  hasLoadedLayer.value = false\r
  if (!silent) setStatus('已清除上次加载的内容')\r
}\r
\r
function switchTab(tabId) {\r
  if (activeTab.value === tabId) return\r
  const hadLayer = hasLoadedLayer.value\r
  clearLoaded({ silent: true })\r
  activeTab.value = tabId\r
  setStatus(hadLayer ? '已切换并清除上次加载的内容' : '')\r
}\r
\r
function applyUrlPreset(item) {\r
  serviceUrl.value = item.url\r
  urlLayerType.value = item.type\r
}\r
\r
function onShapeFileChange(event) {\r
  const file = event.target.files?.[0]\r
  shapeFile.value = file || null\r
  shapeFileName.value = file?.name || ''\r
}\r
\r
function detectLayerTypeFromUrl(url) {\r
  const lower = url.toLowerCase()\r
  if (lower.includes('/featureserver')) return 'FeatureLayer'\r
  if (lower.includes('/sceneserver')) return 'SceneLayer'\r
  if (lower.includes('/imageserver')) return 'ImageryLayer'\r
  if (lower.includes('/mapserver') && /\\/\\d+\\/?$/.test(lower)) return 'FeatureLayer'\r
  if (lower.includes('/mapserver')) return 'MapImageLayer'\r
  if (lower.includes('/tileserver') || lower.includes('/vectorserver')) return 'TileLayer'\r
  return 'FeatureLayer'\r
}\r
\r
async function addAndZoom(layer) {\r
  const id = \`\${LAYER_ID_PREFIX}\${Date.now()}\`\r
  layer.id = id\r
  const raw = markRaw(layer)\r
  map.add(raw)\r
  loadedLayers.push(raw)\r
  hasLoadedLayer.value = true\r
\r
  await view.when()\r
  await raw.when?.()\r
  const target = raw.fullExtent || raw.extent\r
  if (target) {\r
    await view.goTo(target).catch(() => {})\r
  }\r
}\r
\r
async function loadPortal() {\r
  const id = portalId.value\r
  if (!id) {\r
    ElMessage.warning('请输入 Portal Item ID')\r
    return\r
  }\r
  const [Layer] = await loadModules(['esri/layers/Layer'])\r
  const layer = await Layer.fromPortalItem({\r
    portalItem: { id },\r
  })\r
  await addAndZoom(layer)\r
  setStatus(\`Portal 图层已加载：\${layer.title || id}\`, 'ok')\r
}\r
\r
async function loadUrl() {\r
  const url = serviceUrl.value\r
  if (!url) {\r
    ElMessage.warning('请输入服务 URL')\r
    return\r
  }\r
\r
  const type =\r
    urlLayerType.value === 'auto' ? detectLayerTypeFromUrl(url) : urlLayerType.value\r
\r
  const moduleMap = {\r
    FeatureLayer: 'esri/layers/FeatureLayer',\r
    MapImageLayer: 'esri/layers/MapImageLayer',\r
    SceneLayer: 'esri/layers/SceneLayer',\r
    TileLayer: 'esri/layers/TileLayer',\r
    ImageryLayer: 'esri/layers/ImageryLayer',\r
  }\r
  const modulePath = moduleMap[type]\r
  if (!modulePath) {\r
    ElMessage.error(\`不支持的图层类型：\${type}\`)\r
    return\r
  }\r
\r
  const [LayerCtor] = await loadModules([modulePath])\r
  const layer = new LayerCtor({ url })\r
  await addAndZoom(layer)\r
  setStatus(\`\${type} 已加载\`, 'ok')\r
}\r
\r
function normalizeGeoJson(parsed) {\r
  if (!parsed) return null\r
  if (Array.isArray(parsed)) {\r
    const features = parsed.flatMap((item) => item?.features || [])\r
    return {\r
      type: 'FeatureCollection',\r
      features,\r
    }\r
  }\r
  if (parsed.type === 'FeatureCollection') return parsed\r
  if (parsed.type === 'Feature') {\r
    return { type: 'FeatureCollection', features: [parsed] }\r
  }\r
  return null\r
}\r
\r
async function loadShape() {\r
  const file = shapeFile.value\r
  if (!file) {\r
    ElMessage.warning('请先选择 Shapefile 压缩包')\r
    return\r
  }\r
\r
  const buffer = await file.arrayBuffer()\r
  const shp = (await import('shpjs')).default\r
  const parsed = await shp(buffer)\r
  const geojson = normalizeGeoJson(parsed)\r
  if (!geojson?.features?.length) {\r
    throw new Error('未解析到有效要素，请确认 zip 内含完整 shapefile')\r
  }\r
\r
  revokeObjectUrl()\r
  const blob = new Blob([JSON.stringify(geojson)], {\r
    type: 'application/json',\r
  })\r
  objectUrl = URL.createObjectURL(blob)\r
\r
  const [GeoJSONLayer] = await loadModules(['esri/layers/GeoJSONLayer'])\r
  const layer = new GeoJSONLayer({\r
    url: objectUrl,\r
    title: file.name,\r
  })\r
  await addAndZoom(layer)\r
  setStatus(\`Shape 已加载：\${geojson.features.length} 个要素\`, 'ok')\r
}\r
\r
async function loadCurrent() {\r
  if (!map || !view) {\r
    ElMessage.warning('地图尚未就绪，请稍后再试')\r
    return\r
  }\r
\r
  // 同页重复加载前先清掉旧图层\r
  clearLoaded({ silent: true })\r
  setStatus('')\r
  loading.value = true\r
\r
  try {\r
    if (activeTab.value === 'portal') await loadPortal()\r
    else if (activeTab.value === 'url') await loadUrl()\r
    else if (activeTab.value === 'shape') await loadShape()\r
  } catch (err) {\r
    console.error('[loadDataSource]', err)\r
    const msg = err?.message || String(err)\r
    clearLoaded({ silent: true })\r
    setStatus(\`加载失败：\${msg}\`, 'error')\r
    ElMessage.error('加载失败，请检查数据源是否可用')\r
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
  } catch (err) {\r
    console.error('[loadDataSource]', err)\r
    setStatus(err?.message || '地图未就绪', 'error')\r
  }\r
})\r
\r
onBeforeUnmount(() => {\r
  clearLoaded({ silent: true })\r
  view = null\r
  map = null\r
})\r
<\/script>\r
\r
<style scoped lang="scss">\r
.tabs {\r
  display: flex;\r
  gap: 6px;\r
  margin-bottom: 12px;\r
  padding: 4px;\r
  border-radius: 999px;\r
  background: var(--bg-menu-hover, rgba(0, 0, 0, 0.04));\r
  border: 1px solid var(--border-color, #d0d7de);\r
}\r
\r
.tab {\r
  flex: 1;\r
  height: 30px;\r
  border: none;\r
  border-radius: 999px;\r
  background: transparent;\r
  color: var(--color-text-secondary, #656d76);\r
  font-size: 13px;\r
  font-weight: 600;\r
  cursor: pointer;\r
  transition: background 0.2s ease, color 0.2s ease;\r
\r
  &.active {\r
    background: var(--bg-panel, #fff);\r
    color: var(--color-accent-strong, #409eff);\r
    box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);\r
  }\r
}\r
\r
.panel {\r
  display: flex;\r
  flex-direction: column;\r
  gap: 10px;\r
}\r
\r
.hint {\r
  margin: 0;\r
  font-size: 12px;\r
  line-height: 1.5;\r
  color: var(--color-text-secondary, #656d76);\r
}\r
\r
.field {\r
  display: flex;\r
  flex-direction: column;\r
  gap: 6px;\r
  font-size: 12px;\r
  font-weight: 600;\r
  color: var(--color-text, #303133);\r
\r
  input,\r
  select {\r
    height: 34px;\r
    padding: 0 10px;\r
    border-radius: 8px;\r
    border: 1px solid var(--border-color, #d0d7de);\r
    background: var(--bg-panel, #fff);\r
    color: var(--color-text, #303133);\r
    font-size: 13px;\r
    font-weight: 400;\r
    outline: none;\r
\r
    &:focus {\r
      border-color: var(--color-accent, #409eff);\r
    }\r
  }\r
}\r
\r
.presets {\r
  display: flex;\r
  flex-wrap: wrap;\r
  gap: 6px;\r
}\r
\r
.preset {\r
  height: 26px;\r
  padding: 0 10px;\r
  border-radius: 999px;\r
  border: 1px solid var(--border-color, #d0d7de);\r
  background: color-mix(in srgb, var(--color-accent) 10%, transparent);\r
  color: var(--color-accent-strong, #409eff);\r
  font-size: 12px;\r
  cursor: pointer;\r
\r
  &:hover {\r
    border-color: var(--color-accent, #409eff);\r
  }\r
}\r
\r
.upload {\r
  display: flex;\r
  align-items: center;\r
  justify-content: center;\r
  min-height: 72px;\r
  padding: 12px;\r
  border-radius: 10px;\r
  border: 1px dashed var(--border-color, #d0d7de);\r
  background: color-mix(in srgb, var(--color-accent) 6%, transparent);\r
  color: var(--color-text-secondary, #656d76);\r
  font-size: 13px;\r
  cursor: pointer;\r
\r
  input {\r
    display: none;\r
  }\r
\r
  &:hover {\r
    border-color: var(--color-accent, #409eff);\r
    color: var(--color-accent-strong, #409eff);\r
  }\r
}\r
\r
.status {\r
  margin: 10px 0 0;\r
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
  gap: 10px;\r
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
    opacity 0.2s ease,\r
    background 0.25s ease,\r
    border-color 0.25s ease;\r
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
`,br={class:"tabs"},mr=["onClick"],gr={class:"panel"},hr={class:"field"},Lr={class:"presets"},wr=["onClick"],xr={class:"panel"},Sr={class:"field"},Ir={class:"field"},Ur={class:"presets"},kr=["onClick"],Fr={class:"panel"},Tr={class:"upload"},_r={class:"actions"},Mr=["disabled"],Pr=["disabled"],G="widget-loadDataSource-",Er={__name:"index",setup(Rr){const V=[{id:"portal",label:"Portal"},{id:"url",label:"URL"},{id:"shape",label:"Shape"}],C=[{label:"步道起点",id:"33fc2fa407ab40f9add12fe38d5801f5"},{label:"步道线路",id:"52a162056a2d48409fc3b3cbb672e7da"},{label:"公园绿地",id:"83cf97eea04e4a699689c250dd07b975"}],A=[{label:"USA 要素",type:"FeatureLayer",url:"https://sampleserver6.arcgisonline.com/arcgis/rest/services/USA/MapServer/0"},{label:"USA 动态图",type:"MapImageLayer",url:"https://sampleserver6.arcgisonline.com/arcgis/rest/services/USA/MapServer"},{label:"建筑 Scene",type:"SceneLayer",url:"https://tiles.arcgis.com/tiles/V6ZHFr6zdgNZuVG0/arcgis/rest/services/Buildings_Frankfurt/SceneServer"}];let v=null,i=null,U=[],b=null;const o=s("portal"),m=s(C[0].id),g=s(A[0].url),h=s("auto"),k=s(null),j=s(""),L=s(!1),F=s(""),z=s("info"),S=s(!1),J=pr(()=>o.value==="portal"?!!m.value:o.value==="url"?!!g.value:o.value==="shape"?!!k.value:!1);function c(e,r="info"){F.value=e,z.value=r}function D(){b&&(URL.revokeObjectURL(b),b=null)}function w({silent:e=!1}={}){var t,a,l,d;if(!i)return;U.forEach(u=>{try{i.remove(u)}catch{}}),U=[],(((d=(l=(a=(t=i.layers)==null?void 0:t.filter)==null?void 0:a.call(t,u=>String(u.id||"").startsWith(G)))==null?void 0:l.toArray)==null?void 0:d.call(l))||[]).forEach(u=>i.remove(u)),D(),S.value=!1,e||c("已清除上次加载的内容")}function Z(e){if(o.value===e)return;const r=S.value;w({silent:!0}),o.value=e,c(r?"已切换并清除上次加载的内容":"")}function W(e){g.value=e.url,h.value=e.type}function Y(e){var t;const r=(t=e.target.files)==null?void 0:t[0];k.value=r||null,j.value=(r==null?void 0:r.name)||""}function X(e){const r=e.toLowerCase();return r.includes("/featureserver")?"FeatureLayer":r.includes("/sceneserver")?"SceneLayer":r.includes("/imageserver")?"ImageryLayer":r.includes("/mapserver")&&/\/\d+\/?$/.test(r)?"FeatureLayer":r.includes("/mapserver")?"MapImageLayer":r.includes("/tileserver")||r.includes("/vectorserver")?"TileLayer":"FeatureLayer"}async function T(e){var l;const r=`${G}${Date.now()}`;e.id=r;const t=_(e);i.add(t),U.push(t),S.value=!0,await v.when(),await((l=t.when)==null?void 0:l.call(t));const a=t.fullExtent||t.extent;a&&await v.goTo(a).catch(()=>{})}async function H(){const e=m.value;if(!e){y.warning("请输入 Portal Item ID");return}const[r]=await R(["esri/layers/Layer"]),t=await r.fromPortalItem({portalItem:{id:e}});await T(t),c(`Portal 图层已加载：${t.title||e}`,"ok")}async function q(){const e=g.value;if(!e){y.warning("请输入服务 URL");return}const r=h.value==="auto"?X(e):h.value,a={FeatureLayer:"esri/layers/FeatureLayer",MapImageLayer:"esri/layers/MapImageLayer",SceneLayer:"esri/layers/SceneLayer",TileLayer:"esri/layers/TileLayer",ImageryLayer:"esri/layers/ImageryLayer"}[r];if(!a){y.error(`不支持的图层类型：${r}`);return}const[l]=await R([a]),d=new l({url:e});await T(d),c(`${r} 已加载`,"ok")}function K(e){return e?Array.isArray(e)?{type:"FeatureCollection",features:e.flatMap(t=>(t==null?void 0:t.features)||[])}:e.type==="FeatureCollection"?e:e.type==="Feature"?{type:"FeatureCollection",features:[e]}:null:null}async function Q(){var B;const e=k.value;if(!e){y.warning("请先选择 Shapefile 压缩包");return}const r=await e.arrayBuffer(),t=(await fr(async()=>{const{default:nr}=await import("./index-DGUZ2yWZ.js").then(ar=>ar.i);return{default:nr}},__vite__mapDeps([0,1,2]))).default,a=await t(r),l=K(a);if(!((B=l==null?void 0:l.features)!=null&&B.length))throw new Error("未解析到有效要素，请确认 zip 内含完整 shapefile");D();const d=new Blob([JSON.stringify(l)],{type:"application/json"});b=URL.createObjectURL(d);const[u]=await R(["esri/layers/GeoJSONLayer"]),er=new u({url:b,title:e.name});await T(er),c(`Shape 已加载：${l.features.length} 个要素`,"ok")}async function rr(){if(!i||!v){y.warning("地图尚未就绪，请稍后再试");return}w({silent:!0}),c(""),L.value=!0;try{o.value==="portal"?await H():o.value==="url"?await q():o.value==="shape"&&await Q()}catch(e){console.error("[loadDataSource]",e);const r=(e==null?void 0:e.message)||String(e);w({silent:!0}),c(`加载失败：${r}`,"error"),y.error("加载失败，请检查数据源是否可用")}finally{L.value=!1}}return lr(async()=>{try{const e=await yr();v=_(e.view),i=_(e.map)}catch(e){console.error("[loadDataSource]",e),c((e==null?void 0:e.message)||"地图未就绪","error")}}),or(()=>{w({silent:!0}),v=null,i=null}),(e,r)=>{const t=cr("WidgetShell");return x(),sr(t,{title:"多数据源加载",position:"left-top","max-width":560,source:ir(vr)},{footer:$(()=>[n("div",_r,[n("button",{type:"button",class:"theme-btn theme-btn--ghost",disabled:!S.value||L.value,onClick:w}," 清除 ",8,Mr),n("button",{type:"button",class:"theme-btn theme-btn--primary",disabled:L.value||!J.value,onClick:rr},p(L.value?"加载中…":"加载"),9,Pr)])]),default:$(()=>[n("div",br,[(x(),I(M,null,P(V,a=>n("button",{key:a.id,type:"button",class:O(["tab",{active:o.value===a.id}]),onClick:l=>Z(a.id)},p(a.label),11,mr)),64))]),f(n("div",gr,[r[4]||(r[4]=n("p",{class:"hint"},"通过 ArcGIS Online Portal Item ID 加载图层。",-1)),n("label",hr,[r[3]||(r[3]=n("span",null,"Portal Item ID",-1)),f(n("input",{"onUpdate:modelValue":r[0]||(r[0]=a=>m.value=a),type:"text",placeholder:"例如：33fc2fa407ab40f9add12fe38d5801f5"},null,512),[[N,m.value,void 0,{trim:!0}]])]),n("div",Lr,[(x(),I(M,null,P(C,a=>n("button",{key:a.id,type:"button",class:"preset",onClick:l=>m.value=a.id},p(a.label),9,wr)),64))])],512),[[E,o.value==="portal"]]),f(n("div",xr,[r[8]||(r[8]=n("p",{class:"hint"},"粘贴 ArcGIS REST 服务地址，可自动识别图层类型。",-1)),n("label",Sr,[r[5]||(r[5]=n("span",null,"服务 URL",-1)),f(n("input",{"onUpdate:modelValue":r[1]||(r[1]=a=>g.value=a),type:"text",placeholder:"https://.../FeatureServer/0"},null,512),[[N,g.value,void 0,{trim:!0}]])]),n("label",Ir,[r[7]||(r[7]=n("span",null,"图层类型",-1)),f(n("select",{"onUpdate:modelValue":r[2]||(r[2]=a=>h.value=a)},[...r[6]||(r[6]=[n("option",{value:"auto"},"自动识别",-1),n("option",{value:"FeatureLayer"},"FeatureLayer",-1),n("option",{value:"MapImageLayer"},"MapImageLayer",-1),n("option",{value:"SceneLayer"},"SceneLayer",-1),n("option",{value:"TileLayer"},"TileLayer",-1),n("option",{value:"ImageryLayer"},"ImageryLayer",-1)])],512),[[ur,h.value]])]),n("div",Ur,[(x(),I(M,null,P(A,a=>n("button",{key:a.url,type:"button",class:"preset",onClick:l=>W(a)},p(a.label),9,kr)),64))])],512),[[E,o.value==="url"]]),f(n("div",Fr,[r[9]||(r[9]=n("p",{class:"hint"},"上传 Shapefile 压缩包（.zip，需含 .shp / .dbf / .prj）。",-1)),n("label",Tr,[n("input",{type:"file",accept:".zip,application/zip",onChange:Y},null,32),n("span",null,p(j.value||"选择 .zip 文件"),1)])],512),[[E,o.value==="shape"]]),F.value?(x(),I("p",{key:0,class:O(["status",z.value])},p(F.value),3)):dr("",!0)]),_:1},8,["source"])}}},jr=tr(Er,[["__scopeId","data-v-cf41ef81"]]);export{jr as default};
