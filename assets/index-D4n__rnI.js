import{_ as fe,o as we,m as Q,a as me,g as ee,q as g,w,u as ge,c as ye,e as o,O as W,t as E,n as ne,T as he,i as re,F as be,r as l,s as $,b as q,k as U,l as te,y as xe,d as H,f as y}from"./index-DQEUNMe_.js";import{w as Te}from"./waitForMapView-tLU6yz8E.js";const ze=`<!--\r
 * @Author: luobr\r
 * @Date: 2026-08-10\r
 * @Description: 图层卷帘对比 — 双 MapView + 天地图（不用 Esri Swipe，避免 WebTileLayer 白屏）\r
-->\r
<template>\r
  <WidgetShell title="图层对比" position="left-top" :max-width="360" :source="source">\r
    <p class="hint">\r
      拖动中间分隔条对比天地图底图。二维双视图叠加实现卷帘（ArcGIS\r
      <code>Swipe</code> 对天地图\r
      <code>WebTileLayer</code> 易白屏，故未使用）。\r
    </p>\r
\r
    <div class="field">\r
      <span class="label">对比组合</span>\r
      <el-radio-group v-model="pairKey" :disabled="!mapReady || loading" @change="onPairChange">\r
        <el-radio value="img-vec">影像 vs 矢量</el-radio>\r
        <el-radio value="img-ter">影像 vs 地形</el-radio>\r
      </el-radio-group>\r
    </div>\r
\r
    <div class="field">\r
      <span class="label">分隔方向</span>\r
      <el-radio-group\r
        v-model="direction"\r
        :disabled="!mapReady || !swipeActive || loading"\r
        @change="onDirectionChange"\r
      >\r
        <el-radio value="horizontal">水平（左右）</el-radio>\r
        <el-radio value="vertical">垂直（上下）</el-radio>\r
      </el-radio-group>\r
    </div>\r
\r
    <p v-if="statusText" class="status" :class="statusType">{{ statusText }}</p>\r
\r
    <template #footer>\r
      <div class="actions">\r
        <button\r
          type="button"\r
          class="theme-btn theme-btn--ghost"\r
          :disabled="!mapReady || !swipeActive || loading"\r
          @click="stopSwipe"\r
        >\r
          关闭对比\r
        </button>\r
        <button\r
          type="button"\r
          class="theme-btn theme-btn--primary"\r
          :disabled="!mapReady || swipeActive || loading"\r
          @click="startSwipe"\r
        >\r
          {{ loading ? '加载中…' : '启动卷帘' }}\r
        </button>\r
      </div>\r
    </template>\r
  </WidgetShell>\r
\r
  <Teleport v-if="teleportReady && swipeActive" :to="teleportTarget">\r
    <div\r
      ref="overlayRef"\r
      class="swipe-overlay"\r
      :class="\`is-\${direction}\`"\r
    >\r
      <div ref="trailingRef" class="swipe-pane swipe-pane--trailing"></div>\r
      <div class="swipe-clip" :style="clipBoxStyle">\r
        <div\r
          ref="leadingRef"\r
          class="swipe-pane swipe-pane--leading"\r
          :style="leadingPaneStyle"\r
        ></div>\r
      </div>\r
      <div\r
        class="swipe-divider"\r
        :style="dividerStyle"\r
        @pointerdown="onDividerDown"\r
      >\r
        <span class="swipe-divider__handle" title="拖动进行比较">|||</span>\r
      </div>\r
      <div class="swipe-badge">\r
        <span>{{ leadingTitle }}</span>\r
        <span class="sep">|</span>\r
        <span>{{ trailingTitle }}</span>\r
      </div>\r
    </div>\r
  </Teleport>\r
</template>\r
\r
<script setup>\r
import { ref, computed, onMounted, onBeforeUnmount, nextTick, markRaw } from 'vue'\r
import { loadModules } from 'esri-loader'\r
import { waitForMapView } from '@/sdk/waitForMapView.js'\r
import { createTiandituBasemap } from '@/sdk/tianditu.js'\r
import source from './index.vue?raw'\r
\r
defineOptions({ name: 'swipeCompare' })\r
\r
const LAYER_ID_PREFIX = 'widget-swipeCompare-'\r
\r
const PAIRS = {\r
  'img-vec': {\r
    leadingType: 'img',\r
    trailingType: 'vec',\r
    leadingTitle: '影像',\r
    trailingTitle: '矢量',\r
  },\r
  'img-ter': {\r
    leadingType: 'img',\r
    trailingType: 'ter',\r
    leadingTitle: '影像',\r
    trailingTitle: '地形',\r
  },\r
}\r
\r
let mainView = null\r
let leadingView = null\r
let trailingView = null\r
let syncHandles = []\r
let syncing = false\r
let dragging = false\r
\r
const overlayRef = ref(null)\r
const leadingRef = ref(null)\r
const trailingRef = ref(null)\r
const teleportTarget = ref('body')\r
const teleportReady = ref(false)\r
const mapReady = ref(false)\r
const swipeActive = ref(false)\r
const loading = ref(false)\r
const pairKey = ref('img-vec')\r
const direction = ref('horizontal')\r
const position = ref(50)\r
const overlaySize = ref({ w: 0, h: 0 })\r
const leadingTitle = ref('影像')\r
const trailingTitle = ref('矢量')\r
const statusText = ref('')\r
const statusType = ref('info')\r
\r
const clipBoxStyle = computed(() => {\r
  const p = Math.min(100, Math.max(0, position.value))\r
  if (direction.value === 'vertical') {\r
    return { width: '100%', height: \`\${p}%\` }\r
  }\r
  return { width: \`\${p}%\`, height: '100%' }\r
})\r
\r
const leadingPaneStyle = computed(() => {\r
  const { w, h } = overlaySize.value\r
  return {\r
    width: w > 0 ? \`\${w}px\` : '100%',\r
    height: h > 0 ? \`\${h}px\` : '100%',\r
  }\r
})\r
\r
const dividerStyle = computed(() => {\r
  const p = Math.min(100, Math.max(0, position.value))\r
  if (direction.value === 'vertical') {\r
    return { top: \`\${p}%\`, left: '0', right: '0', width: '100%', height: '0' }\r
  }\r
  return { left: \`\${p}%\`, top: '0', bottom: '0', width: '0', height: '100%' }\r
})\r
\r
function measureOverlay() {\r
  const el = overlayRef.value\r
  if (!el) return\r
  overlaySize.value = {\r
    w: el.clientWidth,\r
    h: el.clientHeight,\r
  }\r
}\r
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
function getInitialViewpoint() {\r
  const center = mainView?.center\r
  const lon = Number.isFinite(center?.longitude) ? center.longitude : 113.26\r
  const lat = Number.isFinite(center?.latitude) ? center.latitude : 35.17\r
  let zoom = 12\r
  const scale = mainView?.scale\r
  if (Number.isFinite(scale) && scale > 0) {\r
    if (scale > 500000) zoom = 8\r
    else if (scale > 100000) zoom = 10\r
    else if (scale > 20000) zoom = 12\r
    else zoom = 14\r
  }\r
  return {\r
    center: [lon, lat],\r
    zoom: Math.min(18, Math.max(3, zoom)),\r
  }\r
}\r
\r
function destroyViews() {\r
  syncHandles.forEach((h) => h?.remove?.())\r
  syncHandles = []\r
  ;[leadingView, trailingView].forEach((view) => {\r
    if (!view) return\r
    try {\r
      view.destroy()\r
    } catch {\r
      /* ignore */\r
    }\r
  })\r
  leadingView = null\r
  trailingView = null\r
}\r
\r
async function createPaneView(container, type, idPrefix, viewpoint) {\r
  const [Map, MapView, Basemap, WebTileLayer, TileInfo] = await loadModules([\r
    'esri/Map',\r
    'esri/views/MapView',\r
    'esri/Basemap',\r
    'esri/layers/WebTileLayer',\r
    'esri/layers/support/TileInfo',\r
  ])\r
\r
  const basemap = createTiandituBasemap(type, Basemap, WebTileLayer, TileInfo, {\r
    idPrefix,\r
  })\r
\r
  const view = markRaw(\r
    new MapView({\r
      container,\r
      map: new Map({ basemap }),\r
      center: viewpoint.center,\r
      zoom: viewpoint.zoom,\r
      constraints: {\r
        minZoom: 3,\r
        maxZoom: 18,\r
        rotationEnabled: false,\r
      },\r
      ui: { components: [] },\r
      popup: null,\r
    })\r
  )\r
\r
  await view.when()\r
  if (typeof view.resize === 'function') {\r
    view.resize()\r
  }\r
  return view\r
}\r
\r
async function bindSync() {\r
  syncHandles.forEach((h) => h?.remove?.())\r
  syncHandles = []\r
  if (!leadingView || !trailingView) return\r
\r
  const syncFrom = (source, target) => {\r
    if (syncing || !source || !target) return\r
    syncing = true\r
    target\r
      .goTo(\r
        {\r
          center: source.center,\r
          zoom: source.zoom,\r
          rotation: 0,\r
        },\r
        { animate: false }\r
      )\r
      .catch(() => {})\r
      .finally(() => {\r
        syncing = false\r
      })\r
  }\r
\r
  const [reactiveUtils] = await loadModules(['esri/core/reactiveUtils'])\r
  if (!leadingView || !trailingView) return\r
\r
  syncHandles.push(\r
    reactiveUtils.watch(\r
      () => leadingView?.stationary,\r
      (ok) => {\r
        if (ok) syncFrom(leadingView, trailingView)\r
      }\r
    )\r
  )\r
  syncHandles.push(\r
    reactiveUtils.watch(\r
      () => trailingView?.stationary,\r
      (ok) => {\r
        if (ok) syncFrom(trailingView, leadingView)\r
      }\r
    )\r
  )\r
}\r
\r
async function createCompareViews() {\r
  if (!leadingRef.value || !trailingRef.value) {\r
    throw new Error('对比视图容器未就绪')\r
  }\r
\r
  measureOverlay()\r
\r
  const pair = PAIRS[pairKey.value] || PAIRS['img-vec']\r
  leadingTitle.value = pair.leadingTitle\r
  trailingTitle.value = pair.trailingTitle\r
\r
  const viewpoint = getInitialViewpoint()\r
\r
  trailingView = await createPaneView(\r
    trailingRef.value,\r
    pair.trailingType,\r
    \`\${LAYER_ID_PREFIX}trailing-\`,\r
    viewpoint\r
  )\r
  leadingView = await createPaneView(\r
    leadingRef.value,\r
    pair.leadingType,\r
    \`\${LAYER_ID_PREFIX}leading-\`,\r
    viewpoint\r
  )\r
\r
  measureOverlay()\r
  await nextTick()\r
  leadingView.resize?.()\r
  trailingView.resize?.()\r
  await bindSync()\r
}\r
\r
function onDividerDown(event) {\r
  if (!overlayRef.value) return\r
  event.preventDefault()\r
  dragging = true\r
  const overlay = overlayRef.value\r
  const pointerId = event.pointerId\r
  event.currentTarget.setPointerCapture?.(pointerId)\r
\r
  const move = (e) => {\r
    if (!dragging || !overlay) return\r
    const rect = overlay.getBoundingClientRect()\r
    if (rect.width <= 0 || rect.height <= 0) return\r
    let next\r
    if (direction.value === 'vertical') {\r
      next = ((e.clientY - rect.top) / rect.height) * 100\r
    } else {\r
      next = ((e.clientX - rect.left) / rect.width) * 100\r
    }\r
    position.value = Math.min(92, Math.max(8, next))\r
  }\r
\r
  const up = () => {\r
    dragging = false\r
    window.removeEventListener('pointermove', move)\r
    window.removeEventListener('pointerup', up)\r
  }\r
\r
  window.addEventListener('pointermove', move)\r
  window.addEventListener('pointerup', up)\r
  move(event)\r
}\r
\r
async function startSwipe() {\r
  if (!mapReady.value || swipeActive.value || loading.value) return\r
  loading.value = true\r
  setStatus('正在加载天地图对比视图…')\r
  try {\r
    resolveTeleport()\r
    position.value = 50\r
    swipeActive.value = true\r
    await nextTick()\r
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))\r
    await createCompareViews()\r
    setStatus(\r
      \`卷帘已启动：左侧/上方「\${leadingTitle.value}」，右侧/下方「\${trailingTitle.value}」\`,\r
      'ok'\r
    )\r
  } catch (err) {\r
    console.error('[swipeCompare]', err)\r
    destroyViews()\r
    swipeActive.value = false\r
    setStatus(\`启动失败：\${err?.message || err}\`, 'error')\r
  } finally {\r
    loading.value = false\r
  }\r
}\r
\r
function stopSwipe() {\r
  destroyViews()\r
  swipeActive.value = false\r
  setStatus('已关闭卷帘对比')\r
}\r
\r
async function onPairChange() {\r
  const pair = PAIRS[pairKey.value]\r
  if (pair) {\r
    leadingTitle.value = pair.leadingTitle\r
    trailingTitle.value = pair.trailingTitle\r
  }\r
  if (!swipeActive.value) return\r
\r
  loading.value = true\r
  setStatus('正在切换对比组合…')\r
  try {\r
    destroyViews()\r
    await nextTick()\r
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))\r
    await createCompareViews()\r
    setStatus(\`已切换为「\${leadingTitle.value}」vs「\${trailingTitle.value}」\`, 'ok')\r
  } catch (err) {\r
    console.error('[swipeCompare] pair', err)\r
    destroyViews()\r
    swipeActive.value = false\r
    setStatus(\`切换失败：\${err?.message || err}\`, 'error')\r
  } finally {\r
    loading.value = false\r
  }\r
}\r
\r
function onDirectionChange() {\r
  setStatus(\r
    direction.value === 'horizontal' ? '已切换为左右对比' : '已切换为上下对比',\r
    'ok'\r
  )\r
  nextTick(() => {\r
    measureOverlay()\r
    leadingView?.resize?.()\r
    trailingView?.resize?.()\r
  })\r
}\r
\r
function onWindowResize() {\r
  if (!swipeActive.value) return\r
  measureOverlay()\r
  leadingView?.resize?.()\r
  trailingView?.resize?.()\r
}\r
\r
onMounted(async () => {\r
  try {\r
    const ready = await waitForMapView()\r
    mainView = markRaw(ready.view)\r
    mapReady.value = true\r
    resolveTeleport()\r
    window.addEventListener('resize', onWindowResize)\r
    setStatus('地图就绪。点击「启动卷帘」开始天地图对比')\r
    await startSwipe()\r
  } catch (err) {\r
    console.error('[swipeCompare]', err)\r
    setStatus(err?.message || '地图未就绪', 'error')\r
  }\r
})\r
\r
onBeforeUnmount(() => {\r
  window.removeEventListener('resize', onWindowResize)\r
  destroyViews()\r
  swipeActive.value = false\r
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
\r
:deep(.el-radio-group) {\r
  display: flex;\r
  flex-direction: column;\r
  align-items: flex-start;\r
  gap: 6px;\r
}\r
</style>\r
\r
<style lang="scss">\r
.swipe-overlay {\r
  position: absolute;\r
  inset: 0;\r
  z-index: 8;\r
  overflow: hidden;\r
  background: #dce6f0;\r
  pointer-events: auto;\r
  user-select: none;\r
  touch-action: none;\r
}\r
\r
.swipe-pane {\r
  position: absolute;\r
  inset: 0;\r
  width: 100%;\r
  height: 100%;\r
}\r
\r
.swipe-pane--trailing {\r
  z-index: 1;\r
}\r
\r
.swipe-clip {\r
  position: absolute;\r
  top: 0;\r
  left: 0;\r
  z-index: 2;\r
  overflow: hidden;\r
  pointer-events: none;\r
}\r
\r
.swipe-pane--leading {\r
  position: absolute;\r
  top: 0;\r
  left: 0;\r
  pointer-events: auto;\r
}\r
\r
.swipe-pane .esri-view,\r
.swipe-pane .esri-view-root,\r
.swipe-pane .esri-view-surface,\r
.swipe-pane canvas {\r
  width: 100% !important;\r
  height: 100% !important;\r
}\r
\r
.swipe-divider {\r
  position: absolute;\r
  z-index: 5;\r
  display: flex;\r
  align-items: center;\r
  justify-content: center;\r
}\r
\r
.swipe-overlay.is-horizontal .swipe-divider {\r
  cursor: ew-resize;\r
  transform: translateX(-50%);\r
}\r
\r
.swipe-overlay.is-horizontal .swipe-divider::before {\r
  content: '';\r
  position: absolute;\r
  top: 0;\r
  bottom: 0;\r
  left: 50%;\r
  width: 3px;\r
  transform: translateX(-50%);\r
  background: rgba(255, 255, 255, 0.95);\r
  box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.35);\r
}\r
\r
.swipe-overlay.is-vertical .swipe-divider {\r
  cursor: ns-resize;\r
  transform: translateY(-50%);\r
}\r
\r
.swipe-overlay.is-vertical .swipe-divider::before {\r
  content: '';\r
  position: absolute;\r
  left: 0;\r
  right: 0;\r
  top: 50%;\r
  height: 3px;\r
  transform: translateY(-50%);\r
  background: rgba(255, 255, 255, 0.95);\r
  box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.35);\r
}\r
\r
.swipe-divider__handle {\r
  position: relative;\r
  z-index: 1;\r
  display: inline-flex;\r
  align-items: center;\r
  justify-content: center;\r
  min-width: 36px;\r
  height: 36px;\r
  padding: 0 8px;\r
  border-radius: 999px;\r
  background: #fff;\r
  color: #303133;\r
  font-size: 12px;\r
  font-weight: 700;\r
  letter-spacing: 1px;\r
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.28);\r
}\r
\r
.swipe-badge {\r
  position: absolute;\r
  top: 12px;\r
  right: 12px;\r
  z-index: 6;\r
  display: flex;\r
  align-items: center;\r
  gap: 8px;\r
  padding: 6px 12px;\r
  border-radius: 999px;\r
  font-size: 12px;\r
  font-weight: 600;\r
  color: #fff;\r
  background: rgba(15, 23, 42, 0.72);\r
  backdrop-filter: blur(6px);\r
  pointer-events: none;\r
\r
  .sep {\r
    opacity: 0.45;\r
  }\r
}\r
</style>\r
`,Re={class:"field"},Se={class:"field"},ke={class:"actions"},Ve=["disabled"],Me=["disabled"],_e={class:"swipe-badge"},ie="widget-swipeCompare-",Ae=Object.assign({name:"swipeCompare"},{__name:"index",setup(Ce){const I={"img-vec":{leadingType:"img",trailingType:"vec",leadingTitle:"影像",trailingTitle:"矢量"},"img-ter":{leadingType:"img",trailingType:"ter",leadingTitle:"影像",trailingTitle:"地形"}};let u=null,i=null,a=null,h=[],F=!1,P=!1;const S=l(null),L=l(null),B=l(null),N=l("body"),O=l(!1),b=l(!1),s=l(!1),p=l(!1),k=l("img-vec"),m=l("horizontal"),V=l(50),Y=l({w:0,h:0}),x=l("影像"),T=l("矢量"),D=l(""),X=l("info"),ae=U(()=>{const e=Math.min(100,Math.max(0,V.value));return m.value==="vertical"?{width:"100%",height:`${e}%`}:{width:`${e}%`,height:"100%"}}),oe=U(()=>{const{w:e,h:n}=Y.value;return{width:e>0?`${e}px`:"100%",height:n>0?`${n}px`:"100%"}}),le=U(()=>{const e=Math.min(100,Math.max(0,V.value));return m.value==="vertical"?{top:`${e}%`,left:"0",right:"0",width:"100%",height:"0"}:{left:`${e}%`,top:"0",bottom:"0",width:"0",height:"100%"}});function M(){const e=S.value;e&&(Y.value={w:e.clientWidth,h:e.clientHeight})}function d(e,n="info"){D.value=e,X.value=n}function j(){const e=document.querySelector(".main-container .map-container");N.value=e||"body",O.value=!0}function se(){const e=u==null?void 0:u.center,n=Number.isFinite(e==null?void 0:e.longitude)?e.longitude:113.26,r=Number.isFinite(e==null?void 0:e.latitude)?e.latitude:35.17;let t=12;const c=u==null?void 0:u.scale;return Number.isFinite(c)&&c>0&&(c>5e5?t=8:c>1e5?t=10:c>2e4?t=12:t=14),{center:[n,r],zoom:Math.min(18,Math.max(3,t))}}function z(){h.forEach(e=>{var n;return(n=e==null?void 0:e.remove)==null?void 0:n.call(e)}),h=[],[i,a].forEach(e=>{if(e)try{e.destroy()}catch{}}),i=null,a=null}async function K(e,n,r,t){const[c,v,_,A,f]=await te(["esri/Map","esri/views/MapView","esri/Basemap","esri/layers/WebTileLayer","esri/layers/support/TileInfo"]),R=xe(n,_,A,f,{idPrefix:r}),C=Q(new v({container:e,map:new c({basemap:R}),center:t.center,zoom:t.zoom,constraints:{minZoom:3,maxZoom:18,rotationEnabled:!1},ui:{components:[]},popup:null}));return await C.when(),typeof C.resize=="function"&&C.resize(),C}async function ce(){if(h.forEach(r=>{var t;return(t=r==null?void 0:r.remove)==null?void 0:t.call(r)}),h=[],!i||!a)return;const e=(r,t)=>{F||!r||!t||(F=!0,t.goTo({center:r.center,zoom:r.zoom,rotation:0},{animate:!1}).catch(()=>{}).finally(()=>{F=!1}))},[n]=await te(["esri/core/reactiveUtils"]);!i||!a||(h.push(n.watch(()=>i==null?void 0:i.stationary,r=>{r&&e(i,a)})),h.push(n.watch(()=>a==null?void 0:a.stationary,r=>{r&&e(a,i)})))}async function Z(){var r,t;if(!L.value||!B.value)throw new Error("对比视图容器未就绪");M();const e=I[k.value]||I["img-vec"];x.value=e.leadingTitle,T.value=e.trailingTitle;const n=se();a=await K(B.value,e.trailingType,`${ie}trailing-`,n),i=await K(L.value,e.leadingType,`${ie}leading-`,n),M(),await $(),(r=i.resize)==null||r.call(i),(t=a.resize)==null||t.call(a),await ce()}function pe(e){var v,_;if(!S.value)return;e.preventDefault(),P=!0;const n=S.value,r=e.pointerId;(_=(v=e.currentTarget).setPointerCapture)==null||_.call(v,r);const t=A=>{if(!P||!n)return;const f=n.getBoundingClientRect();if(f.width<=0||f.height<=0)return;let R;m.value==="vertical"?R=(A.clientY-f.top)/f.height*100:R=(A.clientX-f.left)/f.width*100,V.value=Math.min(92,Math.max(8,R))},c=()=>{P=!1,window.removeEventListener("pointermove",t),window.removeEventListener("pointerup",c)};window.addEventListener("pointermove",t),window.addEventListener("pointerup",c),t(e)}async function G(){if(!(!b.value||s.value||p.value)){p.value=!0,d("正在加载天地图对比视图…");try{j(),V.value=50,s.value=!0,await $(),await new Promise(e=>requestAnimationFrame(()=>requestAnimationFrame(e))),await Z(),d(`卷帘已启动：左侧/上方「${x.value}」，右侧/下方「${T.value}」`,"ok")}catch(e){console.error("[swipeCompare]",e),z(),s.value=!1,d(`启动失败：${(e==null?void 0:e.message)||e}`,"error")}finally{p.value=!1}}}function de(){z(),s.value=!1,d("已关闭卷帘对比")}async function ue(){const e=I[k.value];if(e&&(x.value=e.leadingTitle,T.value=e.trailingTitle),!!s.value){p.value=!0,d("正在切换对比组合…");try{z(),await $(),await new Promise(n=>requestAnimationFrame(()=>requestAnimationFrame(n))),await Z(),d(`已切换为「${x.value}」vs「${T.value}」`,"ok")}catch(n){console.error("[swipeCompare] pair",n),z(),s.value=!1,d(`切换失败：${(n==null?void 0:n.message)||n}`,"error")}finally{p.value=!1}}}function ve(){d(m.value==="horizontal"?"已切换为左右对比":"已切换为上下对比","ok"),$(()=>{var e,n;M(),(e=i==null?void 0:i.resize)==null||e.call(i),(n=a==null?void 0:a.resize)==null||n.call(a)})}function J(){var e,n;s.value&&(M(),(e=i==null?void 0:i.resize)==null||e.call(i),(n=a==null?void 0:a.resize)==null||n.call(a))}return we(async()=>{try{const e=await Te();u=Q(e.view),b.value=!0,j(),window.addEventListener("resize",J),d("地图就绪。点击「启动卷帘」开始天地图对比"),await G()}catch(e){console.error("[swipeCompare]",e),d((e==null?void 0:e.message)||"地图未就绪","error")}}),me(()=>{window.removeEventListener("resize",J),z(),s.value=!1,u=null}),(e,n)=>{const r=q("el-radio"),t=q("el-radio-group"),c=q("WidgetShell");return H(),ee(be,null,[g(c,{title:"图层对比",position:"left-top","max-width":360,source:ge(ze)},{footer:w(()=>[o("div",ke,[o("button",{type:"button",class:"theme-btn theme-btn--ghost",disabled:!b.value||!s.value||p.value,onClick:de}," 关闭对比 ",8,Ve),o("button",{type:"button",class:"theme-btn theme-btn--primary",disabled:!b.value||s.value||p.value,onClick:G},E(p.value?"加载中…":"启动卷帘"),9,Me)])]),default:w(()=>[n[8]||(n[8]=o("p",{class:"hint"},[y(" 拖动中间分隔条对比天地图底图。二维双视图叠加实现卷帘（ArcGIS "),o("code",null,"Swipe"),y(" 对天地图 "),o("code",null,"WebTileLayer"),y(" 易白屏，故未使用）。 ")],-1)),o("div",Re,[n[4]||(n[4]=o("span",{class:"label"},"对比组合",-1)),g(t,{modelValue:k.value,"onUpdate:modelValue":n[0]||(n[0]=v=>k.value=v),disabled:!b.value||p.value,onChange:ue},{default:w(()=>[g(r,{value:"img-vec"},{default:w(()=>[...n[2]||(n[2]=[y("影像 vs 矢量",-1)])]),_:1}),g(r,{value:"img-ter"},{default:w(()=>[...n[3]||(n[3]=[y("影像 vs 地形",-1)])]),_:1})]),_:1},8,["modelValue","disabled"])]),o("div",Se,[n[7]||(n[7]=o("span",{class:"label"},"分隔方向",-1)),g(t,{modelValue:m.value,"onUpdate:modelValue":n[1]||(n[1]=v=>m.value=v),disabled:!b.value||!s.value||p.value,onChange:ve},{default:w(()=>[g(r,{value:"horizontal"},{default:w(()=>[...n[5]||(n[5]=[y("水平（左右）",-1)])]),_:1}),g(r,{value:"vertical"},{default:w(()=>[...n[6]||(n[6]=[y("垂直（上下）",-1)])]),_:1})]),_:1},8,["modelValue","disabled"])]),D.value?(H(),ee("p",{key:0,class:ne(["status",X.value])},E(D.value),3)):re("",!0)]),_:1},8,["source"]),O.value&&s.value?(H(),ye(he,{key:0,to:N.value},[o("div",{ref_key:"overlayRef",ref:S,class:ne(["swipe-overlay",`is-${m.value}`])},[o("div",{ref_key:"trailingRef",ref:B,class:"swipe-pane swipe-pane--trailing"},null,512),o("div",{class:"swipe-clip",style:W(ae.value)},[o("div",{ref_key:"leadingRef",ref:L,class:"swipe-pane swipe-pane--leading",style:W(oe.value)},null,4)],4),o("div",{class:"swipe-divider",style:W(le.value),onPointerdown:pe},[...n[9]||(n[9]=[o("span",{class:"swipe-divider__handle",title:"拖动进行比较"},"|||",-1)])],36),o("div",_e,[o("span",null,E(x.value),1),n[10]||(n[10]=o("span",{class:"sep"},"|",-1)),o("span",null,E(T.value),1)])],2)],8,["to"])):re("",!0)],64)}}}),Ie=fe(Ae,[["__scopeId","data-v-d455560f"]]);export{Ie as default};
