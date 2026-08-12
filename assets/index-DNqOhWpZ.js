import{_ as j,o as H,m as v,l as q,E as y,a as J,c as Z,w as C,u as rr,r as i,b as er,d as A,e as t,j as K,v as U,t as E,g as F,i as V,n as tr}from"./index-BkBnj0TF.js";import{w as or}from"./waitForMapView-tLU6yz8E.js";const ar=`<!--
 * @Author: luobr
 * @Date: 2023-10-27 14:58:39
 * @LastEditors: luobr
 * @LastEditTime: 2026-07-16 21:20:00
 * @Description: 路径规划 — 点击添加停靠点并求解路线
-->
<template>\r
  <WidgetShell title="路径规划" position="left-top" :max-width="400" :source="source">\r
    <p class="hint">\r
      默认使用公开的 San Diego 路网示例服务（无需密钥）。在地图上依次点击添加停靠点（≥2），自动求解并绘制路线。\r
    </p>\r
\r
    <label class="field">\r
      <span>路由服务 URL</span>\r
      <input v-model.trim="routeUrl" type="text" spellcheck="false" />\r
    </label>\r
\r
    <label class="field">\r
      <span>API Key（可选，仅 World Routing 需要）</span>\r
      <input\r
        v-model.trim="apiKey"\r
        type="password"\r
        autocomplete="off"\r
        placeholder="可填 VITE_ARCGIS_API_KEY 或在此输入"\r
      />\r
    </label>\r
\r
    <div class="meta">\r
      <span>停靠点：{{ stopCount }}</span>\r
      <span v-if="picking" class="picking">点击地图选点中…</span>\r
    </div>\r
\r
    <p v-if="statusText" class="status" :class="statusType">{{ statusText }}</p>\r
\r
    <template #footer>\r
      <div class="actions">\r
        <button\r
          type="button"\r
          class="theme-btn theme-btn--ghost"\r
          :disabled="!mapReady || (stopCount === 0 && !hasRoute)"\r
          @click="clearAll"\r
        >\r
          清除\r
        </button>\r
        <button\r
          type="button"\r
          class="theme-btn theme-btn--ghost"\r
          :disabled="!mapReady || solving || stopCount < 2"\r
          @click="solveRoute"\r
        >\r
          {{ solving ? '求解中…' : '重新求解' }}\r
        </button>\r
        <button\r
          type="button"\r
          class="theme-btn theme-btn--primary"\r
          :disabled="!mapReady"\r
          @click="togglePicking"\r
        >\r
          {{ picking ? '停止选点' : '开始选点' }}\r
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
const LAYER_ID_PREFIX = 'widget-routeQuery-'\r
\r
/** SampleServer6 圣地亚哥路网（公开、无需 token） */\r
const DEMO_ROUTE_URL =\r
  'https://sampleserver6.arcgisonline.com/arcgis/rest/services/NetworkAnalysis/SanDiego/NAServer/Route'\r
\r
let view = null\r
let map = null\r
let routeLayer = null\r
let clickHandle = null\r
let Graphic = null\r
let routeModule = null\r
let RouteParameters = null\r
let FeatureSet = null\r
\r
const routeUrl = ref(DEMO_ROUTE_URL)\r
const apiKey = ref(import.meta.env.VITE_ARCGIS_API_KEY || '')\r
const mapReady = ref(false)\r
const picking = ref(false)\r
const solving = ref(false)\r
const stopCount = ref(0)\r
const hasRoute = ref(false)\r
const statusText = ref('')\r
const statusType = ref('info')\r
\r
/** 停靠点 Graphic 列表（不进 Vue 响应式） */\r
let stopGraphics = []\r
\r
const stopSymbol = {\r
  type: 'simple-marker',\r
  style: 'circle',\r
  color: [64, 158, 255, 0.95],\r
  size: 10,\r
  outline: { color: [255, 255, 255, 1], width: 2 },\r
}\r
\r
const routeSymbol = {\r
  type: 'simple-line',\r
  color: [95, 138, 100, 0.95],\r
  width: 5,\r
}\r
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
function syncStopCount() {\r
  stopCount.value = stopGraphics.length\r
}\r
\r
function clearRouteGraphicsOnly() {\r
  if (!routeLayer) return\r
  const keep = new Set(stopGraphics)\r
  const toRemove = []\r
  routeLayer.graphics.forEach((g) => {\r
    if (!keep.has(g)) toRemove.push(g)\r
  })\r
  toRemove.forEach((g) => routeLayer.remove(g))\r
  hasRoute.value = false\r
}\r
\r
function clearAll() {\r
  stopGraphics = []\r
  routeLayer?.removeAll()\r
  syncStopCount()\r
  hasRoute.value = false\r
  setStatus('已清除停靠点与路线')\r
}\r
\r
function togglePicking() {\r
  picking.value = !picking.value\r
  setStatus(picking.value ? '请在地图上点击添加停靠点' : '已停止选点')\r
}\r
\r
async function onViewClick(event) {\r
  if (!picking.value || !routeLayer || !Graphic) return\r
  const stop = markRaw(\r
    new Graphic({\r
      geometry: event.mapPoint,\r
      symbol: stopSymbol,\r
      attributes: { stopIndex: stopGraphics.length + 1 },\r
    })\r
  )\r
  routeLayer.add(stop)\r
  stopGraphics.push(stop)\r
  syncStopCount()\r
  setStatus(\`已添加第 \${stopGraphics.length} 个停靠点\`)\r
\r
  if (stopGraphics.length >= 2) {\r
    await solveRoute()\r
  }\r
}\r
\r
async function solveRoute() {\r
  if (!routeModule || !RouteParameters || !FeatureSet) return\r
  if (stopGraphics.length < 2) {\r
    ElMessage.warning('至少需要 2 个停靠点')\r
    return\r
  }\r
\r
  const url = routeUrl.value.trim()\r
  if (!url) {\r
    ElMessage.warning('请填写路由服务 URL')\r
    return\r
  }\r
\r
  const needsKey = url.includes('route-api.arcgis.com') || url.includes('route.arcgis.com')\r
  if (needsKey && !apiKey.value) {\r
    setStatus('World Routing 需要 API Key；可改用默认 San Diego 示例服务', 'error')\r
    ElMessage.warning('缺少 API Key')\r
    return\r
  }\r
\r
  solving.value = true\r
  setStatus('正在求解路径…')\r
  clearRouteGraphicsOnly()\r
\r
  try {\r
    const params = new RouteParameters({\r
      stops: new FeatureSet({\r
        features: stopGraphics.map((g) => g),\r
      }),\r
      returnDirections: false,\r
      outSpatialReference: view.spatialReference,\r
    })\r
    if (needsKey && apiKey.value) {\r
      params.apiKey = apiKey.value\r
    }\r
\r
    const data = await routeModule.solve(url, params)\r
    const routeResult = data?.routeResults?.[0]?.route\r
    if (!routeResult) {\r
      throw new Error('服务未返回路线结果')\r
    }\r
    routeResult.symbol = routeSymbol\r
    routeLayer.add(markRaw(routeResult))\r
    hasRoute.value = true\r
    await view.goTo(routeResult.geometry).catch(() => {})\r
    setStatus(\`路径求解成功（\${stopGraphics.length} 个停靠点）\`, 'ok')\r
  } catch (err) {\r
    console.error('[routeQuery]', err)\r
    setStatus(\`求解失败：\${err?.message || err}\`, 'error')\r
    ElMessage.error('路径求解失败')\r
  } finally {\r
    solving.value = false\r
  }\r
}\r
\r
async function goToDemoExtent() {\r
  if (!view) return\r
  try {\r
    await view.goTo({\r
      center: [-117.1611, 32.7157],\r
      zoom: 12,\r
      tilt: 0,\r
      heading: 0,\r
    })\r
  } catch {\r
    /* ignore */\r
  }\r
}\r
\r
onMounted(async () => {\r
  try {\r
    const ready = await waitForMapView()\r
    view = markRaw(ready.view)\r
    map = markRaw(ready.map)\r
\r
    const modules = await loadModules([\r
      'esri/Graphic',\r
      'esri/layers/GraphicsLayer',\r
      'esri/rest/route',\r
      'esri/rest/support/RouteParameters',\r
      'esri/rest/support/FeatureSet',\r
    ])\r
    Graphic = modules[0]\r
    routeModule = modules[2]\r
    RouteParameters = modules[3]\r
    FeatureSet = modules[4]\r
\r
    removeByPrefix()\r
    routeLayer = markRaw(\r
      new modules[1]({\r
        id: \`\${LAYER_ID_PREFIX}route\`,\r
        title: '路径规划',\r
        listMode: 'hide',\r
      })\r
    )\r
    map.add(routeLayer)\r
\r
    clickHandle = view.on('click', onViewClick)\r
    mapReady.value = true\r
    picking.value = true\r
    await goToDemoExtent()\r
    setStatus('已定位到 San Diego 示例范围，点击地图添加停靠点')\r
  } catch (err) {\r
    console.error('[routeQuery]', err)\r
    setStatus(err?.message || '地图未就绪', 'error')\r
    ElMessage.error('路径规划初始化失败')\r
  }\r
})\r
\r
onBeforeUnmount(() => {\r
  clickHandle?.remove?.()\r
  clickHandle = null\r
  stopGraphics = []\r
  removeByPrefix()\r
  routeLayer = null\r
  view = null\r
  map = null\r
  Graphic = null\r
  routeModule = null\r
  RouteParameters = null\r
  FeatureSet = null\r
})\r
<\/script>\r
\r
<style scoped lang="scss">\r
.hint {\r
  margin: 0 0 10px;\r
  font-size: 12px;\r
  line-height: 1.5;\r
  color: var(--color-text-secondary, #656d76);\r
}\r
\r
.field {\r
  display: flex;\r
  flex-direction: column;\r
  gap: 6px;\r
  margin-bottom: 8px;\r
  font-size: 12px;\r
  font-weight: 600;\r
  color: var(--color-text, #303133);\r
\r
  input {\r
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
  }\r
}\r
\r
.meta {\r
  display: flex;\r
  justify-content: space-between;\r
  align-items: center;\r
  gap: 8px;\r
  font-size: 12px;\r
  color: var(--color-text-secondary, #656d76);\r
}\r
\r
.picking {\r
  color: var(--color-accent-strong, #409eff);\r
  font-weight: 600;\r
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
  flex-wrap: wrap;\r
}\r
\r
.theme-btn {\r
  flex: 1;\r
  min-width: 72px;\r
  height: 34px;\r
  border-radius: 999px;\r
  border: 1px solid transparent;\r
  font-size: 12px;\r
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
`,sr={class:"field"},lr={class:"field"},nr={class:"meta"},ir={key:0,class:"picking"},ur={class:"actions"},cr=["disabled"],pr=["disabled"],dr=["disabled"],z="widget-routeQuery-",mr="https://sampleserver6.arcgisonline.com/arcgis/rest/services/NetworkAnalysis/SanDiego/NAServer/Route",fr={__name:"index",setup(vr){let p=null,u=null,o=null,d=null,g=null,h=null,w=null,b=null;const G=i(mr),f=i(""),R=i(!1),m=i(!1),x=i(!1),k=i(0),S=i(!1),P=i(""),I=i("info");let s=[];const B={type:"simple-marker",style:"circle",color:[64,158,255,.95],size:10,outline:{color:[255,255,255,1],width:2}},W={type:"simple-line",color:[95,138,100,.95],width:5};function n(e,r="info"){P.value=e,I.value=r}function L(){var r,a;if(!(u!=null&&u.layers))return;(((a=(r=u.layers.filter(l=>String(l.id||"").startsWith(z)))==null?void 0:r.toArray)==null?void 0:a.call(r))||[]).forEach(l=>u.remove(l))}function D(){k.value=s.length}function O(){if(!o)return;const e=new Set(s),r=[];o.graphics.forEach(a=>{e.has(a)||r.push(a)}),r.forEach(a=>o.remove(a)),S.value=!1}function $(){s=[],o==null||o.removeAll(),D(),S.value=!1,n("已清除停靠点与路线")}function Y(){m.value=!m.value,n(m.value?"请在地图上点击添加停靠点":"已停止选点")}async function N(e){if(!m.value||!o||!g)return;const r=v(new g({geometry:e.mapPoint,symbol:B,attributes:{stopIndex:s.length+1}}));o.add(r),s.push(r),D(),n(`已添加第 ${s.length} 个停靠点`),s.length>=2&&await T()}async function T(){var a,l;if(!h||!w||!b)return;if(s.length<2){y.warning("至少需要 2 个停靠点");return}const e=G.value.trim();if(!e){y.warning("请填写路由服务 URL");return}const r=e.includes("route-api.arcgis.com")||e.includes("route.arcgis.com");if(r&&!f.value){n("World Routing 需要 API Key；可改用默认 San Diego 示例服务","error"),y.warning("缺少 API Key");return}x.value=!0,n("正在求解路径…"),O();try{const c=new w({stops:new b({features:s.map(X=>X)}),returnDirections:!1,outSpatialReference:p.spatialReference});r&&f.value&&(c.apiKey=f.value);const M=await h.solve(e,c),_=(l=(a=M==null?void 0:M.routeResults)==null?void 0:a[0])==null?void 0:l.route;if(!_)throw new Error("服务未返回路线结果");_.symbol=W,o.add(v(_)),S.value=!0,await p.goTo(_.geometry).catch(()=>{}),n(`路径求解成功（${s.length} 个停靠点）`,"ok")}catch(c){console.error("[routeQuery]",c),n(`求解失败：${(c==null?void 0:c.message)||c}`,"error"),y.error("路径求解失败")}finally{x.value=!1}}async function Q(){if(p)try{await p.goTo({center:[-117.1611,32.7157],zoom:12,tilt:0,heading:0})}catch{}}return H(async()=>{try{const e=await or();p=v(e.view),u=v(e.map);const r=await q(["esri/Graphic","esri/layers/GraphicsLayer","esri/rest/route","esri/rest/support/RouteParameters","esri/rest/support/FeatureSet"]);g=r[0],h=r[2],w=r[3],b=r[4],L(),o=v(new r[1]({id:`${z}route`,title:"路径规划",listMode:"hide"})),u.add(o),d=p.on("click",N),R.value=!0,m.value=!0,await Q(),n("已定位到 San Diego 示例范围，点击地图添加停靠点")}catch(e){console.error("[routeQuery]",e),n((e==null?void 0:e.message)||"地图未就绪","error"),y.error("路径规划初始化失败")}}),J(()=>{var e;(e=d==null?void 0:d.remove)==null||e.call(d),d=null,s=[],L(),o=null,p=null,u=null,g=null,h=null,w=null,b=null}),(e,r)=>{const a=er("WidgetShell");return A(),Z(a,{title:"路径规划",position:"left-top","max-width":400,source:rr(ar)},{footer:C(()=>[t("div",ur,[t("button",{type:"button",class:"theme-btn theme-btn--ghost",disabled:!R.value||k.value===0&&!S.value,onClick:$}," 清除 ",8,cr),t("button",{type:"button",class:"theme-btn theme-btn--ghost",disabled:!R.value||x.value||k.value<2,onClick:T},E(x.value?"求解中…":"重新求解"),9,pr),t("button",{type:"button",class:"theme-btn theme-btn--primary",disabled:!R.value,onClick:Y},E(m.value?"停止选点":"开始选点"),9,dr)])]),default:C(()=>[r[4]||(r[4]=t("p",{class:"hint"}," 默认使用公开的 San Diego 路网示例服务（无需密钥）。在地图上依次点击添加停靠点（≥2），自动求解并绘制路线。 ",-1)),t("label",sr,[r[2]||(r[2]=t("span",null,"路由服务 URL",-1)),K(t("input",{"onUpdate:modelValue":r[0]||(r[0]=l=>G.value=l),type:"text",spellcheck:"false"},null,512),[[U,G.value,void 0,{trim:!0}]])]),t("label",lr,[r[3]||(r[3]=t("span",null,"API Key（可选，仅 World Routing 需要）",-1)),K(t("input",{"onUpdate:modelValue":r[1]||(r[1]=l=>f.value=l),type:"password",autocomplete:"off",placeholder:"可填 VITE_ARCGIS_API_KEY 或在此输入"},null,512),[[U,f.value,void 0,{trim:!0}]])]),t("div",nr,[t("span",null,"停靠点："+E(k.value),1),m.value?(A(),F("span",ir,"点击地图选点中…")):V("",!0)]),P.value?(A(),F("p",{key:0,class:tr(["status",I.value])},E(P.value),3)):V("",!0)]),_:1},8,["source"])}}},hr=j(fr,[["__scopeId","data-v-6b0009c9"]]);export{hr as default};
