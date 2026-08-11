import{_ as Y,P as $,o as N,m as w,a as j,c as X,w as z,u as K,l as T,r as i,b as Q,d as C,e as a,f as F,t as g,j as R,v as P,g as q,n as G,i as J,E as V}from"./index-DQEUNMe_.js";import{w as Z}from"./waitForMapView-tLU6yz8E.js";import{r as ee}from"./destroyEsriWidget-CqISPuEC.js";const ne=`<!--
 * @Author: luobr
 * @Date: 2022-04-12 23:04:01
 * @LastEditors: luobr
 * @LastEditTime: 2026-07-16 21:20:00
 * @Description: 视域分析 — ViewshedAnalysis
-->
<template>\r
  <WidgetShell title="视域分析" position="left-top" :max-width="400" :source="source">\r
    <p class="hint">\r
      使用原生 <code>ViewshedAnalysis</code>（API 4.30+，当前\r
      <strong>4.34</strong>）计算真实遮挡可见性。点击「放置视域」后：第一次点击设观察点，第二次设朝向；可拖动手柄继续编辑。\r
    </p>\r
\r
    <label class="field">\r
      <span>水平视场角（°）：{{ horizontalFov }}</span>\r
      <input\r
        v-model.number="horizontalFov"\r
        type="range"\r
        min="10"\r
        max="120"\r
        step="5"\r
        :disabled="!mapReady"\r
      />\r
    </label>\r
    <label class="field">\r
      <span>垂直视场角（°）：{{ verticalFov }}</span>\r
      <input\r
        v-model.number="verticalFov"\r
        type="range"\r
        min="10"\r
        max="90"\r
        step="5"\r
        :disabled="!mapReady"\r
      />\r
    </label>\r
    <label class="field">\r
      <span>视距（米）：{{ farDistance }}</span>\r
      <input\r
        v-model.number="farDistance"\r
        type="range"\r
        min="50"\r
        max="2000"\r
        step="50"\r
        :disabled="!mapReady"\r
      />\r
    </label>\r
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
      <div class="actions actions--stack">\r
        <div class="actions__row">\r
          <button\r
            type="button"\r
            class="theme-btn theme-btn--ghost"\r
            :disabled="!mapReady || !hasViewshed"\r
            @click="clearViewsheds"\r
          >\r
            清除视域\r
          </button>\r
          <button\r
            type="button"\r
            class="theme-btn theme-btn--primary"\r
            :disabled="!mapReady || placing"\r
            @click="startPlace"\r
          >\r
            {{ placing ? '放置中…' : '放置视域' }}\r
          </button>\r
        </div>\r
        <button\r
          type="button"\r
          class="theme-btn theme-btn--ghost theme-btn--full"\r
          :disabled="!mapReady || !placing"\r
          @click="cancelPlace"\r
        >\r
          取消放置\r
        </button>\r
      </div>\r
    </template>\r
  </WidgetShell>\r
</template>\r
\r
<script setup>\r
import { ref, watch, onMounted, onBeforeUnmount, markRaw } from 'vue'\r
import { loadModules } from 'esri-loader'\r
import { ElMessage } from 'element-plus'\r
import { waitForMapView } from '@/sdk/waitForMapView.js'\r
import { removeAnalysesByKeyword } from '@/sdk/destroyEsriWidget.js'\r
import source from './index.vue?raw'\r
\r
defineOptions({ name: 'visualField' })\r
\r
const LAYER_ID_PREFIX = 'widget-visualField-'\r
const SAMPLE_URL =\r
  'https://tiles.arcgis.com/tiles/z2tnIkrLQ2BRzr6P/arcgis/rest/services/New_York_LoD2_3D_Buildings/SceneServer'\r
\r
let view = null\r
let map = null\r
let analysis = null\r
let analysisView = null\r
let abortController = null\r
let viewshedWatch = null\r
\r
const mapReady = ref(false)\r
const placing = ref(false)\r
const hasViewshed = ref(false)\r
const horizontalFov = ref(85)\r
const verticalFov = ref(52)\r
const farDistance = ref(400)\r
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
function removeSampleLayers() {\r
  if (!map?.layers) return\r
  map.layers\r
    .filter((layer) => String(layer.id || '').startsWith(LAYER_ID_PREFIX))\r
    ?.toArray?.()\r
    ?.forEach((layer) => map.remove(layer))\r
}\r
\r
function syncHasViewshed() {\r
  hasViewshed.value = (analysis?.viewsheds?.length || 0) > 0\r
}\r
\r
function applyParamsToViewsheds() {\r
  if (!analysis?.viewsheds?.length) return\r
  analysis.viewsheds.forEach((vs) => {\r
    vs.horizontalFieldOfView = horizontalFov.value\r
    vs.verticalFieldOfView = verticalFov.value\r
    vs.farDistance = farDistance.value\r
  })\r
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
  setStatus(hasViewshed.value ? '已取消放置' : '就绪。可点击「放置视域」')\r
}\r
\r
async function ensureAnalysis() {\r
  if (analysis && analysisView) return\r
  const [ViewshedAnalysis] = await loadModules(['esri/analysis/ViewshedAnalysis'])\r
\r
  analysis = markRaw(new ViewshedAnalysis())\r
  view.analyses.add(analysis)\r
  analysisView = markRaw(await view.whenAnalysisView(analysis))\r
  analysisView.interactive = true\r
\r
  viewshedWatch = analysis.viewsheds.on?.('change', () => {\r
    syncHasViewshed()\r
    applyParamsToViewsheds()\r
  })\r
  syncHasViewshed()\r
}\r
\r
async function startPlace() {\r
  if (!view) {\r
    ElMessage.warning('地图尚未就绪')\r
    return\r
  }\r
  cancelPlace()\r
  placing.value = true\r
  setStatus('第一次点击设观察点，第二次点击设朝向；Esc 结束')\r
  try {\r
    await ensureAnalysis()\r
    abortController = new AbortController()\r
    const { signal } = abortController\r
    await analysisView.place({ signal })\r
    applyParamsToViewsheds()\r
    syncHasViewshed()\r
    setStatus(\`已放置视域。可拖动手柄编辑，或继续「放置视域」\`, 'ok')\r
    ElMessage.success('视域已放置')\r
  } catch (err) {\r
    if (err?.name === 'AbortError' || String(err?.message || '').includes('Abort')) {\r
      setStatus('放置已取消')\r
    } else {\r
      console.error('[visualField]', err)\r
      setStatus(\`放置失败：\${err?.message || err}\`, 'error')\r
      ElMessage.error('视域放置失败')\r
    }\r
  } finally {\r
    if (abortController) abortController = null\r
    placing.value = false\r
  }\r
}\r
\r
function clearViewsheds() {\r
  cancelPlace()\r
  if (analysis?.viewsheds) {\r
    if (typeof analysis.viewsheds.removeAll === 'function') {\r
      analysis.viewsheds.removeAll()\r
    } else {\r
      for (let i = analysis.viewsheds.length - 1; i >= 0; i--) {\r
        analysis.viewsheds.removeAt(i)\r
      }\r
    }\r
  }\r
  syncHasViewshed()\r
  setStatus('已清除全部视域')\r
}\r
\r
async function loadSample() {\r
  if (!map || !view) return\r
  sampleLoading.value = true\r
  setStatus('正在加载建筑样例…')\r
  removeSampleLayers()\r
  try {\r
    const [SceneLayer] = await loadModules(['esri/layers/SceneLayer'])\r
    const layer = markRaw(\r
      new SceneLayer({\r
        url: SAMPLE_URL,\r
        id: \`\${LAYER_ID_PREFIX}buildings\`,\r
        title: '视域样例建筑',\r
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
    setStatus('建筑样例已加载，可放置视域观察遮挡', 'ok')\r
  } catch (err) {\r
    console.error('[visualField] sample', err)\r
    sampleLoaded.value = false\r
    setStatus(\`样例加载失败：\${err?.message || err}\`, 'error')\r
    ElMessage.error('建筑样例加载失败')\r
  } finally {\r
    sampleLoading.value = false\r
  }\r
}\r
\r
function clearSample() {\r
  removeSampleLayers()\r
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
watch([horizontalFov, verticalFov, farDistance], () => {\r
  applyParamsToViewsheds()\r
})\r
\r
onMounted(async () => {\r
  try {\r
    const ready = await waitForMapView()\r
    view = markRaw(ready.view)\r
    map = markRaw(ready.map)\r
    await ensureAnalysis()\r
    mapReady.value = true\r
    setStatus('地图就绪。建议先加载建筑样例，再「放置视域」')\r
  } catch (err) {\r
    console.error('[visualField]', err)\r
    setStatus(err?.message || '地图未就绪', 'error')\r
  }\r
})\r
\r
onBeforeUnmount(() => {\r
  cancelPlace()\r
  viewshedWatch?.remove?.()\r
  viewshedWatch = null\r
  if (analysisView) {\r
    try {\r
      analysisView.interactive = false\r
    } catch {\r
      /* ignore */\r
    }\r
  }\r
  if (view?.analyses && analysis) {\r
    try {\r
      view.analyses.remove(analysis)\r
    } catch {\r
      /* ignore */\r
    }\r
  }\r
  analysis = null\r
  analysisView = null\r
  removeSampleLayers()\r
  removeAnalysesByKeyword(view, ['Viewshed'])\r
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
  gap: 4px;\r
  margin-bottom: 8px;\r
  font-size: 12px;\r
  font-weight: 600;\r
  color: var(--color-text, #303133);\r
\r
  input[type='range'] {\r
    width: 100%;\r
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
.theme-btn--full {\r
  width: 100%;\r
  flex: none;\r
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
`,re={class:"field"},ae=["disabled"],se={class:"field"},te=["disabled"],le={class:"field"},ie=["disabled"],oe={class:"check"},ce=["checked","disabled"],de={class:"actions actions--stack"},ue={class:"actions__row"},pe=["disabled"],me=["disabled"],fe=["disabled"],B="widget-visualField-",ve="https://tiles.arcgis.com/tiles/z2tnIkrLQ2BRzr6P/arcgis/rest/services/New_York_LoD2_3D_Buildings/SceneServer",ye=Object.assign({name:"visualField"},{__name:"index",setup(he){let s=null,o=null,r=null,u=null,l=null,p=null;const d=i(!1),f=i(!1),S=i(!1),v=i(85),y=i(52),h=i(400),b=i(!1),k=i(!1),A=i(""),M=i("info");function t(e,n="info"){A.value=e,M.value=n}function L(){var e,n,m;o!=null&&o.layers&&((m=(n=(e=o.layers.filter(c=>String(c.id||"").startsWith(B)))==null?void 0:e.toArray)==null?void 0:n.call(e))==null||m.forEach(c=>o.remove(c)))}function x(){var e;S.value=(((e=r==null?void 0:r.viewsheds)==null?void 0:e.length)||0)>0}function E(){var e;(e=r==null?void 0:r.viewsheds)!=null&&e.length&&r.viewsheds.forEach(n=>{n.horizontalFieldOfView=v.value,n.verticalFieldOfView=y.value,n.farDistance=h.value})}function _(){var e;try{(e=l==null?void 0:l.abort)==null||e.call(l)}catch{}l=null,f.value=!1,t(S.value?"已取消放置":"就绪。可点击「放置视域」")}async function D(){var n,m;if(r&&u)return;const[e]=await T(["esri/analysis/ViewshedAnalysis"]);r=w(new e),s.analyses.add(r),u=w(await s.whenAnalysisView(r)),u.interactive=!0,p=(m=(n=r.viewsheds).on)==null?void 0:m.call(n,"change",()=>{x(),E()}),x()}async function I(){if(!s){V.warning("地图尚未就绪");return}_(),f.value=!0,t("第一次点击设观察点，第二次点击设朝向；Esc 结束");try{await D(),l=new AbortController;const{signal:e}=l;await u.place({signal:e}),E(),x(),t("已放置视域。可拖动手柄编辑，或继续「放置视域」","ok"),V.success("视域已放置")}catch(e){(e==null?void 0:e.name)==="AbortError"||String((e==null?void 0:e.message)||"").includes("Abort")?t("放置已取消"):(console.error("[visualField]",e),t(`放置失败：${(e==null?void 0:e.message)||e}`,"error"),V.error("视域放置失败"))}finally{l&&(l=null),f.value=!1}}function U(){if(_(),r!=null&&r.viewsheds)if(typeof r.viewsheds.removeAll=="function")r.viewsheds.removeAll();else for(let e=r.viewsheds.length-1;e>=0;e--)r.viewsheds.removeAt(e);x(),t("已清除全部视域")}async function W(){if(!(!o||!s)){k.value=!0,t("正在加载建筑样例…"),L();try{const[e]=await T(["esri/layers/SceneLayer"]),n=w(new e({url:ve,id:`${B}buildings`,title:"视域样例建筑",popupEnabled:!1}));o.add(n),await s.when(),await n.when(),n.fullExtent&&await s.goTo(n.fullExtent).catch(()=>{}),b.value=!0,t("建筑样例已加载，可放置视域观察遮挡","ok")}catch(e){console.error("[visualField] sample",e),b.value=!1,t(`样例加载失败：${(e==null?void 0:e.message)||e}`,"error"),V.error("建筑样例加载失败")}finally{k.value=!1}}}function H(){L(),b.value=!1,t("已清除建筑样例")}function O(e){e.target.checked?W():H()}return $([v,y,h],()=>{E()}),N(async()=>{try{const e=await Z();s=w(e.view),o=w(e.map),await D(),d.value=!0,t("地图就绪。建议先加载建筑样例，再「放置视域」")}catch(e){console.error("[visualField]",e),t((e==null?void 0:e.message)||"地图未就绪","error")}}),j(()=>{var e;if(_(),(e=p==null?void 0:p.remove)==null||e.call(p),p=null,u)try{u.interactive=!1}catch{}if(s!=null&&s.analyses&&r)try{s.analyses.remove(r)}catch{}r=null,u=null,L(),ee(s,["Viewshed"]),s=null,o=null}),(e,n)=>{const m=Q("WidgetShell");return C(),X(m,{title:"视域分析",position:"left-top","max-width":400,source:K(ne)},{footer:z(()=>[a("div",de,[a("div",ue,[a("button",{type:"button",class:"theme-btn theme-btn--ghost",disabled:!d.value||!S.value,onClick:U}," 清除视域 ",8,pe),a("button",{type:"button",class:"theme-btn theme-btn--primary",disabled:!d.value||f.value,onClick:I},g(f.value?"放置中…":"放置视域"),9,me)]),a("button",{type:"button",class:"theme-btn theme-btn--ghost theme-btn--full",disabled:!d.value||!f.value,onClick:_}," 取消放置 ",8,fe)])]),default:z(()=>[n[4]||(n[4]=a("p",{class:"hint"},[F(" 使用原生 "),a("code",null,"ViewshedAnalysis"),F("（API 4.30+，当前 "),a("strong",null,"4.34"),F("）计算真实遮挡可见性。点击「放置视域」后：第一次点击设观察点，第二次设朝向；可拖动手柄继续编辑。 ")],-1)),a("label",re,[a("span",null,"水平视场角（°）："+g(v.value),1),R(a("input",{"onUpdate:modelValue":n[0]||(n[0]=c=>v.value=c),type:"range",min:"10",max:"120",step:"5",disabled:!d.value},null,8,ae),[[P,v.value,void 0,{number:!0}]])]),a("label",se,[a("span",null,"垂直视场角（°）："+g(y.value),1),R(a("input",{"onUpdate:modelValue":n[1]||(n[1]=c=>y.value=c),type:"range",min:"10",max:"90",step:"5",disabled:!d.value},null,8,te),[[P,y.value,void 0,{number:!0}]])]),a("label",le,[a("span",null,"视距（米）："+g(h.value),1),R(a("input",{"onUpdate:modelValue":n[2]||(n[2]=c=>h.value=c),type:"range",min:"50",max:"2000",step:"50",disabled:!d.value},null,8,ie),[[P,h.value,void 0,{number:!0}]])]),a("label",oe,[a("input",{type:"checkbox",checked:b.value,disabled:!d.value||k.value,onChange:O},null,40,ce),n[3]||(n[3]=a("span",null,"加载建筑样例（便于观察遮挡）",-1))]),A.value?(C(),q("p",{key:0,class:G(["status",M.value])},g(A.value),3)):J("",!0)]),_:1},8,["source"])}}}),xe=Y(ye,[["__scopeId","data-v-b8f7ce38"]]);export{xe as default};
