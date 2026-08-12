import{_ as W,o as B,m as f,a as M,c as I,w as b,u as T,r as s,b as D,d as x,e as o,f as S,g as z,n as C,t as U,i as F,E as w,l as E}from"./index-DicjBakf.js";import{w as V}from"./waitForMapView-tLU6yz8E.js";import{d as Y,r as $}from"./destroyEsriWidget-CqISPuEC.js";const N=`<!--
 * @Author: luobr
 * @Date: 2022-04-12 23:06:48
 * @LastEditors: luobr
 * @LastEditTime: 2026-07-16 21:20:00
 * @Description: 高程剖面 — ElevationProfile widget
-->
<template>\r
  <WidgetShell title="高程剖面" position="left-top" :max-width="380" :source="source">\r
    <p class="hint">\r
      使用 ArcGIS <code>ElevationProfile</code>：在场景中绘制折线，查看地面高程与场景采样（含建筑等）剖面对比。底图已启用\r
      world-elevation。\r
    </p>\r
\r
    <label class="check">\r
      <input\r
        type="checkbox"\r
        :checked="sampleLoaded"\r
        :disabled="!mapReady || sampleLoading"\r
        @change="onSampleCheck"\r
      />\r
      <span>加载建筑样例（丰富「场景」剖面）</span>\r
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
          @click="stopProfile"\r
        >\r
          关闭剖面\r
        </button>\r
        <button\r
          type="button"\r
          class="theme-btn theme-btn--primary"\r
          :disabled="!mapReady || widgetActive"\r
          @click="startProfile"\r
        >\r
          启动高程剖面\r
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
const LAYER_ID_PREFIX = 'widget-eleSection-'\r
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
  removeAnalysesByKeyword(view, ['ElevationProfile'])\r
  widgetActive.value = false\r
}\r
\r
async function startProfile() {\r
  if (!view) {\r
    ElMessage.warning('地图尚未就绪')\r
    return\r
  }\r
  destroyWidget()\r
  try {\r
    const [ElevationProfile] = await loadModules(['esri/widgets/ElevationProfile'])\r
    activeWidget = markRaw(\r
      new ElevationProfile({\r
        view,\r
        profiles: [\r
          {\r
            type: 'ground',\r
            color: '#61d4a4',\r
            title: '地面高程',\r
          },\r
          {\r
            type: 'view',\r
            color: '#8f61d4',\r
            title: '场景采样',\r
          },\r
        ],\r
      })\r
    )\r
    view.ui.add(activeWidget, 'top-right')\r
    widgetActive.value = true\r
    setStatus('已启动：在场景中绘制折线生成高程剖面', 'ok')\r
  } catch (err) {\r
    console.error('[eleSection]', err)\r
    setStatus(\`启动失败：\${err?.message || err}\`, 'error')\r
    ElMessage.error('高程剖面控件加载失败')\r
  }\r
}\r
\r
function stopProfile() {\r
  destroyWidget()\r
  setStatus('已关闭高程剖面控件')\r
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
        title: '高程剖面样例建筑',\r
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
    setStatus('建筑样例已加载，剖面「场景采样」会更明显', 'ok')\r
  } catch (err) {\r
    console.error('[eleSection] sample', err)\r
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
    setStatus('地图就绪。可启动剖面，或先加载建筑样例')\r
  } catch (err) {\r
    console.error('[eleSection]', err)\r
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
`,X={class:"check"},K=["checked","disabled"],j={class:"actions"},G=["disabled"],Q=["disabled"],k="widget-eleSection-",q="https://tiles.arcgis.com/tiles/z2tnIkrLQ2BRzr6P/arcgis/rest/services/New_York_LoD2_3D_Buildings/SceneServer",H={__name:"index",setup(J){let n=null,t=null,l=null;const c=s(!1),i=s(!1),d=s(!1),m=s(!1),v=s(""),h=s("info");function a(e,r="info"){v.value=e,h.value=r}function u(){var r,p;if(!(t!=null&&t.layers))return;(((p=(r=t.layers.filter(g=>String(g.id||"").startsWith(k)))==null?void 0:r.toArray)==null?void 0:p.call(r))||[]).forEach(g=>t.remove(g))}function y(){if(!l){i.value=!1;return}l=Y(n,l),$(n,["ElevationProfile"]),i.value=!1}async function _(){if(!n){w.warning("地图尚未就绪");return}y();try{const[e]=await E(["esri/widgets/ElevationProfile"]);l=f(new e({view:n,profiles:[{type:"ground",color:"#61d4a4",title:"地面高程"},{type:"view",color:"#8f61d4",title:"场景采样"}]})),n.ui.add(l,"top-right"),i.value=!0,a("已启动：在场景中绘制折线生成高程剖面","ok")}catch(e){console.error("[eleSection]",e),a(`启动失败：${(e==null?void 0:e.message)||e}`,"error"),w.error("高程剖面控件加载失败")}}function L(){y(),a("已关闭高程剖面控件")}async function P(){if(!(!t||!n)){m.value=!0,a("正在加载建筑样例…"),u();try{const[e]=await E(["esri/layers/SceneLayer"]),r=f(new e({url:q,id:`${k}buildings`,title:"高程剖面样例建筑",popupEnabled:!1}));t.add(r),await n.when(),await r.when(),r.fullExtent&&await n.goTo(r.fullExtent).catch(()=>{}),d.value=!0,a("建筑样例已加载，剖面「场景采样」会更明显","ok")}catch(e){console.error("[eleSection] sample",e),u(),d.value=!1,a(`样例加载失败：${(e==null?void 0:e.message)||e}`,"error"),w.error("建筑样例加载失败")}finally{m.value=!1}}}function R(){u(),d.value=!1,a("已清除建筑样例")}function A(e){e.target.checked?P():R()}return B(async()=>{try{const e=await V();n=f(e.view),t=f(e.map),c.value=!0,a("地图就绪。可启动剖面，或先加载建筑样例")}catch(e){console.error("[eleSection]",e),a((e==null?void 0:e.message)||"地图未就绪","error")}}),M(()=>{y(),u(),n=null,t=null}),(e,r)=>{const p=D("WidgetShell");return x(),I(p,{title:"高程剖面",position:"left-top","max-width":380,source:T(N)},{footer:b(()=>[o("div",j,[o("button",{type:"button",class:"theme-btn theme-btn--ghost",disabled:!c.value||!i.value,onClick:L}," 关闭剖面 ",8,G),o("button",{type:"button",class:"theme-btn theme-btn--primary",disabled:!c.value||i.value,onClick:_}," 启动高程剖面 ",8,Q)])]),default:b(()=>[r[1]||(r[1]=o("p",{class:"hint"},[S(" 使用 ArcGIS "),o("code",null,"ElevationProfile"),S("：在场景中绘制折线，查看地面高程与场景采样（含建筑等）剖面对比。底图已启用 world-elevation。 ")],-1)),o("label",X,[o("input",{type:"checkbox",checked:d.value,disabled:!c.value||m.value,onChange:A},null,40,K),r[0]||(r[0]=o("span",null,"加载建筑样例（丰富「场景」剖面）",-1))]),v.value?(x(),z("p",{key:0,class:C(["status",h.value])},U(v.value),3)):F("",!0)]),_:1},8,["source"])}}},re=W(H,[["__scopeId","data-v-998baa51"]]);export{re as default};
