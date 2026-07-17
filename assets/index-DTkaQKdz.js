import{_ as A,o as U,m as b,a as T,c as F,w as B,u as V,r as o,b as D,d as M,e as n,f as _,j as P,v as z,g as C,n as $,t as S,i as N,E as d,l as I}from"./index-KPTzmcoZ.js";import{w as G}from"./waitForMapView-tLU6yz8E.js";import{d as X,r as Y}from"./destroyEsriWidget-CqISPuEC.js";const Z=`<!--
 * @Author: luobr
 * @Date: 2022-04-12 23:06:27
 * @LastEditors: luobr
 * @LastEditTime: 2026-07-16 21:20:00
 * @Description: BIM 建筑剖切 — Slice widget + BuildingSceneLayer
-->
<template>\r
  <WidgetShell title="建筑剖切" position="left-top" :max-width="380" :source="source">\r
    <p class="hint">\r
      加载 BuildingSceneLayer 示例后，使用 ArcGIS <code>Slice</code> 控件拖动剖切面，查看建筑内部结构。\r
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
            :disabled="!mapReady || !widgetActive"\r
            @click="stopSlice"\r
          >\r
            关闭剖切\r
          </button>\r
          <button\r
            type="button"\r
            class="theme-btn theme-btn--primary"\r
            :disabled="!mapReady || !loaded || widgetActive"\r
            @click="startSlice"\r
          >\r
            启动剖切\r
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
import {\r
  destroyEsriUiWidget,\r
  removeAnalysesByKeyword,\r
} from '@/sdk/destroyEsriWidget.js'\r
import source from './index.vue?raw'\r
\r
const LAYER_ID_PREFIX = 'widget-sliceBIM-'\r
const DEFAULT_URL =\r
  'https://tiles.arcgis.com/tiles/V6ZHFr6zdgNZuVG0/arcgis/rest/services/Esri_Admin_Building/SceneServer'\r
\r
let view = null\r
let map = null\r
let buildingLayer = null\r
let activeWidget = null\r
\r
const serviceUrl = ref(DEFAULT_URL)\r
const mapReady = ref(false)\r
const loading = ref(false)\r
const loaded = ref(false)\r
const widgetActive = ref(false)\r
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
function destroyWidget() {\r
  if (!activeWidget) {\r
    widgetActive.value = false\r
    return\r
  }\r
  activeWidget = destroyEsriUiWidget(view, activeWidget)\r
  removeAnalysesByKeyword(view, ['Slice'])\r
  widgetActive.value = false\r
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
  destroyWidget()\r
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
  destroyWidget()\r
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
  destroyWidget()\r
  try {\r
    const [Slice] = await loadModules(['esri/widgets/Slice'])\r
    activeWidget = markRaw(\r
      new Slice({\r
        view,\r
      })\r
    )\r
    if (activeWidget.viewModel) {\r
      activeWidget.viewModel.tiltEnabled = true\r
    }\r
    view.ui.add(activeWidget, 'top-right')\r
    widgetActive.value = true\r
    setStatus('剖切已启动：拖动平面查看建筑内部', 'ok')\r
  } catch (err) {\r
    console.error('[sliceBIM] slice', err)\r
    setStatus(\`启动失败：\${err?.message || err}\`, 'error')\r
    ElMessage.error('剖切控件加载失败')\r
  }\r
}\r
\r
function stopSlice() {\r
  destroyWidget()\r
  setStatus('已关闭剖切控件')\r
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
  destroyWidget()\r
  removeByPrefix()\r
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
`,j={class:"field"},K={class:"actions actions--stack"},H={class:"actions__row"},q=["disabled"],J=["disabled"],O={class:"actions__row"},Q=["disabled"],rr=["disabled"],E="widget-sliceBIM-",er="https://tiles.arcgis.com/tiles/V6ZHFr6zdgNZuVG0/arcgis/rest/services/Esri_Admin_Building/SceneServer",nr={__name:"index",setup(tr){let t=null,s=null,u=null,i=null;const y=o(er),m=o(!1),f=o(!1),c=o(!1),v=o(!1),h=o(""),x=o("info");function l(r,e="info"){h.value=r,x.value=e}function w(){var e,a;if(!(s!=null&&s.layers))return;(((a=(e=s.layers.filter(g=>String(g.id||"").startsWith(E)))==null?void 0:e.toArray)==null?void 0:a.call(e))||[]).forEach(g=>s.remove(g))}function p(){if(!i){v.value=!1;return}i=X(t,i),Y(t,["Slice"]),v.value=!1}async function L(){if(!s||!t){d.warning("地图尚未就绪");return}const r=y.value;if(!r){d.warning("请输入服务 URL");return}f.value=!0,l("正在加载 BIM…"),p(),w(),u=null;try{const[e]=await I(["esri/layers/BuildingSceneLayer"]),a=b(new e({url:r,id:`${E}building`,title:"剖切 BIM"}));u=a,s.add(a),await t.when(),await a.when(),a.fullExtent&&await t.goTo(a.fullExtent).catch(()=>{}),c.value=!0,l("BIM 已加载，可启动剖切","ok")}catch(e){console.error("[sliceBIM]",e),w(),u=null,c.value=!1,l(`加载失败：${(e==null?void 0:e.message)||e}`,"error"),d.error("BIM 图层加载失败")}finally{f.value=!1}}function k(){p(),w(),u=null,c.value=!1,l("已清除 BIM 图层")}async function R(){if(!t){d.warning("地图尚未就绪");return}if(!c.value){d.warning("请先加载 BIM");return}p();try{const[r]=await I(["esri/widgets/Slice"]);i=b(new r({view:t})),i.viewModel&&(i.viewModel.tiltEnabled=!0),t.ui.add(i,"top-right"),v.value=!0,l("剖切已启动：拖动平面查看建筑内部","ok")}catch(r){console.error("[sliceBIM] slice",r),l(`启动失败：${(r==null?void 0:r.message)||r}`,"error"),d.error("剖切控件加载失败")}}function W(){p(),l("已关闭剖切控件")}return U(async()=>{try{const r=await G();t=b(r.view),s=b(r.map),m.value=!0,l("地图就绪。请先加载 BIM，再启动剖切")}catch(r){console.error("[sliceBIM]",r),l((r==null?void 0:r.message)||"地图未就绪","error")}}),T(()=>{p(),w(),u=null,t=null,s=null}),(r,e)=>{const a=D("WidgetShell");return M(),F(a,{title:"建筑剖切",position:"left-top","max-width":380,source:V(Z)},{footer:B(()=>[n("div",K,[n("div",H,[n("button",{type:"button",class:"theme-btn theme-btn--ghost",disabled:!c.value||f.value,onClick:k}," 清除 BIM ",8,q),n("button",{type:"button",class:"theme-btn theme-btn--primary",disabled:f.value||!y.value||!m.value,onClick:L},S(f.value?"加载中…":"加载 BIM"),9,J)]),n("div",O,[n("button",{type:"button",class:"theme-btn theme-btn--ghost",disabled:!m.value||!v.value,onClick:W}," 关闭剖切 ",8,Q),n("button",{type:"button",class:"theme-btn theme-btn--primary",disabled:!m.value||!c.value||v.value,onClick:R}," 启动剖切 ",8,rr)])])]),default:B(()=>[e[2]||(e[2]=n("p",{class:"hint"},[_(" 加载 BuildingSceneLayer 示例后，使用 ArcGIS "),n("code",null,"Slice"),_(" 控件拖动剖切面，查看建筑内部结构。 ")],-1)),n("label",j,[e[1]||(e[1]=n("span",null,"BIM 服务 URL",-1)),P(n("input",{"onUpdate:modelValue":e[0]||(e[0]=g=>y.value=g),type:"text",spellcheck:"false"},null,512),[[z,y.value,void 0,{trim:!0}]])]),h.value?(M(),C("p",{key:0,class:$(["status",x.value])},S(h.value),3)):N("",!0)]),_:1},8,["source"])}}},ir=A(nr,[["__scopeId","data-v-d4a860e4"]]);export{ir as default};
