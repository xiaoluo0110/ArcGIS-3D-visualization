import{_ as F,o as W,m as g,a as M,c as U,w as b,u as z,l as v,b as k,p as _,d as $,e as t,t as s}from"./index-DQEUNMe_.js";import{w as T}from"./waitForMapView-tLU6yz8E.js";import{d as E}from"./destroyEsriWidget-CqISPuEC.js";const L=`<!--\r
 * @Author: luobr\r
 * @Date: 2022-04-12 23:06:37\r
 * @LastEditors: luobr\r
 * @LastEditTime: 2026-07-16 21:20:00\r
 * @Description: 相机参数（位置参数）\r
-->\r
<template>\r
  <WidgetShell title="位置参数" position="left-top" :source="source">\r
    <div class="camera-row">\r
      <span>longitude</span>\r
      <span>{{ formatNum(camera.position.longitude) }}</span>\r
    </div>\r
    <div class="camera-row">\r
      <span>latitude</span>\r
      <span>{{ formatNum(camera.position.latitude) }}</span>\r
    </div>\r
    <div class="camera-row">\r
      <span>x</span>\r
      <span>{{ formatNum(camera.position.x) }}</span>\r
    </div>\r
    <div class="camera-row">\r
      <span>y</span>\r
      <span>{{ formatNum(camera.position.y) }}</span>\r
    </div>\r
    <div class="camera-row">\r
      <span>z</span>\r
      <span>{{ formatNum(camera.position.z) }}</span>\r
    </div>\r
    <div class="camera-row">\r
      <span>heading</span>\r
      <span>{{ formatNum(camera.heading) }}</span>\r
    </div>\r
    <div class="camera-row">\r
      <span>tilt</span>\r
      <span>{{ formatNum(camera.tilt) }}</span>\r
    </div>\r
\r
    <template #footer>\r
      <div class="camera-actions">\r
        <button type="button" class="theme-btn theme-btn--ghost" @click="reset">重置</button>\r
        <button type="button" class="theme-btn theme-btn--primary" @click="copy">复制</button>\r
      </div>\r
    </template>\r
  </WidgetShell>\r
</template>\r
\r
<script setup>\r
import { reactive, onMounted, onBeforeUnmount, markRaw } from 'vue'\r
import { loadModules } from 'esri-loader'\r
import { waitForMapView } from '@/sdk/waitForMapView.js'\r
import { destroyEsriUiWidget } from '@/sdk/destroyEsriWidget.js'\r
import source from './index.vue?raw'\r
\r
defineOptions({ name: 'cameraParam' })\r
\r
let view = null\r
let initCamera = null\r
let ccWidget = null\r
let cameraWatchHandle = null\r
let webMercatorUtils = null\r
\r
const camera = reactive({\r
  position: {\r
    longitude: 0,\r
    latitude: 0,\r
    x: 0,\r
    y: 0,\r
    z: 0,\r
  },\r
  heading: 0,\r
  tilt: 0,\r
})\r
\r
function formatNum(val) {\r
  const n = Number(val)\r
  return Number.isFinite(n) ? n.toFixed(3) : '--'\r
}\r
\r
function syncCamera(cam) {\r
  if (!cam?.position) return\r
  const p = cam.position\r
  let longitude = p.longitude\r
  let latitude = p.latitude\r
\r
  if (\r
    (!Number.isFinite(longitude) || !Number.isFinite(latitude)) &&\r
    webMercatorUtils &&\r
    Number.isFinite(p.x) &&\r
    Number.isFinite(p.y)\r
  ) {\r
    try {\r
      const lngLat = webMercatorUtils.xyToLngLat(p.x, p.y)\r
      longitude = lngLat[0]\r
      latitude = lngLat[1]\r
    } catch {\r
      // ignore\r
    }\r
  }\r
\r
  Object.assign(camera, {\r
    position: {\r
      longitude: Number.isFinite(longitude) ? longitude : 0,\r
      latitude: Number.isFinite(latitude) ? latitude : 0,\r
      x: Number.isFinite(p.x) ? p.x : 0,\r
      y: Number.isFinite(p.y) ? p.y : 0,\r
      z: Number.isFinite(p.z) ? p.z : 0,\r
    },\r
    heading: Number.isFinite(cam.heading) ? cam.heading : 0,\r
    tilt: Number.isFinite(cam.tilt) ? cam.tilt : 0,\r
  })\r
}\r
\r
async function watchView() {\r
  const [reactiveUtils] = await loadModules(['esri/core/reactiveUtils'])\r
  clearWatch()\r
  cameraWatchHandle = reactiveUtils.watch(\r
    () => view?.camera,\r
    (newCamera) => {\r
      if (newCamera) syncCamera(newCamera)\r
    }\r
  )\r
}\r
\r
function clearWatch() {\r
  if (cameraWatchHandle) {\r
    cameraWatchHandle.remove()\r
    cameraWatchHandle = null\r
  }\r
}\r
\r
function reset() {\r
  if (!initCamera || !view) return\r
  view.goTo(initCamera).catch((error) => {\r
    if (error.name !== 'AbortError') {\r
      console.error(error)\r
    }\r
  })\r
}\r
\r
async function copy() {\r
  const copyStr = [\r
    \`longitude: \${formatNum(camera.position.longitude)}\`,\r
    \`latitude: \${formatNum(camera.position.latitude)}\`,\r
    \`x: \${formatNum(camera.position.x)}\`,\r
    \`y: \${formatNum(camera.position.y)}\`,\r
    \`z: \${formatNum(camera.position.z)}\`,\r
    \`heading: \${formatNum(camera.heading)}\`,\r
    \`tilt: \${formatNum(camera.tilt)}\`,\r
  ].join('\\n')\r
\r
  try {\r
    if (navigator.clipboard?.writeText) {\r
      await navigator.clipboard.writeText(copyStr)\r
    } else {\r
      const oInput = document.createElement('textarea')\r
      oInput.value = copyStr\r
      document.body.appendChild(oInput)\r
      oInput.select()\r
      document.execCommand('Copy')\r
      document.body.removeChild(oInput)\r
    }\r
  } catch (e) {\r
    console.error(e)\r
  }\r
}\r
\r
function coordTransfer() {\r
  loadModules([\r
    'esri/widgets/CoordinateConversion',\r
    'esri/geometry/support/webMercatorUtils',\r
  ]).then(([CoordinateConversion, webMercatorUtilsModule]) => {\r
    if (!view) return\r
    webMercatorUtils = webMercatorUtilsModule\r
    syncCamera(view.camera)\r
\r
    ccWidget = markRaw(\r
      new CoordinateConversion({\r
        view,\r
      })\r
    )\r
    view.ui.add(ccWidget, 'top-right')\r
  })\r
}\r
\r
function clearCcWidget() {\r
  ccWidget = destroyEsriUiWidget(view, ccWidget)\r
}\r
\r
onMounted(async () => {\r
  try {\r
    const ready = await waitForMapView()\r
    view = markRaw(ready.view)\r
    await view.when()\r
    initCamera = markRaw(view.camera.clone())\r
    syncCamera(view.camera)\r
    await watchView()\r
    coordTransfer()\r
  } catch (err) {\r
    console.error('[cameraParam]', err)\r
  }\r
})\r
\r
onBeforeUnmount(() => {\r
  clearWatch()\r
  clearCcWidget()\r
})\r
<\/script>\r
\r
<style scoped lang="scss">\r
.camera-row {\r
  display: flex;\r
  justify-content: space-between;\r
  gap: 16px;\r
  margin: 5px 0;\r
  font-size: 13px;\r
  line-height: 1.5;\r
\r
  span:first-child {\r
    color: var(--color-text-secondary);\r
  }\r
\r
  span:last-child {\r
    font-variant-numeric: tabular-nums;\r
    color: var(--color-text);\r
    font-weight: 600;\r
  }\r
}\r
\r
.camera-actions {\r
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
  transition: transform 0.15s ease, background 0.25s ease, border-color 0.25s ease;\r
\r
  &:hover {\r
    transform: translateY(-1px);\r
  }\r
}\r
\r
.theme-btn--ghost {\r
  color: var(--color-text);\r
  background: var(--bg-menu-hover);\r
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
`,S={class:"camera-row"},j={class:"camera-row"},V={class:"camera-row"},I={class:"camera-row"},B={class:"camera-row"},H={class:"camera-row"},R={class:"camera-row"},O=Object.assign({name:"cameraParam"},{__name:"index",setup(P){let a=null,d=null,c=null,l=null,u=null;const e=_({position:{longitude:0,latitude:0,x:0,y:0,z:0},heading:0,tilt:0});function i(r){const n=Number(r);return Number.isFinite(n)?n.toFixed(3):"--"}function p(r){if(!(r!=null&&r.position))return;const n=r.position;let o=n.longitude,m=n.latitude;if((!Number.isFinite(o)||!Number.isFinite(m))&&u&&Number.isFinite(n.x)&&Number.isFinite(n.y))try{const f=u.xyToLngLat(n.x,n.y);o=f[0],m=f[1]}catch{}Object.assign(e,{position:{longitude:Number.isFinite(o)?o:0,latitude:Number.isFinite(m)?m:0,x:Number.isFinite(n.x)?n.x:0,y:Number.isFinite(n.y)?n.y:0,z:Number.isFinite(n.z)?n.z:0},heading:Number.isFinite(r.heading)?r.heading:0,tilt:Number.isFinite(r.tilt)?r.tilt:0})}async function y(){const[r]=await v(["esri/core/reactiveUtils"]);w(),l=r.watch(()=>a==null?void 0:a.camera,n=>{n&&p(n)})}function w(){l&&(l.remove(),l=null)}function h(){!d||!a||a.goTo(d).catch(r=>{r.name!=="AbortError"&&console.error(r)})}async function x(){var n;const r=[`longitude: ${i(e.position.longitude)}`,`latitude: ${i(e.position.latitude)}`,`x: ${i(e.position.x)}`,`y: ${i(e.position.y)}`,`z: ${i(e.position.z)}`,`heading: ${i(e.heading)}`,`tilt: ${i(e.tilt)}`].join(`
`);try{if((n=navigator.clipboard)!=null&&n.writeText)await navigator.clipboard.writeText(r);else{const o=document.createElement("textarea");o.value=r,document.body.appendChild(o),o.select(),document.execCommand("Copy"),document.body.removeChild(o)}}catch(o){console.error(o)}}function N(){v(["esri/widgets/CoordinateConversion","esri/geometry/support/webMercatorUtils"]).then(([r,n])=>{a&&(u=n,p(a.camera),c=g(new r({view:a})),a.ui.add(c,"top-right"))})}function C(){c=E(a,c)}return W(async()=>{try{const r=await T();a=g(r.view),await a.when(),d=g(a.camera.clone()),p(a.camera),await y(),N()}catch(r){console.error("[cameraParam]",r)}}),M(()=>{w(),C()}),(r,n)=>{const o=k("WidgetShell");return $(),U(o,{title:"位置参数",position:"left-top",source:z(L)},{footer:b(()=>[t("div",{class:"camera-actions"},[t("button",{type:"button",class:"theme-btn theme-btn--ghost",onClick:h},"重置"),t("button",{type:"button",class:"theme-btn theme-btn--primary",onClick:x},"复制")])]),default:b(()=>[t("div",S,[n[0]||(n[0]=t("span",null,"longitude",-1)),t("span",null,s(i(e.position.longitude)),1)]),t("div",j,[n[1]||(n[1]=t("span",null,"latitude",-1)),t("span",null,s(i(e.position.latitude)),1)]),t("div",V,[n[2]||(n[2]=t("span",null,"x",-1)),t("span",null,s(i(e.position.x)),1)]),t("div",I,[n[3]||(n[3]=t("span",null,"y",-1)),t("span",null,s(i(e.position.y)),1)]),t("div",B,[n[4]||(n[4]=t("span",null,"z",-1)),t("span",null,s(i(e.position.z)),1)]),t("div",H,[n[5]||(n[5]=t("span",null,"heading",-1)),t("span",null,s(i(e.heading)),1)]),t("div",R,[n[6]||(n[6]=t("span",null,"tilt",-1)),t("span",null,s(i(e.tilt)),1)])]),_:1},8,["source"])}}}),q=F(O,[["__scopeId","data-v-c7f94713"]]);export{q as default};
