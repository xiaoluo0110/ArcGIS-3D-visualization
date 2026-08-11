import{_ as J,o as K,m as I,a as Q,g as H,q as C,w as E,u as X,c as ee,e as n,T as re,i as U,F as ne,r as o,s as te,b as W,l as ae,x as oe,y as ie,d as P,f as F,t as M,n as se}from"./index-DQEUNMe_.js";import{w as le}from"./waitForMapView-tLU6yz8E.js";const ce=`<!--\r
 * @Author: luobr\r
 * @Date: 2026-08-10\r
 * @Description: 热力图 — HeatmapRenderer（仅 MapView，叠加二维视图 + 天地图）\r
-->\r
<template>\r
  <WidgetShell title="热力图" position="left-top" :max-width="360" :source="source">\r
    <p class="hint">\r
      使用 <code>HeatmapRenderer</code> 展示点密度。该渲染器仅支持二维\r
      <code>MapView</code>，本页叠加二维视图，底图为天地图；样例点本地生成。\r
    </p>\r
\r
    <div class="field">\r
      <span class="label">影响半径：{{ radius }} px</span>\r
      <el-slider\r
        v-model="radius"\r
        :min="8"\r
        :max="40"\r
        :disabled="!mapReady || !active || loading"\r
        @change="applyRenderer"\r
      />\r
    </div>\r
\r
    <div class="field">\r
      <span class="label">最大密度：{{ maxDensity }}</span>\r
      <el-slider\r
        v-model="maxDensity"\r
        :min="0.1"\r
        :max="2"\r
        :step="0.1"\r
        :disabled="!mapReady || !active || loading"\r
        @change="applyRenderer"\r
      />\r
    </div>\r
\r
    <p v-if="statusText" class="status" :class="statusType">{{ statusText }}</p>\r
\r
    <template #footer>\r
      <div class="actions">\r
        <button\r
          type="button"\r
          class="theme-btn theme-btn--ghost"\r
          :disabled="!mapReady || !active || loading"\r
          @click="stopDemo"\r
        >\r
          关闭\r
        </button>\r
        <button\r
          type="button"\r
          class="theme-btn theme-btn--primary"\r
          :disabled="!mapReady || active || loading"\r
          @click="startDemo"\r
        >\r
          {{ loading ? '加载中…' : '加载热力图' }}\r
        </button>\r
      </div>\r
    </template>\r
  </WidgetShell>\r
\r
  <Teleport v-if="teleportReady && active" :to="teleportTarget">\r
    <div class="density-overlay">\r
      <div ref="mapRef" class="density-map"></div>\r
      <div class="density-badge">热力图 · HeatmapRenderer</div>\r
    </div>\r
  </Teleport>\r
</template>\r
\r
<script setup>\r
import { ref, onMounted, onBeforeUnmount, nextTick, markRaw } from 'vue'\r
import { loadModules } from 'esri-loader'\r
import { waitForMapView } from '@/sdk/waitForMapView.js'\r
import { createTiandituBasemap, getStoredBasemapType } from '@/sdk/tianditu.js'\r
import source from './index.vue?raw'\r
\r
defineOptions({ name: 'heatMap' })\r
\r
const LAYER_ID = 'widget-heatMap-points'\r
const POINT_COUNT = 280\r
\r
let mainView = null\r
let mapView = null\r
let pointLayer = null\r
let GraphicCtor = null\r
let PointCtor = null\r
\r
const mapRef = ref(null)\r
const teleportTarget = ref('body')\r
const teleportReady = ref(false)\r
const mapReady = ref(false)\r
const active = ref(false)\r
const loading = ref(false)\r
const radius = ref(18)\r
const maxDensity = ref(0.8)\r
const statusText = ref('')\r
const statusType = ref('info')\r
\r
function setStatus(text, type = 'info') {\r
  statusText.value = text\r
  statusType.value = type\r
}\r
\r
function resolveTeleport() {\r
  const el = document.querySelector('.main-container .map-container')\r
  teleportTarget.value = el || 'body'\r
  teleportReady.value = true\r
}\r
\r
function getCenter() {\r
  const c = mainView?.center\r
  return {\r
    lon: Number.isFinite(c?.longitude) ? c.longitude : 113.26,\r
    lat: Number.isFinite(c?.latitude) ? c.latitude : 35.17,\r
  }\r
}\r
\r
function buildGraphics(lon, lat) {\r
  const graphics = []\r
  // 若干热点簇 + 散点\r
  const hubs = [\r
    [lon, lat, 70],\r
    [lon + 0.035, lat + 0.02, 50],\r
    [lon - 0.03, lat + 0.015, 45],\r
    [lon + 0.01, lat - 0.028, 40],\r
    [lon - 0.02, lat - 0.02, 35],\r
  ]\r
  let oid = 1\r
  hubs.forEach(([hx, hy, n], hubIndex) => {\r
    for (let i = 0; i < n; i += 1) {\r
      const a = Math.random() * Math.PI * 2\r
      const r = Math.random() ** 1.6 * 0.018\r
      graphics.push(\r
        new GraphicCtor({\r
          geometry: new PointCtor({\r
            longitude: hx + Math.cos(a) * r,\r
            latitude: hy + Math.sin(a) * r * 0.85,\r
            spatialReference: { wkid: 4326 },\r
          }),\r
          attributes: {\r
            ObjectID: oid,\r
            weight: 1 + Math.floor(Math.random() * 5),\r
            hub: hubIndex + 1,\r
          },\r
        })\r
      )\r
      oid += 1\r
    }\r
  })\r
  while (graphics.length < POINT_COUNT) {\r
    const a = Math.random() * Math.PI * 2\r
    const r = 0.01 + Math.random() * 0.05\r
    graphics.push(\r
      new GraphicCtor({\r
        geometry: new PointCtor({\r
          longitude: lon + Math.cos(a) * r,\r
          latitude: lat + Math.sin(a) * r * 0.85,\r
          spatialReference: { wkid: 4326 },\r
        }),\r
        attributes: {\r
          ObjectID: oid,\r
          weight: 1,\r
          hub: 0,\r
        },\r
      })\r
    )\r
    oid += 1\r
  }\r
  return graphics\r
}\r
\r
function makeHeatRenderer() {\r
  return {\r
    type: 'heatmap',\r
    field: 'weight',\r
    radius: radius.value,\r
    maxDensity: maxDensity.value,\r
    minDensity: 0,\r
    colorStops: [\r
      { ratio: 0, color: 'rgba(0, 0, 255, 0)' },\r
      { ratio: 0.2, color: 'rgba(0, 140, 255, 0.45)' },\r
      { ratio: 0.45, color: 'rgba(0, 220, 120, 0.7)' },\r
      { ratio: 0.7, color: 'rgba(255, 220, 0, 0.85)' },\r
      { ratio: 0.9, color: 'rgba(255, 100, 0, 0.92)' },\r
      { ratio: 1, color: 'rgba(220, 0, 0, 1)' },\r
    ],\r
  }\r
}\r
\r
function applyRenderer() {\r
  if (!pointLayer) return\r
  pointLayer.renderer = makeHeatRenderer()\r
  setStatus(\`已更新：半径 \${radius.value}px，最大密度 \${maxDensity.value}\`, 'ok')\r
}\r
\r
function destroyMapView() {\r
  pointLayer = null\r
  if (mapView) {\r
    try {\r
      mapView.destroy()\r
    } catch {\r
      /* ignore */\r
    }\r
  }\r
  mapView = null\r
}\r
\r
async function createHeatMap() {\r
  if (!mapRef.value) throw new Error('热力图容器未就绪')\r
\r
  const [Map, MapView, FeatureLayer, Graphic, Point, Basemap, WebTileLayer, TileInfo] =\r
    await loadModules([\r
      'esri/Map',\r
      'esri/views/MapView',\r
      'esri/layers/FeatureLayer',\r
      'esri/Graphic',\r
      'esri/geometry/Point',\r
      'esri/Basemap',\r
      'esri/layers/WebTileLayer',\r
      'esri/layers/support/TileInfo',\r
    ])\r
\r
  GraphicCtor = Graphic\r
  PointCtor = Point\r
\r
  const { lon, lat } = getCenter()\r
  const graphics = buildGraphics(lon, lat)\r
  const basemapType = getStoredBasemapType() === 'img' ? 'img' : 'vec'\r
\r
  pointLayer = markRaw(\r
    new FeatureLayer({\r
      id: LAYER_ID,\r
      title: '热力样例点',\r
      source: graphics,\r
      objectIdField: 'ObjectID',\r
      fields: [\r
        { name: 'ObjectID', type: 'oid' },\r
        { name: 'weight', type: 'integer' },\r
        { name: 'hub', type: 'integer' },\r
      ],\r
      geometryType: 'point',\r
      spatialReference: { wkid: 4326 },\r
      renderer: makeHeatRenderer(),\r
      opacity: 0.9,\r
    })\r
  )\r
\r
  mapView = markRaw(\r
    new MapView({\r
      container: mapRef.value,\r
      map: new Map({\r
        basemap: createTiandituBasemap(\r
          basemapType,\r
          Basemap,\r
          WebTileLayer,\r
          TileInfo,\r
          { idPrefix: 'widget-heatMap-' }\r
        ),\r
        layers: [pointLayer],\r
      }),\r
      center: [lon, lat],\r
      zoom: 12,\r
      constraints: { minZoom: 3, maxZoom: 18, rotationEnabled: false },\r
      ui: { components: [] },\r
      popup: null,\r
    })\r
  )\r
\r
  await mapView.when()\r
  await pointLayer.when()\r
  mapView.resize?.()\r
}\r
\r
async function startDemo() {\r
  if (!mapReady.value || active.value || loading.value) return\r
  loading.value = true\r
  setStatus('正在创建二维热力视图…')\r
  try {\r
    resolveTeleport()\r
    active.value = true\r
    await nextTick()\r
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))\r
    await createHeatMap()\r
    setStatus(\`已加载 \${POINT_COUNT} 个样例点并渲染热力\`, 'ok')\r
  } catch (err) {\r
    console.error('[heatMap]', err)\r
    destroyMapView()\r
    active.value = false\r
    setStatus(\`启动失败：\${err?.message || err}\`, 'error')\r
  } finally {\r
    loading.value = false\r
  }\r
}\r
\r
function stopDemo() {\r
  destroyMapView()\r
  active.value = false\r
  setStatus('已关闭热力图')\r
}\r
\r
onMounted(async () => {\r
  try {\r
    const ready = await waitForMapView()\r
    mainView = markRaw(ready.view)\r
    mapReady.value = true\r
    resolveTeleport()\r
    setStatus('地图就绪。点击「加载热力图」开始演示')\r
    await startDemo()\r
  } catch (err) {\r
    console.error('[heatMap]', err)\r
    setStatus(err?.message || '地图未就绪', 'error')\r
  }\r
})\r
\r
onBeforeUnmount(() => {\r
  destroyMapView()\r
  active.value = false\r
  mainView = null\r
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
\r
<style lang="scss">\r
.density-overlay {\r
  position: absolute;\r
  inset: 0;\r
  z-index: 8;\r
  overflow: hidden;\r
  background: #dce6f0;\r
  pointer-events: auto;\r
}\r
\r
.density-map {\r
  position: absolute;\r
  inset: 0;\r
  width: 100%;\r
  height: 100%;\r
}\r
\r
.density-map .esri-view,\r
.density-map .esri-view-root,\r
.density-map .esri-view-surface,\r
.density-map canvas {\r
  width: 100% !important;\r
  height: 100% !important;\r
}\r
\r
.density-badge {\r
  position: absolute;\r
  top: 12px;\r
  right: 12px;\r
  z-index: 2;\r
  padding: 6px 12px;\r
  border-radius: 999px;\r
  font-size: 12px;\r
  font-weight: 600;\r
  color: #fff;\r
  background: rgba(15, 23, 42, 0.72);\r
  pointer-events: none;\r
}\r
</style>\r
`,de={class:"field"},pe={class:"label"},ue={class:"field"},me={class:"label"},fe={class:"actions"},ye=["disabled"],he=["disabled"],ge={class:"density-overlay"},ve="widget-heatMap-points",A=280,be=Object.assign({name:"heatMap"},{__name:"index",setup(we){let f=null,s=null,d=null,T=null,R=null;const k=o(null),L=o("body"),S=o(!1),p=o(!1),t=o(!1),l=o(!1),y=o(18),h=o(.8),V=o(""),B=o("info");function c(e,r="info"){V.value=e,B.value=r}function O(){const e=document.querySelector(".main-container .map-container");L.value=e||"body",S.value=!0}function $(){const e=f==null?void 0:f.center;return{lon:Number.isFinite(e==null?void 0:e.longitude)?e.longitude:113.26,lat:Number.isFinite(e==null?void 0:e.latitude)?e.latitude:35.17}}function q(e,r){const i=[],g=[[e,r,70],[e+.035,r+.02,50],[e-.03,r+.015,45],[e+.01,r-.028,40],[e-.02,r-.02,35]];let a=1;for(g.forEach(([u,m,D],b)=>{for(let v=0;v<D;v+=1){const w=Math.random()*Math.PI*2,x=Math.random()**1.6*.018;i.push(new T({geometry:new R({longitude:u+Math.cos(w)*x,latitude:m+Math.sin(w)*x*.85,spatialReference:{wkid:4326}}),attributes:{ObjectID:a,weight:1+Math.floor(Math.random()*5),hub:b+1}})),a+=1}});i.length<A;){const u=Math.random()*Math.PI*2,m=.01+Math.random()*.05;i.push(new T({geometry:new R({longitude:e+Math.cos(u)*m,latitude:r+Math.sin(u)*m*.85,spatialReference:{wkid:4326}}),attributes:{ObjectID:a,weight:1,hub:0}})),a+=1}return i}function N(){return{type:"heatmap",field:"weight",radius:y.value,maxDensity:h.value,minDensity:0,colorStops:[{ratio:0,color:"rgba(0, 0, 255, 0)"},{ratio:.2,color:"rgba(0, 140, 255, 0.45)"},{ratio:.45,color:"rgba(0, 220, 120, 0.7)"},{ratio:.7,color:"rgba(255, 220, 0, 0.85)"},{ratio:.9,color:"rgba(255, 100, 0, 0.92)"},{ratio:1,color:"rgba(220, 0, 0, 1)"}]}}function j(){d&&(d.renderer=N(),c(`已更新：半径 ${y.value}px，最大密度 ${h.value}`,"ok"))}function _(){if(d=null,s)try{s.destroy()}catch{}s=null}async function Z(){var G;if(!k.value)throw new Error("热力图容器未就绪");const[e,r,i,g,a,u,m,D]=await ae(["esri/Map","esri/views/MapView","esri/layers/FeatureLayer","esri/Graphic","esri/geometry/Point","esri/Basemap","esri/layers/WebTileLayer","esri/layers/support/TileInfo"]);T=g,R=a;const{lon:b,lat:v}=$(),w=q(b,v),x=oe()==="img"?"img":"vec";d=I(new i({id:ve,title:"热力样例点",source:w,objectIdField:"ObjectID",fields:[{name:"ObjectID",type:"oid"},{name:"weight",type:"integer"},{name:"hub",type:"integer"}],geometryType:"point",spatialReference:{wkid:4326},renderer:N(),opacity:.9})),s=I(new r({container:k.value,map:new e({basemap:ie(x,u,m,D,{idPrefix:"widget-heatMap-"}),layers:[d]}),center:[b,v],zoom:12,constraints:{minZoom:3,maxZoom:18,rotationEnabled:!1},ui:{components:[]},popup:null})),await s.when(),await d.when(),(G=s.resize)==null||G.call(s)}async function z(){if(!(!p.value||t.value||l.value)){l.value=!0,c("正在创建二维热力视图…");try{O(),t.value=!0,await te(),await new Promise(e=>requestAnimationFrame(()=>requestAnimationFrame(e))),await Z(),c(`已加载 ${A} 个样例点并渲染热力`,"ok")}catch(e){console.error("[heatMap]",e),_(),t.value=!1,c(`启动失败：${(e==null?void 0:e.message)||e}`,"error")}finally{l.value=!1}}}function Y(){_(),t.value=!1,c("已关闭热力图")}return K(async()=>{try{const e=await le();f=I(e.view),p.value=!0,O(),c("地图就绪。点击「加载热力图」开始演示"),await z()}catch(e){console.error("[heatMap]",e),c((e==null?void 0:e.message)||"地图未就绪","error")}}),Q(()=>{_(),t.value=!1,f=null}),(e,r)=>{const i=W("el-slider"),g=W("WidgetShell");return P(),H(ne,null,[C(g,{title:"热力图",position:"left-top","max-width":360,source:X(ce)},{footer:E(()=>[n("div",fe,[n("button",{type:"button",class:"theme-btn theme-btn--ghost",disabled:!p.value||!t.value||l.value,onClick:Y}," 关闭 ",8,ye),n("button",{type:"button",class:"theme-btn theme-btn--primary",disabled:!p.value||t.value||l.value,onClick:z},M(l.value?"加载中…":"加载热力图"),9,he)])]),default:E(()=>[r[2]||(r[2]=n("p",{class:"hint"},[F(" 使用 "),n("code",null,"HeatmapRenderer"),F(" 展示点密度。该渲染器仅支持二维 "),n("code",null,"MapView"),F("，本页叠加二维视图，底图为天地图；样例点本地生成。 ")],-1)),n("div",de,[n("span",pe,"影响半径："+M(y.value)+" px",1),C(i,{modelValue:y.value,"onUpdate:modelValue":r[0]||(r[0]=a=>y.value=a),min:8,max:40,disabled:!p.value||!t.value||l.value,onChange:j},null,8,["modelValue","disabled"])]),n("div",ue,[n("span",me,"最大密度："+M(h.value),1),C(i,{modelValue:h.value,"onUpdate:modelValue":r[1]||(r[1]=a=>h.value=a),min:.1,max:2,step:.1,disabled:!p.value||!t.value||l.value,onChange:j},null,8,["modelValue","disabled"])]),V.value?(P(),H("p",{key:0,class:se(["status",B.value])},M(V.value),3)):U("",!0)]),_:1},8,["source"]),S.value&&t.value?(P(),ee(re,{key:0,to:L.value},[n("div",ge,[n("div",{ref_key:"mapRef",ref:k,class:"density-map"},null,512),r[3]||(r[3]=n("div",{class:"density-badge"},"热力图 · HeatmapRenderer",-1))])],8,["to"])):U("",!0)],64)}}}),Te=J(be,[["__scopeId","data-v-8713f9e6"]]);export{Te as default};
