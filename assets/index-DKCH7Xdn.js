import{_ as T,o as R,m as v,a as E,c as z,w as x,u as V,r as i,b as B,d as L,e as n,j as g,v as b,g as C,n as I,t as w,i as D,G as U,E as h,l as A}from"./index-DicjBakf.js";import{w as G}from"./waitForMapView-tLU6yz8E.js";import{z as F}from"./zoomToLayer-RXG33FUT.js";const j=`<!--\r
 * @Author: luobr\r
 * @Date: 2024-03-13 11:15:58\r
 * @LastEditors: luobr\r
 * @LastEditTime: 2026-07-17 20:10:00\r
 * @Description: WFS 图层加载（迁自 vue3witharcgis）\r
-->\r
<template>\r
  <WidgetShell title="WFS 图层" position="left-top" :max-width="400" :source="source">\r
    <p class="hint">\r
      通过 OGC WFS 加载矢量要素。部分服务需公网可达且允许跨域；失败时可换自有 GeoServer。\r
    </p>\r
\r
    <label class="field">\r
      <span>WFS 地址</span>\r
      <input v-model.trim="form.url" type="text" />\r
    </label>\r
    <label class="field">\r
      <span>图层名（typeName）</span>\r
      <input v-model.trim="form.name" type="text" placeholder="如 workspace:layer" />\r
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
defineOptions({ name: 'loadWFSLayer' })\r
\r
const LAYER_ID = 'widget-wfs-layer'\r
\r
let view = null\r
let map = null\r
let layer = null\r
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
  url: '/geoserver-demo/geoserver/wfs',\r
  name: 'topp:states',\r
  title: 'WFS 示例（美国州界）',\r
})\r
\r
function setStatus(text, type = 'info') {\r
  statusText.value = text\r
  statusType.value = type\r
}\r
\r
function removeLayer() {\r
  if (map && layer) {\r
    try {\r
      map.remove(layer)\r
    } catch {\r
      /* ignore */\r
    }\r
  }\r
  const leftover = map?.findLayerById?.(LAYER_ID)\r
  if (leftover) map.remove(leftover)\r
  layer = null\r
  hasLayer.value = false\r
  setStatus('已移除 WFS 图层')\r
}\r
\r
async function locateLayer() {\r
  if (!layer) {\r
    ElMessage.warning('请先添加图层')\r
    return\r
  }\r
  locating.value = true\r
  try {\r
    const ok = await zoomToLayer(view, layer)\r
    setStatus(ok ? '已定位到 WFS 图层' : '未获取到图层范围', ok ? 'ok' : 'error')\r
  } finally {\r
    locating.value = false\r
  }\r
}\r
\r
async function addLayer() {\r
  if (!map || !view) return\r
  if (!form.url || !form.name) {\r
    ElMessage.warning('请填写 WFS 地址与图层名')\r
    return\r
  }\r
  loading.value = true\r
  removeLayer()\r
  setStatus('正在加载 WFS…')\r
  try {\r
    const [WFSLayer] = await loadModules(['esri/layers/WFSLayer'])\r
    layer = markRaw(\r
      new WFSLayer({\r
        url: form.url,\r
        name: form.name,\r
        title: form.title || 'WFS',\r
        id: LAYER_ID,\r
        elevationInfo: { mode: 'on-the-ground' },\r
      })\r
    )\r
    map.add(layer)\r
    await view.when()\r
    await layer.load()\r
    await layer.when()\r
    await zoomToLayer(view, layer)\r
    hasLayer.value = true\r
    setStatus('WFS 图层已加载', 'ok')\r
  } catch (err) {\r
    console.error('[loadWFSLayer]', err)\r
    removeLayer()\r
    setStatus(\`加载失败：\${err?.message || err}\`, 'error')\r
    ElMessage.error('WFS 加载失败，请检查地址、图层名与跨域')\r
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
    setStatus('地图就绪，可添加 WFS')\r
  } catch (err) {\r
    console.error('[loadWFSLayer]', err)\r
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
`,N={class:"field"},O={class:"field"},Y={class:"field"},$={class:"actions"},q=["disabled"],H=["disabled"],J=["disabled"],W="widget-wfs-layer",K=Object.assign({name:"loadWFSLayer"},{__name:"index",setup(P){let u=null,t=null,o=null;const m=i(!1),p=i(!1),d=i(!1),s=i(!1),y=i(""),S=i("info"),a=U({url:"/geoserver-demo/geoserver/wfs",name:"topp:states",title:"WFS 示例（美国州界）"});function l(r,e="info"){y.value=r,S.value=e}function f(){var e;if(t&&o)try{t.remove(o)}catch{}const r=(e=t==null?void 0:t.findLayerById)==null?void 0:e.call(t,W);r&&t.remove(r),o=null,p.value=!1,l("已移除 WFS 图层")}async function k(){if(!o){h.warning("请先添加图层");return}s.value=!0;try{const r=await F(u,o);l(r?"已定位到 WFS 图层":"未获取到图层范围",r?"ok":"error")}finally{s.value=!1}}async function _(){if(!(!t||!u)){if(!a.url||!a.name){h.warning("请填写 WFS 地址与图层名");return}d.value=!0,f(),l("正在加载 WFS…");try{const[r]=await A(["esri/layers/WFSLayer"]);o=v(new r({url:a.url,name:a.name,title:a.title||"WFS",id:W,elevationInfo:{mode:"on-the-ground"}})),t.add(o),await u.when(),await o.load(),await o.when(),await F(u,o),p.value=!0,l("WFS 图层已加载","ok")}catch(r){console.error("[loadWFSLayer]",r),f(),l(`加载失败：${(r==null?void 0:r.message)||r}`,"error"),h.error("WFS 加载失败，请检查地址、图层名与跨域")}finally{d.value=!1}}}return R(async()=>{try{const r=await G();u=v(r.view),t=v(r.map),m.value=!0,l("地图就绪，可添加 WFS")}catch(r){console.error("[loadWFSLayer]",r),l("地图未就绪","error")}}),E(()=>{f()}),(r,e)=>{const M=B("WidgetShell");return L(),z(M,{title:"WFS 图层",position:"left-top","max-width":400,source:V(j)},{footer:x(()=>[n("div",$,[n("button",{type:"button",class:"theme-btn theme-btn--ghost",disabled:!m.value||!p.value||s.value,onClick:f}," 移除 ",8,q),n("button",{type:"button",class:"theme-btn theme-btn--ghost",disabled:!m.value||!p.value||d.value||s.value,onClick:k},w(s.value?"定位中…":"定位到图层"),9,H),n("button",{type:"button",class:"theme-btn theme-btn--primary",disabled:!m.value||d.value||s.value,onClick:_},w(d.value?"加载中…":"添加图层"),9,J)])]),default:x(()=>[e[6]||(e[6]=n("p",{class:"hint"}," 通过 OGC WFS 加载矢量要素。部分服务需公网可达且允许跨域；失败时可换自有 GeoServer。 ",-1)),n("label",N,[e[3]||(e[3]=n("span",null,"WFS 地址",-1)),g(n("input",{"onUpdate:modelValue":e[0]||(e[0]=c=>a.url=c),type:"text"},null,512),[[b,a.url,void 0,{trim:!0}]])]),n("label",O,[e[4]||(e[4]=n("span",null,"图层名（typeName）",-1)),g(n("input",{"onUpdate:modelValue":e[1]||(e[1]=c=>a.name=c),type:"text",placeholder:"如 workspace:layer"},null,512),[[b,a.name,void 0,{trim:!0}]])]),n("label",Y,[e[5]||(e[5]=n("span",null,"图层标题",-1)),g(n("input",{"onUpdate:modelValue":e[2]||(e[2]=c=>a.title=c),type:"text"},null,512),[[b,a.title,void 0,{trim:!0}]])]),y.value?(L(),C("p",{key:0,class:I(["status",S.value])},w(y.value),3)):D("",!0)]),_:1},8,["source"])}}}),rr=T(K,[["__scopeId","data-v-af4a6c27"]]);export{rr as default};
