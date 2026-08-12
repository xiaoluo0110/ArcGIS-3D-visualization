import{_ as fe,o as be,m as O,a as ge,c as we,w as H,u as Ie,r as s,b as he,d as p,e as t,f as S,n as N,g as y,F as R,h as P,t as g,i as x,j as D,v as T,k as z,l as Ce}from"./index-DicjBakf.js";import{w as Se}from"./waitForMapView-tLU6yz8E.js";import{z as K}from"./zoomToLayer-RXG33FUT.js";const xe="data:application/geo+json;base64,ew0KICAidHlwZSI6ICJGZWF0dXJlQ29sbGVjdGlvbiIsDQogICJmZWF0dXJlcyI6IFsNCiAgICB7DQogICAgICAidHlwZSI6ICJGZWF0dXJlIiwNCiAgICAgICJwcm9wZXJ0aWVzIjogeyAibmFtZSI6ICLpvJPmpbzlub/lnLoiLCAiY2F0ZWdvcnkiOiAi5bm/5Zy6IiwgImxldmVsIjogMyB9LA0KICAgICAgImdlb21ldHJ5IjogeyAidHlwZSI6ICJQb2ludCIsICJjb29yZGluYXRlcyI6IFsxMTkuMjk2NSwgMjYuMDgzOF0gfQ0KICAgIH0sDQogICAgew0KICAgICAgInR5cGUiOiAiRmVhdHVyZSIsDQogICAgICAicHJvcGVydGllcyI6IHsgIm5hbWUiOiAi6KW/5rmW5YWs5ZutIiwgImNhdGVnb3J5IjogIuWFrOWbrSIsICJsZXZlbCI6IDQgfSwNCiAgICAgICJnZW9tZXRyeSI6IHsgInR5cGUiOiAiUG9pbnQiLCAiY29vcmRpbmF0ZXMiOiBbMTE5LjI4OTIsIDI2LjA5MDVdIH0NCiAgICB9LA0KICAgIHsNCiAgICAgICJ0eXBlIjogIkZlYXR1cmUiLA0KICAgICAgInByb3BlcnRpZXMiOiB7ICJuYW1lIjogIuS4ieWdiuS4g+W3tyIsICJjYXRlZ29yeSI6ICLmlofml4UiLCAibGV2ZWwiOiA1IH0sDQogICAgICAiZ2VvbWV0cnkiOiB7ICJ0eXBlIjogIlBvaW50IiwgImNvb3JkaW5hdGVzIjogWzExOS4yOTc4LCAyNi4wODAyXSB9DQogICAgfSwNCiAgICB7DQogICAgICAidHlwZSI6ICJGZWF0dXJlIiwNCiAgICAgICJwcm9wZXJ0aWVzIjogeyAibmFtZSI6ICLkupTkuIDlub/lnLoiLCAiY2F0ZWdvcnkiOiAi5bm/5Zy6IiwgImxldmVsIjogMyB9LA0KICAgICAgImdlb21ldHJ5IjogeyAidHlwZSI6ICJQb2ludCIsICJjb29yZGluYXRlcyI6IFsxMTkuMzA2MiwgMjYuMDc4Nl0gfQ0KICAgIH0sDQogICAgew0KICAgICAgInR5cGUiOiAiRmVhdHVyZSIsDQogICAgICAicHJvcGVydGllcyI6IHsgIm5hbWUiOiAi5bem5rW35YWs5ZutIiwgImNhdGVnb3J5IjogIuWFrOWbrSIsICJsZXZlbCI6IDQgfSwNCiAgICAgICJnZW9tZXRyeSI6IHsgInR5cGUiOiAiUG9pbnQiLCAiY29vcmRpbmF0ZXMiOiBbMTE5LjI4MDUsIDI2LjA5NzJdIH0NCiAgICB9LA0KICAgIHsNCiAgICAgICJ0eXBlIjogIkZlYXR1cmUiLA0KICAgICAgInByb3BlcnRpZXMiOiB7ICJuYW1lIjogIuS4nOihl+WPoyIsICJjYXRlZ29yeSI6ICLllYblnIgiLCAibGV2ZWwiOiA1IH0sDQogICAgICAiZ2VvbWV0cnkiOiB7ICJ0eXBlIjogIlBvaW50IiwgImNvb3JkaW5hdGVzIjogWzExOS4zMDQ4LCAyNi4wODEyXSB9DQogICAgfQ0KICBdDQp9DQo=",ke="data:text/csv;base64,bmFtZSxsb24sbGF0LGNhdGVnb3J5LHZhbHVlDQrmuKnms4nlhazlm60sMTE5LjMwMTUsMjYuMDg4OCzlhazlm60sODINCuS4nOihl+WPoywxMTkuMzA0OCwyNi4wODEyLOWVhuWciCw5NQ0K5LmM5bGx6LevLDExOS4yOTI1LDI2LjA3NTUs6YGT6LevLDYwDQrkuo7lsbHmma/ljLosMTE5LjMxMDIsMjYuMDc3MCzmlofml4UsODgNCua1t+WzoeS8muWxlSwxMTkuMzIwNSwyNi4wNjI1LOWcuummhiw3MA0K5pmL5a6J5rmWLDExOS4zMzUwLDI2LjA5NTAs5YWs5ZutLDc2DQrnpo/lt57nq5ksMTE5LjMyMDAsMjYuMTE0MCzkuqTpgJosOTANCuWlpeS9k+S4reW/gywxMTkuMzg1MCwyNi4wNDA1LOWcuummhiw2NQ0K",Le=`<!--\r
 * @Author: luobr\r
 * @Date: 2026-08-12\r
 * @Description: GeoJSON / CSV 加载 — GeoJSONLayer + CSVLayer（样例 / 本地 / 远程 URL）\r
-->\r
<template>\r
  <WidgetShell title="GeoJSON / CSV" position="left-top" :max-width="440" :source="source">\r
    <p class="hint">\r
      演示 <code>GeoJSONLayer</code> / <code>CSVLayer</code>。GeoJSON 可粘贴远程 JSON 地址（如\r
      <a\r
        class="link"\r
        href="https://datav.aliyun.com/portal/school/atlas/area_selector"\r
        target="_blank"\r
        rel="noopener noreferrer"\r
        >DataV 选区</a\r
      >\r
      提供的行政区划边界），点击要素查看 Popup。\r
    </p>\r
\r
    <div class="field">\r
      <span>数据类型</span>\r
      <div class="seg" role="group" aria-label="数据类型">\r
        <button\r
          type="button"\r
          class="seg-btn"\r
          :class="{ active: dataType === 'geojson' }"\r
          :disabled="!mapReady || loading"\r
          @click="switchType('geojson')"\r
        >\r
          GeoJSON\r
        </button>\r
        <button\r
          type="button"\r
          class="seg-btn"\r
          :class="{ active: dataType === 'csv' }"\r
          :disabled="!mapReady || loading"\r
          @click="switchType('csv')"\r
        >\r
          CSV\r
        </button>\r
      </div>\r
    </div>\r
\r
    <div class="field">\r
      <span>数据来源</span>\r
      <div class="seg" role="group" aria-label="数据来源">\r
        <button\r
          v-for="opt in sourceModes"\r
          :key="opt.value"\r
          type="button"\r
          class="seg-btn"\r
          :class="{ active: sourceMode === opt.value }"\r
          :disabled="!mapReady || loading"\r
          @click="sourceMode = opt.value"\r
        >\r
          {{ opt.label }}\r
        </button>\r
      </div>\r
    </div>\r
\r
    <div v-if="sourceMode === 'file'" class="field">\r
      <span>本地文件</span>\r
      <input\r
        ref="fileInput"\r
        type="file"\r
        :accept="fileAccept"\r
        :disabled="!mapReady || loading"\r
        @change="onFileChange"\r
      />\r
      <p v-if="pickedFileName" class="tip">已选：{{ pickedFileName }}</p>\r
    </div>\r
\r
    <div v-if="sourceMode === 'url'" class="field">\r
      <span>{{ dataType === 'geojson' ? '远程 GeoJSON 地址' : '远程 CSV 地址' }}</span>\r
      <textarea\r
        v-model.trim="remoteUrl"\r
        class="url-input"\r
        rows="3"\r
        :placeholder="urlPlaceholder"\r
        :disabled="!mapReady || loading"\r
        spellcheck="false"\r
      />\r
      <template v-if="dataType === 'geojson'">\r
        <div class="preset-row">\r
          <button\r
            v-for="preset in geoPresets"\r
            :key="preset.url"\r
            type="button"\r
            class="chip"\r
            :disabled="!mapReady || loading"\r
            @click="applyPreset(preset)"\r
          >\r
            {{ preset.label }}\r
          </button>\r
        </div>\r
        <p class="tip">\r
          在\r
          <a\r
            class="link"\r
            href="https://datav.aliyun.com/portal/school/atlas/area_selector"\r
            target="_blank"\r
            rel="noopener noreferrer"\r
            >DataV.GeoAtlas 选区</a\r
          >\r
          选中区域后，复制其 JSON 接口地址粘贴到上方即可加载。\r
        </p>\r
      </template>\r
      <p v-else class="tip">远程 CSV 需可跨域访问，并含经纬度列。</p>\r
    </div>\r
\r
    <template v-if="dataType === 'csv' && sourceMode !== 'sample'">\r
      <label class="field">\r
        <span>经度字段</span>\r
        <input v-model.trim="lonField" type="text" :disabled="!mapReady || loading" />\r
      </label>\r
      <label class="field">\r
        <span>纬度字段</span>\r
        <input v-model.trim="latField" type="text" :disabled="!mapReady || loading" />\r
      </label>\r
    </template>\r
\r
    <p v-if="featureCount >= 0" class="meta">当前要素约 {{ featureCount }} 个</p>\r
    <p v-if="statusText" class="status" :class="statusType">{{ statusText }}</p>\r
\r
    <template #footer>\r
      <div class="actions">\r
        <button\r
          type="button"\r
          class="theme-btn theme-btn--ghost"\r
          :disabled="!mapReady || loading || !hasLayer"\r
          @click="clearLayer"\r
        >\r
          清除\r
        </button>\r
        <button\r
          type="button"\r
          class="theme-btn theme-btn--ghost"\r
          :disabled="!mapReady || loading || !hasLayer || locating"\r
          @click="locateLayer"\r
        >\r
          {{ locating ? '定位中…' : '定位' }}\r
        </button>\r
        <button\r
          type="button"\r
          class="theme-btn theme-btn--primary"\r
          :disabled="!mapReady || loading || !canLoad"\r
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
import { waitForMapView } from '@/sdk/waitForMapView.js'\r
import { zoomToLayer } from '@/sdk/zoomToLayer.js'\r
import sampleGeoJsonUrl from './data/sample.geojson?url'\r
import sampleCsvUrl from './data/sample.csv?url'\r
import source from './index.vue?raw'\r
\r
defineOptions({ name: 'loadGeoCsv' })\r
\r
const LAYER_ID_PREFIX = 'widget-loadGeoCsv-'\r
const LAYER_ID = \`\${LAYER_ID_PREFIX}layer\`\r
\r
/** DataV 行政区划边界（CORS 开放） */\r
const DEFAULT_GEO_URL = 'https://geo.datav.aliyun.com/areas_v3/bound/350100_full.json'\r
\r
const geoPresets = [\r
  {\r
    label: '福州市',\r
    url: 'https://geo.datav.aliyun.com/areas_v3/bound/350100_full.json',\r
  },\r
  {\r
    label: '福建省',\r
    url: 'https://geo.datav.aliyun.com/areas_v3/bound/350000_full.json',\r
  },\r
  {\r
    label: '全国省界',\r
    url: 'https://geo.datav.aliyun.com/areas_v3/bound/100000_full.json',\r
  },\r
]\r
\r
const sourceModes = [\r
  { value: 'sample', label: '样例' },\r
  { value: 'file', label: '本地' },\r
  { value: 'url', label: '远程 URL' },\r
]\r
\r
let map = null\r
let view = null\r
let objectUrl = null\r
\r
const mapReady = ref(false)\r
const loading = ref(false)\r
const locating = ref(false)\r
const hasLayer = ref(false)\r
const featureCount = ref(-1)\r
const dataType = ref('geojson')\r
const sourceMode = ref('url')\r
const remoteUrl = ref(DEFAULT_GEO_URL)\r
const lonField = ref('lon')\r
const latField = ref('lat')\r
const pickedFile = ref(null)\r
const pickedFileName = ref('')\r
const fileInput = ref(null)\r
const statusText = ref('')\r
const statusType = ref('info')\r
\r
const fileAccept = computed(() =>\r
  dataType.value === 'csv' ? '.csv,text/csv' : '.geojson,.json,application/geo+json,application/json'\r
)\r
\r
const urlPlaceholder = computed(() =>\r
  dataType.value === 'csv'\r
    ? 'https://example.com/points.csv'\r
    : 'https://geo.datav.aliyun.com/areas_v3/bound/350100_full.json'\r
)\r
\r
const canLoad = computed(() => {\r
  if (sourceMode.value === 'sample') return true\r
  if (sourceMode.value === 'file') return !!pickedFile.value\r
  if (sourceMode.value === 'url') return !!remoteUrl.value\r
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
function removeByPrefix() {\r
  if (!map) return\r
  const doomed =\r
    map.layers?.filter?.((layer) => String(layer.id || '').startsWith(LAYER_ID_PREFIX))?.toArray?.() ||\r
    []\r
  doomed.forEach((layer) => map.remove(layer))\r
  hasLayer.value = false\r
  featureCount.value = -1\r
}\r
\r
function clearLayer() {\r
  revokeObjectUrl()\r
  removeByPrefix()\r
  setStatus('已清除图层')\r
}\r
\r
function switchType(type) {\r
  if (dataType.value === type) return\r
  dataType.value = type\r
  pickedFile.value = null\r
  pickedFileName.value = ''\r
  if (fileInput.value) fileInput.value.value = ''\r
  if (type === 'geojson') {\r
    sourceMode.value = 'url'\r
    if (!remoteUrl.value) remoteUrl.value = DEFAULT_GEO_URL\r
  } else {\r
    sourceMode.value = 'sample'\r
  }\r
  setStatus(type === 'csv' ? '已切换到 CSV' : '已切换到 GeoJSON，可粘贴远程地址')\r
}\r
\r
function applyPreset(preset) {\r
  sourceMode.value = 'url'\r
  remoteUrl.value = preset.url\r
  setStatus(\`已填入「\${preset.label}」地址，点击加载\`, 'ok')\r
}\r
\r
function onFileChange(event) {\r
  const file = event?.target?.files?.[0] || null\r
  pickedFile.value = file\r
  pickedFileName.value = file?.name || ''\r
}\r
\r
function buildPopupTemplate() {\r
  return {\r
    title: '{name}',\r
    content: [\r
      {\r
        type: 'fields',\r
        fieldInfos: [\r
          { fieldName: 'name', label: '名称' },\r
          { fieldName: 'adcode', label: '区划码' },\r
          { fieldName: 'level', label: '等级' },\r
          { fieldName: 'category', label: '类别' },\r
          { fieldName: 'value', label: '数值' },\r
          { fieldName: 'lon', label: '经度' },\r
          { fieldName: 'lat', label: '纬度' },\r
        ],\r
      },\r
    ],\r
  }\r
}\r
\r
function pointUniqueRenderer() {\r
  return {\r
    type: 'unique-value',\r
    field: 'category',\r
    defaultSymbol: {\r
      type: 'simple-marker',\r
      style: 'circle',\r
      color: [95, 138, 100, 0.9],\r
      size: 10,\r
      outline: { color: [255, 255, 255, 0.9], width: 1 },\r
    },\r
    uniqueValueInfos: [\r
      {\r
        value: '公园',\r
        symbol: {\r
          type: 'simple-marker',\r
          style: 'circle',\r
          color: [95, 158, 100, 0.95],\r
          size: 11,\r
          outline: { color: [255, 255, 255, 0.9], width: 1 },\r
        },\r
      },\r
      {\r
        value: '广场',\r
        symbol: {\r
          type: 'simple-marker',\r
          style: 'square',\r
          color: [230, 162, 60, 0.95],\r
          size: 10,\r
          outline: { color: [255, 255, 255, 0.9], width: 1 },\r
        },\r
      },\r
      {\r
        value: '文旅',\r
        symbol: {\r
          type: 'simple-marker',\r
          style: 'diamond',\r
          color: [245, 108, 108, 0.95],\r
          size: 12,\r
          outline: { color: [255, 255, 255, 0.9], width: 1 },\r
        },\r
      },\r
      {\r
        value: '商圈',\r
        symbol: {\r
          type: 'simple-marker',\r
          style: 'triangle',\r
          color: [144, 147, 153, 0.95],\r
          size: 12,\r
          outline: { color: [255, 255, 255, 0.9], width: 1 },\r
        },\r
      },\r
    ],\r
  }\r
}\r
\r
function polygonFillRenderer() {\r
  return {\r
    type: 'simple',\r
    symbol: {\r
      type: 'simple-fill',\r
      color: [95, 138, 100, 0.22],\r
      outline: { color: [95, 138, 100, 0.95], width: 1.25 },\r
    },\r
  }\r
}\r
\r
function lineRenderer() {\r
  return {\r
    type: 'simple',\r
    symbol: {\r
      type: 'simple-line',\r
      color: [95, 138, 100, 0.95],\r
      width: 2,\r
    },\r
  }\r
}\r
\r
function csvRenderer() {\r
  return {\r
    type: 'simple',\r
    symbol: {\r
      type: 'point-3d',\r
      symbolLayers: [\r
        {\r
          type: 'icon',\r
          resource: { primitive: 'circle' },\r
          size: 12,\r
          material: { color: [95, 138, 100, 0.95] },\r
          outline: { color: [255, 255, 255, 0.95], size: 1 },\r
        },\r
      ],\r
    },\r
    visualVariables: [\r
      {\r
        type: 'size',\r
        field: 'value',\r
        minDataValue: 60,\r
        maxDataValue: 95,\r
        minSize: 8,\r
        maxSize: 18,\r
      },\r
    ],\r
  }\r
}\r
\r
function detectGeometryKind(geojson) {\r
  const features = Array.isArray(geojson?.features) ? geojson.features : []\r
  const types = new Set(\r
    features.map((f) => String(f?.geometry?.type || '').toLowerCase()).filter(Boolean)\r
  )\r
  if ([...types].some((t) => t.includes('polygon'))) return 'polygon'\r
  if ([...types].some((t) => t.includes('line'))) return 'polyline'\r
  if ([...types].some((t) => t.includes('point'))) return 'point'\r
  if (geojson?.type === 'Feature' && geojson.geometry?.type) {\r
    const t = String(geojson.geometry.type).toLowerCase()\r
    if (t.includes('polygon')) return 'polygon'\r
    if (t.includes('line')) return 'polyline'\r
    if (t.includes('point')) return 'point'\r
  }\r
  return 'unknown'\r
}\r
\r
function rendererForGeometry(kind, isSamplePoints) {\r
  if (kind === 'polygon') return polygonFillRenderer()\r
  if (kind === 'polyline') return lineRenderer()\r
  if (isSamplePoints) return pointUniqueRenderer()\r
  return {\r
    type: 'simple',\r
    symbol: {\r
      type: 'simple-marker',\r
      style: 'circle',\r
      color: [95, 138, 100, 0.95],\r
      size: 10,\r
      outline: { color: [255, 255, 255, 0.9], width: 1 },\r
    },\r
  }\r
}\r
\r
async function fetchRemoteAsObjectUrl(url) {\r
  const res = await fetch(url)\r
  if (!res.ok) {\r
    throw new Error(\`远程请求失败 HTTP \${res.status}\`)\r
  }\r
  const text = await res.text()\r
  let json\r
  try {\r
    json = JSON.parse(text)\r
  } catch {\r
    throw new Error('远程内容不是合法 JSON，请确认是 GeoJSON 接口地址')\r
  }\r
  revokeObjectUrl()\r
  objectUrl = URL.createObjectURL(\r
    new Blob([JSON.stringify(json)], { type: 'application/json' })\r
  )\r
  return { url: objectUrl, json }\r
}\r
\r
async function resolveGeoJsonSource() {\r
  if (sourceMode.value === 'sample') {\r
    return { url: sampleGeoJsonUrl, geometryKind: 'point', isSample: true }\r
  }\r
  if (sourceMode.value === 'file') {\r
    if (!pickedFile.value) throw new Error('请选择本地文件')\r
    const text = await pickedFile.value.text()\r
    let json\r
    try {\r
      json = JSON.parse(text)\r
    } catch {\r
      throw new Error('本地文件不是合法 JSON')\r
    }\r
    revokeObjectUrl()\r
    objectUrl = URL.createObjectURL(\r
      new Blob([JSON.stringify(json)], { type: 'application/json' })\r
    )\r
    return {\r
      url: objectUrl,\r
      geometryKind: detectGeometryKind(json),\r
      isSample: false,\r
    }\r
  }\r
  if (!remoteUrl.value) throw new Error('请填写远程 GeoJSON 地址')\r
  const { url, json } = await fetchRemoteAsObjectUrl(remoteUrl.value)\r
  return {\r
    url,\r
    geometryKind: detectGeometryKind(json),\r
    isSample: false,\r
  }\r
}\r
\r
async function resolveCsvUrl() {\r
  if (sourceMode.value === 'sample') return sampleCsvUrl\r
  if (sourceMode.value === 'url') {\r
    if (!remoteUrl.value) throw new Error('请填写远程 CSV 地址')\r
    return remoteUrl.value\r
  }\r
  if (!pickedFile.value) throw new Error('请选择本地文件')\r
  revokeObjectUrl()\r
  objectUrl = URL.createObjectURL(pickedFile.value)\r
  return objectUrl\r
}\r
\r
async function countFeatures(layer) {\r
  try {\r
    await layer.when()\r
    if (typeof layer.queryFeatureCount === 'function') {\r
      return await layer.queryFeatureCount()\r
    }\r
  } catch {\r
    // ignore\r
  }\r
  return -1\r
}\r
\r
async function loadCurrent() {\r
  if (!map || !view) {\r
    setStatus('地图尚未就绪', 'err')\r
    return\r
  }\r
  if (!canLoad.value) {\r
    setStatus(sourceMode.value === 'file' ? '请先选择文件' : '请填写远程地址', 'err')\r
    return\r
  }\r
\r
  loading.value = true\r
  setStatus(dataType.value === 'csv' ? '正在加载 CSV…' : '正在加载 GeoJSON…')\r
\r
  try {\r
    removeByPrefix()\r
    const [GeoJSONLayer, CSVLayer] = await loadModules([\r
      'esri/layers/GeoJSONLayer',\r
      'esri/layers/CSVLayer',\r
    ])\r
\r
    let layer\r
    if (dataType.value === 'csv') {\r
      const url = await resolveCsvUrl()\r
      const lon = lonField.value || 'lon'\r
      const lat = latField.value || 'lat'\r
      layer = markRaw(\r
        new CSVLayer({\r
          id: LAYER_ID,\r
          title: 'CSV 点位',\r
          url,\r
          longitudeField: lon,\r
          latitudeField: lat,\r
          elevationInfo: { mode: 'relative-to-ground' },\r
          popupTemplate: buildPopupTemplate(),\r
          renderer: csvRenderer(),\r
          outFields: ['*'],\r
        })\r
      )\r
    } else {\r
      const { url, geometryKind, isSample } = await resolveGeoJsonSource()\r
      layer = markRaw(\r
        new GeoJSONLayer({\r
          id: LAYER_ID,\r
          title: 'GeoJSON 图层',\r
          url,\r
          elevationInfo: { mode: 'on-the-ground' },\r
          popupTemplate: buildPopupTemplate(),\r
          renderer: rendererForGeometry(geometryKind, isSample),\r
          outFields: ['*'],\r
        })\r
      )\r
    }\r
\r
    map.add(layer)\r
    await layer.when()\r
    hasLayer.value = true\r
    featureCount.value = await countFeatures(layer)\r
    const ok = await zoomToLayer(view, layer)\r
    const countHint = featureCount.value >= 0 ? \`，约 \${featureCount.value} 个要素\` : ''\r
    setStatus(ok ? \`加载成功\${countHint}\` : \`已加载\${countHint}（未能自动定位）\`, 'ok')\r
  } catch (err) {\r
    console.error('[loadGeoCsv]', err)\r
    revokeObjectUrl()\r
    removeByPrefix()\r
    const msg = err?.message || '加载失败'\r
    setStatus(\r
      /Failed to fetch|NetworkError|CORS/i.test(msg)\r
        ? '加载失败：无法访问远程地址（请检查链接或跨域 CORS）'\r
        : msg,\r
      'err'\r
    )\r
  } finally {\r
    loading.value = false\r
  }\r
}\r
\r
async function locateLayer() {\r
  if (!map || !view) return\r
  const layer = map.findLayerById(LAYER_ID)\r
  if (!layer) return\r
  locating.value = true\r
  try {\r
    const ok = await zoomToLayer(view, layer)\r
    setStatus(ok ? '已定位到图层' : '未能定位图层范围', ok ? 'ok' : 'err')\r
  } finally {\r
    locating.value = false\r
  }\r
}\r
\r
onMounted(async () => {\r
  try {\r
    const ready = await waitForMapView()\r
    view = markRaw(ready.view)\r
    map = markRaw(ready.map)\r
    mapReady.value = true\r
    setStatus('可粘贴 DataV 等远程 GeoJSON 地址后点击加载')\r
  } catch (err) {\r
    console.error('[loadGeoCsv] waitForMapView', err)\r
    setStatus('地图未就绪', 'err')\r
  }\r
})\r
\r
onBeforeUnmount(() => {\r
  revokeObjectUrl()\r
  removeByPrefix()\r
  map = null\r
  view = null\r
})\r
<\/script>\r
\r
<style scoped>\r
.hint {\r
  margin: 0 0 12px;\r
  font-size: 12px;\r
  line-height: 1.5;\r
  color: var(--color-text-secondary);\r
}\r
\r
.hint code {\r
  font-size: 11px;\r
  padding: 1px 5px;\r
  border-radius: 4px;\r
  background: var(--bg-menu-hover);\r
  border: 1px solid var(--border-color);\r
  color: var(--color-text);\r
}\r
\r
.link {\r
  color: var(--color-accent-strong);\r
  text-decoration: underline;\r
  text-underline-offset: 2px;\r
  font-weight: 600;\r
}\r
\r
.link:hover {\r
  opacity: 0.85;\r
}\r
\r
.field {\r
  display: flex;\r
  flex-direction: column;\r
  gap: 6px;\r
  margin-bottom: 10px;\r
  font-size: 12px;\r
  font-weight: 600;\r
  color: var(--color-text);\r
}\r
\r
.field input[type='text'],\r
.field input[type='url'],\r
.field input[type='file'] {\r
  width: 100%;\r
  box-sizing: border-box;\r
  height: 32px;\r
  padding: 0 10px;\r
  border: 1px solid var(--border-color);\r
  border-radius: 8px;\r
  font-size: 12px;\r
  font-weight: 400;\r
  color: var(--color-text);\r
  background: var(--bg-panel);\r
}\r
\r
.field input[type='file'] {\r
  height: auto;\r
  padding: 6px 8px;\r
}\r
\r
.url-input {\r
  width: 100%;\r
  box-sizing: border-box;\r
  min-height: 68px;\r
  padding: 8px 10px;\r
  border: 1px solid var(--border-color);\r
  border-radius: 8px;\r
  font-size: 12px;\r
  font-weight: 400;\r
  line-height: 1.4;\r
  color: var(--color-text);\r
  background: var(--bg-panel);\r
  resize: vertical;\r
  font-family: ui-monospace, 'Cascadia Code', 'Consolas', monospace;\r
}\r
\r
.field input:focus,\r
.url-input:focus {\r
  outline: none;\r
  border-color: var(--color-accent-strong);\r
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--color-accent) 22%, transparent);\r
}\r
\r
.preset-row {\r
  display: flex;\r
  flex-wrap: wrap;\r
  gap: 6px;\r
}\r
\r
.chip {\r
  height: 26px;\r
  padding: 0 10px;\r
  border-radius: 999px;\r
  border: 1px solid var(--border-color);\r
  background: var(--bg-menu-hover);\r
  color: var(--color-text);\r
  font-size: 11px;\r
  font-weight: 600;\r
  cursor: pointer;\r
}\r
\r
.chip:hover:not(:disabled) {\r
  border-color: var(--color-accent-strong);\r
  color: var(--color-accent-strong);\r
}\r
\r
.chip:disabled {\r
  opacity: 0.45;\r
  cursor: not-allowed;\r
}\r
\r
.seg {\r
  display: flex;\r
  flex-wrap: wrap;\r
  gap: 6px;\r
}\r
\r
.seg-btn {\r
  flex: 1;\r
  min-width: 64px;\r
  height: 30px;\r
  padding: 0 10px;\r
  border-radius: 8px;\r
  border: 1px solid var(--border-color);\r
  background: var(--bg-panel);\r
  color: var(--color-text);\r
  font-size: 12px;\r
  font-weight: 600;\r
  cursor: pointer;\r
  transition:\r
    background 0.15s ease,\r
    border-color 0.15s ease,\r
    color 0.15s ease;\r
}\r
\r
.seg-btn:hover:not(:disabled):not(.active) {\r
  background: var(--bg-menu-hover);\r
  border-color: color-mix(in srgb, var(--color-accent) 45%, var(--border-color));\r
}\r
\r
.seg-btn.active {\r
  color: #fff;\r
  background: var(--color-accent-strong);\r
  border-color: var(--color-accent-strong);\r
}\r
\r
.seg-btn:disabled {\r
  opacity: 0.45;\r
  cursor: not-allowed;\r
}\r
\r
.tip {\r
  margin: 0;\r
  font-size: 11px;\r
  font-weight: 400;\r
  line-height: 1.45;\r
  color: var(--color-text-secondary);\r
}\r
\r
.meta {\r
  margin: 0 0 8px;\r
  font-size: 12px;\r
  font-weight: 500;\r
  color: var(--color-text);\r
}\r
\r
.status {\r
  margin: 0;\r
  font-size: 12px;\r
  line-height: 1.4;\r
  color: var(--color-text-secondary);\r
}\r
\r
.status.ok {\r
  color: #2da44e;\r
}\r
\r
.status.err {\r
  color: #cf222e;\r
}\r
\r
.actions {\r
  display: flex;\r
  flex-wrap: wrap;\r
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
  color: var(--color-text);\r
  background: transparent;\r
  border-color: var(--border-color);\r
}\r
\r
.theme-btn--primary {\r
  color: #fff;\r
  background: var(--color-accent-strong);\r
  border-color: var(--color-accent-strong);\r
  box-shadow: 0 6px 16px color-mix(in srgb, var(--color-accent) 35%, transparent);\r
}\r
</style>\r
`,Ae={class:"field"},je={class:"seg",role:"group","aria-label":"数据类型"},Oe=["disabled"],Ne=["disabled"],Re={class:"field"},Ue={class:"seg",role:"group","aria-label":"数据来源"},Je=["disabled","onClick"],_e={key:0,class:"field"},Fe=["accept","disabled"],Ge={key:0,class:"tip"},Me={key:1,class:"field"},Ve=["placeholder","disabled"],De={class:"preset-row"},Te=["disabled","onClick"],ze={key:1,class:"tip"},We={class:"field"},Ee=["disabled"],Be={class:"field"},Ze=["disabled"],Ye={key:3,class:"meta"},He={class:"actions"},Pe=["disabled"],Ke=["disabled"],Xe=["disabled"],X="widget-loadGeoCsv-",Q="https://geo.datav.aliyun.com/areas_v3/bound/350100_full.json",Qe=Object.assign({name:"loadGeoCsv"},{__name:"index",setup($e){const U=`${X}layer`,$=[{label:"福州市",url:"https://geo.datav.aliyun.com/areas_v3/bound/350100_full.json"},{label:"福建省",url:"https://geo.datav.aliyun.com/areas_v3/bound/350000_full.json"},{label:"全国省界",url:"https://geo.datav.aliyun.com/areas_v3/bound/100000_full.json"}],q=[{value:"sample",label:"样例"},{value:"file",label:"本地"},{value:"url",label:"远程 URL"}];let f=null,I=null,b=null;const u=s(!1),i=s(!1),k=s(!1),L=s(!1),h=s(-1),c=s("geojson"),a=s("url"),v=s(Q),J=s("lon"),_=s("lat"),w=s(null),A=s(""),F=s(null),G=s(""),W=s("info"),ee=z(()=>c.value==="csv"?".csv,text/csv":".geojson,.json,application/geo+json,application/json"),re=z(()=>c.value==="csv"?"https://example.com/points.csv":"https://geo.datav.aliyun.com/areas_v3/bound/350100_full.json"),E=z(()=>a.value==="sample"?!0:a.value==="file"?!!w.value:a.value==="url"?!!v.value:!1);function d(r,e="info"){G.value=r,W.value=e}function C(){b&&(URL.revokeObjectURL(b),b=null)}function j(){var e,o,n,l;if(!f)return;(((l=(n=(o=(e=f.layers)==null?void 0:e.filter)==null?void 0:o.call(e,m=>String(m.id||"").startsWith(X)))==null?void 0:n.toArray)==null?void 0:l.call(n))||[]).forEach(m=>f.remove(m)),L.value=!1,h.value=-1}function ne(){C(),j(),d("已清除图层")}function B(r){c.value!==r&&(c.value=r,w.value=null,A.value="",F.value&&(F.value.value=""),r==="geojson"?(a.value="url",v.value||(v.value=Q)):a.value="sample",d(r==="csv"?"已切换到 CSV":"已切换到 GeoJSON，可粘贴远程地址"))}function te(r){a.value="url",v.value=r.url,d(`已填入「${r.label}」地址，点击加载`,"ok")}function oe(r){var o,n;const e=((n=(o=r==null?void 0:r.target)==null?void 0:o.files)==null?void 0:n[0])||null;w.value=e,A.value=(e==null?void 0:e.name)||""}function Z(){return{title:"{name}",content:[{type:"fields",fieldInfos:[{fieldName:"name",label:"名称"},{fieldName:"adcode",label:"区划码"},{fieldName:"level",label:"等级"},{fieldName:"category",label:"类别"},{fieldName:"value",label:"数值"},{fieldName:"lon",label:"经度"},{fieldName:"lat",label:"纬度"}]}]}}function le(){return{type:"unique-value",field:"category",defaultSymbol:{type:"simple-marker",style:"circle",color:[95,138,100,.9],size:10,outline:{color:[255,255,255,.9],width:1}},uniqueValueInfos:[{value:"公园",symbol:{type:"simple-marker",style:"circle",color:[95,158,100,.95],size:11,outline:{color:[255,255,255,.9],width:1}}},{value:"广场",symbol:{type:"simple-marker",style:"square",color:[230,162,60,.95],size:10,outline:{color:[255,255,255,.9],width:1}}},{value:"文旅",symbol:{type:"simple-marker",style:"diamond",color:[245,108,108,.95],size:12,outline:{color:[255,255,255,.9],width:1}}},{value:"商圈",symbol:{type:"simple-marker",style:"triangle",color:[144,147,153,.95],size:12,outline:{color:[255,255,255,.9],width:1}}}]}}function ae(){return{type:"simple",symbol:{type:"simple-fill",color:[95,138,100,.22],outline:{color:[95,138,100,.95],width:1.25}}}}function se(){return{type:"simple",symbol:{type:"simple-line",color:[95,138,100,.95],width:2}}}function ie(){return{type:"simple",symbol:{type:"point-3d",symbolLayers:[{type:"icon",resource:{primitive:"circle"},size:12,material:{color:[95,138,100,.95]},outline:{color:[255,255,255,.95],size:1}}]},visualVariables:[{type:"size",field:"value",minDataValue:60,maxDataValue:95,minSize:8,maxSize:18}]}}function Y(r){var n;const e=Array.isArray(r==null?void 0:r.features)?r.features:[],o=new Set(e.map(l=>{var m;return String(((m=l==null?void 0:l.geometry)==null?void 0:m.type)||"").toLowerCase()}).filter(Boolean));if([...o].some(l=>l.includes("polygon")))return"polygon";if([...o].some(l=>l.includes("line")))return"polyline";if([...o].some(l=>l.includes("point")))return"point";if((r==null?void 0:r.type)==="Feature"&&((n=r.geometry)!=null&&n.type)){const l=String(r.geometry.type).toLowerCase();if(l.includes("polygon"))return"polygon";if(l.includes("line"))return"polyline";if(l.includes("point"))return"point"}return"unknown"}function ue(r,e){return r==="polygon"?ae():r==="polyline"?se():e?le():{type:"simple",symbol:{type:"simple-marker",style:"circle",color:[95,138,100,.95],size:10,outline:{color:[255,255,255,.9],width:1}}}}async function ce(r){const e=await fetch(r);if(!e.ok)throw new Error(`远程请求失败 HTTP ${e.status}`);const o=await e.text();let n;try{n=JSON.parse(o)}catch{throw new Error("远程内容不是合法 JSON，请确认是 GeoJSON 接口地址")}return C(),b=URL.createObjectURL(new Blob([JSON.stringify(n)],{type:"application/json"})),{url:b,json:n}}async function de(){if(a.value==="sample")return{url:xe,geometryKind:"point",isSample:!0};if(a.value==="file"){if(!w.value)throw new Error("请选择本地文件");const o=await w.value.text();let n;try{n=JSON.parse(o)}catch{throw new Error("本地文件不是合法 JSON")}return C(),b=URL.createObjectURL(new Blob([JSON.stringify(n)],{type:"application/json"})),{url:b,geometryKind:Y(n),isSample:!1}}if(!v.value)throw new Error("请填写远程 GeoJSON 地址");const{url:r,json:e}=await ce(v.value);return{url:r,geometryKind:Y(e),isSample:!1}}async function pe(){if(a.value==="sample")return ke;if(a.value==="url"){if(!v.value)throw new Error("请填写远程 CSV 地址");return v.value}if(!w.value)throw new Error("请选择本地文件");return C(),b=URL.createObjectURL(w.value),b}async function ve(r){try{if(await r.when(),typeof r.queryFeatureCount=="function")return await r.queryFeatureCount()}catch{}return-1}async function me(){if(!f||!I){d("地图尚未就绪","err");return}if(!E.value){d(a.value==="file"?"请先选择文件":"请填写远程地址","err");return}i.value=!0,d(c.value==="csv"?"正在加载 CSV…":"正在加载 GeoJSON…");try{j();const[r,e]=await Ce(["esri/layers/GeoJSONLayer","esri/layers/CSVLayer"]);let o;if(c.value==="csv"){const m=await pe(),M=J.value||"lon",V=_.value||"lat";o=O(new e({id:U,title:"CSV 点位",url:m,longitudeField:M,latitudeField:V,elevationInfo:{mode:"relative-to-ground"},popupTemplate:Z(),renderer:ie(),outFields:["*"]}))}else{const{url:m,geometryKind:M,isSample:V}=await de();o=O(new r({id:U,title:"GeoJSON 图层",url:m,elevationInfo:{mode:"on-the-ground"},popupTemplate:Z(),renderer:ue(M,V),outFields:["*"]}))}f.add(o),await o.when(),L.value=!0,h.value=await ve(o);const n=await K(I,o),l=h.value>=0?`，约 ${h.value} 个要素`:"";d(n?`加载成功${l}`:`已加载${l}（未能自动定位）`,"ok")}catch(r){console.error("[loadGeoCsv]",r),C(),j();const e=(r==null?void 0:r.message)||"加载失败";d(/Failed to fetch|NetworkError|CORS/i.test(e)?"加载失败：无法访问远程地址（请检查链接或跨域 CORS）":e,"err")}finally{i.value=!1}}async function ye(){if(!f||!I)return;const r=f.findLayerById(U);if(r){k.value=!0;try{const e=await K(I,r);d(e?"已定位到图层":"未能定位图层范围",e?"ok":"err")}finally{k.value=!1}}}return be(async()=>{try{const r=await Se();I=O(r.view),f=O(r.map),u.value=!0,d("可粘贴 DataV 等远程 GeoJSON 地址后点击加载")}catch(r){console.error("[loadGeoCsv] waitForMapView",r),d("地图未就绪","err")}}),ge(()=>{C(),j(),f=null,I=null}),(r,e)=>{const o=he("WidgetShell");return p(),we(o,{title:"GeoJSON / CSV",position:"left-top","max-width":440,source:Ie(Le)},{footer:H(()=>[t("div",He,[t("button",{type:"button",class:"theme-btn theme-btn--ghost",disabled:!u.value||i.value||!L.value,onClick:ne}," 清除 ",8,Pe),t("button",{type:"button",class:"theme-btn theme-btn--ghost",disabled:!u.value||i.value||!L.value||k.value,onClick:ye},g(k.value?"定位中…":"定位"),9,Ke),t("button",{type:"button",class:"theme-btn theme-btn--primary",disabled:!u.value||i.value||!E.value,onClick:me},g(i.value?"加载中…":"加载"),9,Xe)])]),default:H(()=>[e[11]||(e[11]=t("p",{class:"hint"},[S(" 演示 "),t("code",null,"GeoJSONLayer"),S(" / "),t("code",null,"CSVLayer"),S("。GeoJSON 可粘贴远程 JSON 地址（如 "),t("a",{class:"link",href:"https://datav.aliyun.com/portal/school/atlas/area_selector",target:"_blank",rel:"noopener noreferrer"},"DataV 选区"),S(" 提供的行政区划边界），点击要素查看 Popup。 ")],-1)),t("div",Ae,[e[5]||(e[5]=t("span",null,"数据类型",-1)),t("div",je,[t("button",{type:"button",class:N(["seg-btn",{active:c.value==="geojson"}]),disabled:!u.value||i.value,onClick:e[0]||(e[0]=n=>B("geojson"))}," GeoJSON ",10,Oe),t("button",{type:"button",class:N(["seg-btn",{active:c.value==="csv"}]),disabled:!u.value||i.value,onClick:e[1]||(e[1]=n=>B("csv"))}," CSV ",10,Ne)])]),t("div",Re,[e[6]||(e[6]=t("span",null,"数据来源",-1)),t("div",Ue,[(p(),y(R,null,P(q,n=>t("button",{key:n.value,type:"button",class:N(["seg-btn",{active:a.value===n.value}]),disabled:!u.value||i.value,onClick:l=>a.value=n.value},g(n.label),11,Je)),64))])]),a.value==="file"?(p(),y("div",_e,[e[7]||(e[7]=t("span",null,"本地文件",-1)),t("input",{ref_key:"fileInput",ref:F,type:"file",accept:ee.value,disabled:!u.value||i.value,onChange:oe},null,40,Fe),A.value?(p(),y("p",Ge,"已选："+g(A.value),1)):x("",!0)])):x("",!0),a.value==="url"?(p(),y("div",Me,[t("span",null,g(c.value==="geojson"?"远程 GeoJSON 地址":"远程 CSV 地址"),1),D(t("textarea",{"onUpdate:modelValue":e[2]||(e[2]=n=>v.value=n),class:"url-input",rows:"3",placeholder:re.value,disabled:!u.value||i.value,spellcheck:"false"},null,8,Ve),[[T,v.value,void 0,{trim:!0}]]),c.value==="geojson"?(p(),y(R,{key:0},[t("div",De,[(p(),y(R,null,P($,n=>t("button",{key:n.url,type:"button",class:"chip",disabled:!u.value||i.value,onClick:l=>te(n)},g(n.label),9,Te)),64))]),e[8]||(e[8]=t("p",{class:"tip"},[S(" 在 "),t("a",{class:"link",href:"https://datav.aliyun.com/portal/school/atlas/area_selector",target:"_blank",rel:"noopener noreferrer"},"DataV.GeoAtlas 选区"),S(" 选中区域后，复制其 JSON 接口地址粘贴到上方即可加载。 ")],-1))],64)):(p(),y("p",ze,"远程 CSV 需可跨域访问，并含经纬度列。"))])):x("",!0),c.value==="csv"&&a.value!=="sample"?(p(),y(R,{key:2},[t("label",We,[e[9]||(e[9]=t("span",null,"经度字段",-1)),D(t("input",{"onUpdate:modelValue":e[3]||(e[3]=n=>J.value=n),type:"text",disabled:!u.value||i.value},null,8,Ee),[[T,J.value,void 0,{trim:!0}]])]),t("label",Be,[e[10]||(e[10]=t("span",null,"纬度字段",-1)),D(t("input",{"onUpdate:modelValue":e[4]||(e[4]=n=>_.value=n),type:"text",disabled:!u.value||i.value},null,8,Ze),[[T,_.value,void 0,{trim:!0}]])])],64)):x("",!0),h.value>=0?(p(),y("p",Ye,"当前要素约 "+g(h.value)+" 个",1)):x("",!0),G.value?(p(),y("p",{key:4,class:N(["status",W.value])},g(G.value),3)):x("",!0)]),_:1},8,["source"])}}}),nr=fe(Qe,[["__scopeId","data-v-48854d88"]]);export{nr as default};
