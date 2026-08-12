import{_ as er,o as tr,m as k,a as ar,c as sr,w as z,u as lr,r as i,l as U,b as or,d as T,e,f as S,n as D,g as M,j as ir,v as ur,i as B,t as c,k as H,E as L}from"./index-BkBnj0TF.js";import{w as cr}from"./waitForMapView-tLU6yz8E.js";import{r as dr}from"./destroyEsriWidget-CqISPuEC.js";const pr=`<!--\r
 * @Author: luobr\r
 * @Date: 2026-08-11\r
 * @Description: 填挖方 — VolumeMeasurementAnalysis（cut-fill / stockpile，API 4.34+）\r
-->\r
<template>\r
  <WidgetShell title="填挖方" position="left-top" :max-width="420" :source="source">\r
    <p class="hint">\r
      使用 ArcGIS <code>VolumeMeasurementAnalysis</code>（API <strong>4.34</strong>）在地面上量测开挖 / 填方体积。需有效\r
      <code>Map.ground</code> 高程；国内若 Terrain3D 失败，结果可能无法计算。\r
    </p>\r
\r
    <div class="field">\r
      <span>量测类型</span>\r
      <div class="seg" role="group" aria-label="量测类型">\r
        <button\r
          type="button"\r
          class="seg-btn"\r
          :class="{ active: measureType === 'cut-fill' }"\r
          :disabled="!mapReady || placing"\r
          @click="setMeasureType('cut-fill')"\r
        >\r
          填挖方\r
        </button>\r
        <button\r
          type="button"\r
          class="seg-btn"\r
          :class="{ active: measureType === 'stockpile' }"\r
          :disabled="!mapReady || placing"\r
          @click="setMeasureType('stockpile')"\r
        >\r
          堆料\r
        </button>\r
      </div>\r
    </div>\r
\r
    <label v-if="measureType === 'cut-fill'" class="field">\r
      <span>目标高程（米，可空=取范围中位）</span>\r
      <input\r
        v-model="targetElevationInput"\r
        type="number"\r
        step="1"\r
        placeholder="例如 120"\r
        :disabled="!mapReady || placing"\r
        @change="applyTargetElevation"\r
      />\r
    </label>\r
\r
    <div class="result" v-if="hasResult">\r
      <div class="result__row">\r
        <span>开挖</span>\r
        <strong class="cut">{{ resultText.cut }}</strong>\r
      </div>\r
      <div class="result__row">\r
        <span>填方</span>\r
        <strong class="fill">{{ resultText.fill }}</strong>\r
      </div>\r
      <div class="result__row">\r
        <span>净方</span>\r
        <strong>{{ resultText.net }}</strong>\r
      </div>\r
      <div class="result__row">\r
        <span>合计</span>\r
        <strong>{{ resultText.total }}</strong>\r
      </div>\r
      <div class="result__row">\r
        <span>面积</span>\r
        <strong>{{ resultText.area }}</strong>\r
      </div>\r
    </div>\r
    <p v-else-if="resultError" class="status error">{{ resultError }}</p>\r
\r
    <p v-if="statusText" class="status" :class="statusType">{{ statusText }}</p>\r
\r
    <template #footer>\r
      <div class="actions actions--stack">\r
        <div class="actions__row">\r
          <button\r
            type="button"\r
            class="theme-btn theme-btn--ghost"\r
            :disabled="!mapReady || (!hasAnalysis && !placing)"\r
            @click="stopAnalysis"\r
          >\r
            {{ placing ? '取消绘制' : '清除分析' }}\r
          </button>\r
          <button\r
            type="button"\r
            class="theme-btn theme-btn--primary"\r
            :disabled="!mapReady || placing || !groundReady"\r
            @click="startPlace"\r
          >\r
            {{ placing ? '绘制中…' : hasAnalysis ? '重新绘制' : '绘制分析范围' }}\r
          </button>\r
        </div>\r
        <button\r
          type="button"\r
          class="theme-btn theme-btn--ghost theme-btn--full"\r
          :disabled="!mapReady"\r
          @click="flyToDemoArea"\r
        >\r
          飞到示例地形\r
        </button>\r
      </div>\r
    </template>\r
  </WidgetShell>\r
</template>\r
\r
<script setup>\r
import { ref, computed, onMounted, onBeforeUnmount, markRaw } from 'vue'\r
import { loadModules } from 'esri-loader'\r
import { ElMessage } from 'element-plus'\r
import { waitForMapView } from '@/sdk/waitForMapView.js'\r
import { removeAnalysesByKeyword } from '@/sdk/destroyEsriWidget.js'\r
import source from './index.vue?raw'\r
\r
defineOptions({ name: 'cutFill' })\r
\r
const ELEVATION_URL =\r
  'https://elevation3d.arcgis.com/arcgis/rest/services/WorldElevation3D/Terrain3D/ImageServer'\r
\r
let view = null\r
let map = null\r
let activeAnalysis = null\r
let analysisView = null\r
let abortController = null\r
let resultWatchHandle = null\r
let ElevationLayerCtor = null\r
\r
const mapReady = ref(false)\r
const groundReady = ref(false)\r
const placing = ref(false)\r
const hasAnalysis = ref(false)\r
const measureType = ref('cut-fill')\r
const targetElevationInput = ref('')\r
const statusText = ref('')\r
const statusType = ref('info')\r
const resultError = ref('')\r
const resultSnapshot = ref(null)\r
\r
const hasResult = computed(() => Boolean(resultSnapshot.value))\r
\r
const resultText = computed(() => {\r
  const r = resultSnapshot.value || {}\r
  return {\r
    cut: formatVolume(r.cut),\r
    fill: formatVolume(r.fill),\r
    net: formatVolume(r.net),\r
    total: formatVolume(r.total),\r
    area: formatArea(r.area),\r
  }\r
})\r
\r
function setStatus(text, type = 'info') {\r
  statusText.value = text\r
  statusType.value = type\r
}\r
\r
function measureValue(raw) {\r
  if (raw == null) return null\r
  if (typeof raw === 'number') return raw\r
  if (typeof raw.value === 'number') return raw.value\r
  return null\r
}\r
\r
function formatVolume(n) {\r
  if (!Number.isFinite(n)) return '—'\r
  if (Math.abs(n) >= 1e6) return \`\${(n / 1e6).toFixed(2)} 百万 m³\`\r
  if (Math.abs(n) >= 1000) return \`\${(n / 1000).toFixed(2)} 千 m³\`\r
  return \`\${n.toFixed(1)} m³\`\r
}\r
\r
function formatArea(n) {\r
  if (!Number.isFinite(n)) return '—'\r
  if (n >= 1e6) return \`\${(n / 1e6).toFixed(2)} km²\`\r
  return \`\${n.toFixed(1)} m²\`\r
}\r
\r
function clearResultWatch() {\r
  try {\r
    resultWatchHandle?.remove?.()\r
  } catch {\r
    /* ignore */\r
  }\r
  resultWatchHandle = null\r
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
  hasAnalysis.value = Boolean(activeAnalysis?.geometry)\r
}\r
\r
function readResult(result) {\r
  if (!result) {\r
    resultSnapshot.value = null\r
    return\r
  }\r
  resultSnapshot.value = {\r
    cut: measureValue(result.cutVolume),\r
    fill: measureValue(result.fillVolume),\r
    net: measureValue(result.netVolume),\r
    total: measureValue(result.totalVolume),\r
    area: measureValue(result.area),\r
  }\r
}\r
\r
function readError(error) {\r
  if (!error) {\r
    resultError.value = ''\r
    return\r
  }\r
  const msg = error.message || error.name || String(error)\r
  resultError.value = \`无法计算：\${msg}（请调整俯视距离，确保地面高程可用）\`\r
}\r
\r
async function watchResults() {\r
  clearResultWatch()\r
  if (!analysisView) return\r
  const [reactiveUtils] = await loadModules(['esri/core/reactiveUtils'])\r
  resultWatchHandle = reactiveUtils.watch(\r
    () => ({\r
      result: analysisView?.result,\r
      error: analysisView?.error,\r
    }),\r
    ({ result, error }) => {\r
      readResult(result)\r
      readError(error)\r
      if (result) setStatus('体积已更新', 'ok')\r
    },\r
    { initial: true }\r
  )\r
}\r
\r
function parseTargetElevation() {\r
  const raw = String(targetElevationInput.value ?? '').trim()\r
  if (!raw) return null\r
  const n = Number(raw)\r
  return Number.isFinite(n) ? n : null\r
}\r
\r
function applyAnalysisOptions() {\r
  if (!activeAnalysis) return\r
  activeAnalysis.measureType = measureType.value\r
  if (measureType.value === 'cut-fill') {\r
    const elev = parseTargetElevation()\r
    activeAnalysis.cutFillOptions = {\r
      targetElevation: elev,\r
    }\r
  }\r
}\r
\r
function setMeasureType(type) {\r
  measureType.value = type\r
  applyAnalysisOptions()\r
  setStatus(type === 'cut-fill' ? '模式：相对水平目标面的填挖方' : '模式：相对堆料表面的体积', 'ok')\r
}\r
\r
function applyTargetElevation() {\r
  applyAnalysisOptions()\r
  const elev = parseTargetElevation()\r
  setStatus(elev == null ? '目标高程：自动取范围中位' : \`目标高程：\${elev} m\`, 'ok')\r
}\r
\r
function removeActiveAnalysis() {\r
  cancelPlace()\r
  clearResultWatch()\r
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
  resultSnapshot.value = null\r
  resultError.value = ''\r
}\r
\r
async function ensureAnalysis() {\r
  if (activeAnalysis && analysisView) {\r
    applyAnalysisOptions()\r
    return\r
  }\r
  const [VolumeMeasurementAnalysis] = await loadModules([\r
    'esri/analysis/VolumeMeasurementAnalysis',\r
  ])\r
  activeAnalysis = markRaw(\r
    new VolumeMeasurementAnalysis({\r
      measureType: measureType.value,\r
      displayUnits: {\r
        volume: 'cubic-meters',\r
        elevation: 'meters',\r
      },\r
      inputUnits: {\r
        elevation: 'meters',\r
      },\r
    })\r
  )\r
  applyAnalysisOptions()\r
  view.analyses.add(activeAnalysis)\r
  analysisView = markRaw(await view.whenAnalysisView(activeAnalysis))\r
  analysisView.interactive = true\r
  await watchResults()\r
  syncHasAnalysis()\r
}\r
\r
async function startPlace() {\r
  if (!view) {\r
    ElMessage.warning('地图尚未就绪')\r
    return\r
  }\r
  if (!groundReady.value) {\r
    ElMessage.warning('地面高程尚未就绪，无法计算填挖方')\r
    return\r
  }\r
  cancelPlace()\r
  placing.value = true\r
  setStatus('在场景中点击绘制多边形，双击结束；Esc 取消')\r
  try {\r
    // 重新绘制时清掉旧几何\r
    if (activeAnalysis?.geometry) {\r
      removeActiveAnalysis()\r
    }\r
    await ensureAnalysis()\r
    abortController = new AbortController()\r
    await analysisView.place({ signal: abortController.signal })\r
    syncHasAnalysis()\r
    setStatus('范围已设置。可拖动手柄调整；填挖方可 Tab 输入目标高程', 'ok')\r
  } catch (err) {\r
    if (err?.name === 'AbortError' || String(err?.message || '').includes('Abort')) {\r
      syncHasAnalysis()\r
      setStatus(hasAnalysis.value ? '绘制已取消' : '已取消绘制')\r
      if (!hasAnalysis.value) removeActiveAnalysis()\r
    } else {\r
      console.error('[cutFill]', err)\r
      setStatus(\`启动失败：\${err?.message || err}\`, 'error')\r
      ElMessage.error('填挖方分析启动失败（请确认 API 为 4.34+）')\r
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
    setStatus('已取消绘制')\r
    return\r
  }\r
  removeActiveAnalysis()\r
  setStatus('已清除填挖方分析')\r
}\r
\r
async function ensureGroundElevation() {\r
  if (!map?.ground) return false\r
  const layers = map.ground.layers\r
  const existing =\r
    typeof layers?.toArray === 'function'\r
      ? layers.toArray()\r
      : layers\r
        ? [...layers]\r
        : []\r
  if (existing.length > 0) {\r
    groundReady.value = true\r
    return true\r
  }\r
  if (!ElevationLayerCtor) {\r
    ;[ElevationLayerCtor] = await loadModules(['esri/layers/ElevationLayer'])\r
  }\r
  const elev = markRaw(\r
    new ElevationLayerCtor({\r
      url: ELEVATION_URL,\r
      title: 'Terrain3D',\r
      id: 'widget-cutFill-elevation',\r
    })\r
  )\r
  try {\r
    await elev.load()\r
    map.ground.layers.removeAll()\r
    map.ground.layers.add(elev)\r
    groundReady.value = true\r
    return true\r
  } catch (err) {\r
    console.warn('[cutFill] elevation', err)\r
    groundReady.value = false\r
    return false\r
  }\r
}\r
\r
async function flyToDemoArea() {\r
  if (!view) return\r
  setStatus('正在飞到示例起伏地形…')\r
  try {\r
    await view.goTo(\r
      {\r
        position: {\r
          longitude: 113.28,\r
          latitude: 35.21,\r
          z: 1800,\r
        },\r
        heading: 210,\r
        tilt: 55,\r
      },\r
      { duration: 1200 }\r
    )\r
    setStatus('已到达示例区域。请俯视合适距离后绘制多边形', 'ok')\r
  } catch (err) {\r
    if (err?.name !== 'AbortError') {\r
      setStatus(\`飞行失败：\${err?.message || err}\`, 'error')\r
    }\r
  }\r
}\r
\r
onMounted(async () => {\r
  try {\r
    const ready = await waitForMapView()\r
    view = markRaw(ready.view)\r
    map = markRaw(ready.map)\r
    mapReady.value = true\r
    const ok = await ensureGroundElevation()\r
    if (ok) {\r
      setStatus('地图与地面高程就绪。可绘制分析范围，或先飞到示例地形')\r
    } else {\r
      setStatus('地面高程加载失败，填挖方可能无法计算（国内常见）', 'error')\r
    }\r
  } catch (err) {\r
    console.error('[cutFill]', err)\r
    setStatus(err?.message || '地图未就绪', 'error')\r
  }\r
})\r
\r
onBeforeUnmount(() => {\r
  removeActiveAnalysis()\r
  removeAnalysesByKeyword(view, ['VolumeMeasurement'])\r
  view = null\r
  map = null\r
  ElevationLayerCtor = null\r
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
  margin-bottom: 10px;\r
  font-size: 12px;\r
  color: var(--color-text, #303133);\r
\r
  input[type='number'] {\r
    height: 32px;\r
    padding: 0 10px;\r
    border-radius: 8px;\r
    border: 1px solid var(--border-color, #d0d7de);\r
    background: color-mix(in srgb, var(--bg-panel, #fff) 92%, transparent);\r
    color: inherit;\r
  }\r
}\r
\r
.seg {\r
  display: flex;\r
  padding: 3px;\r
  border-radius: 999px;\r
  border: 1px solid var(--border-color, #d0d7de);\r
  background: color-mix(in srgb, var(--bg-panel, #fff) 88%, transparent);\r
}\r
\r
.seg-btn {\r
  flex: 1;\r
  height: 28px;\r
  border: none;\r
  border-radius: 999px;\r
  background: transparent;\r
  color: var(--color-text-secondary, #656d76);\r
  font-size: 12px;\r
  font-weight: 600;\r
  cursor: pointer;\r
\r
  &.active {\r
    color: #fff;\r
    background: var(--color-accent-strong, #409eff);\r
  }\r
\r
  &:disabled {\r
    opacity: 0.45;\r
    cursor: not-allowed;\r
  }\r
}\r
\r
.result {\r
  display: flex;\r
  flex-direction: column;\r
  gap: 6px;\r
  margin: 4px 0 10px;\r
  padding: 10px 12px;\r
  border-radius: 10px;\r
  border: 1px solid var(--border-color, #d0d7de);\r
  background: color-mix(in srgb, var(--bg-panel, #fff) 90%, transparent);\r
}\r
\r
.result__row {\r
  display: flex;\r
  align-items: center;\r
  justify-content: space-between;\r
  gap: 12px;\r
  font-size: 12px;\r
  color: var(--color-text-secondary, #656d76);\r
\r
  strong {\r
    font-size: 13px;\r
    color: var(--color-text, #303133);\r
  }\r
\r
  .cut {\r
    color: #cf222e;\r
  }\r
\r
  .fill {\r
    color: #1a7f37;\r
  }\r
}\r
\r
.status {\r
  margin: 8px 0 0;\r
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
\r
  &--stack {\r
    flex-direction: column;\r
  }\r
}\r
\r
.actions__row {\r
  display: flex;\r
  gap: 10px;\r
  width: 100%;\r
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
`,fr={class:"field"},vr={class:"seg",role:"group","aria-label":"量测类型"},mr=["disabled"],yr=["disabled"],gr={key:0,class:"field"},br=["disabled"],wr={key:1,class:"result"},hr={class:"result__row"},xr={class:"cut"},Ar={class:"result__row"},_r={class:"fill"},kr={class:"result__row"},Tr={class:"result__row"},Er={class:"result__row"},Vr={key:2,class:"status error"},Rr={class:"actions actions--stack"},Sr={class:"actions__row"},Mr=["disabled"],Fr=["disabled"],Cr=["disabled"],$r="https://elevation3d.arcgis.com/arcgis/rest/services/WorldElevation3D/Terrain3D/ImageServer",Ir=Object.assign({name:"cutFill"},{__name:"index",setup(Ur){let l=null,d=null,t=null,s=null,u=null,p=null,E=null;const f=i(!1),g=i(!1),o=i(!1),v=i(!1),m=i("cut-fill"),F=i(""),C=i(""),N=i("info"),b=i(""),w=i(null),j=H(()=>!!w.value),h=H(()=>{const r=w.value||{};return{cut:V(r.cut),fill:V(r.fill),net:V(r.net),total:V(r.total),area:G(r.area)}});function a(r,n="info"){C.value=r,N.value=n}function x(r){return r==null?null:typeof r=="number"?r:typeof r.value=="number"?r.value:null}function V(r){return Number.isFinite(r)?Math.abs(r)>=1e6?`${(r/1e6).toFixed(2)} 百万 m³`:Math.abs(r)>=1e3?`${(r/1e3).toFixed(2)} 千 m³`:`${r.toFixed(1)} m³`:"—"}function G(r){return Number.isFinite(r)?r>=1e6?`${(r/1e6).toFixed(2)} km²`:`${r.toFixed(1)} m²`:"—"}function O(){var r;try{(r=p==null?void 0:p.remove)==null||r.call(p)}catch{}p=null}function $(){var r;try{(r=u==null?void 0:u.abort)==null||r.call(u)}catch{}u=null,o.value=!1}function I(){v.value=!!(t!=null&&t.geometry)}function K(r){if(!r){w.value=null;return}w.value={cut:x(r.cutVolume),fill:x(r.fillVolume),net:x(r.netVolume),total:x(r.totalVolume),area:x(r.area)}}function q(r){if(!r){b.value="";return}const n=r.message||r.name||String(r);b.value=`无法计算：${n}（请调整俯视距离，确保地面高程可用）`}async function J(){if(O(),!s)return;const[r]=await U(["esri/core/reactiveUtils"]);p=r.watch(()=>({result:s==null?void 0:s.result,error:s==null?void 0:s.error}),({result:n,error:y})=>{K(n),q(y),n&&a("体积已更新","ok")},{initial:!0})}function P(){const r=String(F.value??"").trim();if(!r)return null;const n=Number(r);return Number.isFinite(n)?n:null}function R(){if(t&&(t.measureType=m.value,m.value==="cut-fill")){const r=P();t.cutFillOptions={targetElevation:r}}}function W(r){m.value=r,R(),a(r==="cut-fill"?"模式：相对水平目标面的填挖方":"模式：相对堆料表面的体积","ok")}function Q(){R();const r=P();a(r==null?"目标高程：自动取范围中位":`目标高程：${r} m`,"ok")}function A(){if($(),O(),s)try{s.interactive=!1}catch{}if(l!=null&&l.analyses&&t)try{l.analyses.remove(t)}catch{}t=null,s=null,v.value=!1,w.value=null,b.value=""}async function X(){if(t&&s){R();return}const[r]=await U(["esri/analysis/VolumeMeasurementAnalysis"]);t=k(new r({measureType:m.value,displayUnits:{volume:"cubic-meters",elevation:"meters"},inputUnits:{elevation:"meters"}})),R(),l.analyses.add(t),s=k(await l.whenAnalysisView(t)),s.interactive=!0,await J(),I()}async function Y(){if(!l){L.warning("地图尚未就绪");return}if(!g.value){L.warning("地面高程尚未就绪，无法计算填挖方");return}$(),o.value=!0,a("在场景中点击绘制多边形，双击结束；Esc 取消");try{t!=null&&t.geometry&&A(),await X(),u=new AbortController,await s.place({signal:u.signal}),I(),a("范围已设置。可拖动手柄调整；填挖方可 Tab 输入目标高程","ok")}catch(r){(r==null?void 0:r.name)==="AbortError"||String((r==null?void 0:r.message)||"").includes("Abort")?(I(),a(v.value?"绘制已取消":"已取消绘制"),v.value||A()):(console.error("[cutFill]",r),a(`启动失败：${(r==null?void 0:r.message)||r}`,"error"),L.error("填挖方分析启动失败（请确认 API 为 4.34+）"),v.value||A())}finally{u=null,o.value=!1}}function Z(){if(o.value){$(),a("已取消绘制");return}A(),a("已清除填挖方分析")}async function rr(){if(!(d!=null&&d.ground))return!1;const r=d.ground.layers;if((typeof(r==null?void 0:r.toArray)=="function"?r.toArray():r?[...r]:[]).length>0)return g.value=!0,!0;E||([E]=await U(["esri/layers/ElevationLayer"]));const y=k(new E({url:$r,title:"Terrain3D",id:"widget-cutFill-elevation"}));try{return await y.load(),d.ground.layers.removeAll(),d.ground.layers.add(y),g.value=!0,!0}catch(_){return console.warn("[cutFill] elevation",_),g.value=!1,!1}}async function nr(){if(l){a("正在飞到示例起伏地形…");try{await l.goTo({position:{longitude:113.28,latitude:35.21,z:1800},heading:210,tilt:55},{duration:1200}),a("已到达示例区域。请俯视合适距离后绘制多边形","ok")}catch(r){(r==null?void 0:r.name)!=="AbortError"&&a(`飞行失败：${(r==null?void 0:r.message)||r}`,"error")}}}return tr(async()=>{try{const r=await cr();l=k(r.view),d=k(r.map),f.value=!0,await rr()?a("地图与地面高程就绪。可绘制分析范围，或先飞到示例地形"):a("地面高程加载失败，填挖方可能无法计算（国内常见）","error")}catch(r){console.error("[cutFill]",r),a((r==null?void 0:r.message)||"地图未就绪","error")}}),ar(()=>{A(),dr(l,["VolumeMeasurement"]),l=null,d=null,E=null}),(r,n)=>{const y=or("WidgetShell");return T(),sr(y,{title:"填挖方",position:"left-top","max-width":420,source:lr(pr)},{footer:z(()=>[e("div",Rr,[e("div",Sr,[e("button",{type:"button",class:"theme-btn theme-btn--ghost",disabled:!f.value||!v.value&&!o.value,onClick:Z},c(o.value?"取消绘制":"清除分析"),9,Mr),e("button",{type:"button",class:"theme-btn theme-btn--primary",disabled:!f.value||o.value||!g.value,onClick:Y},c(o.value?"绘制中…":v.value?"重新绘制":"绘制分析范围"),9,Fr)]),e("button",{type:"button",class:"theme-btn theme-btn--ghost theme-btn--full",disabled:!f.value,onClick:nr}," 飞到示例地形 ",8,Cr)])]),default:z(()=>[n[10]||(n[10]=e("p",{class:"hint"},[S(" 使用 ArcGIS "),e("code",null,"VolumeMeasurementAnalysis"),S("（API "),e("strong",null,"4.34"),S("）在地面上量测开挖 / 填方体积。需有效 "),e("code",null,"Map.ground"),S(" 高程；国内若 Terrain3D 失败，结果可能无法计算。 ")],-1)),e("div",fr,[n[3]||(n[3]=e("span",null,"量测类型",-1)),e("div",vr,[e("button",{type:"button",class:D(["seg-btn",{active:m.value==="cut-fill"}]),disabled:!f.value||o.value,onClick:n[0]||(n[0]=_=>W("cut-fill"))}," 填挖方 ",10,mr),e("button",{type:"button",class:D(["seg-btn",{active:m.value==="stockpile"}]),disabled:!f.value||o.value,onClick:n[1]||(n[1]=_=>W("stockpile"))}," 堆料 ",10,yr)])]),m.value==="cut-fill"?(T(),M("label",gr,[n[4]||(n[4]=e("span",null,"目标高程（米，可空=取范围中位）",-1)),ir(e("input",{"onUpdate:modelValue":n[2]||(n[2]=_=>F.value=_),type:"number",step:"1",placeholder:"例如 120",disabled:!f.value||o.value,onChange:Q},null,40,br),[[ur,F.value]])])):B("",!0),j.value?(T(),M("div",wr,[e("div",hr,[n[5]||(n[5]=e("span",null,"开挖",-1)),e("strong",xr,c(h.value.cut),1)]),e("div",Ar,[n[6]||(n[6]=e("span",null,"填方",-1)),e("strong",_r,c(h.value.fill),1)]),e("div",kr,[n[7]||(n[7]=e("span",null,"净方",-1)),e("strong",null,c(h.value.net),1)]),e("div",Tr,[n[8]||(n[8]=e("span",null,"合计",-1)),e("strong",null,c(h.value.total),1)]),e("div",Er,[n[9]||(n[9]=e("span",null,"面积",-1)),e("strong",null,c(h.value.area),1)])])):b.value?(T(),M("p",Vr,c(b.value),1)):B("",!0),C.value?(T(),M("p",{key:3,class:D(["status",N.value])},c(C.value),3)):B("",!0)]),_:1},8,["source"])}}}),Nr=er(Ir,[["__scopeId","data-v-6c6e8048"]]);export{Nr as default};
