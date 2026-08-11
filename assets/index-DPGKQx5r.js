const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/index-CaxrZp7h.js","assets/index-DQEUNMe_.js","assets/index-D8-nxebe.css"])))=>i.map(i=>d[i]);
import{_ as vr,o as mr,m as D,a as br,c as hr,w as Y,u as gr,b as Lr,r as o,d as I,e as n,g as F,F as $,h as A,n as W,t as w,j as d,z as B,v as X,A as N,i as wr,k as Z,E as y,l as O,B as kr}from"./index-DQEUNMe_.js";import{w as Sr}from"./waitForMapView-tLU6yz8E.js";import{z as M}from"./zoomToLayer-RXG33FUT.js";const xr=`<!--\r
 * @Author: luobr\r
 * @Date: 2026-07-16 18:20:00\r
 * @Description: 多数据源加载：Portal / URL / Shape（精简版）\r
-->\r
<template>\r
  <WidgetShell\r
    title="多数据源加载"\r
    position="left-top"\r
    :min-width="380"\r
    :max-width="420"\r
    :source="source"\r
  >\r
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
      <p class="hint">选择 Portal 示例，或自定义输入 Item ID 后加载图层。</p>\r
      <label class="field">\r
        <span>Portal 示例</span>\r
        <select v-model="portalPresetKey" @change="onPortalPresetChange">\r
          <option\r
            v-for="item in portalPresets"\r
            :key="item.key"\r
            :value="item.key"\r
          >\r
            {{ item.label }}\r
          </option>\r
          <option value="custom">自定义</option>\r
        </select>\r
      </label>\r
      <label class="field">\r
        <span>Portal Item ID</span>\r
        <input\r
          v-model.trim="portalId"\r
          type="text"\r
          :readonly="portalPresetKey !== 'custom'"\r
          :placeholder="\r
            portalPresetKey === 'custom'\r
              ? '粘贴你的 Portal Item ID'\r
              : ''\r
          "\r
        />\r
      </label>\r
    </div>\r
\r
    <!-- URL -->\r
    <div v-show="activeTab === 'url'" class="panel">\r
      <p class="hint">选择示例或自定义输入 REST 服务地址，可自动识别图层类型。</p>\r
      <label class="field">\r
        <span>URL 示例</span>\r
        <select v-model="urlPresetKey" @change="onUrlPresetChange">\r
          <option\r
            v-for="item in urlPresets"\r
            :key="item.key"\r
            :value="item.key"\r
          >\r
            {{ item.label }}\r
          </option>\r
          <option value="custom">自定义</option>\r
        </select>\r
      </label>\r
      <label class="field">\r
        <span>服务 URL</span>\r
        <input\r
          v-model.trim="serviceUrl"\r
          type="text"\r
          :readonly="urlPresetKey !== 'custom'"\r
          :placeholder="\r
            urlPresetKey === 'custom'\r
              ? 'https://.../FeatureServer/0'\r
              : ''\r
          "\r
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
          :disabled="!hasLoadedLayer || busy"\r
          @click="clearLoaded"\r
        >\r
          清除\r
        </button>\r
        <button\r
          type="button"\r
          class="theme-btn theme-btn--ghost"\r
          :disabled="!hasLoadedLayer || busy"\r
          @click="locateLoaded"\r
        >\r
          定位\r
        </button>\r
        <button\r
          type="button"\r
          class="theme-btn theme-btn--primary"\r
          :disabled="busy || !canLoad"\r
          @click="loadCurrent"\r
        >\r
          {{ loading ? '加载中…' : '加载图层' }}\r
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
import { zoomToLayer } from '@/sdk/zoomToLayer.js'\r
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
    key: 'trailheads',\r
    label: 'Trailheads（步道起点）',\r
    id: '33fc2fa407ab40f9add12fe38d5801f5',\r
  },\r
  {\r
    key: 'trails',\r
    label: 'Trails（步道线路）',\r
    id: '52a162056a2d48409fc3b3cbb672e7da',\r
  },\r
  {\r
    key: 'parks',\r
    label: 'Parks（公园绿地）',\r
    id: '83cf97eea04e4a699689c250dd07b975',\r
  },\r
  {\r
    key: 'nyc-streets',\r
    label: 'NYC Safe Streets',\r
    id: '2d6faae4a1064df8b37383bad3a1ea75',\r
  },\r
]\r
\r
const urlPresets = [\r
  {\r
    key: 'usa-feature',\r
    label: 'USA 要素',\r
    type: 'FeatureLayer',\r
    url: 'https://sampleserver6.arcgisonline.com/arcgis/rest/services/USA/MapServer/0',\r
  },\r
  {\r
    key: 'usa-mapimage',\r
    label: 'USA 动态图',\r
    type: 'MapImageLayer',\r
    url: 'https://sampleserver6.arcgisonline.com/arcgis/rest/services/USA/MapServer',\r
  },\r
  {\r
    key: 'frankfurt-scene',\r
    label: '建筑 Scene',\r
    type: 'SceneLayer',\r
    url: 'https://tiles.arcgis.com/tiles/V6ZHFr6zdgNZuVG0/arcgis/rest/services/Buildings_Frankfurt/SceneServer',\r
  },\r
]\r
\r
let view = null\r
let map = null\r
/** @type {any[]} */\r
let loadedLayers = []\r
let objectUrl = null\r
\r
const activeTab = ref('portal')\r
const portalPresetKey = ref(portalPresets[0].key)\r
const portalId = ref(portalPresets[0].id)\r
const urlPresetKey = ref(urlPresets[0].key)\r
const serviceUrl = ref(urlPresets[0].url)\r
const urlLayerType = ref(urlPresets[0].type)\r
const shapeFile = ref(null)\r
const shapeFileName = ref('')\r
const loading = ref(false)\r
const locating = ref(false)\r
const statusText = ref('尚未加载图层')\r
const statusType = ref('info')\r
const hasLoadedLayer = ref(false)\r
\r
const busy = computed(() => loading.value || locating.value)\r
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
function onPortalPresetChange() {\r
  if (portalPresetKey.value === 'custom') {\r
    portalId.value = ''\r
    return\r
  }\r
  const preset = portalPresets.find((item) => item.key === portalPresetKey.value)\r
  if (!preset) return\r
  portalId.value = preset.id\r
}\r
\r
function onUrlPresetChange() {\r
  if (urlPresetKey.value === 'custom') {\r
    serviceUrl.value = ''\r
    urlLayerType.value = 'auto'\r
    return\r
  }\r
  const preset = urlPresets.find((item) => item.key === urlPresetKey.value)\r
  if (!preset) return\r
  serviceUrl.value = preset.url\r
  urlLayerType.value = preset.type\r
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
  const leftovers =\r
    map.layers\r
      ?.filter?.((layer) => String(layer.id || '').startsWith(LAYER_ID_PREFIX))\r
      ?.toArray?.() || []\r
  leftovers.forEach((layer) => map.remove(layer))\r
\r
  revokeObjectUrl()\r
  hasLoadedLayer.value = false\r
  if (!silent) setStatus('已清除图层', 'info')\r
}\r
\r
function switchTab(tabId) {\r
  if (activeTab.value === tabId) return\r
  const hadLayer = hasLoadedLayer.value\r
  clearLoaded({ silent: true })\r
  activeTab.value = tabId\r
  setStatus(hadLayer ? '已切换并清除上次图层' : '尚未加载图层')\r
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
function addLayer(layer) {\r
  layer.id = \`\${LAYER_ID_PREFIX}\${Date.now()}\`\r
  const raw = markRaw(layer)\r
  map.add(raw)\r
  loadedLayers.push(raw)\r
  hasLoadedLayer.value = true\r
  return raw\r
}\r
\r
async function locateLoaded() {\r
  if (!hasLoadedLayer.value || !loadedLayers.length) {\r
    ElMessage.warning('请先加载图层')\r
    return\r
  }\r
  locating.value = true\r
  try {\r
    const ok = await zoomToLayer(view, loadedLayers)\r
    setStatus(ok ? '已定位到图层' : '未获取到图层范围，无法定位', ok ? 'ok' : 'error')\r
  } finally {\r
    locating.value = false\r
  }\r
}\r
\r
async function loadPortal() {\r
  const id = portalId.value\r
  if (!id) {\r
    ElMessage.warning('请输入 Portal Item ID')\r
    return\r
  }\r
  setStatus('正在加载 Portal 图层…')\r
  const [Layer] = await loadModules(['esri/layers/Layer'])\r
  const layer = await Layer.fromPortalItem({\r
    portalItem: { id },\r
  })\r
  const raw = addLayer(layer)\r
  const ok = await zoomToLayer(view, raw)\r
  setStatus(\r
    ok\r
      ? \`加载完成：\${layer.title || id}\`\r
      : \`已加载：\${layer.title || id}（未能自动定位）\`,\r
    'ok'\r
  )\r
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
  setStatus(\`正在加载 \${type}…\`)\r
  const [LayerCtor] = await loadModules([modulePath])\r
  const layer = new LayerCtor({ url })\r
  const raw = addLayer(layer)\r
  const ok = await zoomToLayer(view, raw)\r
  setStatus(ok ? \`加载完成：\${type}\` : \`已加载：\${type}（未能自动定位）\`, 'ok')\r
}\r
\r
function normalizeGeoJson(parsed) {\r
  if (!parsed) return null\r
  if (Array.isArray(parsed)) {\r
    const features = parsed.flatMap((item) => item?.features || [])\r
    return { type: 'FeatureCollection', features }\r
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
  setStatus('正在解析 Shape…')\r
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
  const raw = addLayer(layer)\r
  const ok = await zoomToLayer(view, raw)\r
  setStatus(\r
    ok\r
      ? \`加载完成：\${geojson.features.length} 个要素\`\r
      : \`已加载：\${geojson.features.length} 个要素（未能自动定位）\`,\r
    'ok'\r
  )\r
}\r
\r
async function loadCurrent() {\r
  if (!map || !view) {\r
    ElMessage.warning('地图尚未就绪，请稍后再试')\r
    return\r
  }\r
\r
  clearLoaded({ silent: true })\r
  loading.value = true\r
\r
  try {\r
    if (activeTab.value === 'portal') await loadPortal()\r
    else if (activeTab.value === 'url') await loadUrl()\r
    else if (activeTab.value === 'shape') await loadShape()\r
  } catch (err) {\r
    console.error('[loadDataSource]', err)\r
    clearLoaded({ silent: true })\r
    setStatus(\`加载失败：\${err?.message || err}\`, 'error')\r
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
    setStatus('地图就绪，可加载图层')\r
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
\r
    &[readonly] {\r
      background: color-mix(in srgb, var(--bg-menu-hover, #f5f5f5) 80%, transparent);\r
      color: var(--color-text-secondary, #656d76);\r
    }\r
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
  gap: 8px;\r
}\r
\r
.theme-btn {\r
  flex: 1;\r
  min-width: 0;\r
  height: 34px;\r
  border-radius: 999px;\r
  border: 1px solid transparent;\r
  font-size: 13px;\r
  font-weight: 600;\r
  cursor: pointer;\r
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
`,Pr={class:"tabs"},Ir=["onClick"],Tr={class:"panel"},Ur={class:"field"},Fr=["value"],Mr={class:"field"},_r=["readonly","placeholder"],Cr={class:"panel"},Rr={class:"field"},zr=["value"],Er={class:"field"},jr=["readonly","placeholder"],Dr={class:"field"},$r={class:"panel"},Ar={class:"upload"},Br={class:"actions"},Nr=["disabled"],Or=["disabled"],Vr=["disabled"],H="widget-loadDataSource-",Kr={__name:"index",setup(Gr){const q=[{id:"portal",label:"Portal"},{id:"url",label:"URL"},{id:"shape",label:"Shape"}],T=[{key:"trailheads",label:"Trailheads（步道起点）",id:"33fc2fa407ab40f9add12fe38d5801f5"},{key:"trails",label:"Trails（步道线路）",id:"52a162056a2d48409fc3b3cbb672e7da"},{key:"parks",label:"Parks（公园绿地）",id:"83cf97eea04e4a699689c250dd07b975"},{key:"nyc-streets",label:"NYC Safe Streets",id:"2d6faae4a1064df8b37383bad3a1ea75"}],k=[{key:"usa-feature",label:"USA 要素",type:"FeatureLayer",url:"https://sampleserver6.arcgisonline.com/arcgis/rest/services/USA/MapServer/0"},{key:"usa-mapimage",label:"USA 动态图",type:"MapImageLayer",url:"https://sampleserver6.arcgisonline.com/arcgis/rest/services/USA/MapServer"},{key:"frankfurt-scene",label:"建筑 Scene",type:"SceneLayer",url:"https://tiles.arcgis.com/tiles/V6ZHFr6zdgNZuVG0/arcgis/rest/services/Buildings_Frankfurt/SceneServer"}];let p=null,c=null,S=[],x=null;const s=o("portal"),f=o(T[0].key),v=o(T[0].id),m=o(k[0].key),b=o(k[0].url),h=o(k[0].type),_=o(null),V=o(""),U=o(!1),C=o(!1),R=o("尚未加载图层"),K=o("info"),g=o(!1),z=Z(()=>U.value||C.value),Q=Z(()=>s.value==="portal"?!!v.value:s.value==="url"?!!b.value:s.value==="shape"?!!_.value:!1);function i(e,r="info"){R.value=e,K.value=r}function rr(){if(f.value==="custom"){v.value="";return}const e=T.find(r=>r.key===f.value);e&&(v.value=e.id)}function er(){if(m.value==="custom"){b.value="",h.value="auto";return}const e=k.find(r=>r.key===m.value);e&&(b.value=e.url,h.value=e.type)}function G(){x&&(URL.revokeObjectURL(x),x=null)}function P({silent:e=!1}={}){var t,a,l,L;if(!c)return;S.forEach(u=>{try{c.remove(u)}catch{}}),S=[],(((L=(l=(a=(t=c.layers)==null?void 0:t.filter)==null?void 0:a.call(t,u=>String(u.id||"").startsWith(H)))==null?void 0:l.toArray)==null?void 0:L.call(l))||[]).forEach(u=>c.remove(u)),G(),g.value=!1,e||i("已清除图层","info")}function nr(e){if(s.value===e)return;const r=g.value;P({silent:!0}),s.value=e,i(r?"已切换并清除上次图层":"尚未加载图层")}function ar(e){var t;const r=(t=e.target.files)==null?void 0:t[0];_.value=r||null,V.value=(r==null?void 0:r.name)||""}function tr(e){const r=e.toLowerCase();return r.includes("/featureserver")?"FeatureLayer":r.includes("/sceneserver")?"SceneLayer":r.includes("/imageserver")?"ImageryLayer":r.includes("/mapserver")&&/\/\d+\/?$/.test(r)?"FeatureLayer":r.includes("/mapserver")?"MapImageLayer":r.includes("/tileserver")||r.includes("/vectorserver")?"TileLayer":"FeatureLayer"}function E(e){e.id=`${H}${Date.now()}`;const r=D(e);return c.add(r),S.push(r),g.value=!0,r}async function lr(){if(!g.value||!S.length){y.warning("请先加载图层");return}C.value=!0;try{const e=await M(p,S);i(e?"已定位到图层":"未获取到图层范围，无法定位",e?"ok":"error")}finally{C.value=!1}}async function or(){const e=v.value;if(!e){y.warning("请输入 Portal Item ID");return}i("正在加载 Portal 图层…");const[r]=await O(["esri/layers/Layer"]),t=await r.fromPortalItem({portalItem:{id:e}}),a=E(t),l=await M(p,a);i(l?`加载完成：${t.title||e}`:`已加载：${t.title||e}（未能自动定位）`,"ok")}async function sr(){const e=b.value;if(!e){y.warning("请输入服务 URL");return}const r=h.value==="auto"?tr(e):h.value,a={FeatureLayer:"esri/layers/FeatureLayer",MapImageLayer:"esri/layers/MapImageLayer",SceneLayer:"esri/layers/SceneLayer",TileLayer:"esri/layers/TileLayer",ImageryLayer:"esri/layers/ImageryLayer"}[r];if(!a){y.error(`不支持的图层类型：${r}`);return}i(`正在加载 ${r}…`);const[l]=await O([a]),L=new l({url:e}),u=E(L),j=await M(p,u);i(j?`加载完成：${r}`:`已加载：${r}（未能自动定位）`,"ok")}function ir(e){return e?Array.isArray(e)?{type:"FeatureCollection",features:e.flatMap(t=>(t==null?void 0:t.features)||[])}:e.type==="FeatureCollection"?e:e.type==="Feature"?{type:"FeatureCollection",features:[e]}:null:null}async function ur(){var J;const e=_.value;if(!e){y.warning("请先选择 Shapefile 压缩包");return}i("正在解析 Shape…");const r=await e.arrayBuffer(),t=(await kr(async()=>{const{default:yr}=await import("./index-CaxrZp7h.js").then(fr=>fr.i);return{default:yr}},__vite__mapDeps([0,1,2]))).default,a=await t(r),l=ir(a);if(!((J=l==null?void 0:l.features)!=null&&J.length))throw new Error("未解析到有效要素，请确认 zip 内含完整 shapefile");G();const L=new Blob([JSON.stringify(l)],{type:"application/json"});x=URL.createObjectURL(L);const[u]=await O(["esri/layers/GeoJSONLayer"]),j=new u({url:x,title:e.name}),dr=E(j),pr=await M(p,dr);i(pr?`加载完成：${l.features.length} 个要素`:`已加载：${l.features.length} 个要素（未能自动定位）`,"ok")}async function cr(){if(!c||!p){y.warning("地图尚未就绪，请稍后再试");return}P({silent:!0}),U.value=!0;try{s.value==="portal"?await or():s.value==="url"?await sr():s.value==="shape"&&await ur()}catch(e){console.error("[loadDataSource]",e),P({silent:!0}),i(`加载失败：${(e==null?void 0:e.message)||e}`,"error"),y.error("加载失败，请检查数据源是否可用")}finally{U.value=!1}}return mr(async()=>{try{const e=await Sr();p=D(e.view),c=D(e.map),i("地图就绪，可加载图层")}catch(e){console.error("[loadDataSource]",e),i((e==null?void 0:e.message)||"地图未就绪","error")}}),br(()=>{P({silent:!0}),p=null,c=null}),(e,r)=>{const t=Lr("WidgetShell");return I(),hr(t,{title:"多数据源加载",position:"left-top","min-width":380,"max-width":420,source:gr(xr)},{footer:Y(()=>[n("div",Br,[n("button",{type:"button",class:"theme-btn theme-btn--ghost",disabled:!g.value||z.value,onClick:P}," 清除 ",8,Nr),n("button",{type:"button",class:"theme-btn theme-btn--ghost",disabled:!g.value||z.value,onClick:lr}," 定位 ",8,Or),n("button",{type:"button",class:"theme-btn theme-btn--primary",disabled:z.value||!Q.value,onClick:cr},w(U.value?"加载中…":"加载图层"),9,Vr)])]),default:Y(()=>[n("div",Pr,[(I(),F($,null,A(q,a=>n("button",{key:a.id,type:"button",class:W(["tab",{active:s.value===a.id}]),onClick:l=>nr(a.id)},w(a.label),11,Ir)),64))]),d(n("div",Tr,[r[8]||(r[8]=n("p",{class:"hint"},"选择 Portal 示例，或自定义输入 Item ID 后加载图层。",-1)),n("label",Ur,[r[6]||(r[6]=n("span",null,"Portal 示例",-1)),d(n("select",{"onUpdate:modelValue":r[0]||(r[0]=a=>f.value=a),onChange:rr},[(I(),F($,null,A(T,a=>n("option",{key:a.key,value:a.key},w(a.label),9,Fr)),64)),r[5]||(r[5]=n("option",{value:"custom"},"自定义",-1))],544),[[B,f.value]])]),n("label",Mr,[r[7]||(r[7]=n("span",null,"Portal Item ID",-1)),d(n("input",{"onUpdate:modelValue":r[1]||(r[1]=a=>v.value=a),type:"text",readonly:f.value!=="custom",placeholder:f.value==="custom"?"粘贴你的 Portal Item ID":""},null,8,_r),[[X,v.value,void 0,{trim:!0}]])])],512),[[N,s.value==="portal"]]),d(n("div",Cr,[r[14]||(r[14]=n("p",{class:"hint"},"选择示例或自定义输入 REST 服务地址，可自动识别图层类型。",-1)),n("label",Rr,[r[10]||(r[10]=n("span",null,"URL 示例",-1)),d(n("select",{"onUpdate:modelValue":r[2]||(r[2]=a=>m.value=a),onChange:er},[(I(),F($,null,A(k,a=>n("option",{key:a.key,value:a.key},w(a.label),9,zr)),64)),r[9]||(r[9]=n("option",{value:"custom"},"自定义",-1))],544),[[B,m.value]])]),n("label",Er,[r[11]||(r[11]=n("span",null,"服务 URL",-1)),d(n("input",{"onUpdate:modelValue":r[3]||(r[3]=a=>b.value=a),type:"text",readonly:m.value!=="custom",placeholder:m.value==="custom"?"https://.../FeatureServer/0":""},null,8,jr),[[X,b.value,void 0,{trim:!0}]])]),n("label",Dr,[r[13]||(r[13]=n("span",null,"图层类型",-1)),d(n("select",{"onUpdate:modelValue":r[4]||(r[4]=a=>h.value=a)},[...r[12]||(r[12]=[n("option",{value:"auto"},"自动识别",-1),n("option",{value:"FeatureLayer"},"FeatureLayer",-1),n("option",{value:"MapImageLayer"},"MapImageLayer",-1),n("option",{value:"SceneLayer"},"SceneLayer",-1),n("option",{value:"TileLayer"},"TileLayer",-1),n("option",{value:"ImageryLayer"},"ImageryLayer",-1)])],512),[[B,h.value]])])],512),[[N,s.value==="url"]]),d(n("div",$r,[r[15]||(r[15]=n("p",{class:"hint"},"上传 Shapefile 压缩包（.zip，需含 .shp / .dbf / .prj）。",-1)),n("label",Ar,[n("input",{type:"file",accept:".zip,application/zip",onChange:ar},null,32),n("span",null,w(V.value||"选择 .zip 文件"),1)])],512),[[N,s.value==="shape"]]),R.value?(I(),F("p",{key:0,class:W(["status",K.value])},w(R.value),3)):wr("",!0)]),_:1},8,["source"])}}},Xr=vr(Kr,[["__scopeId","data-v-fa35e899"]]);export{Xr as default};
