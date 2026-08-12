import{_ as tr,o as ar,m as d,l as z,a as or,c as lr,w as N,u as ir,r as m,b as U,d as E,e as p,f as q,t as S,p as sr,g as $,F as cr,h as ur,n as W,i as X}from"./index-BkBnj0TF.js";import{w as yr}from"./waitForMapView-tLU6yz8E.js";const pr=`<!--\r
 * @Author: luobr\r
 * @Date: 2026-08-11\r
 * @Description: 缓冲区 / 叠加分析 — Sketch + geometryEngine.buffer + 相交高亮\r
-->\r
<template>\r
  <WidgetShell title="缓冲叠加" position="left-top" :max-width="400" :source="source">\r
    <p class="hint">\r
      绘制点/线/面后生成缓冲区，并与样例兴趣点做相交叠加，高亮落入缓冲区内的点。全程客户端\r
      <code>geometryEngine</code>，不依赖外网分析服务。\r
    </p>\r
\r
    <div class="field">\r
      <span class="label">缓冲距离：{{ distance }} 米</span>\r
      <el-slider\r
        v-model="distance"\r
        :min="100"\r
        :max="3000"\r
        :step="100"\r
        :disabled="!mapReady || busy"\r
        @change="rebuildBuffer"\r
      />\r
    </div>\r
\r
    <div class="field">\r
      <span class="label">绘制类型</span>\r
      <div class="tool-row">\r
        <button\r
          v-for="tool in tools"\r
          :key="tool.type"\r
          type="button"\r
          class="tool-btn"\r
          :class="{ active: activeTool === tool.type }"\r
          :disabled="!mapReady || busy"\r
          @click="startDraw(tool.type)"\r
        >\r
          {{ tool.label }}\r
        </button>\r
      </div>\r
    </div>\r
\r
    <p v-if="statusText" class="status" :class="statusType">{{ statusText }}</p>\r
    <p v-if="hitCount >= 0" class="result">叠加命中：{{ hitCount }} 个兴趣点</p>\r
\r
    <template #footer>\r
      <div class="actions">\r
        <button\r
          type="button"\r
          class="theme-btn theme-btn--ghost"\r
          :disabled="!mapReady || busy"\r
          @click="clearAll"\r
        >\r
          清除\r
        </button>\r
        <button\r
          type="button"\r
          class="theme-btn theme-btn--primary"\r
          :disabled="!mapReady || busy || sampleLoaded"\r
          @click="loadSample"\r
        >\r
          {{ sampleLoaded ? '样例已加载' : '加载样例点' }}\r
        </button>\r
      </div>\r
    </template>\r
  </WidgetShell>\r
</template>\r
\r
<script setup>\r
import { ref, onMounted, onBeforeUnmount, markRaw } from 'vue'\r
import { loadModules } from 'esri-loader'\r
import { waitForMapView } from '@/sdk/waitForMapView.js'\r
import source from './index.vue?raw'\r
\r
defineOptions({ name: 'bufferOverlay' })\r
\r
const LAYER_ID_PREFIX = 'widget-bufferOverlay-'\r
const SAMPLE_COUNT = 60\r
\r
const tools = [\r
  { type: 'point', label: '点' },\r
  { type: 'polyline', label: '线' },\r
  { type: 'polygon', label: '面' },\r
]\r
\r
let view = null\r
let map = null\r
let sketchLayer = null\r
let bufferLayer = null\r
let sampleLayer = null\r
let sketchVM = null\r
let geometryEngine = null\r
let GraphicCtor = null\r
let GraphicsLayerCtor = null\r
let sketchCreateHandle = null\r
let activeDrawGraphic = null\r
let highlightHandle = null\r
let sampleLayerView = null\r
\r
const mapReady = ref(false)\r
const busy = ref(false)\r
const sampleLoaded = ref(false)\r
const activeTool = ref('')\r
const distance = ref(800)\r
const hitCount = ref(-1)\r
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
  const list =\r
    typeof map.layers.filter === 'function'\r
      ? map.layers.filter((layer) => String(layer.id || '').startsWith(LAYER_ID_PREFIX))\r
      : []\r
  const arr = typeof list.toArray === 'function' ? list.toArray() : [...list]\r
  arr.forEach((layer) => map.remove(layer))\r
}\r
\r
function destroySketch() {\r
  try {\r
    sketchCreateHandle?.remove?.()\r
  } catch {\r
    /* ignore */\r
  }\r
  sketchCreateHandle = null\r
  if (sketchVM) {\r
    try {\r
      sketchVM.cancel?.()\r
      sketchVM.destroy?.()\r
    } catch {\r
      /* ignore */\r
    }\r
    sketchVM = null\r
  }\r
  activeTool.value = ''\r
}\r
\r
function ensureLayers() {\r
  if (!GraphicsLayerCtor || !map) return\r
  if (!sketchLayer) {\r
    sketchLayer = markRaw(\r
      new GraphicsLayerCtor({\r
        id: \`\${LAYER_ID_PREFIX}sketch\`,\r
        title: '缓冲分析-绘制',\r
        elevationInfo: { mode: 'on-the-ground' },\r
      })\r
    )\r
    map.add(sketchLayer)\r
  }\r
  if (!bufferLayer) {\r
    bufferLayer = markRaw(\r
      new GraphicsLayerCtor({\r
        id: \`\${LAYER_ID_PREFIX}buffer\`,\r
        title: '缓冲分析-缓冲区',\r
        elevationInfo: { mode: 'on-the-ground' },\r
      })\r
    )\r
    map.add(bufferLayer)\r
  }\r
}\r
\r
function getCenter() {\r
  const c = view?.center\r
  return {\r
    lon: Number.isFinite(c?.longitude) ? c.longitude : 113.26,\r
    lat: Number.isFinite(c?.latitude) ? c.latitude : 35.17,\r
  }\r
}\r
\r
async function loadSample() {\r
  if (!map || !view || sampleLoaded.value) return\r
  busy.value = true\r
  setStatus('正在生成样例兴趣点…')\r
  try {\r
    const [FeatureLayer, Graphic, Point] = await loadModules([\r
      'esri/layers/FeatureLayer',\r
      'esri/Graphic',\r
      'esri/geometry/Point',\r
    ])\r
    ensureLayers()\r
\r
    const { lon, lat } = getCenter()\r
    const graphics = []\r
    for (let i = 0; i < SAMPLE_COUNT; i += 1) {\r
      const a = Math.random() * Math.PI * 2\r
      const r = Math.random() * 0.035\r
      graphics.push(\r
        new Graphic({\r
          geometry: new Point({\r
            longitude: lon + Math.cos(a) * r,\r
            latitude: lat + Math.sin(a) * r * 0.85,\r
            spatialReference: { wkid: 4326 },\r
          }),\r
          attributes: {\r
            ObjectID: i + 1,\r
            name: \`兴趣点-\${i + 1}\`,\r
            category: ['学校', '医院', '公园', '商业'][i % 4],\r
          },\r
        })\r
      )\r
    }\r
\r
    if (sampleLayer) {\r
      map.remove(sampleLayer)\r
      sampleLayer = null\r
    }\r
\r
    sampleLayer = markRaw(\r
      new FeatureLayer({\r
        id: \`\${LAYER_ID_PREFIX}sample\`,\r
        title: '缓冲分析-样例点',\r
        source: graphics,\r
        objectIdField: 'ObjectID',\r
        fields: [\r
          { name: 'ObjectID', type: 'oid' },\r
          { name: 'name', type: 'string' },\r
          { name: 'category', type: 'string' },\r
        ],\r
        geometryType: 'point',\r
        spatialReference: { wkid: 4326 },\r
        elevationInfo: { mode: 'relative-to-ground', offset: 8 },\r
        renderer: {\r
          type: 'simple',\r
          symbol: {\r
            type: 'point-3d',\r
            symbolLayers: [\r
              {\r
                type: 'icon',\r
                resource: { primitive: 'circle' },\r
                material: { color: [100, 116, 139, 0.9] },\r
                size: 8,\r
                outline: { color: [255, 255, 255, 0.9], size: 1 },\r
              },\r
            ],\r
          },\r
        },\r
        popupTemplate: {\r
          title: '{name}',\r
          content: '类别：{category}',\r
        },\r
        outFields: ['*'],\r
      })\r
    )\r
    map.add(sampleLayer)\r
    await sampleLayer.when()\r
    sampleLayerView = markRaw(await view.whenLayerView(sampleLayer))\r
    sampleLoaded.value = true\r
    setStatus(\`已加载 \${SAMPLE_COUNT} 个样例点，请绘制图形并生成缓冲\`, 'ok')\r
  } catch (err) {\r
    console.error('[bufferOverlay] sample', err)\r
    setStatus(\`样例加载失败：\${err?.message || err}\`, 'error')\r
  } finally {\r
    busy.value = false\r
  }\r
}\r
\r
function clearHitHighlight() {\r
  try {\r
    highlightHandle?.remove?.()\r
  } catch {\r
    /* ignore */\r
  }\r
  highlightHandle = null\r
}\r
\r
async function runOverlay(bufferGeometry) {\r
  if (!sampleLayer || !bufferGeometry || !view) {\r
    hitCount.value = 0\r
    return\r
  }\r
  clearHitHighlight()\r
\r
  const query = sampleLayer.createQuery()\r
  query.returnGeometry = true\r
  query.outFields = ['ObjectID', 'name', 'category']\r
  const { features } = await sampleLayer.queryFeatures(query)\r
  const hitIds = []\r
  features.forEach((f) => {\r
    if (f.geometry && geometryEngine.intersects(bufferGeometry, f.geometry)) {\r
      hitIds.push(f.attributes.ObjectID)\r
    }\r
  })\r
  hitCount.value = hitIds.length\r
\r
  if (!sampleLayerView) {\r
    sampleLayerView = markRaw(await view.whenLayerView(sampleLayer))\r
  }\r
  if (hitIds.length) {\r
    highlightHandle = sampleLayerView.highlight(hitIds)\r
  }\r
\r
  setStatus(\r
    hitIds.length\r
      ? \`缓冲完成，命中 \${hitIds.length} 个兴趣点（高亮）\`\r
      : '缓冲完成，缓冲区内无兴趣点',\r
    'ok'\r
  )\r
}\r
\r
async function applyBuffer(geometry) {\r
  if (!geometry || !geometryEngine || !bufferLayer || !GraphicCtor) return\r
  bufferLayer.removeAll()\r
\r
  let input = geometry\r
  if (geometry.type === 'point' || geometry.type === 'polyline' || geometry.type === 'polygon') {\r
    // geodesicBuffer 对地理坐标系更稳妥\r
    const buffered = geometryEngine.geodesicBuffer(input, distance.value, 'meters')\r
    if (!buffered) {\r
      setStatus('缓冲区生成失败', 'error')\r
      return\r
    }\r
    const bufferGraphic = markRaw(\r
      new GraphicCtor({\r
        geometry: buffered,\r
        symbol: {\r
          type: 'polygon-3d',\r
          symbolLayers: [\r
            {\r
              type: 'fill',\r
              material: { color: [64, 158, 255, 0.28] },\r
              outline: { color: [64, 158, 255, 0.95], size: 2 },\r
            },\r
          ],\r
        },\r
      })\r
    )\r
    bufferLayer.add(bufferGraphic)\r
    await runOverlay(buffered)\r
  }\r
}\r
\r
function rebuildBuffer() {\r
  if (!activeDrawGraphic?.geometry) return\r
  applyBuffer(activeDrawGraphic.geometry).catch((err) => {\r
    console.error('[bufferOverlay] rebuild', err)\r
    setStatus(\`更新缓冲失败：\${err?.message || err}\`, 'error')\r
  })\r
}\r
\r
async function startDraw(toolType) {\r
  if (!view || !map) return\r
  busy.value = true\r
  try {\r
    ensureLayers()\r
    if (!sampleLoaded.value) {\r
      await loadSample()\r
    }\r
\r
    const [SketchViewModel] = await loadModules([\r
      'esri/widgets/Sketch/SketchViewModel',\r
    ])\r
\r
    destroySketch()\r
    sketchLayer.removeAll()\r
    bufferLayer.removeAll()\r
    clearHitHighlight()\r
    hitCount.value = -1\r
    activeDrawGraphic = null\r
\r
    sketchVM = markRaw(\r
      new SketchViewModel({\r
        view,\r
        layer: sketchLayer,\r
        polygonSymbol: {\r
          type: 'polygon-3d',\r
          symbolLayers: [\r
            {\r
              type: 'fill',\r
              material: { color: [255, 180, 0, 0.25] },\r
              outline: { color: [255, 140, 0, 1], size: 2 },\r
            },\r
          ],\r
        },\r
        polylineSymbol: {\r
          type: 'line-3d',\r
          symbolLayers: [\r
            {\r
              type: 'line',\r
              material: { color: [255, 140, 0, 1] },\r
              size: 3,\r
            },\r
          ],\r
        },\r
        pointSymbol: {\r
          type: 'point-3d',\r
          symbolLayers: [\r
            {\r
              type: 'icon',\r
              resource: { primitive: 'circle' },\r
              material: { color: [255, 140, 0, 1] },\r
              size: 12,\r
              outline: { color: [255, 255, 255, 1], size: 1 },\r
            },\r
          ],\r
        },\r
      })\r
    )\r
\r
    sketchCreateHandle = sketchVM.on('create', (event) => {\r
      if (event.state !== 'complete' || !event.graphic) return\r
      activeDrawGraphic = event.graphic\r
      activeTool.value = ''\r
      applyBuffer(event.graphic.geometry).catch((err) => {\r
        console.error('[bufferOverlay] buffer', err)\r
        setStatus(\`缓冲失败：\${err?.message || err}\`, 'error')\r
      })\r
    })\r
\r
    activeTool.value = toolType\r
    sketchVM.create(toolType)\r
    setStatus(\r
      toolType === 'point'\r
        ? '请在地图上点击放置点'\r
        : toolType === 'polyline'\r
          ? '请绘制折线，双击结束'\r
          : '请绘制多边形，双击结束',\r
      'ok'\r
    )\r
  } catch (err) {\r
    console.error('[bufferOverlay] draw', err)\r
    setStatus(\`启动绘制失败：\${err?.message || err}\`, 'error')\r
  } finally {\r
    busy.value = false\r
  }\r
}\r
\r
function clearAll() {\r
  destroySketch()\r
  sketchLayer?.removeAll?.()\r
  bufferLayer?.removeAll?.()\r
  clearHitHighlight()\r
  activeDrawGraphic = null\r
  hitCount.value = -1\r
  setStatus('已清除绘制与缓冲区')\r
}\r
\r
onMounted(async () => {\r
  try {\r
    const ready = await waitForMapView()\r
    view = markRaw(ready.view)\r
    map = markRaw(ready.map)\r
    const [geometryEngineMod, Graphic, GraphicsLayer] = await loadModules([\r
      'esri/geometry/geometryEngine',\r
      'esri/Graphic',\r
      'esri/layers/GraphicsLayer',\r
    ])\r
    geometryEngine = geometryEngineMod\r
    GraphicCtor = Graphic\r
    GraphicsLayerCtor = GraphicsLayer\r
    ensureLayers()\r
    mapReady.value = true\r
    setStatus('地图就绪。建议先加载样例点，再绘制点/线/面做缓冲叠加')\r
    await loadSample()\r
  } catch (err) {\r
    console.error('[bufferOverlay]', err)\r
    setStatus(err?.message || '地图未就绪', 'error')\r
  }\r
})\r
\r
onBeforeUnmount(() => {\r
  destroySketch()\r
  clearHitHighlight()\r
  removeByPrefix()\r
  sketchLayer = null\r
  bufferLayer = null\r
  sampleLayer = null\r
  sampleLayerView = null\r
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
    padding: 0 4px;\r
    border-radius: 4px;\r
    background: color-mix(in srgb, var(--color-accent, #409eff) 12%, transparent);\r
  }\r
}\r
\r
.field {\r
  display: flex;\r
  flex-direction: column;\r
  gap: 8px;\r
  margin-bottom: 12px;\r
  text-align: left;\r
}\r
\r
.label {\r
  font-size: 12px;\r
  font-weight: 600;\r
  color: var(--color-text-secondary, #656d76);\r
}\r
\r
.tool-row {\r
  display: flex;\r
  flex-wrap: wrap;\r
  gap: 8px;\r
}\r
\r
.tool-btn {\r
  min-width: 56px;\r
  height: 32px;\r
  padding: 0 12px;\r
  border-radius: 999px;\r
  border: 1px solid var(--border-color, #d0d7de);\r
  background: transparent;\r
  color: var(--color-text, #303133);\r
  font-size: 13px;\r
  font-weight: 600;\r
  cursor: pointer;\r
\r
  &:disabled {\r
    opacity: 0.45;\r
    cursor: not-allowed;\r
  }\r
\r
  &.active {\r
    color: #fff;\r
    background: var(--color-accent-strong, #409eff);\r
    border-color: var(--color-accent-strong, #409eff);\r
  }\r
}\r
\r
.status {\r
  margin: 0 0 6px;\r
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
.result {\r
  margin: 0;\r
  font-size: 12px;\r
  font-weight: 600;\r
  color: var(--color-accent-strong, #409eff);\r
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
\r
  &:disabled {\r
    opacity: 0.45;\r
    cursor: not-allowed;\r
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
}\r
\r
:deep(.el-slider) {\r
  width: 100%;\r
  padding: 0 8px;\r
}\r
</style>\r
`,dr={class:"field"},fr={class:"label"},mr={class:"field"},hr={class:"tool-row"},gr=["disabled","onClick"],br={key:1,class:"result"},vr={class:"actions"},wr=["disabled"],Lr=["disabled"],R="widget-bufferOverlay-",Y=60,kr=Object.assign({name:"bufferOverlay"},{__name:"index",setup(xr){const Q=[{type:"point",label:"点"},{type:"polyline",label:"线"},{type:"polygon",label:"面"}];let c=null,a=null,u=null,o=null,l=null,y=null,_=null,O=null,I=null,h=null,g=null,b=null,w=null;const L=m(!1),f=m(!1),k=m(!1),M=m(""),G=m(800),v=m(-1),V=m(""),B=m("info");function i(r,e="info"){V.value=r,B.value=e}function J(){if(!(a!=null&&a.layers))return;const r=typeof a.layers.filter=="function"?a.layers.filter(n=>String(n.id||"").startsWith(R)):[];(typeof r.toArray=="function"?r.toArray():[...r]).forEach(n=>a.remove(n))}function F(){var r,e,n;try{(r=h==null?void 0:h.remove)==null||r.call(h)}catch{}if(h=null,y){try{(e=y.cancel)==null||e.call(y),(n=y.destroy)==null||n.call(y)}catch{}y=null}M.value=""}function A(){!I||!a||(u||(u=d(new I({id:`${R}sketch`,title:"缓冲分析-绘制",elevationInfo:{mode:"on-the-ground"}})),a.add(u)),o||(o=d(new I({id:`${R}buffer`,title:"缓冲分析-缓冲区",elevationInfo:{mode:"on-the-ground"}})),a.add(o)))}function K(){const r=c==null?void 0:c.center;return{lon:Number.isFinite(r==null?void 0:r.longitude)?r.longitude:113.26,lat:Number.isFinite(r==null?void 0:r.latitude)?r.latitude:35.17}}async function D(){if(!(!a||!c||k.value)){f.value=!0,i("正在生成样例兴趣点…");try{const[r,e,n]=await z(["esri/layers/FeatureLayer","esri/Graphic","esri/geometry/Point"]);A();const{lon:t,lat:s}=K(),T=[];for(let x=0;x<Y;x+=1){const j=Math.random()*Math.PI*2,H=Math.random()*.035;T.push(new e({geometry:new n({longitude:t+Math.cos(j)*H,latitude:s+Math.sin(j)*H*.85,spatialReference:{wkid:4326}}),attributes:{ObjectID:x+1,name:`兴趣点-${x+1}`,category:["学校","医院","公园","商业"][x%4]}}))}l&&(a.remove(l),l=null),l=d(new r({id:`${R}sample`,title:"缓冲分析-样例点",source:T,objectIdField:"ObjectID",fields:[{name:"ObjectID",type:"oid"},{name:"name",type:"string"},{name:"category",type:"string"}],geometryType:"point",spatialReference:{wkid:4326},elevationInfo:{mode:"relative-to-ground",offset:8},renderer:{type:"simple",symbol:{type:"point-3d",symbolLayers:[{type:"icon",resource:{primitive:"circle"},material:{color:[100,116,139,.9]},size:8,outline:{color:[255,255,255,.9],size:1}}]}},popupTemplate:{title:"{name}",content:"类别：{category}"},outFields:["*"]})),a.add(l),await l.when(),w=d(await c.whenLayerView(l)),k.value=!0,i(`已加载 ${Y} 个样例点，请绘制图形并生成缓冲`,"ok")}catch(r){console.error("[bufferOverlay] sample",r),i(`样例加载失败：${(r==null?void 0:r.message)||r}`,"error")}finally{f.value=!1}}}function C(){var r;try{(r=b==null?void 0:b.remove)==null||r.call(b)}catch{}b=null}async function Z(r){if(!l||!r||!c){v.value=0;return}C();const e=l.createQuery();e.returnGeometry=!0,e.outFields=["ObjectID","name","category"];const{features:n}=await l.queryFeatures(e),t=[];n.forEach(s=>{s.geometry&&_.intersects(r,s.geometry)&&t.push(s.attributes.ObjectID)}),v.value=t.length,w||(w=d(await c.whenLayerView(l))),t.length&&(b=w.highlight(t)),i(t.length?`缓冲完成，命中 ${t.length} 个兴趣点（高亮）`:"缓冲完成，缓冲区内无兴趣点","ok")}async function P(r){if(!r||!_||!o||!O)return;o.removeAll();let e=r;if(r.type==="point"||r.type==="polyline"||r.type==="polygon"){const n=_.geodesicBuffer(e,G.value,"meters");if(!n){i("缓冲区生成失败","error");return}const t=d(new O({geometry:n,symbol:{type:"polygon-3d",symbolLayers:[{type:"fill",material:{color:[64,158,255,.28]},outline:{color:[64,158,255,.95],size:2}}]}}));o.add(t),await Z(n)}}function rr(){g!=null&&g.geometry&&P(g.geometry).catch(r=>{console.error("[bufferOverlay] rebuild",r),i(`更新缓冲失败：${(r==null?void 0:r.message)||r}`,"error")})}async function er(r){if(!(!c||!a)){f.value=!0;try{A(),k.value||await D();const[e]=await z(["esri/widgets/Sketch/SketchViewModel"]);F(),u.removeAll(),o.removeAll(),C(),v.value=-1,g=null,y=d(new e({view:c,layer:u,polygonSymbol:{type:"polygon-3d",symbolLayers:[{type:"fill",material:{color:[255,180,0,.25]},outline:{color:[255,140,0,1],size:2}}]},polylineSymbol:{type:"line-3d",symbolLayers:[{type:"line",material:{color:[255,140,0,1]},size:3}]},pointSymbol:{type:"point-3d",symbolLayers:[{type:"icon",resource:{primitive:"circle"},material:{color:[255,140,0,1]},size:12,outline:{color:[255,255,255,1],size:1}}]}})),h=y.on("create",n=>{n.state!=="complete"||!n.graphic||(g=n.graphic,M.value="",P(n.graphic.geometry).catch(t=>{console.error("[bufferOverlay] buffer",t),i(`缓冲失败：${(t==null?void 0:t.message)||t}`,"error")}))}),M.value=r,y.create(r),i(r==="point"?"请在地图上点击放置点":r==="polyline"?"请绘制折线，双击结束":"请绘制多边形，双击结束","ok")}catch(e){console.error("[bufferOverlay] draw",e),i(`启动绘制失败：${(e==null?void 0:e.message)||e}`,"error")}finally{f.value=!1}}}function nr(){var r,e;F(),(r=u==null?void 0:u.removeAll)==null||r.call(u),(e=o==null?void 0:o.removeAll)==null||e.call(o),C(),g=null,v.value=-1,i("已清除绘制与缓冲区")}return ar(async()=>{try{const r=await yr();c=d(r.view),a=d(r.map);const[e,n,t]=await z(["esri/geometry/geometryEngine","esri/Graphic","esri/layers/GraphicsLayer"]);_=e,O=n,I=t,A(),L.value=!0,i("地图就绪。建议先加载样例点，再绘制点/线/面做缓冲叠加"),await D()}catch(r){console.error("[bufferOverlay]",r),i((r==null?void 0:r.message)||"地图未就绪","error")}}),or(()=>{F(),C(),J(),u=null,o=null,l=null,w=null,c=null,a=null}),(r,e)=>{const n=U("el-slider"),t=U("WidgetShell");return E(),lr(t,{title:"缓冲叠加",position:"left-top","max-width":400,source:ir(pr)},{footer:N(()=>[p("div",vr,[p("button",{type:"button",class:"theme-btn theme-btn--ghost",disabled:!L.value||f.value,onClick:nr}," 清除 ",8,wr),p("button",{type:"button",class:"theme-btn theme-btn--primary",disabled:!L.value||f.value||k.value,onClick:D},S(k.value?"样例已加载":"加载样例点"),9,Lr)])]),default:N(()=>[e[2]||(e[2]=p("p",{class:"hint"},[q(" 绘制点/线/面后生成缓冲区，并与样例兴趣点做相交叠加，高亮落入缓冲区内的点。全程客户端 "),p("code",null,"geometryEngine"),q("，不依赖外网分析服务。 ")],-1)),p("div",dr,[p("span",fr,"缓冲距离："+S(G.value)+" 米",1),sr(n,{modelValue:G.value,"onUpdate:modelValue":e[0]||(e[0]=s=>G.value=s),min:100,max:3e3,step:100,disabled:!L.value||f.value,onChange:rr},null,8,["modelValue","disabled"])]),p("div",mr,[e[1]||(e[1]=p("span",{class:"label"},"绘制类型",-1)),p("div",hr,[(E(),$(cr,null,ur(Q,s=>p("button",{key:s.type,type:"button",class:W(["tool-btn",{active:M.value===s.type}]),disabled:!L.value||f.value,onClick:T=>er(s.type)},S(s.label),11,gr)),64))])]),V.value?(E(),$("p",{key:0,class:W(["status",B.value])},S(V.value),3)):X("",!0),v.value>=0?(E(),$("p",br,"叠加命中："+S(v.value)+" 个兴趣点",1)):X("",!0)]),_:1},8,["source"])}}}),Ir=tr(kr,[["__scopeId","data-v-f6743d7d"]]);export{Ir as default};
