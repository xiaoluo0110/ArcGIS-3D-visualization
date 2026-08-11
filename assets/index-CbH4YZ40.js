import{_ as R,o as B,m as v,a as I,c as T,w as x,u as U,r as l,b as F,d as L,e as a,j as D,v as A,g as P,n as z,t as g,i as W,E as y,l as G}from"./index-DQEUNMe_.js";import{w as O}from"./waitForMapView-tLU6yz8E.js";import{z as _}from"./zoomToLayer-RXG33FUT.js";const V=`<!--\r
 * @Author: luobr\r
 * @Date: 2022-04-12 23:08:03\r
 * @LastEditors: luobr\r
 * @LastEditTime: 2026-07-16 21:20:00\r
 * @Description: 加载 OSGB（IntegratedMeshLayer）\r
-->\r
<template>\r
  <WidgetShell title="倾斜摄影" position="left-top" :max-width="360" :source="source">\r
    <p class="hint">通过 IntegratedMeshLayer 加载倾斜摄影（OSGB→SLPK）三维网格服务。</p>\r
    <label class="field">\r
      <span>服务 URL</span>\r
      <input v-model.trim="serviceUrl" type="text" spellcheck="false" />\r
    </label>\r
    <p v-if="statusText" class="status" :class="statusType">{{ statusText }}</p>\r
\r
    <template #footer>\r
      <div class="actions">\r
        <button\r
          type="button"\r
          class="theme-btn theme-btn--ghost"\r
          :disabled="!loaded || loading || locating"\r
          @click="clearLayer"\r
        >\r
          清除\r
        </button>\r
        <button\r
          type="button"\r
          class="theme-btn theme-btn--ghost"\r
          :disabled="!loaded || loading || locating"\r
          @click="locateLayer"\r
        >\r
          {{ locating ? '定位中…' : '定位到图层' }}\r
        </button>\r
        <button\r
          type="button"\r
          class="theme-btn theme-btn--primary"\r
          :disabled="loading || locating || !serviceUrl || !mapReady"\r
          @click="loadLayer"\r
        >\r
          {{ loading ? '加载中…' : '加载' }}\r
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
import { zoomToLayer } from '@/sdk/zoomToLayer.js'\r
import source from './index.vue?raw'\r
\r
const LAYER_ID_PREFIX = 'widget-loadOSGB-'\r
const DEFAULT_URL =\r
  'https://tiles.arcgis.com/tiles/cFEFS0EWrhfDeVw9/arcgis/rest/services/Buildings_Frankfurt_2021/SceneServer'\r
\r
let view = null\r
let map = null\r
\r
const serviceUrl = ref(DEFAULT_URL)\r
const loading = ref(false)\r
const locating = ref(false)\r
const loaded = ref(false)\r
const mapReady = ref(false)\r
const statusText = ref('')\r
const statusType = ref('info')\r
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
function clearLayer() {\r
  removeByPrefix()\r
  loaded.value = false\r
  setStatus('已清除倾斜摄影图层')\r
}\r
\r
function findLoadedLayer() {\r
  if (!map?.layers) return null\r
  return (\r
    map.layers\r
      .filter((layer) => String(layer.id || '').startsWith(LAYER_ID_PREFIX))\r
      ?.toArray?.()?.[0] || null\r
  )\r
}\r
\r
async function locateLayer() {\r
  const layer = findLoadedLayer()\r
  if (!layer) {\r
    ElMessage.warning('请先加载图层')\r
    return\r
  }\r
  locating.value = true\r
  try {\r
    const ok = await zoomToLayer(view, layer)\r
    setStatus(ok ? '已定位到倾斜摄影图层' : '未获取到图层范围', ok ? 'ok' : 'error')\r
  } finally {\r
    locating.value = false\r
  }\r
}\r
\r
async function loadLayer() {\r
  if (!map || !view) {\r
    ElMessage.warning('地图尚未就绪')\r
    return\r
  }\r
  const url = serviceUrl.value\r
  if (!url) {\r
    ElMessage.warning('请输入服务 URL')\r
    return\r
  }\r
\r
  loading.value = true\r
  setStatus('正在加载…')\r
  removeByPrefix()\r
\r
  try {\r
    const [IntegratedMeshLayer] = await loadModules(['esri/layers/IntegratedMeshLayer'])\r
    const layer = markRaw(\r
      new IntegratedMeshLayer({\r
        url,\r
        id: \`\${LAYER_ID_PREFIX}mesh\`,\r
        title: '倾斜摄影',\r
      })\r
    )\r
    map.add(layer)\r
    await view.when()\r
    await layer.when()\r
    await zoomToLayer(view, layer)\r
    loaded.value = true\r
    setStatus(\`已加载：\${layer.title || 'IntegratedMeshLayer'}\`, 'ok')\r
  } catch (err) {\r
    console.error('[loadOSGB]', err)\r
    removeByPrefix()\r
    loaded.value = false\r
    setStatus(\`加载失败：\${err?.message || err}\`, 'error')\r
    ElMessage.error('倾斜摄影加载失败')\r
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
    setStatus('地图就绪，可点击「加载」')\r
  } catch (err) {\r
    console.error('[loadOSGB]', err)\r
    setStatus(err?.message || '地图未就绪', 'error')\r
  }\r
})\r
\r
onBeforeUnmount(() => {\r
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
.field {\r
  display: flex;\r
  flex-direction: column;\r
  gap: 6px;\r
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
</style>\r
`,C={class:"field"},Y={class:"actions"},$=["disabled"],X=["disabled"],j=["disabled"],h="widget-loadOSGB-",K="https://tiles.arcgis.com/tiles/cFEFS0EWrhfDeVw9/arcgis/rest/services/Buildings_Frankfurt_2021/SceneServer",N={__name:"index",setup(q){let i=null,n=null;const f=l(K),c=l(!1),d=l(!1),u=l(!1),w=l(!1),m=l(""),b=l("info");function o(e,r="info"){m.value=e,b.value=r}function p(){var r,t;if(!(n!=null&&n.layers))return;(((t=(r=n.layers.filter(s=>String(s.id||"").startsWith(h)))==null?void 0:r.toArray)==null?void 0:t.call(r))||[]).forEach(s=>n.remove(s))}function S(){p(),u.value=!1,o("已清除倾斜摄影图层")}function k(){var e,r,t;return n!=null&&n.layers&&((t=(r=(e=n.layers.filter(s=>String(s.id||"").startsWith(h)))==null?void 0:e.toArray)==null?void 0:r.call(e))==null?void 0:t[0])||null}async function E(){const e=k();if(!e){y.warning("请先加载图层");return}d.value=!0;try{const r=await _(i,e);o(r?"已定位到倾斜摄影图层":"未获取到图层范围",r?"ok":"error")}finally{d.value=!1}}async function M(){if(!n||!i){y.warning("地图尚未就绪");return}const e=f.value;if(!e){y.warning("请输入服务 URL");return}c.value=!0,o("正在加载…"),p();try{const[r]=await G(["esri/layers/IntegratedMeshLayer"]),t=v(new r({url:e,id:`${h}mesh`,title:"倾斜摄影"}));n.add(t),await i.when(),await t.when(),await _(i,t),u.value=!0,o(`已加载：${t.title||"IntegratedMeshLayer"}`,"ok")}catch(r){console.error("[loadOSGB]",r),p(),u.value=!1,o(`加载失败：${(r==null?void 0:r.message)||r}`,"error"),y.error("倾斜摄影加载失败")}finally{c.value=!1}}return B(async()=>{try{const e=await O();i=v(e.view),n=v(e.map),w.value=!0,o("地图就绪，可点击「加载」")}catch(e){console.error("[loadOSGB]",e),o((e==null?void 0:e.message)||"地图未就绪","error")}}),I(()=>{p(),i=null,n=null}),(e,r)=>{const t=F("WidgetShell");return L(),T(t,{title:"倾斜摄影",position:"left-top","max-width":360,source:U(V)},{footer:x(()=>[a("div",Y,[a("button",{type:"button",class:"theme-btn theme-btn--ghost",disabled:!u.value||c.value||d.value,onClick:S}," 清除 ",8,$),a("button",{type:"button",class:"theme-btn theme-btn--ghost",disabled:!u.value||c.value||d.value,onClick:E},g(d.value?"定位中…":"定位到图层"),9,X),a("button",{type:"button",class:"theme-btn theme-btn--primary",disabled:c.value||d.value||!f.value||!w.value,onClick:M},g(c.value?"加载中…":"加载"),9,j)])]),default:x(()=>[r[2]||(r[2]=a("p",{class:"hint"},"通过 IntegratedMeshLayer 加载倾斜摄影（OSGB→SLPK）三维网格服务。",-1)),a("label",C,[r[1]||(r[1]=a("span",null,"服务 URL",-1)),D(a("input",{"onUpdate:modelValue":r[0]||(r[0]=s=>f.value=s),type:"text",spellcheck:"false"},null,512),[[A,f.value,void 0,{trim:!0}]])]),m.value?(L(),P("p",{key:0,class:z(["status",b.value])},g(m.value),3)):W("",!0)]),_:1},8,["source"])}}},Z=R(N,[["__scopeId","data-v-ae49c0a5"]]);export{Z as default};
