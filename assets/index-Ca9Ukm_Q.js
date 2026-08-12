import{_ as D,o as z,m as p,a as F,c as W,w as E,u as U,r as f,b as Y,d as R,e as i,f as x,g as $,n as H,t as L,i as N,E as k,l as B}from"./index-BkBnj0TF.js";import{w as X}from"./waitForMapView-tLU6yz8E.js";import{r as K}from"./destroyEsriWidget-CqISPuEC.js";const j=`<!--\r
 * @Author: luobr\r
 * @Date: 2022-04-12 23:07:29\r
 * @LastEditors: luobr\r
 * @LastEditTime: 2026-08-10 20:45:00\r
 * @Description: 视线分析 — LineOfSightAnalysis（替代已弃用的 LineOfSight widget）\r
-->\r
<template>\r
  <WidgetShell title="视线分析" position="left-top" :max-width="380" :source="source">\r
    <p class="hint">\r
      使用 <code>LineOfSightAnalysis</code>（API 4.23+，4.33 起\r
      <code>place()</code>）判断观察点到目标点是否被遮挡。先点观察点，再点目标；右键移除目标；Esc\r
      结束放置。\r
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
          :disabled="!mapReady || (!hasAnalysis && !placing)"\r
          @click="stopAnalysis"\r
        >\r
          {{ placing ? '取消放置' : '关闭分析' }}\r
        </button>\r
        <button\r
          type="button"\r
          class="theme-btn theme-btn--primary"\r
          :disabled="!mapReady || placing"\r
          @click="startAnalysis"\r
        >\r
          {{ placing ? '放置中…' : hasAnalysis ? '继续添加目标' : '启动视线分析' }}\r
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
import { removeAnalysesByKeyword } from '@/sdk/destroyEsriWidget.js'\r
import source from './index.vue?raw'\r
\r
const LAYER_ID_PREFIX = 'widget-lineOfSight-'\r
const SAMPLE_URL =\r
  'https://tiles.arcgis.com/tiles/z2tnIkrLQ2BRzr6P/arcgis/rest/services/New_York_LoD2_3D_Buildings/SceneServer'\r
\r
let view = null\r
let map = null\r
let activeAnalysis = null\r
let analysisView = null\r
let abortController = null\r
\r
const mapReady = ref(false)\r
const placing = ref(false)\r
const hasAnalysis = ref(false)\r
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
  const observer = activeAnalysis?.observer?.position\r
  const targets = activeAnalysis?.targets\r
  const targetCount = targets?.length ?? 0\r
  hasAnalysis.value = Boolean(observer) || targetCount > 0\r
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
async function ensureAnalysis() {\r
  if (activeAnalysis && analysisView) return\r
  const [LineOfSightAnalysis] = await loadModules(['esri/analysis/LineOfSightAnalysis'])\r
  activeAnalysis = markRaw(new LineOfSightAnalysis())\r
  view.analyses.add(activeAnalysis)\r
  analysisView = markRaw(await view.whenAnalysisView(activeAnalysis))\r
  analysisView.interactive = true\r
  syncHasAnalysis()\r
}\r
\r
async function startAnalysis() {\r
  if (!view) {\r
    ElMessage.warning('地图尚未就绪')\r
    return\r
  }\r
  cancelPlace()\r
  placing.value = true\r
  setStatus('先点击设置观察点，再点击添加目标；Esc 结束放置')\r
  try {\r
    await ensureAnalysis()\r
    abortController = new AbortController()\r
    await analysisView.place({ signal: abortController.signal })\r
    syncHasAnalysis()\r
    setStatus('视线已设置。可拖动手柄调整，或继续添加目标；右键可移除目标', 'ok')\r
  } catch (err) {\r
    if (err?.name === 'AbortError' || String(err?.message || '').includes('Abort')) {\r
      syncHasAnalysis()\r
      setStatus(hasAnalysis.value ? '放置已取消' : '已取消视线分析')\r
      if (!hasAnalysis.value) removeActiveAnalysis()\r
    } else {\r
      console.error('[lineOfSight]', err)\r
      setStatus(\`启动失败：\${err?.message || err}\`, 'error')\r
      ElMessage.error('视线分析启动失败')\r
      if (!hasAnalysis.value) removeActiveAnalysis()\r
    }\r
  } finally {\r
    abortController = null\r
    placing.value = false\r
  }\r
}\r
\r
function stopAnalysis() {\r
  if (placing.value) {\r
    cancelPlace()\r
    setStatus('已取消放置')\r
    return\r
  }\r
  removeActiveAnalysis()\r
  setStatus('已关闭视线分析')\r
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
  removeActiveAnalysis()\r
  removeByPrefix()\r
  removeAnalysesByKeyword(view, ['LineOfSight'])\r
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
`,Q={class:"check"},q=["checked","disabled"],G={class:"actions"},J=["disabled"],Z=["disabled"],P="widget-lineOfSight-",nn="https://tiles.arcgis.com/tiles/z2tnIkrLQ2BRzr6P/arcgis/rest/services/New_York_LoD2_3D_Buildings/SceneServer",rn={__name:"index",setup(en){let e=null,s=null,a=null,c=null,l=null;const m=f(!1),o=f(!1),u=f(!1),v=f(!1),w=f(!1),A=f(""),_=f("info");function t(n,r="info"){A.value=n,_.value=r}function g(){var r,y;if(!(s!=null&&s.layers))return;(((y=(r=s.layers.filter(d=>String(d.id||"").startsWith(P)))==null?void 0:r.toArray)==null?void 0:y.call(r))||[]).forEach(d=>s.remove(d))}function b(){var n;try{(n=l==null?void 0:l.abort)==null||n.call(l)}catch{}l=null,o.value=!1}function S(){var d;const n=(d=a==null?void 0:a.observer)==null?void 0:d.position,r=a==null?void 0:a.targets,y=(r==null?void 0:r.length)??0;u.value=!!n||y>0}function h(){if(b(),c)try{c.interactive=!1}catch{}if(e!=null&&e.analyses&&a)try{e.analyses.remove(a)}catch{}a=null,c=null,u.value=!1}async function M(){if(a&&c)return;const[n]=await B(["esri/analysis/LineOfSightAnalysis"]);a=p(new n),e.analyses.add(a),c=p(await e.whenAnalysisView(a)),c.interactive=!0,S()}async function O(){if(!e){k.warning("地图尚未就绪");return}b(),o.value=!0,t("先点击设置观察点，再点击添加目标；Esc 结束放置");try{await M(),l=new AbortController,await c.place({signal:l.signal}),S(),t("视线已设置。可拖动手柄调整，或继续添加目标；右键可移除目标","ok")}catch(n){(n==null?void 0:n.name)==="AbortError"||String((n==null?void 0:n.message)||"").includes("Abort")?(S(),t(u.value?"放置已取消":"已取消视线分析"),u.value||h()):(console.error("[lineOfSight]",n),t(`启动失败：${(n==null?void 0:n.message)||n}`,"error"),k.error("视线分析启动失败"),u.value||h())}finally{l=null,o.value=!1}}function C(){if(o.value){b(),t("已取消放置");return}h(),t("已关闭视线分析")}async function V(){if(!(!s||!e)){w.value=!0,t("正在加载建筑样例…"),g();try{const[n]=await B(["esri/layers/SceneLayer"]),r=p(new n({url:nn,id:`${P}buildings`,title:"视线分析样例建筑",popupEnabled:!1}));s.add(r),await e.when(),await r.when(),r.fullExtent&&await e.goTo(r.fullExtent).catch(()=>{}),v.value=!0,t("建筑样例已加载，可启动视线分析","ok")}catch(n){console.error("[lineOfSight] sample",n),g(),v.value=!1,t(`样例加载失败：${(n==null?void 0:n.message)||n}`,"error"),k.error("建筑样例加载失败")}finally{w.value=!1}}}function I(){g(),v.value=!1,t("已清除建筑样例")}function T(n){n.target.checked?V():I()}return z(async()=>{try{const n=await X();e=p(n.view),s=p(n.map),m.value=!0,t("地图就绪。建议先加载建筑样例，再启动分析")}catch(n){console.error("[lineOfSight]",n),t((n==null?void 0:n.message)||"地图未就绪","error")}}),F(()=>{h(),g(),K(e,["LineOfSight"]),e=null,s=null}),(n,r)=>{const y=Y("WidgetShell");return R(),W(y,{title:"视线分析",position:"left-top","max-width":380,source:U(j)},{footer:E(()=>[i("div",G,[i("button",{type:"button",class:"theme-btn theme-btn--ghost",disabled:!m.value||!u.value&&!o.value,onClick:C},L(o.value?"取消放置":"关闭分析"),9,J),i("button",{type:"button",class:"theme-btn theme-btn--primary",disabled:!m.value||o.value,onClick:O},L(o.value?"放置中…":u.value?"继续添加目标":"启动视线分析"),9,Z)])]),default:E(()=>[r[1]||(r[1]=i("p",{class:"hint"},[x(" 使用 "),i("code",null,"LineOfSightAnalysis"),x("（API 4.23+，4.33 起 "),i("code",null,"place()"),x("）判断观察点到目标点是否被遮挡。先点观察点，再点目标；右键移除目标；Esc 结束放置。 ")],-1)),i("label",Q,[i("input",{type:"checkbox",checked:v.value,disabled:!m.value||w.value,onChange:T},null,40,q),r[0]||(r[0]=i("span",null,"加载建筑样例（便于观察遮挡）",-1))]),A.value?(R(),$("p",{key:0,class:H(["status",_.value])},L(A.value),3)):N("",!0)]),_:1},8,["source"])}}},ln=D(rn,[["__scopeId","data-v-f940c711"]]);export{ln as default};
