import{_ as F,o as D,m as w,a as z,c as W,w as L,u as H,r as u,b as $,d as k,e as a,f as _,j as N,v as X,g as Y,n as Z,t as B,i as j,E as p,l as R}from"./index-DicjBakf.js";import{w as K}from"./waitForMapView-tLU6yz8E.js";import{r as G}from"./destroyEsriWidget-CqISPuEC.js";const q=`<!--\r
 * @Author: luobr\r
 * @Date: 2022-04-12 23:06:27\r
 * @LastEditors: luobr\r
 * @LastEditTime: 2026-08-10 20:45:00\r
 * @Description: BIM 建筑剖切 — SliceAnalysis + BuildingSceneLayer（替代已弃用的 Slice widget）\r
-->\r
<template>\r
  <WidgetShell title="建筑剖切" position="left-top" :max-width="380" :source="source">\r
    <p class="hint">\r
      加载 BuildingSceneLayer 后，使用 <code>SliceAnalysis</code>（API 4.23+，4.33 起\r
      <code>place()</code>）拖动剖切面查看内部。点击放置平面后可拖动手柄；Esc 结束放置。\r
    </p>\r
\r
    <label class="field">\r
      <span>BIM 服务 URL</span>\r
      <input v-model.trim="serviceUrl" type="text" spellcheck="false" />\r
    </label>\r
\r
    <p v-if="statusText" class="status" :class="statusType">{{ statusText }}</p>\r
\r
    <template #footer>\r
      <div class="actions actions--stack">\r
        <div class="actions__row">\r
          <button\r
            type="button"\r
            class="theme-btn theme-btn--ghost"\r
            :disabled="!loaded || loading"\r
            @click="clearLayer"\r
          >\r
            清除 BIM\r
          </button>\r
          <button\r
            type="button"\r
            class="theme-btn theme-btn--primary"\r
            :disabled="loading || !serviceUrl || !mapReady"\r
            @click="loadLayer"\r
          >\r
            {{ loading ? '加载中…' : '加载 BIM' }}\r
          </button>\r
        </div>\r
        <div class="actions__row">\r
          <button\r
            type="button"\r
            class="theme-btn theme-btn--ghost"\r
            :disabled="!mapReady || (!hasAnalysis && !placing)"\r
            @click="stopSlice"\r
          >\r
            {{ placing ? '取消放置' : '关闭剖切' }}\r
          </button>\r
          <button\r
            type="button"\r
            class="theme-btn theme-btn--primary"\r
            :disabled="!mapReady || !loaded || placing"\r
            @click="startSlice"\r
          >\r
            {{ placing ? '放置中…' : hasAnalysis ? '重新放置' : '启动剖切' }}\r
          </button>\r
        </div>\r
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
import { removeAnalysesByKeyword } from '@/sdk/destroyEsriWidget.js'\r
import source from './index.vue?raw'\r
\r
const LAYER_ID_PREFIX = 'widget-sliceBIM-'\r
const DEFAULT_URL =\r
  'https://tiles.arcgis.com/tiles/V6ZHFr6zdgNZuVG0/arcgis/rest/services/Esri_Admin_Building/SceneServer'\r
\r
let view = null\r
let map = null\r
let buildingLayer = null\r
let activeAnalysis = null\r
let analysisView = null\r
let abortController = null\r
\r
const serviceUrl = ref(DEFAULT_URL)\r
const mapReady = ref(false)\r
const loading = ref(false)\r
const loaded = ref(false)\r
const placing = ref(false)\r
const hasAnalysis = ref(false)\r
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
function cancelPlace() {\r
  try {\r
    abortController?.abort?.()\r
  } catch {\r
    /* ignore */\r
  }\r
  abortController = null\r
  placing.value = false\r
}\r
\r
function syncHasAnalysis() {\r
  hasAnalysis.value = Boolean(activeAnalysis?.shape)\r
}\r
\r
function removeActiveAnalysis() {\r
  cancelPlace()\r
  if (analysisView) {\r
    try {\r
      analysisView.interactive = false\r
    } catch {\r
      /* ignore */\r
    }\r
  }\r
  if (view?.analyses && activeAnalysis) {\r
    try {\r
      view.analyses.remove(activeAnalysis)\r
    } catch {\r
      /* ignore */\r
    }\r
  }\r
  activeAnalysis = null\r
  analysisView = null\r
  hasAnalysis.value = false\r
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
  setStatus('正在加载 BIM…')\r
  removeActiveAnalysis()\r
  removeByPrefix()\r
  buildingLayer = null\r
\r
  try {\r
    const [BuildingSceneLayer] = await loadModules(['esri/layers/BuildingSceneLayer'])\r
    const layer = markRaw(\r
      new BuildingSceneLayer({\r
        url,\r
        id: \`\${LAYER_ID_PREFIX}building\`,\r
        title: '剖切 BIM',\r
      })\r
    )\r
    buildingLayer = layer\r
    map.add(layer)\r
    await view.when()\r
    await layer.when()\r
    if (layer.fullExtent) {\r
      await view.goTo(layer.fullExtent).catch(() => {})\r
    }\r
    loaded.value = true\r
    setStatus('BIM 已加载，可启动剖切', 'ok')\r
  } catch (err) {\r
    console.error('[sliceBIM]', err)\r
    removeByPrefix()\r
    buildingLayer = null\r
    loaded.value = false\r
    setStatus(\`加载失败：\${err?.message || err}\`, 'error')\r
    ElMessage.error('BIM 图层加载失败')\r
  } finally {\r
    loading.value = false\r
  }\r
}\r
\r
function clearLayer() {\r
  removeActiveAnalysis()\r
  removeByPrefix()\r
  buildingLayer = null\r
  loaded.value = false\r
  setStatus('已清除 BIM 图层')\r
}\r
\r
async function startSlice() {\r
  if (!view) {\r
    ElMessage.warning('地图尚未就绪')\r
    return\r
  }\r
  if (!loaded.value) {\r
    ElMessage.warning('请先加载 BIM')\r
    return\r
  }\r
  removeActiveAnalysis()\r
  placing.value = true\r
  setStatus('在场景中点击放置剖切面，拖动手柄调整；Esc 结束')\r
  try {\r
    const [SliceAnalysis] = await loadModules(['esri/analysis/SliceAnalysis'])\r
    activeAnalysis = markRaw(\r
      new SliceAnalysis({\r
        tiltEnabled: true,\r
      })\r
    )\r
    view.analyses.add(activeAnalysis)\r
    analysisView = markRaw(await view.whenAnalysisView(activeAnalysis))\r
    analysisView.interactive = true\r
\r
    abortController = new AbortController()\r
    await analysisView.place({ signal: abortController.signal })\r
    syncHasAnalysis()\r
    setStatus('剖切已放置：拖动手柄查看建筑内部', 'ok')\r
  } catch (err) {\r
    if (err?.name === 'AbortError' || String(err?.message || '').includes('Abort')) {\r
      syncHasAnalysis()\r
      setStatus(hasAnalysis.value ? '放置已取消' : '已取消剖切')\r
      if (!hasAnalysis.value) removeActiveAnalysis()\r
    } else {\r
      console.error('[sliceBIM] slice', err)\r
      setStatus(\`启动失败：\${err?.message || err}\`, 'error')\r
      ElMessage.error('剖切启动失败')\r
      removeActiveAnalysis()\r
    }\r
  } finally {\r
    abortController = null\r
    placing.value = false\r
  }\r
}\r
\r
function stopSlice() {\r
  if (placing.value) {\r
    cancelPlace()\r
    setStatus('已取消放置')\r
    return\r
  }\r
  removeActiveAnalysis()\r
  setStatus('已关闭剖切')\r
}\r
\r
onMounted(async () => {\r
  try {\r
    const ready = await waitForMapView()\r
    view = markRaw(ready.view)\r
    map = markRaw(ready.map)\r
    mapReady.value = true\r
    setStatus('地图就绪。请先加载 BIM，再启动剖切')\r
  } catch (err) {\r
    console.error('[sliceBIM]', err)\r
    setStatus(err?.message || '地图未就绪', 'error')\r
  }\r
})\r
\r
onBeforeUnmount(() => {\r
  removeActiveAnalysis()\r
  removeByPrefix()\r
  removeAnalysesByKeyword(view, ['Slice'])\r
  buildingLayer = null\r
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
\r
  code {\r
    font-size: 11px;\r
    padding: 1px 4px;\r
    border-radius: 4px;\r
    background: color-mix(in srgb, var(--color-accent, #409eff) 12%, transparent);\r
  }\r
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
.actions--stack {\r
  display: flex;\r
  flex-direction: column;\r
  gap: 8px;\r
}\r
\r
.actions__row {\r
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
  color: var(--color-text, #303133);\r
  background: transparent;\r
  border-color: var(--border-color, #d0d7de);\r
}\r
\r
.theme-btn--primary {\r
  color: #fff;\r
  background: var(--color-accent-strong, #409eff);\r
  border-color: var(--color-accent-strong, #409eff);\r
}\r
</style>\r
`,J={class:"field"},O={class:"actions actions--stack"},Q={class:"actions__row"},nn=["disabled"],rn=["disabled"],en={class:"actions__row"},an=["disabled"],tn=["disabled"],V="widget-sliceBIM-",ln="https://tiles.arcgis.com/tiles/V6ZHFr6zdgNZuVG0/arcgis/rest/services/Esri_Admin_Building/SceneServer",sn={__name:"index",setup(on){let e=null,s=null,m=null,i=null,y=null,o=null;const h=u(ln),A=u(!1),g=u(!1),f=u(!1),c=u(!1),v=u(!1),S=u(""),M=u("info");function t(n,r="info"){S.value=n,M.value=r}function x(){var r,l;if(!(s!=null&&s.layers))return;(((l=(r=s.layers.filter(b=>String(b.id||"").startsWith(V)))==null?void 0:r.toArray)==null?void 0:l.call(r))||[]).forEach(b=>s.remove(b))}function E(){var n;try{(n=o==null?void 0:o.abort)==null||n.call(o)}catch{}o=null,c.value=!1}function I(){v.value=!!(i!=null&&i.shape)}function d(){if(E(),y)try{y.interactive=!1}catch{}if(e!=null&&e.analyses&&i)try{e.analyses.remove(i)}catch{}i=null,y=null,v.value=!1}async function U(){if(!s||!e){p.warning("地图尚未就绪");return}const n=h.value;if(!n){p.warning("请输入服务 URL");return}g.value=!0,t("正在加载 BIM…"),d(),x(),m=null;try{const[r]=await R(["esri/layers/BuildingSceneLayer"]),l=w(new r({url:n,id:`${V}building`,title:"剖切 BIM"}));m=l,s.add(l),await e.when(),await l.when(),l.fullExtent&&await e.goTo(l.fullExtent).catch(()=>{}),f.value=!0,t("BIM 已加载，可启动剖切","ok")}catch(r){console.error("[sliceBIM]",r),x(),m=null,f.value=!1,t(`加载失败：${(r==null?void 0:r.message)||r}`,"error"),p.error("BIM 图层加载失败")}finally{g.value=!1}}function T(){d(),x(),m=null,f.value=!1,t("已清除 BIM 图层")}async function P(){if(!e){p.warning("地图尚未就绪");return}if(!f.value){p.warning("请先加载 BIM");return}d(),c.value=!0,t("在场景中点击放置剖切面，拖动手柄调整；Esc 结束");try{const[n]=await R(["esri/analysis/SliceAnalysis"]);i=w(new n({tiltEnabled:!0})),e.analyses.add(i),y=w(await e.whenAnalysisView(i)),y.interactive=!0,o=new AbortController,await y.place({signal:o.signal}),I(),t("剖切已放置：拖动手柄查看建筑内部","ok")}catch(n){(n==null?void 0:n.name)==="AbortError"||String((n==null?void 0:n.message)||"").includes("Abort")?(I(),t(v.value?"放置已取消":"已取消剖切"),v.value||d()):(console.error("[sliceBIM] slice",n),t(`启动失败：${(n==null?void 0:n.message)||n}`,"error"),p.error("剖切启动失败"),d())}finally{o=null,c.value=!1}}function C(){if(c.value){E(),t("已取消放置");return}d(),t("已关闭剖切")}return D(async()=>{try{const n=await K();e=w(n.view),s=w(n.map),A.value=!0,t("地图就绪。请先加载 BIM，再启动剖切")}catch(n){console.error("[sliceBIM]",n),t((n==null?void 0:n.message)||"地图未就绪","error")}}),z(()=>{d(),x(),G(e,["Slice"]),m=null,e=null,s=null}),(n,r)=>{const l=$("WidgetShell");return k(),W(l,{title:"建筑剖切",position:"left-top","max-width":380,source:H(q)},{footer:L(()=>[a("div",O,[a("div",Q,[a("button",{type:"button",class:"theme-btn theme-btn--ghost",disabled:!f.value||g.value,onClick:T}," 清除 BIM ",8,nn),a("button",{type:"button",class:"theme-btn theme-btn--primary",disabled:g.value||!h.value||!A.value,onClick:U},B(g.value?"加载中…":"加载 BIM"),9,rn)]),a("div",en,[a("button",{type:"button",class:"theme-btn theme-btn--ghost",disabled:!A.value||!v.value&&!c.value,onClick:C},B(c.value?"取消放置":"关闭剖切"),9,an),a("button",{type:"button",class:"theme-btn theme-btn--primary",disabled:!A.value||!f.value||c.value,onClick:P},B(c.value?"放置中…":v.value?"重新放置":"启动剖切"),9,tn)])])]),default:L(()=>[r[2]||(r[2]=a("p",{class:"hint"},[_(" 加载 BuildingSceneLayer 后，使用 "),a("code",null,"SliceAnalysis"),_("（API 4.23+，4.33 起 "),a("code",null,"place()"),_("）拖动剖切面查看内部。点击放置平面后可拖动手柄；Esc 结束放置。 ")],-1)),a("label",J,[r[1]||(r[1]=a("span",null,"BIM 服务 URL",-1)),N(a("input",{"onUpdate:modelValue":r[0]||(r[0]=b=>h.value=b),type:"text",spellcheck:"false"},null,512),[[X,h.value,void 0,{trim:!0}]])]),S.value?(k(),Y("p",{key:0,class:Z(["status",M.value])},B(S.value),3)):j("",!0)]),_:1},8,["source"])}}},yn=F(sn,[["__scopeId","data-v-b6776374"]]);export{yn as default};
