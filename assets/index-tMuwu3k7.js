import{_ as K,o as Q,m as w,a as Z,c as rr,w as B,u as er,l as nr,r as c,b as tr,d as V,e as t,f as $,j as C,x as ar,t as k,v as F,g as or,n as lr,i as ir,E as X}from"./index-KPTzmcoZ.js";import{w as sr}from"./waitForMapView-tLU6yz8E.js";const cr=`<!--
 * @Author: luobr
 * @Date: 2022-04-12 23:03:14
 * @LastEditors: luobr
 * @LastEditTime: 2026-07-16 21:20:00
 * @Description: 水面模拟 — WaterSymbol3DLayer / polygon 示意
-->
<template>\r
  <WidgetShell title="水面模拟" position="left-top" :max-width="400" :source="source">\r
    <p class="hint">\r
      使用 <code>WaterSymbol3DLayer</code> 在当前视图中心附近放置示意水面 polygon，可调节波浪强度与方向。离开页面会自动清除图层。\r
    </p>\r
\r
    <label class="field">\r
      <span>波浪强度</span>\r
      <select v-model="waveStrength" :disabled="!mapReady || !waterLoaded" @change="updateSymbol">\r
        <option value="calm">平静 (calm)</option>\r
        <option value="rippled">涟漪 (rippled)</option>\r
        <option value="slight">轻微 (slight)</option>\r
        <option value="moderate">中等 (moderate)</option>\r
      </select>\r
    </label>\r
\r
    <label class="field">\r
      <span>波浪方向（°，0=向北）：{{ waveDirection }}</span>\r
      <input\r
        v-model.number="waveDirection"\r
        type="range"\r
        min="0"\r
        max="360"\r
        step="10"\r
        :disabled="!mapReady || !waterLoaded"\r
        @input="updateSymbol"\r
      />\r
    </label>\r
\r
    <label class="field">\r
      <span>水面尺寸（米）：{{ halfSize * 2 }}</span>\r
      <input\r
        v-model.number="halfSize"\r
        type="range"\r
        min="50"\r
        max="500"\r
        step="25"\r
        :disabled="!mapReady || !waterLoaded"\r
        @change="rebuildWater"\r
      />\r
    </label>\r
\r
    <p v-if="statusText" class="status" :class="statusType">{{ statusText }}</p>\r
\r
    <template #footer>\r
      <div class="actions">\r
        <button\r
          type="button"\r
          class="theme-btn theme-btn--ghost"\r
          :disabled="!mapReady || !waterLoaded"\r
          @click="clearWater"\r
        >\r
          清除水面\r
        </button>\r
        <button\r
          type="button"\r
          class="theme-btn theme-btn--primary"\r
          :disabled="!mapReady || loading"\r
          @click="placeWater"\r
        >\r
          {{ loading ? '放置中…' : waterLoaded ? '重新放置' : '在视图中心放置' }}\r
        </button>\r
      </div>\r
    </template>\r
  </WidgetShell>\r
</template>\r
\r
<script setup>\r
import { ref, onMounted, onBeforeUnmount, markRaw } from 'vue'\r
import { loadModules } from 'esri-loader'\r
import { ElMessage } from 'element-plus'\r
import { waitForMapView } from '@/sdk/waitForMapView.js'\r
import source from './index.vue?raw'\r
\r
defineOptions({ name: 'waterSimulation' })\r
\r
const LAYER_ID_PREFIX = 'widget-waterSimulation-'\r
\r
let view = null\r
let map = null\r
let graphicsLayer = null\r
let GraphicCtor = null\r
let PolygonCtor = null\r
let PointCtor = null\r
let webMercatorUtils = null\r
let centerPoint = null\r
\r
const mapReady = ref(false)\r
const loading = ref(false)\r
const waterLoaded = ref(false)\r
const waveStrength = ref('moderate')\r
const waveDirection = ref(180)\r
const halfSize = ref(150)\r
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
  graphicsLayer = null\r
}\r
\r
function waterSymbol() {\r
  return {\r
    type: 'polygon-3d',\r
    symbolLayers: [\r
      {\r
        type: 'water',\r
        color: '#4e8bb8',\r
        waveStrength: waveStrength.value,\r
        waveDirection: waveDirection.value,\r
        waterbodySize: 'medium',\r
      },\r
    ],\r
  }\r
}\r
\r
function makeWaterPolygon(center) {\r
  const half = halfSize.value\r
  let point = center\r
  const wkid = center.spatialReference?.wkid\r
  const isGeographic = wkid === 4326 || wkid === 4490 || center.spatialReference?.isGeographic\r
\r
  // 地理坐标转 Web Mercator，便于用米做边长\r
  if (isGeographic && webMercatorUtils) {\r
    point = webMercatorUtils.geographicToWebMercator(center)\r
  }\r
\r
  const x = point.x\r
  const y = point.y\r
  const spatialReference = point.spatialReference\r
  const stillGeographic =\r
    spatialReference?.wkid === 4326 ||\r
    spatialReference?.wkid === 4490 ||\r
    spatialReference?.isGeographic\r
\r
  let dx = half\r
  let dy = half\r
  if (stillGeographic) {\r
    const metersPerDegLat = 111320\r
    const metersPerDegLon = 111320 * Math.cos((y * Math.PI) / 180)\r
    dx = half / Math.max(metersPerDegLon, 1)\r
    dy = half / metersPerDegLat\r
  }\r
\r
  return new PolygonCtor({\r
    rings: [\r
      [\r
        [x - dx, y - dy],\r
        [x + dx, y - dy],\r
        [x + dx, y + dy],\r
        [x - dx, y + dy],\r
        [x - dx, y - dy],\r
      ],\r
    ],\r
    spatialReference,\r
  })\r
}\r
\r
function ensureLayer() {\r
  if (graphicsLayer || !map) return\r
  const GraphicsLayer = window.__WATER_GraphicsLayer\r
  graphicsLayer = markRaw(\r
    new GraphicsLayer({\r
      id: \`\${LAYER_ID_PREFIX}surface\`,\r
      title: '水面示意',\r
      elevationInfo: { mode: 'on-the-ground' },\r
      listMode: 'hide',\r
    })\r
  )\r
  map.add(graphicsLayer)\r
}\r
\r
function updateSymbol() {\r
  if (!graphicsLayer || !centerPoint) return\r
  graphicsLayer.removeAll()\r
  const graphic = markRaw(\r
    new GraphicCtor({\r
      geometry: makeWaterPolygon(centerPoint),\r
      symbol: waterSymbol(),\r
    })\r
  )\r
  graphicsLayer.add(graphic)\r
  setStatus(\r
    \`已更新：\${waveStrength.value}，方向 \${waveDirection.value}°，边长约 \${halfSize.value * 2} m\`,\r
    'ok'\r
  )\r
}\r
\r
function rebuildWater() {\r
  if (!waterLoaded.value) return\r
  updateSymbol()\r
}\r
\r
async function initModules() {\r
  const [GraphicsLayer, Graphic, Polygon, Point, webMercator] = await loadModules([\r
    'esri/layers/GraphicsLayer',\r
    'esri/Graphic',\r
    'esri/geometry/Polygon',\r
    'esri/geometry/Point',\r
    'esri/geometry/support/webMercatorUtils',\r
  ])\r
  window.__WATER_GraphicsLayer = GraphicsLayer\r
  GraphicCtor = Graphic\r
  PolygonCtor = Polygon\r
  PointCtor = Point\r
  webMercatorUtils = webMercator\r
}\r
\r
async function placeWater() {\r
  if (!view || !map) {\r
    ElMessage.warning('地图尚未就绪')\r
    return\r
  }\r
  loading.value = true\r
  setStatus('正在放置水面…')\r
  try {\r
    if (!GraphicCtor) await initModules()\r
    removeByPrefix()\r
    ensureLayer()\r
\r
    const center = view.center\r
    if (!center) {\r
      throw new Error('无法获取视图中心')\r
    }\r
\r
    centerPoint = markRaw(\r
      new PointCtor({\r
        x: center.x,\r
        y: center.y,\r
        spatialReference: center.spatialReference || view.spatialReference,\r
      })\r
    )\r
\r
    const graphic = markRaw(\r
      new GraphicCtor({\r
        geometry: makeWaterPolygon(centerPoint),\r
        symbol: waterSymbol(),\r
      })\r
    )\r
    graphicsLayer.add(graphic)\r
    waterLoaded.value = true\r
\r
    await view\r
      .goTo(\r
        {\r
          target: graphic.geometry.extent?.expand?.(1.4) || graphic.geometry,\r
          tilt: Math.min(view.camera?.tilt ?? 60, 70),\r
        },\r
        { duration: 800 }\r
      )\r
      .catch(() => {})\r
\r
    setStatus('水面已放置在视图中心附近，可调节波浪参数', 'ok')\r
  } catch (err) {\r
    console.error('[waterSimulation]', err)\r
    removeByPrefix()\r
    waterLoaded.value = false\r
    centerPoint = null\r
    setStatus(\`放置失败：\${err?.message || err}\`, 'error')\r
    ElMessage.error('水面放置失败')\r
  } finally {\r
    loading.value = false\r
  }\r
}\r
\r
function clearWater() {\r
  removeByPrefix()\r
  waterLoaded.value = false\r
  centerPoint = null\r
  setStatus('已清除水面图层')\r
}\r
\r
onMounted(async () => {\r
  try {\r
    const ready = await waitForMapView()\r
    view = markRaw(ready.view)\r
    map = markRaw(ready.map)\r
    await initModules()\r
    mapReady.value = true\r
    setStatus('地图就绪。点击「在视图中心放置」生成示意水面')\r
  } catch (err) {\r
    console.error('[waterSimulation]', err)\r
    setStatus(err?.message || '地图未就绪', 'error')\r
  }\r
})\r
\r
onBeforeUnmount(() => {\r
  removeByPrefix()\r
  view = null\r
  map = null\r
  centerPoint = null\r
  GraphicCtor = null\r
  PolygonCtor = null\r
  PointCtor = null\r
  webMercatorUtils = null\r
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
    padding: 1px 4px;\r
    border-radius: 4px;\r
    background: color-mix(in srgb, var(--color-accent, #409eff) 12%, transparent);\r
  }\r
}\r
\r
.field {\r
  display: flex;\r
  flex-direction: column;\r
  gap: 6px;\r
  margin-bottom: 10px;\r
  font-size: 12px;\r
  color: var(--color-text, #303133);\r
\r
  select,\r
  input[type='range'] {\r
    width: 100%;\r
  }\r
\r
  select {\r
    height: 32px;\r
    padding: 0 8px;\r
    border-radius: 6px;\r
    border: 1px solid var(--border-color, #d0d7de);\r
    background: var(--color-bg, #fff);\r
    color: inherit;\r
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
</style>\r
`,dr={class:"field"},ur=["disabled"],pr={class:"field"},mr=["disabled"],yr={class:"field"},fr=["disabled"],gr={class:"actions"},hr=["disabled"],wr=["disabled"],Y="widget-waterSimulation-",vr=Object.assign({name:"waterSimulation"},{__name:"index",setup(br){let d=null,o=null,s=null,v=null,R=null,G=null,P=null,u=null;const m=c(!1),S=c(!1),i=c(!1),M=c("moderate"),b=c(180),x=c(150),W=c(""),E=c("info");function p(e,r="info"){W.value=e,E.value=r}function _(){var r,a;if(!(o!=null&&o.layers))return;(((a=(r=o.layers.filter(n=>String(n.id||"").startsWith(Y)))==null?void 0:r.toArray)==null?void 0:a.call(r))||[]).forEach(n=>o.remove(n)),s=null}function T(){return{type:"polygon-3d",symbolLayers:[{type:"water",color:"#4e8bb8",waveStrength:M.value,waveDirection:b.value,waterbodySize:"medium"}]}}function z(e){var U,A;const r=x.value;let a=e;const n=(U=e.spatialReference)==null?void 0:U.wkid;(n===4326||n===4490||((A=e.spatialReference)==null?void 0:A.isGeographic))&&P&&(a=P.geographicToWebMercator(e));const L=a.x,f=a.y,l=a.spatialReference,H=(l==null?void 0:l.wkid)===4326||(l==null?void 0:l.wkid)===4490||(l==null?void 0:l.isGeographic);let g=r,h=r;if(H){const J=111320*Math.cos(f*Math.PI/180);g=r/Math.max(J,1),h=r/111320}return new R({rings:[[[L-g,f-h],[L+g,f-h],[L+g,f+h],[L-g,f+h],[L-g,f-h]]],spatialReference:l})}function j(){if(s||!o)return;const e=window.__WATER_GraphicsLayer;s=w(new e({id:`${Y}surface`,title:"水面示意",elevationInfo:{mode:"on-the-ground"},listMode:"hide"})),o.add(s)}function D(){if(!s||!u)return;s.removeAll();const e=w(new v({geometry:z(u),symbol:T()}));s.add(e),p(`已更新：${M.value}，方向 ${b.value}°，边长约 ${x.value*2} m`,"ok")}function N(){i.value&&D()}async function I(){const[e,r,a,n,y]=await nr(["esri/layers/GraphicsLayer","esri/Graphic","esri/geometry/Polygon","esri/geometry/Point","esri/geometry/support/webMercatorUtils"]);window.__WATER_GraphicsLayer=e,v=r,R=a,G=n,P=y}async function O(){var e,r,a;if(!d||!o){X.warning("地图尚未就绪");return}S.value=!0,p("正在放置水面…");try{v||await I(),_(),j();const n=d.center;if(!n)throw new Error("无法获取视图中心");u=w(new G({x:n.x,y:n.y,spatialReference:n.spatialReference||d.spatialReference}));const y=w(new v({geometry:z(u),symbol:T()}));s.add(y),i.value=!0,await d.goTo({target:((r=(e=y.geometry.extent)==null?void 0:e.expand)==null?void 0:r.call(e,1.4))||y.geometry,tilt:Math.min(((a=d.camera)==null?void 0:a.tilt)??60,70)},{duration:800}).catch(()=>{}),p("水面已放置在视图中心附近，可调节波浪参数","ok")}catch(n){console.error("[waterSimulation]",n),_(),i.value=!1,u=null,p(`放置失败：${(n==null?void 0:n.message)||n}`,"error"),X.error("水面放置失败")}finally{S.value=!1}}function q(){_(),i.value=!1,u=null,p("已清除水面图层")}return Q(async()=>{try{const e=await sr();d=w(e.view),o=w(e.map),await I(),m.value=!0,p("地图就绪。点击「在视图中心放置」生成示意水面")}catch(e){console.error("[waterSimulation]",e),p((e==null?void 0:e.message)||"地图未就绪","error")}}),Z(()=>{_(),d=null,o=null,u=null,v=null,R=null,G=null,P=null}),(e,r)=>{const a=tr("WidgetShell");return V(),rr(a,{title:"水面模拟",position:"left-top","max-width":400,source:er(cr)},{footer:B(()=>[t("div",gr,[t("button",{type:"button",class:"theme-btn theme-btn--ghost",disabled:!m.value||!i.value,onClick:q}," 清除水面 ",8,hr),t("button",{type:"button",class:"theme-btn theme-btn--primary",disabled:!m.value||S.value,onClick:O},k(S.value?"放置中…":i.value?"重新放置":"在视图中心放置"),9,wr)])]),default:B(()=>[r[5]||(r[5]=t("p",{class:"hint"},[$(" 使用 "),t("code",null,"WaterSymbol3DLayer"),$(" 在当前视图中心附近放置示意水面 polygon，可调节波浪强度与方向。离开页面会自动清除图层。 ")],-1)),t("label",dr,[r[4]||(r[4]=t("span",null,"波浪强度",-1)),C(t("select",{"onUpdate:modelValue":r[0]||(r[0]=n=>M.value=n),disabled:!m.value||!i.value,onChange:D},[...r[3]||(r[3]=[t("option",{value:"calm"},"平静 (calm)",-1),t("option",{value:"rippled"},"涟漪 (rippled)",-1),t("option",{value:"slight"},"轻微 (slight)",-1),t("option",{value:"moderate"},"中等 (moderate)",-1)])],40,ur),[[ar,M.value]])]),t("label",pr,[t("span",null,"波浪方向（°，0=向北）："+k(b.value),1),C(t("input",{"onUpdate:modelValue":r[1]||(r[1]=n=>b.value=n),type:"range",min:"0",max:"360",step:"10",disabled:!m.value||!i.value,onInput:D},null,40,mr),[[F,b.value,void 0,{number:!0}]])]),t("label",yr,[t("span",null,"水面尺寸（米）："+k(x.value*2),1),C(t("input",{"onUpdate:modelValue":r[2]||(r[2]=n=>x.value=n),type:"range",min:"50",max:"500",step:"25",disabled:!m.value||!i.value,onChange:N},null,40,fr),[[F,x.value,void 0,{number:!0}]])]),W.value?(V(),or("p",{key:0,class:lr(["status",E.value])},k(W.value),3)):ir("",!0)]),_:1},8,["source"])}}}),Sr=K(vr,[["__scopeId","data-v-d757970c"]]);export{Sr as default};
