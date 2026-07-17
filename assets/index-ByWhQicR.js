import{_ as k,o as _,m as y,a as E,c as R,w as g,u as T,r as i,b as N,d as x,e as n,j as v,v as w,g as V,n as B,t as L,i as I,p as C,E as h,l as D}from"./index-KPTzmcoZ.js";import{w as U}from"./waitForMapView-tLU6yz8E.js";const z=`<!--\r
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
          :disabled="!mapReady || !hasLayer"\r
          @click="removeLayer"\r
        >\r
          移除\r
        </button>\r
        <button\r
          type="button"\r
          class="theme-btn theme-btn--primary"\r
          :disabled="!mapReady || loading"\r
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
    const extent = wmsLayer.fullExtent || wmsLayer.extent\r
    if (extent) {\r
      await view.goTo(extent).catch(() => {})\r
    }\r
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
`,A={class:"field"},F={class:"field"},G={class:"field"},O={class:"actions"},Y=["disabled"],j=["disabled"],M="widget-wms-layer",P=Object.assign({name:"loadWMSLayer"},{__name:"index",setup($){let u=null,t=null,o=null;const c=i(!1),p=i(!1),d=i(!1),f=i(""),b=i("info"),a=C({url:"/geoserver-demo/geoserver/wms",subLayerName:"topp:states",title:"WMS 示例（美国州界）"});function s(e,r="info"){f.value=e,b.value=r}function m(){var r;if(t&&o)try{t.remove(o)}catch{}const e=(r=t==null?void 0:t.findLayerById)==null?void 0:r.call(t,M);e&&t.remove(e),o=null,p.value=!1,s("已移除 WMS 图层")}async function S(){if(!(!t||!u)){if(!a.url||!a.subLayerName){h.warning("请填写 WMS 地址与子图层名");return}d.value=!0,m(),s("正在加载 WMS…");try{const[e]=await D(["esri/layers/WMSLayer"]);o=y(new e({url:a.url,title:a.title||"WMS",id:M,sublayers:[{name:a.subLayerName}],listMode:"show",elevationInfo:{mode:"on-the-ground"},customParameters:{transparent:!0}})),t.add(o),await u.when(),await o.load(),await o.when();const r=o.fullExtent||o.extent;r&&await u.goTo(r).catch(()=>{}),p.value=!0,s("WMS 图层已加载","ok")}catch(e){console.error("[loadWMSLayer]",e),m(),s(`加载失败：${(e==null?void 0:e.message)||e}`,"error"),h.error("WMS 加载失败，请检查地址与跨域")}finally{d.value=!1}}}return _(async()=>{try{const e=await U();u=y(e.view),t=y(e.map),c.value=!0,s("地图就绪，可添加 WMS")}catch(e){console.error("[loadWMSLayer]",e),s("地图未就绪","error")}}),E(()=>{m()}),(e,r)=>{const W=N("WidgetShell");return x(),R(W,{title:"WMS 图层",position:"left-top","max-width":400,source:T(z)},{footer:g(()=>[n("div",O,[n("button",{type:"button",class:"theme-btn theme-btn--ghost",disabled:!c.value||!p.value,onClick:m}," 移除 ",8,Y),n("button",{type:"button",class:"theme-btn theme-btn--primary",disabled:!c.value||d.value,onClick:S},L(d.value?"加载中…":"添加图层"),9,j)])]),default:g(()=>[r[6]||(r[6]=n("p",{class:"hint"},"通过 OGC WMS 服务地址加载栅格图层。默认示例为公开 GeoServer，可按需替换。",-1)),n("label",A,[r[3]||(r[3]=n("span",null,"WMS 地址",-1)),v(n("input",{"onUpdate:modelValue":r[0]||(r[0]=l=>a.url=l),type:"text"},null,512),[[w,a.url,void 0,{trim:!0}]])]),n("label",F,[r[4]||(r[4]=n("span",null,"子图层名（name）",-1)),v(n("input",{"onUpdate:modelValue":r[1]||(r[1]=l=>a.subLayerName=l),type:"text",placeholder:"如 workspace:layer"},null,512),[[w,a.subLayerName,void 0,{trim:!0}]])]),n("label",G,[r[5]||(r[5]=n("span",null,"图层标题",-1)),v(n("input",{"onUpdate:modelValue":r[2]||(r[2]=l=>a.title=l),type:"text"},null,512),[[w,a.title,void 0,{trim:!0}]])]),f.value?(x(),V("p",{key:0,class:B(["status",b.value])},L(f.value),3)):I("",!0)]),_:1},8,["source"])}}}),J=k(P,[["__scopeId","data-v-4a241a60"]]);export{J as default};
