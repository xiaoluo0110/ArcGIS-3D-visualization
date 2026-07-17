import{_ as z,o as W,m as P,a as H,g as X,q as Y,w as k,u as I,c as U,j as q,s as A,e as s,I as j,F as N,r as p,J,b as K,l as G,K as Q,z as Z,d as E,n as ee,t as ne}from"./index-KPTzmcoZ.js";import{w as re}from"./waitForMapView-tLU6yz8E.js";const te=`<!--\r
 * @Author: luobr\r
 * @Date: 2022-04-12 23:00:00\r
 * @LastEditors: luobr\r
 * @LastEditTime: 2026-07-17 20:30:00\r
 * @Description: 鹰眼图 — 副 MapView 同步主视图范围\r
-->\r
<template>\r
  <WidgetShell title="鹰眼图" position="left-top" :max-width="340" :source="source">\r
    <p class="hint">\r
      右下显示二维缩略图并同步主视图范围；拖动黄框可跳转主视图中心。离开本页会销毁副视图。\r
    </p>\r
    <p class="status" :class="{ on: visible }">\r
      {{ visible ? '鹰眼已显示' : '鹰眼已隐藏' }}\r
    </p>\r
    <template #footer>\r
      <div class="actions">\r
        <button\r
          type="button"\r
          class="theme-btn theme-btn--ghost"\r
          :disabled="!mapReady || !visible"\r
          @click="hideOverview"\r
        >\r
          隐藏\r
        </button>\r
        <button\r
          type="button"\r
          class="theme-btn theme-btn--primary"\r
          :disabled="!mapReady || visible"\r
          @click="showOverview"\r
        >\r
          显示鹰眼\r
        </button>\r
      </div>\r
    </template>\r
  </WidgetShell>\r
\r
  <Teleport to="body">\r
    <div v-show="visible" ref="wrapRef" class="overview-wrap">\r
      <!-- MapView 只能独占该节点，黄框/按钮必须放在外面 -->\r
      <div ref="mapRef" class="overview-map"></div>\r
      <div ref="extentRef" class="extent-box"></div>\r
      <button type="button" class="overview-close" title="隐藏鹰眼" @click="hideOverview">\r
        ×\r
      </button>\r
    </div>\r
  </Teleport>\r
</template>\r
\r
<script setup>\r
import { ref, onMounted, onBeforeUnmount, nextTick, markRaw } from 'vue'\r
import { loadModules } from 'esri-loader'\r
import { waitForMapView } from '@/sdk/waitForMapView.js'\r
import {\r
  createTiandituBasemap,\r
  getStoredBasemapType,\r
} from '@/sdk/tianditu.js'\r
import source from './index.vue?raw'\r
\r
defineOptions({ name: 'overviewMap' })\r
\r
let mainView = null\r
let overviewView = null\r
let extentHandles = []\r
let PointCtor = null\r
\r
const wrapRef = ref(null)\r
const mapRef = ref(null)\r
const extentRef = ref(null)\r
const mapReady = ref(false)\r
const visible = ref(false)\r
\r
let dragFlag = false\r
let startPageX = 0\r
let startPageY = 0\r
let startLeft = 0\r
let startTop = 0\r
\r
function updateOverviewExtent() {\r
  if (!mainView?.extent || !overviewView || !extentRef.value || !PointCtor) return\r
  const extent = mainView.extent\r
  try {\r
    const bottomLeft = overviewView.toScreen(\r
      new PointCtor({\r
        x: extent.xmin,\r
        y: extent.ymin,\r
        spatialReference: extent.spatialReference,\r
      })\r
    )\r
    const topRight = overviewView.toScreen(\r
      new PointCtor({\r
        x: extent.xmax,\r
        y: extent.ymax,\r
        spatialReference: extent.spatialReference,\r
      })\r
    )\r
    if (!bottomLeft || !topRight) return\r
    const el = extentRef.value\r
    el.style.display = 'block'\r
    el.style.top = \`\${topRight.y}px\`\r
    el.style.left = \`\${bottomLeft.x}px\`\r
    el.style.height = \`\${Math.max(4, bottomLeft.y - topRight.y)}px\`\r
    el.style.width = \`\${Math.max(4, topRight.x - bottomLeft.x)}px\`\r
  } catch {\r
    /* ignore */\r
  }\r
}\r
\r
async function syncOverviewCenter() {\r
  if (!mainView || !overviewView) return\r
  try {\r
    // SceneView.scale 在极端视角可能异常，做兜底\r
    const scale = Number.isFinite(mainView.scale) && mainView.scale > 0\r
      ? mainView.scale\r
      : 50000\r
    const factor = Math.max(\r
      2,\r
      2 *\r
        Math.max(\r
          mainView.width / Math.max(overviewView.width, 1),\r
          mainView.height / Math.max(overviewView.height, 1)\r
        )\r
    )\r
    await overviewView.goTo(\r
      {\r
        center: mainView.center,\r
        scale: scale * factor,\r
      },\r
      { animate: false }\r
    )\r
    updateOverviewExtent()\r
  } catch {\r
    /* ignore abort */\r
  }\r
}\r
\r
function onMouseDown(event) {\r
  if (!extentRef.value) return\r
  event.preventDefault()\r
  dragFlag = true\r
  extentRef.value.style.cursor = 'move'\r
  startPageX = event.pageX\r
  startPageY = event.pageY\r
  startLeft = extentRef.value.offsetLeft\r
  startTop = extentRef.value.offsetTop\r
}\r
\r
function onMouseMove(event) {\r
  if (!dragFlag || !extentRef.value) return\r
  extentRef.value.style.left = \`\${startLeft + (event.pageX - startPageX)}px\`\r
  extentRef.value.style.top = \`\${startTop + (event.pageY - startPageY)}px\`\r
}\r
\r
function onMouseUp(event) {\r
  if (!dragFlag || !overviewView || !extentRef.value) return\r
  dragFlag = false\r
  extentRef.value.style.cursor = 'default'\r
  const left = extentRef.value.offsetLeft\r
  const top = extentRef.value.offsetTop\r
  const mapPoint = overviewView.toMap({\r
    x: left + extentRef.value.offsetWidth / 2,\r
    y: top + extentRef.value.offsetHeight / 2,\r
  })\r
  if (mapPoint && mainView) {\r
    mainView.goTo({ center: mapPoint }).catch(() => {})\r
  }\r
}\r
\r
function bindExtentDrag() {\r
  extentRef.value?.addEventListener('mousedown', onMouseDown)\r
  window.addEventListener('mousemove', onMouseMove)\r
  window.addEventListener('mouseup', onMouseUp)\r
}\r
\r
function unbindExtentDrag() {\r
  extentRef.value?.removeEventListener('mousedown', onMouseDown)\r
  window.removeEventListener('mousemove', onMouseMove)\r
  window.removeEventListener('mouseup', onMouseUp)\r
}\r
\r
async function createOverview() {\r
  if (overviewView || !mapRef.value || !mainView) return\r
\r
  const [Map, MapView, Point, Basemap, WebTileLayer, TileInfo] = await loadModules([\r
    'esri/Map',\r
    'esri/views/MapView',\r
    'esri/geometry/Point',\r
    'esri/Basemap',\r
    'esri/layers/WebTileLayer',\r
    'esri/layers/support/TileInfo',\r
  ])\r
  PointCtor = Point\r
\r
  // 不与 SceneView 共享 basemap 实例，避免互相干扰\r
  const basemap = createTiandituBasemap(\r
    getStoredBasemapType(),\r
    Basemap,\r
    WebTileLayer,\r
    TileInfo\r
  )\r
\r
  overviewView = markRaw(\r
    new MapView({\r
      container: mapRef.value,\r
      map: new Map({ basemap }),\r
      spatialReference: mainView.spatialReference,\r
      constraints: { rotationEnabled: false },\r
      popup: null,\r
    })\r
  )\r
  overviewView.ui.components = []\r
  overviewView.on('mouse-wheel', (event) => event.stopPropagation())\r
  overviewView.on('drag', (event) => event.stopPropagation())\r
  overviewView.on('double-click', (event) => event.stopPropagation())\r
\r
  await overviewView.when()\r
  await mainView.when()\r
\r
  extentHandles.push(\r
    mainView.watch('extent', () => {\r
      syncOverviewCenter()\r
    })\r
  )\r
  extentHandles.push(\r
    mainView.watch('stationary', (stationary) => {\r
      if (stationary) syncOverviewCenter()\r
    })\r
  )\r
  extentHandles.push(overviewView.watch('extent', updateOverviewExtent))\r
\r
  bindExtentDrag()\r
  await syncOverviewCenter()\r
}\r
\r
function destroyOverview() {\r
  unbindExtentDrag()\r
  extentHandles.forEach((h) => h?.remove?.())\r
  extentHandles = []\r
  if (overviewView) {\r
    try {\r
      overviewView.destroy()\r
    } catch {\r
      /* ignore */\r
    }\r
  }\r
  overviewView = null\r
}\r
\r
async function showOverview() {\r
  visible.value = true\r
  await nextTick()\r
  // 等布局完成再创建，避免容器宽高为 0\r
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))\r
  await createOverview()\r
}\r
\r
function hideOverview() {\r
  visible.value = false\r
  destroyOverview()\r
}\r
\r
onMounted(async () => {\r
  try {\r
    const ready = await waitForMapView()\r
    mainView = markRaw(ready.view)\r
    mapReady.value = true\r
    await showOverview()\r
  } catch (err) {\r
    console.error('[overviewMap]', err)\r
  }\r
})\r
\r
onBeforeUnmount(() => {\r
  hideOverview()\r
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
}\r
\r
.status {\r
  margin: 0;\r
  font-size: 12px;\r
  font-weight: 600;\r
  color: var(--color-text-secondary);\r
\r
  &.on {\r
    color: var(--color-accent-strong, #409eff);\r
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
  color: var(--color-text);\r
  background: transparent;\r
  border-color: var(--border-color);\r
}\r
\r
.theme-btn--primary {\r
  color: #fff;\r
  background: var(--color-accent-strong, #409eff);\r
  border-color: var(--color-accent-strong, #409eff);\r
}\r
</style>\r
\r
<!-- Teleport 到 body 的节点：不用 scoped，避免样式丢失 -->\r
<style lang="scss">\r
.overview-wrap {\r
  position: fixed;\r
  right: 16px;\r
  bottom: 120px;\r
  z-index: 3500;\r
  width: 280px;\r
  height: 200px;\r
  border: 2px solid var(--color-accent-strong, #007ac2);\r
  border-radius: 8px;\r
  overflow: hidden;\r
  box-shadow: var(--shadow-soft, 0 8px 20px rgba(0, 0, 0, 0.18));\r
  background: #111;\r
  pointer-events: auto;\r
}\r
\r
.overview-map {\r
  position: absolute;\r
  inset: 0;\r
  z-index: 1;\r
}\r
\r
.extent-box {\r
  position: absolute;\r
  z-index: 2;\r
  display: none;\r
  box-sizing: border-box;\r
  background: rgba(255, 220, 0, 0.28);\r
  border: 1px solid #fff;\r
  box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.35);\r
  pointer-events: auto;\r
}\r
\r
.overview-close {\r
  position: absolute;\r
  top: 4px;\r
  right: 4px;\r
  z-index: 3;\r
  width: 22px;\r
  height: 22px;\r
  border: none;\r
  border-radius: 4px;\r
  background: rgba(255, 255, 255, 0.92);\r
  cursor: pointer;\r
  font-size: 16px;\r
  line-height: 1;\r
}\r
</style>\r
`,ae={class:"actions"},oe=["disabled"],ie=["disabled"],se=Object.assign({name:"overviewMap"},{__name:"index",setup(le){let n=null,r=null,v=[],u=null;const O=p(null),f=p(null),t=p(null),d=p(!1),l=p(!1);let w=!1,h=0,y=0,b=0,g=0;function R(){if(!(n!=null&&n.extent)||!r||!t.value||!u)return;const e=n.extent;try{const a=r.toScreen(new u({x:e.xmin,y:e.ymin,spatialReference:e.spatialReference})),o=r.toScreen(new u({x:e.xmax,y:e.ymax,spatialReference:e.spatialReference}));if(!a||!o)return;const i=t.value;i.style.display="block",i.style.top=`${o.y}px`,i.style.left=`${a.x}px`,i.style.height=`${Math.max(4,a.y-o.y)}px`,i.style.width=`${Math.max(4,o.x-a.x)}px`}catch{}}async function m(){if(!(!n||!r))try{const e=Number.isFinite(n.scale)&&n.scale>0?n.scale:5e4,a=Math.max(2,2*Math.max(n.width/Math.max(r.width,1),n.height/Math.max(r.height,1)));await r.goTo({center:n.center,scale:e*a},{animate:!1}),R()}catch{}}function M(e){t.value&&(e.preventDefault(),w=!0,t.value.style.cursor="move",h=e.pageX,y=e.pageY,b=t.value.offsetLeft,g=t.value.offsetTop)}function V(e){!w||!t.value||(t.value.style.left=`${b+(e.pageX-h)}px`,t.value.style.top=`${g+(e.pageY-y)}px`)}function T(e){if(!w||!r||!t.value)return;w=!1,t.value.style.cursor="default";const a=t.value.offsetLeft,o=t.value.offsetTop,i=r.toMap({x:a+t.value.offsetWidth/2,y:o+t.value.offsetHeight/2});i&&n&&n.goTo({center:i}).catch(()=>{})}function _(){var e;(e=t.value)==null||e.addEventListener("mousedown",M),window.addEventListener("mousemove",V),window.addEventListener("mouseup",T)}function B(){var e;(e=t.value)==null||e.removeEventListener("mousedown",M),window.removeEventListener("mousemove",V),window.removeEventListener("mouseup",T)}async function F(){if(r||!f.value||!n)return;const[e,a,o,i,D,S]=await G(["esri/Map","esri/views/MapView","esri/geometry/Point","esri/Basemap","esri/layers/WebTileLayer","esri/layers/support/TileInfo"]);u=o;const $=Q(Z(),i,D,S);r=P(new a({container:f.value,map:new e({basemap:$}),spatialReference:n.spatialReference,constraints:{rotationEnabled:!1},popup:null})),r.ui.components=[],r.on("mouse-wheel",c=>c.stopPropagation()),r.on("drag",c=>c.stopPropagation()),r.on("double-click",c=>c.stopPropagation()),await r.when(),await n.when(),v.push(n.watch("extent",()=>{m()})),v.push(n.watch("stationary",c=>{c&&m()})),v.push(r.watch("extent",R)),_(),await m()}function C(){if(B(),v.forEach(e=>{var a;return(a=e==null?void 0:e.remove)==null?void 0:a.call(e)}),v=[],r)try{r.destroy()}catch{}r=null}async function L(){l.value=!0,await J(),await new Promise(e=>requestAnimationFrame(()=>requestAnimationFrame(e))),await F()}function x(){l.value=!1,C()}return W(async()=>{try{const e=await re();n=P(e.view),d.value=!0,await L()}catch(e){console.error("[overviewMap]",e)}}),H(()=>{x(),n=null}),(e,a)=>{const o=K("WidgetShell");return E(),X(N,null,[Y(o,{title:"鹰眼图",position:"left-top","max-width":340,source:I(te)},{footer:k(()=>[s("div",ae,[s("button",{type:"button",class:"theme-btn theme-btn--ghost",disabled:!d.value||!l.value,onClick:x}," 隐藏 ",8,oe),s("button",{type:"button",class:"theme-btn theme-btn--primary",disabled:!d.value||l.value,onClick:L}," 显示鹰眼 ",8,ie)])]),default:k(()=>[a[0]||(a[0]=s("p",{class:"hint"}," 右下显示二维缩略图并同步主视图范围；拖动黄框可跳转主视图中心。离开本页会销毁副视图。 ",-1)),s("p",{class:ee(["status",{on:l.value}])},ne(l.value?"鹰眼已显示":"鹰眼已隐藏"),3)]),_:1},8,["source"]),(E(),U(j,{to:"body"},[q(s("div",{ref_key:"wrapRef",ref:O,class:"overview-wrap"},[s("div",{ref_key:"mapRef",ref:f,class:"overview-map"},null,512),s("div",{ref_key:"extentRef",ref:t,class:"extent-box"},null,512),s("button",{type:"button",class:"overview-close",title:"隐藏鹰眼",onClick:x}," × ")],512),[[A,l.value]])]))],64)}}}),pe=z(se,[["__scopeId","data-v-a25beab4"]]);export{pe as default};
