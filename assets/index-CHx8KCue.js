import{_ as R,o as E,m as v,a as z,c as N,w as M,u as V,r as i,b as B,d as S,e as n,j as w,v as b,g as C,n as I,t as g,i as D,G as U,E as L,l as A}from"./index-DicjBakf.js";import{w as G}from"./waitForMapView-tLU6yz8E.js";import{z as x}from"./zoomToLayer-RXG33FUT.js";const j=`<!--\r
 * @Author: luobr\r
 * @Date: 2024-06-30 17:35:39\r
 * @LastEditors: luobr\r
 * @LastEditTime: 2026-07-17 20:10:00\r
 * @Description: WMS 图层加载（迁自 vue3witharcgis）\r
-->\r
<template>\r
  <WidgetShell title="WMS 图层" position="left-top" :max-width="400" :source="source">\r
    <p class="hint">通过 OGC WMS 服务地址加载栅格图层。默认示例为公开 GeoServer，可按需替换。</p>\r
\r
    <label class="field">\r
      <span>WMS 地址</span>\r
      <input v-model.trim="form.url" type="text" />\r
    </label>\r
    <label class="field">\r
      <span>子图层名（name）</span>\r
      <input v-model.trim="form.subLayerName" type="text" placeholder="如 workspace:layer" />\r
    </label>\r
    <label class="field">\r
      <span>图层标题</span>\r
      <input v-model.trim="form.title" type="text" />\r
    </label>\r
\r
    <p v-if="statusText" class="status" :class="statusType">{{ statusText }}</p>\r
\r
    <template #footer>\r
      <div class="actions">\r
        <button\r
          type="button"\r
          class="theme-btn theme-btn--ghost"\r
          :disabled="!mapReady || !hasLayer || locating"\r
          @click="removeLayer"\r
        >\r
          移除\r
        </button>\r
        <button\r
          type="button"\r
          class="theme-btn theme-btn--ghost"\r
          :disabled="!mapReady || !hasLayer || loading || locating"\r
          @click="locateLayer"\r
        >\r
          {{ locating ? '定位中…' : '定位到图层' }}\r
        </button>\r
        <button\r
          type="button"\r
          class="theme-btn theme-btn--primary"\r
          :disabled="!mapReady || loading || locating"\r
          @click="addLayer"\r
        >\r
          {{ loading ? '加载中…' : '添加图层' }}\r
        </button>\r
      </div>\r
    </template>\r
  </WidgetShell>\r
</template>\r
\r
<script setup>\r
import { reactive, ref, onMounted, onBeforeUnmount, markRaw } from 'vue'\r
import { loadModules } from 'esri-loader'\r
import { ElMessage } from 'element-plus'\r
import { waitForMapView } from '@/sdk/waitForMapView.js'\r
import { zoomToLayer } from '@/sdk/zoomToLayer.js'\r
import source from './index.vue?raw'\r
\r
defineOptions({ name: 'loadWMSLayer' })\r
\r
const LAYER_ID = 'widget-wms-layer'\r
\r
let view = null\r
let map = null\r
let wmsLayer = null\r
\r
const mapReady = ref(false)\r
const hasLayer = ref(false)\r
const loading = ref(false)\r
const locating = ref(false)\r
const statusText = ref('')\r
const statusType = ref('info')\r
\r
const form = reactive({\r
  // 经 Vite /geoserver-demo 代理，避免跨域（生产环境请换成自有服务）\r
  url: '/geoserver-demo/geoserver/wms',\r
  subLayerName: 'topp:states',\r
  title: 'WMS 示例（美国州界）',\r
})\r
\r
function setStatus(text, type = 'info') {\r
  statusText.value = text\r
  statusType.value = type\r
}\r
\r
function removeLayer() {\r
  if (map && wmsLayer) {\r
    try {\r
      map.remove(wmsLayer)\r
    } catch {\r
      /* ignore */\r
    }\r
  }\r
  const leftover = map?.findLayerById?.(LAYER_ID)\r
  if (leftover) map.remove(leftover)\r
  wmsLayer = null\r
  hasLayer.value = false\r
  setStatus('已移除 WMS 图层')\r
}\r
\r
async function locateLayer() {\r
  if (!wmsLayer) {\r
    ElMessage.warning('请先添加图层')\r
    return\r
  }\r
  locating.value = true\r
  try {\r
    const ok = await zoomToLayer(view, wmsLayer)\r
    setStatus(ok ? '已定位到 WMS 图层' : '未获取到图层范围', ok ? 'ok' : 'error')\r
  } finally {\r
    locating.value = false\r
  }\r
}\r
\r
async function addLayer() {\r
  if (!map || !view) return\r
  if (!form.url || !form.subLayerName) {\r
    ElMessage.warning('请填写 WMS 地址与子图层名')\r
    return\r
  }\r
  loading.value = true\r
  removeLayer()\r
  setStatus('正在加载 WMS…')\r
  try {\r
    const [WMSLayer] = await loadModules(['esri/layers/WMSLayer'])\r
    wmsLayer = markRaw(\r
      new WMSLayer({\r
        url: form.url,\r
        title: form.title || 'WMS',\r
        id: LAYER_ID,\r
        sublayers: [{ name: form.subLayerName }],\r
        listMode: 'show',\r
        // SceneView 贴地显示\r
        elevationInfo: { mode: 'on-the-ground' },\r
        customParameters: { transparent: true },\r
      })\r
    )\r
    map.add(wmsLayer)\r
    await view.when()\r
    await wmsLayer.load()\r
    await wmsLayer.when()\r
    await zoomToLayer(view, wmsLayer)\r
    hasLayer.value = true\r
    setStatus('WMS 图层已加载', 'ok')\r
  } catch (err) {\r
    console.error('[loadWMSLayer]', err)\r
    removeLayer()\r
    setStatus(\`加载失败：\${err?.message || err}\`, 'error')\r
    ElMessage.error('WMS 加载失败，请检查地址与跨域')\r
  } finally {\r
    loading.value = false\r
  }\r
}\r
\r
onMounted(async () => {\r
  try {\r
    const ready = await waitForMapView()\r
    view = markRaw(ready.view)\r
    map = markRaw(ready.map)\r
    mapReady.value = true\r
    setStatus('地图就绪，可添加 WMS')\r
  } catch (err) {\r
    console.error('[loadWMSLayer]', err)\r
    setStatus('地图未就绪', 'error')\r
  }\r
})\r
\r
onBeforeUnmount(() => {\r
  removeLayer()\r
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
.field {\r
  display: flex;\r
  flex-direction: column;\r
  gap: 6px;\r
  margin-bottom: 10px;\r
  font-size: 12px;\r
  font-weight: 600;\r
  text-align: left;\r
\r
  input {\r
    height: 34px;\r
    padding: 0 10px;\r
    border-radius: 8px;\r
    border: 1px solid var(--border-color);\r
    background: var(--bg-panel);\r
    color: var(--color-text);\r
    font-weight: 400;\r
  }\r
}\r
.status {\r
  margin: 0;\r
  font-size: 12px;\r
  &.ok {\r
    color: #2da44e;\r
  }\r
  &.error {\r
    color: #cf222e;\r
  }\r
}\r
.actions {\r
  display: flex;\r
  gap: 10px;\r
}\r
.theme-btn {\r
  flex: 1;\r
  height: 34px;\r
  border-radius: 999px;\r
  border: 1px solid transparent;\r
  font-size: 13px;\r
  font-weight: 600;\r
  cursor: pointer;\r
  &:disabled {\r
    opacity: 0.45;\r
    cursor: not-allowed;\r
  }\r
}\r
.theme-btn--ghost {\r
  color: var(--color-text);\r
  background: transparent;\r
  border-color: var(--border-color);\r
}\r
.theme-btn--primary {\r
  color: #fff;\r
  background: var(--color-accent-strong, #409eff);\r
  border-color: var(--color-accent-strong, #409eff);\r
}\r
</style>\r
`,F={class:"field"},O={class:"field"},Y={class:"field"},P={class:"actions"},$=["disabled"],q=["disabled"],H=["disabled"],W="widget-wms-layer",J=Object.assign({name:"loadWMSLayer"},{__name:"index",setup(K){let u=null,t=null,o=null;const c=i(!1),p=i(!1),d=i(!1),l=i(!1),f=i(""),h=i("info"),a=U({url:"/geoserver-demo/geoserver/wms",subLayerName:"topp:states",title:"WMS 示例（美国州界）"});function s(r,e="info"){f.value=r,h.value=e}function y(){var e;if(t&&o)try{t.remove(o)}catch{}const r=(e=t==null?void 0:t.findLayerById)==null?void 0:e.call(t,W);r&&t.remove(r),o=null,p.value=!1,s("已移除 WMS 图层")}async function k(){if(!o){L.warning("请先添加图层");return}l.value=!0;try{const r=await x(u,o);s(r?"已定位到 WMS 图层":"未获取到图层范围",r?"ok":"error")}finally{l.value=!1}}async function _(){if(!(!t||!u)){if(!a.url||!a.subLayerName){L.warning("请填写 WMS 地址与子图层名");return}d.value=!0,y(),s("正在加载 WMS…");try{const[r]=await A(["esri/layers/WMSLayer"]);o=v(new r({url:a.url,title:a.title||"WMS",id:W,sublayers:[{name:a.subLayerName}],listMode:"show",elevationInfo:{mode:"on-the-ground"},customParameters:{transparent:!0}})),t.add(o),await u.when(),await o.load(),await o.when(),await x(u,o),p.value=!0,s("WMS 图层已加载","ok")}catch(r){console.error("[loadWMSLayer]",r),y(),s(`加载失败：${(r==null?void 0:r.message)||r}`,"error"),L.error("WMS 加载失败，请检查地址与跨域")}finally{d.value=!1}}}return E(async()=>{try{const r=await G();u=v(r.view),t=v(r.map),c.value=!0,s("地图就绪，可添加 WMS")}catch(r){console.error("[loadWMSLayer]",r),s("地图未就绪","error")}}),z(()=>{y()}),(r,e)=>{const T=B("WidgetShell");return S(),N(T,{title:"WMS 图层",position:"left-top","max-width":400,source:V(j)},{footer:M(()=>[n("div",P,[n("button",{type:"button",class:"theme-btn theme-btn--ghost",disabled:!c.value||!p.value||l.value,onClick:y}," 移除 ",8,$),n("button",{type:"button",class:"theme-btn theme-btn--ghost",disabled:!c.value||!p.value||d.value||l.value,onClick:k},g(l.value?"定位中…":"定位到图层"),9,q),n("button",{type:"button",class:"theme-btn theme-btn--primary",disabled:!c.value||d.value||l.value,onClick:_},g(d.value?"加载中…":"添加图层"),9,H)])]),default:M(()=>[e[6]||(e[6]=n("p",{class:"hint"},"通过 OGC WMS 服务地址加载栅格图层。默认示例为公开 GeoServer，可按需替换。",-1)),n("label",F,[e[3]||(e[3]=n("span",null,"WMS 地址",-1)),w(n("input",{"onUpdate:modelValue":e[0]||(e[0]=m=>a.url=m),type:"text"},null,512),[[b,a.url,void 0,{trim:!0}]])]),n("label",O,[e[4]||(e[4]=n("span",null,"子图层名（name）",-1)),w(n("input",{"onUpdate:modelValue":e[1]||(e[1]=m=>a.subLayerName=m),type:"text",placeholder:"如 workspace:layer"},null,512),[[b,a.subLayerName,void 0,{trim:!0}]])]),n("label",Y,[e[5]||(e[5]=n("span",null,"图层标题",-1)),w(n("input",{"onUpdate:modelValue":e[2]||(e[2]=m=>a.title=m),type:"text"},null,512),[[b,a.title,void 0,{trim:!0}]])]),f.value?(S(),C("p",{key:0,class:I(["status",h.value])},g(f.value),3)):D("",!0)]),_:1},8,["source"])}}}),rr=R(J,[["__scopeId","data-v-718ebb61"]]);export{rr as default};
