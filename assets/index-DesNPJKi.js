import{_ as R,o as E,m,a as P,c as S,w as x,u as k,r as l,b as C,d as h,e as a,j as U,v as A,g as T,n as M,t as w,i as B,E as v,l as D}from"./index-KPTzmcoZ.js";import{w as F}from"./waitForMapView-tLU6yz8E.js";const V=`<!--\r
 * @Author: luobr\r
 * @Date: 2022-04-12 23:08:30\r
 * @LastEditors: luobr
 * @LastEditTime: 2026-07-16 21:20:00
 * @Description: 加载点云（PointCloudLayer）\r
-->\r
<template>\r
  <WidgetShell title="点云数据" position="left-top" :max-width="360" :source="source">\r
    <p class="hint">通过 PointCloudLayer 加载 LiDAR 点云 SceneServer 服务。</p>\r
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
          :disabled="!loaded || loading"\r
          @click="clearLayer"\r
        >\r
          清除\r
        </button>\r
        <button\r
          type="button"\r
          class="theme-btn theme-btn--primary"\r
          :disabled="loading || !serviceUrl || !mapReady"\r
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
import source from './index.vue?raw'\r
\r
const LAYER_ID_PREFIX = 'widget-loadPointCloud-'\r
const DEFAULT_URL =\r
  'https://tiles.arcgis.com/tiles/V6ZHFr6zdgNZuVG0/arcgis/rest/services/BARNEGAT_BAY_LiDAR_UTM/SceneServer'\r
\r
let view = null\r
let map = null\r
\r
const serviceUrl = ref(DEFAULT_URL)\r
const loading = ref(false)\r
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
  setStatus('已清除点云图层')\r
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
    const [PointCloudLayer] = await loadModules(['esri/layers/PointCloudLayer'])\r
    const layer = markRaw(\r
      new PointCloudLayer({\r
        url,\r
        id: \`\${LAYER_ID_PREFIX}pc\`,\r
        title: '点云',\r
      })\r
    )\r
    map.add(layer)\r
    await view.when()\r
    await layer.when()\r
    if (layer.fullExtent) {\r
      await view.goTo(layer.fullExtent).catch(() => {})\r
    }\r
    loaded.value = true\r
    setStatus(\`已加载：\${layer.title || 'PointCloudLayer'}\`, 'ok')\r
  } catch (err) {\r
    console.error('[loadPointCloud]', err)\r
    removeByPrefix()\r
    loaded.value = false\r
    setStatus(\`加载失败：\${err?.message || err}\`, 'error')\r
    ElMessage.error('点云图层加载失败')\r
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
    console.error('[loadPointCloud]', err)\r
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
`,I={class:"field"},z={class:"actions"},Y=["disabled"],N=["disabled"],b="widget-loadPointCloud-",W="https://tiles.arcgis.com/tiles/V6ZHFr6zdgNZuVG0/arcgis/rest/services/BARNEGAT_BAY_LiDAR_UTM/SceneServer",$={__name:"index",setup(G){let s=null,t=null;const u=l(W),i=l(!1),d=l(!1),y=l(!1),p=l(""),g=l("info");function o(e,r="info"){p.value=e,g.value=r}function f(){var r,n;if(!(t!=null&&t.layers))return;(((n=(r=t.layers.filter(c=>String(c.id||"").startsWith(b)))==null?void 0:r.toArray)==null?void 0:n.call(r))||[]).forEach(c=>t.remove(c))}function L(){f(),d.value=!1,o("已清除点云图层")}async function _(){if(!t||!s){v.warning("地图尚未就绪");return}const e=u.value;if(!e){v.warning("请输入服务 URL");return}i.value=!0,o("正在加载…"),f();try{const[r]=await D(["esri/layers/PointCloudLayer"]),n=m(new r({url:e,id:`${b}pc`,title:"点云"}));t.add(n),await s.when(),await n.when(),n.fullExtent&&await s.goTo(n.fullExtent).catch(()=>{}),d.value=!0,o(`已加载：${n.title||"PointCloudLayer"}`,"ok")}catch(r){console.error("[loadPointCloud]",r),f(),d.value=!1,o(`加载失败：${(r==null?void 0:r.message)||r}`,"error"),v.error("点云图层加载失败")}finally{i.value=!1}}return E(async()=>{try{const e=await F();s=m(e.view),t=m(e.map),y.value=!0,o("地图就绪，可点击「加载」")}catch(e){console.error("[loadPointCloud]",e),o((e==null?void 0:e.message)||"地图未就绪","error")}}),P(()=>{f(),s=null,t=null}),(e,r)=>{const n=C("WidgetShell");return h(),S(n,{title:"点云数据",position:"left-top","max-width":360,source:k(V)},{footer:x(()=>[a("div",z,[a("button",{type:"button",class:"theme-btn theme-btn--ghost",disabled:!d.value||i.value,onClick:L}," 清除 ",8,Y),a("button",{type:"button",class:"theme-btn theme-btn--primary",disabled:i.value||!u.value||!y.value,onClick:_},w(i.value?"加载中…":"加载"),9,N)])]),default:x(()=>[r[2]||(r[2]=a("p",{class:"hint"},"通过 PointCloudLayer 加载 LiDAR 点云 SceneServer 服务。",-1)),a("label",I,[r[1]||(r[1]=a("span",null,"服务 URL",-1)),U(a("input",{"onUpdate:modelValue":r[0]||(r[0]=c=>u.value=c),type:"text",spellcheck:"false"},null,512),[[A,u.value,void 0,{trim:!0}]])]),p.value?(h(),T("p",{key:0,class:M(["status",g.value])},w(p.value),3)):B("",!0)]),_:1},8,["source"])}}},j=R($,[["__scopeId","data-v-c63b027b"]]);export{j as default};
