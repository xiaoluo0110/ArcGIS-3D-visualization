import{_ as B,o as M,m as f,a as O,c as P,w as S,u as I,r as o,b as T,d as b,e as s,f as x,g as D,n as z,t as C,i as U,E as h,l as L}from"./index-KPTzmcoZ.js";import{w as F}from"./waitForMapView-tLU6yz8E.js";import{d as V,r as Y}from"./destroyEsriWidget-CqISPuEC.js";const $=`<!--
 * @Author: luobr
 * @Date: 2022-04-12 23:07:29
 * @LastEditors: luobr
 * @LastEditTime: 2026-07-16 21:20:00
 * @Description: 视线分析 — LineOfSight widget
-->
<template>\r
  <WidgetShell title="视线分析" position="left-top" :max-width="380" :source="source">\r
    <p class="hint">\r
      使用 ArcGIS <code>LineOfSight</code> 判断观察点到目标点之间是否被遮挡。先点观察点，再点一个或多个目标；右键可移除目标。\r
    </p>\r
\r
    <label class="check">\r
      <input\r
        type="checkbox"\r
        :checked="sampleLoaded"\r
        :disabled="!mapReady || sampleLoading"\r
        @change="onSampleCheck"\r
      />\r
      <span>加载建筑样例（便于观察遮挡）</span>\r
    </label>\r
\r
    <p v-if="statusText" class="status" :class="statusType">{{ statusText }}</p>\r
\r
    <template #footer>\r
      <div class="actions">\r
        <button\r
          type="button"\r
          class="theme-btn theme-btn--ghost"\r
          :disabled="!mapReady || !widgetActive"\r
          @click="stopAnalysis"\r
        >\r
          关闭分析\r
        </button>\r
        <button\r
          type="button"\r
          class="theme-btn theme-btn--primary"\r
          :disabled="!mapReady || widgetActive"\r
          @click="startAnalysis"\r
        >\r
          启动视线分析\r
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
import {\r
  destroyEsriUiWidget,\r
  removeAnalysesByKeyword,\r
} from '@/sdk/destroyEsriWidget.js'\r
import source from './index.vue?raw'\r
\r
const LAYER_ID_PREFIX = 'widget-lineOfSight-'\r
const SAMPLE_URL =\r
  'https://tiles.arcgis.com/tiles/z2tnIkrLQ2BRzr6P/arcgis/rest/services/New_York_LoD2_3D_Buildings/SceneServer'\r
\r
let view = null\r
let map = null\r
let activeWidget = null\r
\r
const mapReady = ref(false)\r
const widgetActive = ref(false)\r
const sampleLoaded = ref(false)\r
const sampleLoading = ref(false)\r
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
  removeAnalysesByKeyword(view, ['LineOfSight'])\r
  widgetActive.value = false\r
}\r
\r
async function startAnalysis() {\r
  if (!view) {\r
    ElMessage.warning('地图尚未就绪')\r
    return\r
  }\r
  destroyWidget()\r
  try {\r
    const [LineOfSight] = await loadModules(['esri/widgets/LineOfSight'])\r
    activeWidget = markRaw(\r
      new LineOfSight({\r
        view,\r
      })\r
    )\r
    view.ui.add(activeWidget, 'top-right')\r
    widgetActive.value = true\r
    setStatus('已启动：先点击设置观察点，再点击设置目标点', 'ok')\r
  } catch (err) {\r
    console.error('[lineOfSight]', err)\r
    setStatus(\`启动失败：\${err?.message || err}\`, 'error')\r
    ElMessage.error('视线分析控件加载失败')\r
  }\r
}\r
\r
function stopAnalysis() {\r
  destroyWidget()\r
  setStatus('已关闭视线分析控件')\r
}\r
\r
async function loadSample() {\r
  if (!map || !view) return\r
  sampleLoading.value = true\r
  setStatus('正在加载建筑样例…')\r
  removeByPrefix()\r
  try {\r
    const [SceneLayer] = await loadModules(['esri/layers/SceneLayer'])\r
    const layer = markRaw(\r
      new SceneLayer({\r
        url: SAMPLE_URL,\r
        id: \`\${LAYER_ID_PREFIX}buildings\`,\r
        title: '视线分析样例建筑',\r
        popupEnabled: false,\r
      })\r
    )\r
    map.add(layer)\r
    await view.when()\r
    await layer.when()\r
    if (layer.fullExtent) {\r
      await view.goTo(layer.fullExtent).catch(() => {})\r
    }\r
    sampleLoaded.value = true\r
    setStatus('建筑样例已加载，可启动视线分析', 'ok')\r
  } catch (err) {\r
    console.error('[lineOfSight] sample', err)\r
    removeByPrefix()\r
    sampleLoaded.value = false\r
    setStatus(\`样例加载失败：\${err?.message || err}\`, 'error')\r
    ElMessage.error('建筑样例加载失败')\r
  } finally {\r
    sampleLoading.value = false\r
  }\r
}\r
\r
function clearSample() {\r
  removeByPrefix()\r
  sampleLoaded.value = false\r
  setStatus('已清除建筑样例')\r
}\r
\r
function onSampleCheck(event) {\r
  if (event.target.checked) {\r
    loadSample()\r
  } else {\r
    clearSample()\r
  }\r
}\r
\r
onMounted(async () => {\r
  try {\r
    const ready = await waitForMapView()\r
    view = markRaw(ready.view)\r
    map = markRaw(ready.map)\r
    mapReady.value = true\r
    setStatus('地图就绪。建议先加载建筑样例，再启动分析')\r
  } catch (err) {\r
    console.error('[lineOfSight]', err)\r
    setStatus(err?.message || '地图未就绪', 'error')\r
  }\r
})\r
\r
onBeforeUnmount(() => {\r
  destroyWidget()\r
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
\r
  code {\r
    font-size: 11px;\r
    padding: 1px 4px;\r
    border-radius: 4px;\r
    background: color-mix(in srgb, var(--color-accent, #409eff) 12%, transparent);\r
  }\r
}\r
\r
.check {\r
  display: flex;\r
  align-items: center;\r
  gap: 8px;\r
  margin-top: 4px;\r
  font-size: 12px;\r
  color: var(--color-text, #303133);\r
  cursor: pointer;\r
\r
  input {\r
    margin: 0;\r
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
`,N={class:"check"},X=["checked","disabled"],K={class:"actions"},j=["disabled"],G=["disabled"],k="widget-lineOfSight-",Q="https://tiles.arcgis.com/tiles/z2tnIkrLQ2BRzr6P/arcgis/rest/services/New_York_LoD2_3D_Buildings/SceneServer",q={__name:"index",setup(H){let n=null,t=null,i=null;const c=o(!1),l=o(!1),d=o(!1),m=o(!1),g=o(""),w=o("info");function a(r,e="info"){g.value=r,w.value=e}function u(){var e,p;if(!(t!=null&&t.layers))return;(((p=(e=t.layers.filter(v=>String(v.id||"").startsWith(k)))==null?void 0:e.toArray)==null?void 0:p.call(e))||[]).forEach(v=>t.remove(v))}function y(){if(!i){l.value=!1;return}i=V(n,i),Y(n,["LineOfSight"]),l.value=!1}async function _(){if(!n){h.warning("地图尚未就绪");return}y();try{const[r]=await L(["esri/widgets/LineOfSight"]);i=f(new r({view:n})),n.ui.add(i,"top-right"),l.value=!0,a("已启动：先点击设置观察点，再点击设置目标点","ok")}catch(r){console.error("[lineOfSight]",r),a(`启动失败：${(r==null?void 0:r.message)||r}`,"error"),h.error("视线分析控件加载失败")}}function E(){y(),a("已关闭视线分析控件")}async function A(){if(!(!t||!n)){m.value=!0,a("正在加载建筑样例…"),u();try{const[r]=await L(["esri/layers/SceneLayer"]),e=f(new r({url:Q,id:`${k}buildings`,title:"视线分析样例建筑",popupEnabled:!1}));t.add(e),await n.when(),await e.when(),e.fullExtent&&await n.goTo(e.fullExtent).catch(()=>{}),d.value=!0,a("建筑样例已加载，可启动视线分析","ok")}catch(r){console.error("[lineOfSight] sample",r),u(),d.value=!1,a(`样例加载失败：${(r==null?void 0:r.message)||r}`,"error"),h.error("建筑样例加载失败")}finally{m.value=!1}}}function R(){u(),d.value=!1,a("已清除建筑样例")}function W(r){r.target.checked?A():R()}return M(async()=>{try{const r=await F();n=f(r.view),t=f(r.map),c.value=!0,a("地图就绪。建议先加载建筑样例，再启动分析")}catch(r){console.error("[lineOfSight]",r),a((r==null?void 0:r.message)||"地图未就绪","error")}}),O(()=>{y(),u(),n=null,t=null}),(r,e)=>{const p=T("WidgetShell");return b(),P(p,{title:"视线分析",position:"left-top","max-width":380,source:I($)},{footer:S(()=>[s("div",K,[s("button",{type:"button",class:"theme-btn theme-btn--ghost",disabled:!c.value||!l.value,onClick:E}," 关闭分析 ",8,j),s("button",{type:"button",class:"theme-btn theme-btn--primary",disabled:!c.value||l.value,onClick:_}," 启动视线分析 ",8,G)])]),default:S(()=>[e[1]||(e[1]=s("p",{class:"hint"},[x(" 使用 ArcGIS "),s("code",null,"LineOfSight"),x(" 判断观察点到目标点之间是否被遮挡。先点观察点，再点一个或多个目标；右键可移除目标。 ")],-1)),s("label",N,[s("input",{type:"checkbox",checked:d.value,disabled:!c.value||m.value,onChange:W},null,40,X),e[0]||(e[0]=s("span",null,"加载建筑样例（便于观察遮挡）",-1))]),g.value?(b(),D("p",{key:0,class:z(["status",w.value])},C(g.value),3)):U("",!0)]),_:1},8,["source"])}}},er=B(q,[["__scopeId","data-v-03249dd4"]]);export{er as default};
