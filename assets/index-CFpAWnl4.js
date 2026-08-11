import{_ as bn,o as gn,m as B,E as h,a as fn,c as hn,w as ln,u as wn,l as yn,r as l,b as xn,d as z,e as a,t as c,n as N,g as H,j as E,v as G,i as Ln,k as S}from"./index-DQEUNMe_.js";import{w as kn}from"./waitForMapView-tLU6yz8E.js";const Cn=`<!--\r
 * @Author: luobr\r
 * @Date: 2022-04-12 23:06:17\r
 * @LastEditors: luobr
 * @LastEditTime: 2026-07-16 21:20:00
 * @Description: 360 环视\r
-->\r
<template>\r
  <WidgetShell title="360 环视" position="left-top" :max-width="380" :source="source">\r
    <p class="around-desc">{{ modeDesc }}</p>\r
\r
    <div class="section-label">环视方式</div>\r
    <div class="mode-row">\r
      <button\r
        type="button"\r
        class="mode-btn"\r
        :class="{ active: viewMode === 'orbit' }"\r
        :disabled="!mapReady || isViewing"\r
        @click="viewMode = 'orbit'"\r
      >\r
        环绕看点\r
      </button>\r
      <button\r
        type="button"\r
        class="mode-btn"\r
        :class="{ active: viewMode === 'spin' }"\r
        :disabled="!mapReady || isViewing"\r
        @click="viewMode = 'spin'"\r
      >\r
        定点环顾\r
      </button>\r
    </div>\r
\r
    <div class="section-label">{{ pointLabel }}</div>\r
    <div class="mode-row">\r
      <button\r
        type="button"\r
        class="mode-btn"\r
        :class="{ active: centerMode === 'camera' }"\r
        :disabled="!mapReady || isViewing"\r
        @click="useCameraCenter()"\r
      >\r
        取视图中心\r
      </button>\r
      <button\r
        type="button"\r
        class="mode-btn"\r
        :class="{ active: centerMode === 'pick' }"\r
        :disabled="!mapReady || isViewing"\r
        @click="startPickCenter"\r
      >\r
        点击选点\r
      </button>\r
    </div>\r
\r
    <div class="center-info" v-if="hasCenter">\r
      <span>{{ pointLabel }}</span>\r
      <span>{{ formatCoord(centerLng) }}, {{ formatCoord(centerLat) }}</span>\r
    </div>\r
    <p v-else class="hint-muted">尚未设置{{ pointLabel }}，请先取视图中心或点击选点。</p>\r
\r
    <label v-if="viewMode === 'orbit'" class="field">\r
      <span>环绕半径（度）{{ radiusDeg.toFixed(4) }}</span>\r
      <input\r
        v-model.number="radiusDeg"\r
        type="range"\r
        min="0.002"\r
        max="0.05"\r
        step="0.001"\r
        :disabled="!mapReady || isViewing"\r
      />\r
    </label>\r
\r
    <label class="field">\r
      <span>相机高度（m）</span>\r
      <input\r
        v-model.number="altitude"\r
        type="number"\r
        min="50"\r
        max="200000"\r
        step="50"\r
        :disabled="!mapReady || isViewing"\r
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
        :disabled="!mapReady || isViewing"\r
      />\r
    </label>\r
\r
    <label class="field">\r
      <span>转速（°/步）{{ stepDeg }}</span>\r
      <input\r
        v-model.number="stepDeg"\r
        type="range"\r
        min="1"\r
        max="5"\r
        step="1"\r
        :disabled="!mapReady || isViewing"\r
      />\r
    </label>\r
\r
    <div class="around-status" :class="{ active: isViewing }">\r
      <span class="status-dot"></span>\r
      <span>{{ statusLabel }}</span>\r
    </div>\r
\r
    <template #footer>\r
      <div class="around-actions">\r
        <button\r
          type="button"\r
          class="theme-btn theme-btn--primary"\r
          :disabled="!mapReady || !hasCenter || isViewing"\r
          @click="startView"\r
        >\r
          开始环视\r
        </button>\r
        <button\r
          type="button"\r
          class="theme-btn theme-btn--danger"\r
          :disabled="!isViewing"\r
          @click="stopView"\r
        >\r
          停止环视\r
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
const LAYER_ID_PREFIX = 'widget-aroundView-'\r
\r
let view = null\r
let map = null\r
let graphicsLayer = null\r
let Graphic = null\r
let intervalId = null\r
let clickHandle = null\r
let goToAbort = null\r
\r
const mapReady = ref(false)\r
const isViewing = ref(false)\r
/** orbit=环绕看点；spin=定点环顾 */\r
const viewMode = ref('orbit')\r
const centerMode = ref('camera')\r
const picking = ref(false)\r
const angle = ref(0)\r
const hasCenter = ref(false)\r
const centerLng = ref(0)\r
const centerLat = ref(0)\r
const radiusDeg = ref(0.01)\r
const altitude = ref(2000)\r
const tilt = ref(65)\r
const stepDeg = ref(1)\r
\r
const pointLabel = computed(() => (viewMode.value === 'spin' ? '观察点' : '圆心'))\r
\r
const modeDesc = computed(() => {\r
  if (viewMode.value === 'spin') {\r
    return '定点环顾：相机停在观察点上方，原地旋转朝向，环视四周（类似站在原地转圈看）。'\r
  }\r
  return '环绕看点：相机在圆周上移动，始终朝向圆心（类似围着目标飞一圈）。'\r
})\r
\r
const statusLabel = computed(() => {\r
  if (picking.value) return \`请在场景中点击选\${pointLabel.value}…\`\r
  if (isViewing.value) {\r
    const modeName = viewMode.value === 'spin' ? '环顾' : '环绕'\r
    return \`\${modeName}中 · \${angle.value}°\`\r
  }\r
  return hasCenter.value ? '就绪' : '未开始'\r
})\r
\r
function formatCoord(n) {\r
  return Number.isFinite(n) ? n.toFixed(5) : '--'\r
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
function clearClickHandle() {\r
  clickHandle?.remove?.()\r
  clickHandle = null\r
  picking.value = false\r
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
function updateCenterMarker() {\r
  if (!graphicsLayer || !Graphic || !hasCenter.value) return\r
  graphicsLayer.removeAll()\r
  graphicsLayer.add(\r
    new Graphic({\r
      geometry: {\r
        type: 'point',\r
        longitude: centerLng.value,\r
        latitude: centerLat.value,\r
        z: 0,\r
      },\r
      symbol: {\r
        type: 'point-3d',\r
        symbolLayers: [\r
          {\r
            type: 'object',\r
            resource: { primitive: 'sphere' },\r
            material: { color: [95, 138, 100, 0.95] },\r
            height: 30,\r
            width: 30,\r
            depth: 30,\r
          },\r
        ],\r
      },\r
    })\r
  )\r
}\r
\r
function setCenter(lng, lat, opts = {}) {\r
  if (!Number.isFinite(lng) || !Number.isFinite(lat)) return\r
  centerLng.value = lng\r
  centerLat.value = lat\r
  hasCenter.value = true\r
  if (Number.isFinite(opts.radius)) radiusDeg.value = opts.radius\r
  if (Number.isFinite(opts.altitude)) altitude.value = opts.altitude\r
  if (Number.isFinite(opts.tilt)) tilt.value = opts.tilt\r
  updateCenterMarker()\r
}\r
\r
function useCameraCenter(opts = {}) {\r
  const { silent = false } = opts\r
  if (!view) return\r
  clearClickHandle()\r
  centerMode.value = 'camera'\r
\r
  const cam = view.camera\r
  const center = view.center\r
\r
  if (viewMode.value === 'spin') {\r
    // 定点环顾：观察点优先取相机当前位置\r
    const lng = cam?.position?.longitude ?? center?.longitude\r
    const lat = cam?.position?.latitude ?? center?.latitude\r
    if (!Number.isFinite(lng) || !Number.isFinite(lat)) {\r
      if (!silent) ElMessage.warning('无法读取相机位置')\r
      return\r
    }\r
    setCenter(lng, lat, {\r
      altitude: Number.isFinite(cam?.position?.z) ? cam.position.z : altitude.value,\r
      tilt: Number.isFinite(cam?.tilt) ? cam.tilt : tilt.value,\r
    })\r
    if (!silent) ElMessage.success('已取当前相机位置为观察点')\r
    return\r
  }\r
\r
  // 环绕看点：圆心取视图中心，半径由相机到中心距离估算\r
  const lng = center?.longitude ?? cam?.position?.longitude\r
  const lat = center?.latitude ?? cam?.position?.latitude\r
  if (!Number.isFinite(lng) || !Number.isFinite(lat)) {\r
    if (!silent) ElMessage.warning('无法读取视图中心')\r
    return\r
  }\r
\r
  const camLng = cam?.position?.longitude\r
  const camLat = cam?.position?.latitude\r
  let radius = radiusDeg.value\r
  if (Number.isFinite(camLng) && Number.isFinite(camLat)) {\r
    const dLng = camLng - lng\r
    const dLat = camLat - lat\r
    const dist = Math.sqrt(dLng * dLng + dLat * dLat)\r
    if (dist > 0.0005) radius = Math.min(0.05, Math.max(0.002, dist))\r
  }\r
\r
  setCenter(lng, lat, {\r
    radius,\r
    altitude: Number.isFinite(cam?.position?.z) ? cam.position.z : altitude.value,\r
    tilt: Number.isFinite(cam?.tilt) ? cam.tilt : tilt.value,\r
  })\r
  if (!silent) ElMessage.success('已取当前视图中心为圆心')\r
}\r
\r
function startPickCenter() {\r
  if (!view) return\r
  clearClickHandle()\r
  centerMode.value = 'pick'\r
  picking.value = true\r
\r
  clickHandle = view.on('click', (event) => {\r
    const pt = event.mapPoint\r
    if (!pt) return\r
    const lng = pt.longitude\r
    const lat = pt.latitude\r
    if (!Number.isFinite(lng) || !Number.isFinite(lat)) {\r
      ElMessage.warning('点击位置无效')\r
      return\r
    }\r
    setCenter(lng, lat)\r
    clearClickHandle()\r
    ElMessage.success(\`已设置环视\${pointLabel.value}\`)\r
  })\r
}\r
\r
function startView() {\r
  if (isViewing.value || !view || !hasCenter.value) return\r
  clearClickHandle()\r
  isViewing.value = true\r
  angle.value = 0\r
  rotateView()\r
}\r
\r
function stopView() {\r
  isViewing.value = false\r
  if (intervalId != null) {\r
    clearInterval(intervalId)\r
    intervalId = null\r
  }\r
  abortGoTo()\r
}\r
\r
function rotateView() {\r
  if (intervalId != null) {\r
    clearInterval(intervalId)\r
  }\r
\r
  const step = () => {\r
    if (!isViewing.value || !view) return\r
\r
    angle.value += stepDeg.value\r
    if (angle.value >= 360) {\r
      stopView()\r
      return\r
    }\r
\r
    abortGoTo()\r
    goToAbort = typeof AbortController !== 'undefined' ? new AbortController() : null\r
\r
    let cameraTarget\r
    if (viewMode.value === 'spin') {\r
      // 定点环顾：位置固定，heading 原地旋转看四周\r
      cameraTarget = {\r
        position: {\r
          longitude: centerLng.value,\r
          latitude: centerLat.value,\r
          z: altitude.value,\r
        },\r
        heading: angle.value % 360,\r
        tilt: tilt.value,\r
      }\r
    } else {\r
      // 环绕看点：相机在圆周上，heading 朝向圆心\r
      const rad = (angle.value * Math.PI) / 180\r
      const lng = centerLng.value + radiusDeg.value * Math.cos(rad)\r
      const lat = centerLat.value + radiusDeg.value * Math.sin(rad)\r
      cameraTarget = {\r
        position: {\r
          longitude: lng,\r
          latitude: lat,\r
          z: altitude.value,\r
        },\r
        heading: (angle.value + 180) % 360,\r
        tilt: tilt.value,\r
      }\r
    }\r
\r
    view\r
      .goTo(cameraTarget, {\r
        animate: false,\r
        signal: goToAbort?.signal,\r
      })\r
      .catch(() => {\r
        /* aborted or interrupted */\r
      })\r
  }\r
\r
  step()\r
  intervalId = setInterval(step, 80)\r
}\r
\r
async function setupLayer() {\r
  const [GraphicsLayer, GraphicCtor] = await loadModules([\r
    'esri/layers/GraphicsLayer',\r
    'esri/Graphic',\r
  ])\r
  Graphic = GraphicCtor\r
  removeByPrefix()\r
  graphicsLayer = markRaw(\r
    new GraphicsLayer({\r
      id: \`\${LAYER_ID_PREFIX}center\`,\r
      title: '环视圆心',\r
      elevationInfo: { mode: 'on-the-ground' },\r
    })\r
  )\r
  map.add(graphicsLayer)\r
}\r
\r
onMounted(async () => {\r
  try {\r
    const ready = await waitForMapView()\r
    view = markRaw(ready.view)\r
    map = markRaw(ready.map)\r
    await setupLayer()\r
    mapReady.value = true\r
    useCameraCenter({ silent: true })\r
  } catch (err) {\r
    console.error('[aroundView]', err)\r
    ElMessage.error(err?.message || '地图未就绪')\r
  }\r
})\r
\r
onBeforeUnmount(() => {\r
  stopView()\r
  clearClickHandle()\r
  removeByPrefix()\r
  graphicsLayer = null\r
  Graphic = null\r
  view = null\r
  map = null\r
})\r
<\/script>\r
\r
<style scoped lang="scss">\r
.around-desc {\r
  margin: 0 0 10px;\r
  font-size: 13px;\r
  line-height: 1.55;\r
  color: var(--color-text-secondary);\r
}\r
\r
.section-label {\r
  margin: 0 0 6px;\r
  font-size: 12px;\r
  font-weight: 600;\r
  color: var(--color-text);\r
}\r
\r
.hint-muted {\r
  margin: 0 0 10px;\r
  font-size: 12px;\r
  color: var(--color-text-secondary);\r
}\r
\r
.mode-row {\r
  display: flex;\r
  gap: 8px;\r
  margin-bottom: 10px;\r
}\r
\r
.mode-btn {\r
  flex: 1;\r
  height: 32px;\r
  border-radius: 999px;\r
  border: 1px solid var(--border-color);\r
  background: transparent;\r
  color: var(--color-text);\r
  font-size: 12px;\r
  font-weight: 600;\r
  cursor: pointer;\r
\r
  &:disabled {\r
    opacity: 0.45;\r
    cursor: not-allowed;\r
  }\r
\r
  &.active {\r
    border-color: var(--color-accent-strong);\r
    background: color-mix(in srgb, var(--color-accent) 16%, transparent);\r
    color: var(--color-accent-strong);\r
  }\r
}\r
\r
.center-info {\r
  display: flex;\r
  justify-content: space-between;\r
  gap: 8px;\r
  margin-bottom: 10px;\r
  padding: 6px 10px;\r
  border-radius: 8px;\r
  border: 1px solid var(--border-color);\r
  background: var(--bg-menu-hover);\r
  font-size: 12px;\r
  color: var(--color-text-secondary);\r
\r
  span:last-child {\r
    font-variant-numeric: tabular-nums;\r
    color: var(--color-text);\r
  }\r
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
.around-status {\r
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
  transition: all 0.25s ease;\r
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
  transition:\r
    background 0.25s ease,\r
    box-shadow 0.25s ease;\r
}\r
\r
.around-status.active .status-dot {\r
  background: var(--color-accent-strong);\r
  box-shadow: 0 0 0 4px color-mix(in srgb, var(--color-accent) 28%, transparent);\r
}\r
\r
.around-actions {\r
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
.theme-btn--primary {\r
  color: #fff;\r
  background: var(--color-accent-strong);\r
  border-color: var(--color-accent-strong);\r
  box-shadow: 0 6px 16px color-mix(in srgb, var(--color-accent) 35%, transparent);\r
}\r
\r
.theme-btn--danger {\r
  color: var(--color-accent-strong);\r
  background: color-mix(in srgb, var(--color-accent) 12%, transparent);\r
  border-color: var(--border-color);\r
}\r
</style>\r
`,Mn={class:"around-desc"},Fn={class:"mode-row"},_n=["disabled"],Vn=["disabled"],Nn={class:"section-label"},In={class:"mode-row"},Rn=["disabled"],Dn=["disabled"],zn={key:0,class:"center-info"},En={key:1,class:"hint-muted"},Gn={key:2,class:"field"},Pn=["disabled"],An={class:"field"},Tn=["disabled"],$n={class:"field"},Bn=["disabled"],Hn={class:"field"},Sn=["disabled"],Un={class:"around-actions"},Wn=["disabled"],jn=["disabled"],on="widget-aroundView-",Yn={__name:"index",setup(Xn){let o=null,p=null,w=null,I=null,y=null,m=null,s=null;const u=l(!1),i=l(!1),d=l("orbit"),R=l("camera"),P=l(!1),b=l(0),x=l(!1),L=l(0),k=l(0),g=l(.01),f=l(2e3),v=l(65),D=l(1),C=S(()=>d.value==="spin"?"观察点":"圆心"),sn=S(()=>d.value==="spin"?"定点环顾：相机停在观察点上方，原地旋转朝向，环视四周（类似站在原地转圈看）。":"环绕看点：相机在圆周上移动，始终朝向圆心（类似围着目标飞一圈）。"),un=S(()=>P.value?`请在场景中点击选${C.value}…`:i.value?`${d.value==="spin"?"环顾":"环绕"}中 · ${b.value}°`:x.value?"就绪":"未开始");function U(t){return Number.isFinite(t)?t.toFixed(5):"--"}function W(){var r,n;if(!(p!=null&&p.layers))return;(((n=(r=p.layers.filter(e=>String(e.id||"").startsWith(on)))==null?void 0:r.toArray)==null?void 0:n.call(r))||[]).forEach(e=>p.remove(e))}function M(){var t;(t=m==null?void 0:m.remove)==null||t.call(m),m=null,P.value=!1}function j(){var t;try{(t=s==null?void 0:s.abort)==null||t.call(s)}catch{}s=null}function dn(){!w||!I||!x.value||(w.removeAll(),w.add(new I({geometry:{type:"point",longitude:L.value,latitude:k.value,z:0},symbol:{type:"point-3d",symbolLayers:[{type:"object",resource:{primitive:"sphere"},material:{color:[95,138,100,.95]},height:30,width:30,depth:30}]}})))}function A(t,r,n={}){!Number.isFinite(t)||!Number.isFinite(r)||(L.value=t,k.value=r,x.value=!0,Number.isFinite(n.radius)&&(g.value=n.radius),Number.isFinite(n.altitude)&&(f.value=n.altitude),Number.isFinite(n.tilt)&&(v.value=n.tilt),dn())}function Y(t={}){var K,O,Q,Z,nn,rn,en,tn;const{silent:r=!1}=t;if(!o)return;M(),R.value="camera";const n=o.camera,e=o.center;if(d.value==="spin"){const _=((K=n==null?void 0:n.position)==null?void 0:K.longitude)??(e==null?void 0:e.longitude),V=((O=n==null?void 0:n.position)==null?void 0:O.latitude)??(e==null?void 0:e.latitude);if(!Number.isFinite(_)||!Number.isFinite(V)){r||h.warning("无法读取相机位置");return}A(_,V,{altitude:Number.isFinite((Q=n==null?void 0:n.position)==null?void 0:Q.z)?n.position.z:f.value,tilt:Number.isFinite(n==null?void 0:n.tilt)?n.tilt:v.value}),r||h.success("已取当前相机位置为观察点");return}const F=(e==null?void 0:e.longitude)??((Z=n==null?void 0:n.position)==null?void 0:Z.longitude),$=(e==null?void 0:e.latitude)??((nn=n==null?void 0:n.position)==null?void 0:nn.latitude);if(!Number.isFinite(F)||!Number.isFinite($)){r||h.warning("无法读取视图中心");return}const X=(rn=n==null?void 0:n.position)==null?void 0:rn.longitude,q=(en=n==null?void 0:n.position)==null?void 0:en.latitude;let J=g.value;if(Number.isFinite(X)&&Number.isFinite(q)){const _=X-F,V=q-$,an=Math.sqrt(_*_+V*V);an>5e-4&&(J=Math.min(.05,Math.max(.002,an)))}A(F,$,{radius:J,altitude:Number.isFinite((tn=n==null?void 0:n.position)==null?void 0:tn.z)?n.position.z:f.value,tilt:Number.isFinite(n==null?void 0:n.tilt)?n.tilt:v.value}),r||h.success("已取当前视图中心为圆心")}function cn(){o&&(M(),R.value="pick",P.value=!0,m=o.on("click",t=>{const r=t.mapPoint;if(!r)return;const n=r.longitude,e=r.latitude;if(!Number.isFinite(n)||!Number.isFinite(e)){h.warning("点击位置无效");return}A(n,e),M(),h.success(`已设置环视${C.value}`)}))}function pn(){i.value||!o||!x.value||(M(),i.value=!0,b.value=0,vn())}function T(){i.value=!1,y!=null&&(clearInterval(y),y=null),j()}function vn(){y!=null&&clearInterval(y);const t=()=>{if(!i.value||!o)return;if(b.value+=D.value,b.value>=360){T();return}j(),s=typeof AbortController<"u"?new AbortController:null;let r;if(d.value==="spin")r={position:{longitude:L.value,latitude:k.value,z:f.value},heading:b.value%360,tilt:v.value};else{const n=b.value*Math.PI/180,e=L.value+g.value*Math.cos(n),F=k.value+g.value*Math.sin(n);r={position:{longitude:e,latitude:F,z:f.value},heading:(b.value+180)%360,tilt:v.value}}o.goTo(r,{animate:!1,signal:s==null?void 0:s.signal}).catch(()=>{})};t(),y=setInterval(t,80)}async function mn(){const[t,r]=await yn(["esri/layers/GraphicsLayer","esri/Graphic"]);I=r,W(),w=B(new t({id:`${on}center`,title:"环视圆心",elevationInfo:{mode:"on-the-ground"}})),p.add(w)}return gn(async()=>{try{const t=await kn();o=B(t.view),p=B(t.map),await mn(),u.value=!0,Y({silent:!0})}catch(t){console.error("[aroundView]",t),h.error((t==null?void 0:t.message)||"地图未就绪")}}),fn(()=>{T(),M(),W(),w=null,I=null,o=null,p=null}),(t,r)=>{const n=xn("WidgetShell");return z(),hn(n,{title:"360 环视",position:"left-top","max-width":380,source:wn(Cn)},{footer:ln(()=>[a("div",Un,[a("button",{type:"button",class:"theme-btn theme-btn--primary",disabled:!u.value||!x.value||i.value,onClick:pn}," 开始环视 ",8,Wn),a("button",{type:"button",class:"theme-btn theme-btn--danger",disabled:!i.value,onClick:T}," 停止环视 ",8,jn)])]),default:ln(()=>[a("p",Mn,c(sn.value),1),r[9]||(r[9]=a("div",{class:"section-label"},"环视方式",-1)),a("div",Fn,[a("button",{type:"button",class:N(["mode-btn",{active:d.value==="orbit"}]),disabled:!u.value||i.value,onClick:r[0]||(r[0]=e=>d.value="orbit")}," 环绕看点 ",10,_n),a("button",{type:"button",class:N(["mode-btn",{active:d.value==="spin"}]),disabled:!u.value||i.value,onClick:r[1]||(r[1]=e=>d.value="spin")}," 定点环顾 ",10,Vn)]),a("div",Nn,c(C.value),1),a("div",In,[a("button",{type:"button",class:N(["mode-btn",{active:R.value==="camera"}]),disabled:!u.value||i.value,onClick:r[2]||(r[2]=e=>Y())}," 取视图中心 ",10,Rn),a("button",{type:"button",class:N(["mode-btn",{active:R.value==="pick"}]),disabled:!u.value||i.value,onClick:cn}," 点击选点 ",10,Dn)]),x.value?(z(),H("div",zn,[a("span",null,c(C.value),1),a("span",null,c(U(L.value))+", "+c(U(k.value)),1)])):(z(),H("p",En,"尚未设置"+c(C.value)+"，请先取视图中心或点击选点。",1)),d.value==="orbit"?(z(),H("label",Gn,[a("span",null,"环绕半径（度）"+c(g.value.toFixed(4)),1),E(a("input",{"onUpdate:modelValue":r[3]||(r[3]=e=>g.value=e),type:"range",min:"0.002",max:"0.05",step:"0.001",disabled:!u.value||i.value},null,8,Pn),[[G,g.value,void 0,{number:!0}]])])):Ln("",!0),a("label",An,[r[7]||(r[7]=a("span",null,"相机高度（m）",-1)),E(a("input",{"onUpdate:modelValue":r[4]||(r[4]=e=>f.value=e),type:"number",min:"50",max:"200000",step:"50",disabled:!u.value||i.value},null,8,Tn),[[G,f.value,void 0,{number:!0}]])]),a("label",$n,[a("span",null,"俯仰角 tilt "+c(v.value)+"°",1),E(a("input",{"onUpdate:modelValue":r[5]||(r[5]=e=>v.value=e),type:"range",min:"0",max:"90",step:"1",disabled:!u.value||i.value},null,8,Bn),[[G,v.value,void 0,{number:!0}]])]),a("label",Hn,[a("span",null,"转速（°/步）"+c(D.value),1),E(a("input",{"onUpdate:modelValue":r[6]||(r[6]=e=>D.value=e),type:"range",min:"1",max:"5",step:"1",disabled:!u.value||i.value},null,8,Sn),[[G,D.value,void 0,{number:!0}]])]),a("div",{class:N(["around-status",{active:i.value}])},[r[8]||(r[8]=a("span",{class:"status-dot"},null,-1)),a("span",null,c(un.value),1)],2)]),_:1},8,["source"])}}},Kn=bn(Yn,[["__scopeId","data-v-09a7f630"]]);export{Kn as default};
