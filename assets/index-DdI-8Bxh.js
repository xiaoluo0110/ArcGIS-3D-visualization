import{_ as ln,o as sn,m as A,E as D,a as un,c as cn,w as q,u as dn,l as pn,r as d,b as mn,d as U,e as o,n as B,t as x,g as H,i as J,j as N,v as $,k as gn}from"./index-KPTzmcoZ.js";import{w as vn}from"./waitForMapView-tLU6yz8E.js";const hn=`<!--
 * @Author: luobr
 * @Date: 2022-04-12 23:08:16
 * @LastEditors: luobr
 * @LastEditTime: 2026-07-16 21:20:00
 * @Description: 路径漫游 — 折线关键点插值 + goTo 动画
-->
<template>\r
  <WidgetShell title="路径漫游" position="left-top" :max-width="380" :source="source">\r
    <p class="hint">\r
      在场景中绘制一条折线路径（双击结束），然后沿线插值关键点做相机漫游。可调整飞行高度与速度。\r
    </p>\r
\r
    <div class="tool-row">\r
      <button\r
        type="button"\r
        class="tool-btn"\r
        :class="{ active: drawing }"\r
        :disabled="!mapReady || isRoaming"\r
        @click="startDrawPath"\r
      >\r
        {{ drawing ? '绘制中…' : '绘制路径' }}\r
      </button>\r
      <button\r
        type="button"\r
        class="tool-btn"\r
        :disabled="!mapReady || isRoaming || vertexCount === 0"\r
        @click="clearPath"\r
      >\r
        清除路径\r
      </button>\r
    </div>\r
\r
    <div class="meta" v-if="vertexCount > 0">\r
      <span>顶点 {{ vertexCount }}</span>\r
      <span>关键点 {{ sampleCount }}</span>\r
    </div>\r
\r
    <label class="field">\r
      <span>飞行高度（m）</span>\r
      <input\r
        v-model.number="altitude"\r
        type="number"\r
        min="20"\r
        max="50000"\r
        step="10"\r
        :disabled="!mapReady || isRoaming"\r
      />\r
    </label>\r
\r
    <label class="field">\r
      <span>俯仰角 tilt {{ tilt }}°</span>\r
      <input\r
        v-model.number="tilt"\r
        type="range"\r
        min="0"\r
        max="90"\r
        step="1"\r
        :disabled="!mapReady || isRoaming"\r
      />\r
    </label>\r
\r
    <label class="field">\r
      <span>速度（点/秒）{{ speed }}</span>\r
      <input\r
        v-model.number="speed"\r
        type="range"\r
        min="2"\r
        max="20"\r
        step="1"\r
        :disabled="!mapReady || isRoaming"\r
      />\r
    </label>\r
\r
    <div class="status-pill" :class="{ active: isRoaming }">\r
      <span class="status-dot"></span>\r
      <span>{{ statusLabel }}</span>\r
    </div>\r
\r
    <p v-if="statusText" class="status" :class="statusType">{{ statusText }}</p>\r
\r
    <template #footer>\r
      <div class="actions">\r
        <button\r
          type="button"\r
          class="theme-btn theme-btn--primary"\r
          :disabled="!mapReady || isRoaming || vertexCount < 2"\r
          @click="startRoam"\r
        >\r
          开始漫游\r
        </button>\r
        <button\r
          type="button"\r
          class="theme-btn theme-btn--danger"\r
          :disabled="!isRoaming"\r
          @click="stopRoam"\r
        >\r
          停止\r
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
const LAYER_ID_PREFIX = 'widget-pathView-'\r
/** 路径采样间距（度，约 100m 量级） */\r
const SAMPLE_STEP_DEG = 0.0008\r
\r
let view = null\r
let map = null\r
let graphicsLayer = null\r
let sketchVM = null\r
let webMercatorUtils = null\r
let intervalId = null\r
let goToAbort = null\r
let pathPoints = []\r
\r
const mapReady = ref(false)\r
const drawing = ref(false)\r
const isRoaming = ref(false)\r
const vertexCount = ref(0)\r
const sampleCount = ref(0)\r
const roamIndex = ref(0)\r
const altitude = ref(800)\r
const tilt = ref(60)\r
const speed = ref(8)\r
const statusText = ref('')\r
const statusType = ref('info')\r
\r
const statusLabel = computed(() => {\r
  if (drawing.value) return '绘制路径中…'\r
  if (isRoaming.value) {\r
    return \`漫游中 · \${roamIndex.value + 1}/\${Math.max(sampleCount.value, 1)}\`\r
  }\r
  if (vertexCount.value >= 2) return '路径就绪'\r
  return '未开始'\r
})\r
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
function abortGoTo() {\r
  try {\r
    goToAbort?.abort?.()\r
  } catch {\r
    /* ignore */\r
  }\r
  goToAbort = null\r
}\r
\r
function syncPathFromLayer() {\r
  pathPoints = []\r
  const graphic = graphicsLayer?.graphics?.getItemAt?.(0) || graphicsLayer?.graphics?.items?.[0]\r
  const geom = graphic?.geometry\r
  if (!geom || geom.type !== 'polyline') {\r
    vertexCount.value = 0\r
    sampleCount.value = 0\r
    return\r
  }\r
\r
  const ring = geom.paths?.[0] || []\r
  const isGeographic =\r
    geom.spatialReference?.isGeographic ||\r
    geom.spatialReference?.wkid === 4326 ||\r
    Math.abs(ring[0]?.[0] ?? 999) <= 180\r
\r
  pathPoints = ring\r
    .map((c) => {\r
      if (isGeographic) {\r
        return { longitude: c[0], latitude: c[1], z: c[2] }\r
      }\r
      if (webMercatorUtils) {\r
        try {\r
          const [lng, lat] = webMercatorUtils.xyToLngLat(c[0], c[1])\r
          return { longitude: lng, latitude: lat, z: c[2] }\r
        } catch {\r
          /* fall through */\r
        }\r
      }\r
      return null\r
    })\r
    .filter((p) => p && Number.isFinite(p.longitude) && Number.isFinite(p.latitude))\r
\r
  vertexCount.value = pathPoints.length\r
  sampleCount.value = densifyPath(pathPoints, SAMPLE_STEP_DEG).length\r
}\r
\r
function densifyPath(points, stepDeg) {\r
  if (!points?.length) return []\r
  if (points.length === 1) return [{ ...points[0] }]\r
\r
  const samples = [{ ...points[0] }]\r
  for (let i = 0; i < points.length - 1; i++) {\r
    const a = points[i]\r
    const b = points[i + 1]\r
    const dLng = b.longitude - a.longitude\r
    const dLat = b.latitude - a.latitude\r
    const dist = Math.sqrt(dLng * dLng + dLat * dLat)\r
    const n = Math.max(1, Math.ceil(dist / stepDeg))\r
    for (let k = 1; k <= n; k++) {\r
      const t = k / n\r
      samples.push({\r
        longitude: a.longitude + dLng * t,\r
        latitude: a.latitude + dLat * t,\r
        z: Number.isFinite(a.z) && Number.isFinite(b.z) ? a.z + (b.z - a.z) * t : undefined,\r
      })\r
    }\r
  }\r
  return samples\r
}\r
\r
/** 两点间方位角（度，正北为 0，顺时针） */\r
function bearing(a, b) {\r
  const φ1 = (a.latitude * Math.PI) / 180\r
  const φ2 = (b.latitude * Math.PI) / 180\r
  const Δλ = ((b.longitude - a.longitude) * Math.PI) / 180\r
  const y = Math.sin(Δλ) * Math.cos(φ2)\r
  const x = Math.cos(φ1) * Math.sin(φ2) - Math.sin(φ1) * Math.cos(φ2) * Math.cos(Δλ)\r
  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360\r
}\r
\r
async function setupSketch() {\r
  const [GraphicsLayer, SketchViewModel, webMercator] = await loadModules([\r
    'esri/layers/GraphicsLayer',\r
    'esri/widgets/Sketch/SketchViewModel',\r
    'esri/geometry/support/webMercatorUtils',\r
  ])\r
  webMercatorUtils = webMercator\r
\r
  removeByPrefix()\r
\r
  graphicsLayer = markRaw(\r
    new GraphicsLayer({\r
      id: \`\${LAYER_ID_PREFIX}path\`,\r
      title: '路径漫游',\r
      elevationInfo: { mode: 'on-the-ground' },\r
    })\r
  )\r
  map.add(graphicsLayer)\r
\r
  sketchVM = markRaw(\r
    new SketchViewModel({\r
      view,\r
      layer: graphicsLayer,\r
      polylineSymbol: {\r
        type: 'line-3d',\r
        symbolLayers: [\r
          {\r
            type: 'line',\r
            size: 3,\r
            material: { color: [95, 138, 100, 1] },\r
          },\r
        ],\r
      },\r
    })\r
  )\r
\r
  sketchVM.on('create', (event) => {\r
    if (event.state === 'complete') {\r
      drawing.value = false\r
      // 只保留一条路径\r
      const items = graphicsLayer.graphics?.toArray?.() || []\r
      if (items.length > 1) {\r
        items.slice(0, -1).forEach((g) => graphicsLayer.remove(g))\r
      }\r
      syncPathFromLayer()\r
      setStatus(\`路径已绘制，\${vertexCount.value} 个顶点\`, 'ok')\r
    } else if (event.state === 'cancel') {\r
      drawing.value = false\r
      setStatus('已取消绘制')\r
    }\r
  })\r
\r
  sketchVM.on('update', () => {\r
    syncPathFromLayer()\r
  })\r
\r
  sketchVM.on('delete', () => {\r
    syncPathFromLayer()\r
    setStatus('路径已删除')\r
  })\r
}\r
\r
function startDrawPath() {\r
  if (!sketchVM) return\r
  stopRoam()\r
  graphicsLayer?.removeAll()\r
  syncPathFromLayer()\r
  drawing.value = true\r
  sketchVM.create('polyline')\r
  setStatus('点击添加顶点，双击结束绘制')\r
}\r
\r
function clearPath() {\r
  stopRoam()\r
  sketchVM?.cancel()\r
  drawing.value = false\r
  graphicsLayer?.removeAll()\r
  syncPathFromLayer()\r
  setStatus('已清除路径')\r
}\r
\r
function startRoam() {\r
  if (!view || isRoaming.value) return\r
  syncPathFromLayer()\r
  const samples = densifyPath(pathPoints, SAMPLE_STEP_DEG)\r
  if (samples.length < 2) {\r
    ElMessage.warning('请先绘制至少两个顶点的路径')\r
    return\r
  }\r
\r
  sketchVM?.cancel()\r
  drawing.value = false\r
  isRoaming.value = true\r
  roamIndex.value = 0\r
  sampleCount.value = samples.length\r
  setStatus('漫游中…')\r
\r
  const intervalMs = Math.max(50, Math.round(1000 / Math.max(1, speed.value)))\r
\r
  const step = () => {\r
    if (!isRoaming.value || !view) return\r
    const i = roamIndex.value\r
    if (i >= samples.length) {\r
      stopRoam()\r
      setStatus('漫游完成', 'ok')\r
      ElMessage.success('路径漫游完成')\r
      return\r
    }\r
\r
    const cur = samples[i]\r
    const next = samples[Math.min(i + 1, samples.length - 1)]\r
    const heading = bearing(cur, next)\r
\r
    abortGoTo()\r
    goToAbort = typeof AbortController !== 'undefined' ? new AbortController() : null\r
\r
    view\r
      .goTo(\r
        {\r
          position: {\r
            longitude: cur.longitude,\r
            latitude: cur.latitude,\r
            z: altitude.value,\r
          },\r
          heading,\r
          tilt: tilt.value,\r
        },\r
        {\r
          animate: false,\r
          signal: goToAbort?.signal,\r
        }\r
      )\r
      .catch(() => {\r
        /* aborted */\r
      })\r
\r
    roamIndex.value = i + 1\r
  }\r
\r
  step()\r
  intervalId = setInterval(step, intervalMs)\r
}\r
\r
function stopRoam() {\r
  isRoaming.value = false\r
  if (intervalId != null) {\r
    clearInterval(intervalId)\r
    intervalId = null\r
  }\r
  abortGoTo()\r
}\r
\r
onMounted(async () => {\r
  try {\r
    const ready = await waitForMapView()\r
    view = markRaw(ready.view)\r
    map = markRaw(ready.map)\r
    await setupSketch()\r
    mapReady.value = true\r
    setStatus('地图就绪，请绘制路径')\r
  } catch (err) {\r
    console.error('[pathView]', err)\r
    setStatus(err?.message || '地图未就绪', 'error')\r
    ElMessage.error('路径漫游初始化失败')\r
  }\r
})\r
\r
onBeforeUnmount(() => {\r
  stopRoam()\r
  try {\r
    sketchVM?.cancel()\r
    sketchVM?.destroy?.()\r
  } catch {\r
    /* ignore */\r
  }\r
  sketchVM = null\r
  graphicsLayer = null\r
  webMercatorUtils = null\r
  pathPoints = []\r
  removeByPrefix()\r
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
}\r
\r
.tool-row {\r
  display: flex;\r
  gap: 8px;\r
  margin-bottom: 10px;\r
}\r
\r
.tool-btn {\r
  flex: 1;\r
  height: 34px;\r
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
    border-color: var(--color-accent-strong, #409eff);\r
    background: color-mix(in srgb, var(--color-accent) 16%, transparent);\r
    color: var(--color-accent-strong, #409eff);\r
  }\r
}\r
\r
.meta {\r
  display: flex;\r
  justify-content: space-between;\r
  margin-bottom: 10px;\r
  padding: 6px 10px;\r
  border-radius: 8px;\r
  border: 1px solid var(--border-color);\r
  background: var(--bg-menu-hover);\r
  font-size: 12px;\r
  color: var(--color-text-secondary);\r
}\r
\r
.field {\r
  display: flex;\r
  flex-direction: column;\r
  gap: 4px;\r
  margin-bottom: 10px;\r
  font-size: 12px;\r
  color: var(--color-text-secondary);\r
\r
  input[type='number'] {\r
    height: 32px;\r
    padding: 0 10px;\r
    border-radius: 8px;\r
    border: 1px solid var(--border-color);\r
    background: var(--bg-panel);\r
    color: var(--color-text);\r
  }\r
\r
  input[type='range'] {\r
    width: 100%;\r
  }\r
}\r
\r
.status-pill {\r
  display: inline-flex;\r
  align-items: center;\r
  gap: 8px;\r
  padding: 6px 10px;\r
  border-radius: 999px;\r
  background: var(--bg-menu-hover);\r
  border: 1px solid var(--border-color);\r
  color: var(--color-text-secondary);\r
  font-size: 12px;\r
  font-weight: 600;\r
\r
  &.active {\r
    color: var(--color-accent-strong);\r
    border-color: var(--color-accent);\r
    background: color-mix(in srgb, var(--color-accent) 16%, transparent);\r
  }\r
}\r
\r
.status-dot {\r
  width: 8px;\r
  height: 8px;\r
  border-radius: 50%;\r
  background: var(--color-text-secondary);\r
}\r
\r
.status-pill.active .status-dot {\r
  background: var(--color-accent-strong);\r
  box-shadow: 0 0 0 4px color-mix(in srgb, var(--color-accent) 28%, transparent);\r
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
.theme-btn--primary {\r
  color: #fff;\r
  background: var(--color-accent-strong);\r
  border-color: var(--color-accent-strong);\r
}\r
\r
.theme-btn--danger {\r
  color: var(--color-accent-strong);\r
  background: color-mix(in srgb, var(--color-accent) 12%, transparent);\r
  border-color: var(--border-color);\r
}\r
</style>\r
`,fn={class:"tool-row"},bn=["disabled"],yn=["disabled"],xn={key:0,class:"meta"},wn={class:"field"},Mn=["disabled"],kn={class:"field"},Rn=["disabled"],Pn={class:"field"},Ln=["disabled"],_n={class:"actions"},Sn=["disabled"],In=["disabled"],K="widget-pathView-",O=8e-4,En={__name:"index",setup(Cn){let w=null,v=null,l=null,a=null,I=null,E=null,p=null,M=[];const y=d(!1),h=d(!1),u=d(!1),f=d(0),L=d(0),C=d(0),V=d(800),z=d(60),F=d(8),G=d(""),W=d("info"),Q=gn(()=>h.value?"绘制路径中…":u.value?`漫游中 · ${C.value+1}/${Math.max(L.value,1)}`:f.value>=2?"路径就绪":"未开始");function g(n,r="info"){G.value=n,W.value=r}function X(){var r,s;if(!(v!=null&&v.layers))return;(((s=(r=v.layers.filter(e=>String(e.id||"").startsWith(K)))==null?void 0:r.toArray)==null?void 0:s.call(r))||[]).forEach(e=>v.remove(e))}function Y(){var n;try{(n=p==null?void 0:p.abort)==null||n.call(p)}catch{}p=null}function k(){var t,i,c,b,T,S,R,P;M=[];const n=((i=(t=l==null?void 0:l.graphics)==null?void 0:t.getItemAt)==null?void 0:i.call(t,0))||((b=(c=l==null?void 0:l.graphics)==null?void 0:c.items)==null?void 0:b[0]),r=n==null?void 0:n.geometry;if(!r||r.type!=="polyline"){f.value=0,L.value=0;return}const s=((T=r.paths)==null?void 0:T[0])||[],e=((S=r.spatialReference)==null?void 0:S.isGeographic)||((R=r.spatialReference)==null?void 0:R.wkid)===4326||Math.abs(((P=s[0])==null?void 0:P[0])??999)<=180;M=s.map(m=>{if(e)return{longitude:m[0],latitude:m[1],z:m[2]};if(I)try{const[an,on]=I.xyToLngLat(m[0],m[1]);return{longitude:an,latitude:on,z:m[2]}}catch{}return null}).filter(m=>m&&Number.isFinite(m.longitude)&&Number.isFinite(m.latitude)),f.value=M.length,L.value=j(M,O).length}function j(n,r){if(!(n!=null&&n.length))return[];if(n.length===1)return[{...n[0]}];const s=[{...n[0]}];for(let e=0;e<n.length-1;e++){const t=n[e],i=n[e+1],c=i.longitude-t.longitude,b=i.latitude-t.latitude,T=Math.sqrt(c*c+b*b),S=Math.max(1,Math.ceil(T/r));for(let R=1;R<=S;R++){const P=R/S;s.push({longitude:t.longitude+c*P,latitude:t.latitude+b*P,z:Number.isFinite(t.z)&&Number.isFinite(i.z)?t.z+(i.z-t.z)*P:void 0})}}return s}function Z(n,r){const s=n.latitude*Math.PI/180,e=r.latitude*Math.PI/180,t=(r.longitude-n.longitude)*Math.PI/180,i=Math.sin(t)*Math.cos(e),c=Math.cos(s)*Math.sin(e)-Math.sin(s)*Math.cos(e)*Math.cos(t);return(Math.atan2(i,c)*180/Math.PI+360)%360}async function nn(){const[n,r,s]=await pn(["esri/layers/GraphicsLayer","esri/widgets/Sketch/SketchViewModel","esri/geometry/support/webMercatorUtils"]);I=s,X(),l=A(new n({id:`${K}path`,title:"路径漫游",elevationInfo:{mode:"on-the-ground"}})),v.add(l),a=A(new r({view:w,layer:l,polylineSymbol:{type:"line-3d",symbolLayers:[{type:"line",size:3,material:{color:[95,138,100,1]}}]}})),a.on("create",e=>{var t,i;if(e.state==="complete"){h.value=!1;const c=((i=(t=l.graphics)==null?void 0:t.toArray)==null?void 0:i.call(t))||[];c.length>1&&c.slice(0,-1).forEach(b=>l.remove(b)),k(),g(`路径已绘制，${f.value} 个顶点`,"ok")}else e.state==="cancel"&&(h.value=!1,g("已取消绘制"))}),a.on("update",()=>{k()}),a.on("delete",()=>{k(),g("路径已删除")})}function rn(){a&&(_(),l==null||l.removeAll(),k(),h.value=!0,a.create("polyline"),g("点击添加顶点，双击结束绘制"))}function en(){_(),a==null||a.cancel(),h.value=!1,l==null||l.removeAll(),k(),g("已清除路径")}function tn(){if(!w||u.value)return;k();const n=j(M,O);if(n.length<2){D.warning("请先绘制至少两个顶点的路径");return}a==null||a.cancel(),h.value=!1,u.value=!0,C.value=0,L.value=n.length,g("漫游中…");const r=Math.max(50,Math.round(1e3/Math.max(1,F.value))),s=()=>{if(!u.value||!w)return;const e=C.value;if(e>=n.length){_(),g("漫游完成","ok"),D.success("路径漫游完成");return}const t=n[e],i=n[Math.min(e+1,n.length-1)],c=Z(t,i);Y(),p=typeof AbortController<"u"?new AbortController:null,w.goTo({position:{longitude:t.longitude,latitude:t.latitude,z:V.value},heading:c,tilt:z.value},{animate:!1,signal:p==null?void 0:p.signal}).catch(()=>{}),C.value=e+1};s(),E=setInterval(s,r)}function _(){u.value=!1,E!=null&&(clearInterval(E),E=null),Y()}return sn(async()=>{try{const n=await vn();w=A(n.view),v=A(n.map),await nn(),y.value=!0,g("地图就绪，请绘制路径")}catch(n){console.error("[pathView]",n),g((n==null?void 0:n.message)||"地图未就绪","error"),D.error("路径漫游初始化失败")}}),un(()=>{var n;_();try{a==null||a.cancel(),(n=a==null?void 0:a.destroy)==null||n.call(a)}catch{}a=null,l=null,I=null,M=[],X(),w=null,v=null}),(n,r)=>{const s=mn("WidgetShell");return U(),cn(s,{title:"路径漫游",position:"left-top","max-width":380,source:dn(hn)},{footer:q(()=>[o("div",_n,[o("button",{type:"button",class:"theme-btn theme-btn--primary",disabled:!y.value||u.value||f.value<2,onClick:tn}," 开始漫游 ",8,Sn),o("button",{type:"button",class:"theme-btn theme-btn--danger",disabled:!u.value,onClick:_}," 停止 ",8,In)])]),default:q(()=>[r[5]||(r[5]=o("p",{class:"hint"}," 在场景中绘制一条折线路径（双击结束），然后沿线插值关键点做相机漫游。可调整飞行高度与速度。 ",-1)),o("div",fn,[o("button",{type:"button",class:B(["tool-btn",{active:h.value}]),disabled:!y.value||u.value,onClick:rn},x(h.value?"绘制中…":"绘制路径"),11,bn),o("button",{type:"button",class:"tool-btn",disabled:!y.value||u.value||f.value===0,onClick:en}," 清除路径 ",8,yn)]),f.value>0?(U(),H("div",xn,[o("span",null,"顶点 "+x(f.value),1),o("span",null,"关键点 "+x(L.value),1)])):J("",!0),o("label",wn,[r[3]||(r[3]=o("span",null,"飞行高度（m）",-1)),N(o("input",{"onUpdate:modelValue":r[0]||(r[0]=e=>V.value=e),type:"number",min:"20",max:"50000",step:"10",disabled:!y.value||u.value},null,8,Mn),[[$,V.value,void 0,{number:!0}]])]),o("label",kn,[o("span",null,"俯仰角 tilt "+x(z.value)+"°",1),N(o("input",{"onUpdate:modelValue":r[1]||(r[1]=e=>z.value=e),type:"range",min:"0",max:"90",step:"1",disabled:!y.value||u.value},null,8,Rn),[[$,z.value,void 0,{number:!0}]])]),o("label",Pn,[o("span",null,"速度（点/秒）"+x(F.value),1),N(o("input",{"onUpdate:modelValue":r[2]||(r[2]=e=>F.value=e),type:"range",min:"2",max:"20",step:"1",disabled:!y.value||u.value},null,8,Ln),[[$,F.value,void 0,{number:!0}]])]),o("div",{class:B(["status-pill",{active:u.value}])},[r[4]||(r[4]=o("span",{class:"status-dot"},null,-1)),o("span",null,x(Q.value),1)],2),G.value?(U(),H("p",{key:1,class:B(["status",W.value])},x(G.value),3)):J("",!0)]),_:1},8,["source"])}}},Tn=ln(En,[["__scopeId","data-v-179cc94a"]]);export{Tn as default};
