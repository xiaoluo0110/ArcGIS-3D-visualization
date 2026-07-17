import{_ as j,o as G,m as y,a as K,c as H,w as I,u as q,r as v,b as J,d as w,e as l,f as F,n as V,g as _,F as Q,h as Z,t as A,i as W,l as S,E as $}from"./index-KPTzmcoZ.js";import{w as rr}from"./waitForMapView-tLU6yz8E.js";import{r as er}from"./destroyEsriWidget-CqISPuEC.js";const nr=`<!--
 * @Author: luobr
 * @Date: 2022-04-12 23:05:54
 * @LastEditors: luobr
 * @LastEditTime: 2026-07-16 21:20:00
 * @Description: 3D 量测 — DirectLineMeasurementAnalysis / AreaMeasurementAnalysis
-->
<template>\r
  <WidgetShell title="3D 量测" position="left-top" :max-width="380" :source="source">\r
    <p class="hint">\r
      使用 <code>DirectLineMeasurementAnalysis</code> /\r
      <code>AreaMeasurementAnalysis</code>（API 4.23+，替代已弃用的 Measurement widget）。测距：两点；面积：绘制多边形后双击结束。\r
    </p>\r
\r
    <div class="tool-row">\r
      <button\r
        type="button"\r
        class="tool-btn"\r
        :class="{ active: activeTool === 'distance' }"\r
        :disabled="!mapReady || placing"\r
        @click="startDistance"\r
      >\r
        测距\r
      </button>\r
      <button\r
        type="button"\r
        class="tool-btn"\r
        :class="{ active: activeTool === 'area' }"\r
        :disabled="!mapReady || placing"\r
        @click="startArea"\r
      >\r
        面积|周长\r
      </button>\r
    </div>\r
\r
    <div v-if="resultLines.length" class="result-box">\r
      <div v-for="line in resultLines" :key="line.label" class="result-row">\r
        <span>{{ line.label }}</span>\r
        <strong>{{ line.value }}</strong>\r
      </div>\r
    </div>\r
\r
    <label class="check">\r
      <input\r
        type="checkbox"\r
        :checked="osgbLoaded"\r
        :disabled="!mapReady || osgbLoading"\r
        @change="onOsgbCheck"\r
      />\r
      <span>加载倾斜摄影样例（可选）</span>\r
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
          @click="closeMeasure"\r
        >\r
          {{ placing ? '取消放置' : '关闭量测' }}\r
        </button>\r
        <button\r
          type="button"\r
          class="theme-btn theme-btn--primary"\r
          :disabled="!mapReady || placing"\r
          @click="activeTool === 'area' ? startArea() : startDistance()"\r
        >\r
          {{ placing ? '量测中…' : '重新量测' }}\r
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
const LAYER_ID_PREFIX = 'widget-3dMeasure-'\r
const OSGB_URL =\r
  'https://tiles.arcgis.com/tiles/cFEFS0EWrhfDeVw9/arcgis/rest/services/Buildings_Frankfurt_2021/SceneServer'\r
\r
let view = null\r
let map = null\r
let activeAnalysis = null\r
let analysisView = null\r
let abortController = null\r
let resultHandle = null\r
\r
const mapReady = ref(false)\r
const placing = ref(false)\r
const hasAnalysis = ref(false)\r
const activeTool = ref('distance')\r
const osgbLoaded = ref(false)\r
const osgbLoading = ref(false)\r
const statusText = ref('')\r
const statusType = ref('info')\r
const resultLines = ref([])\r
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
function formatLength(measure) {\r
  if (!measure) return '--'\r
  const value = measure.value ?? measure\r
  const unit = measure.unit || ''\r
  if (!Number.isFinite(value)) return '--'\r
  if (value >= 1000 && (!unit || unit === 'meters' || unit === 'metric')) {\r
    return \`\${(value / 1000).toFixed(2)} km\`\r
  }\r
  const unitLabel =\r
    unit === 'meters' || unit === 'metric' || !unit\r
      ? 'm'\r
      : unit === 'kilometers'\r
        ? 'km'\r
        : unit\r
  return \`\${value.toFixed(2)} \${unitLabel}\`\r
}\r
\r
function formatArea(measure) {\r
  if (!measure) return '--'\r
  const value = measure.value ?? measure\r
  const unit = measure.unit || ''\r
  if (!Number.isFinite(value)) return '--'\r
  if (value >= 1e6 && (!unit || unit.includes('meter'))) {\r
    return \`\${(value / 1e6).toFixed(3)} km²\`\r
  }\r
  if (!unit || unit.includes('meter')) {\r
    return \`\${value.toFixed(1)} m²\`\r
  }\r
  return \`\${value.toFixed(2)} \${unit}\`\r
}\r
\r
function clearResultWatch() {\r
  resultHandle?.remove?.()\r
  resultHandle = null\r
}\r
\r
function removeActiveAnalysis() {\r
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
  resultLines.value = []\r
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
function watchResults(kind) {\r
  clearResultWatch()\r
  if (!analysisView) return\r
\r
  const update = () => {\r
    const result = analysisView.result\r
    if (!result) {\r
      resultLines.value = []\r
      return\r
    }\r
    if (kind === 'distance') {\r
      resultLines.value = [\r
        { label: '直线距离', value: formatLength(result.directDistance) },\r
        { label: '水平距离', value: formatLength(result.horizontalDistance) },\r
        { label: '垂直距离', value: formatLength(result.verticalDistance) },\r
      ]\r
    } else {\r
      resultLines.value = [\r
        { label: '面积', value: formatArea(result.area) },\r
        { label: '周长', value: formatLength(result.perimeter) },\r
      ]\r
    }\r
  }\r
\r
  update()\r
  // reactiveUtils 在部分加载方式下可用；退化为轮询一次结果\r
  loadModules(['esri/core/reactiveUtils'])\r
    .then(([reactiveUtils]) => {\r
      clearResultWatch()\r
      resultHandle = reactiveUtils.watch(\r
        () => analysisView?.result,\r
        () => update(),\r
        { initial: true }\r
      )\r
    })\r
    .catch(() => {\r
      update()\r
    })\r
}\r
\r
async function startDistance() {\r
  if (!view) return\r
  cancelPlace()\r
  removeActiveAnalysis()\r
  activeTool.value = 'distance'\r
  placing.value = true\r
  setStatus('测距：点击起点与终点')\r
  try {\r
    const [DirectLineMeasurementAnalysis] = await loadModules([\r
      'esri/analysis/DirectLineMeasurementAnalysis',\r
    ])\r
    activeAnalysis = markRaw(\r
      new DirectLineMeasurementAnalysis({\r
        unit: 'metric',\r
      })\r
    )\r
    view.analyses.add(activeAnalysis)\r
    analysisView = markRaw(await view.whenAnalysisView(activeAnalysis))\r
    analysisView.interactive = true\r
    watchResults('distance')\r
\r
    abortController = new AbortController()\r
    await analysisView.place({ signal: abortController.signal })\r
    hasAnalysis.value = true\r
    setStatus('测距完成。可拖动手柄调整，或重新量测', 'ok')\r
  } catch (err) {\r
    if (err?.name === 'AbortError' || String(err?.message || '').includes('Abort')) {\r
      setStatus('已取消测距')\r
      removeActiveAnalysis()\r
    } else {\r
      console.error('[3dMeasure] distance', err)\r
      setStatus(\`测距失败：\${err?.message || err}\`, 'error')\r
      ElMessage.error('测距启动失败')\r
      removeActiveAnalysis()\r
    }\r
  } finally {\r
    abortController = null\r
    placing.value = false\r
  }\r
}\r
\r
async function startArea() {\r
  if (!view) return\r
  cancelPlace()\r
  removeActiveAnalysis()\r
  activeTool.value = 'area'\r
  placing.value = true\r
  setStatus('面积：点击绘制多边形，双击结束')\r
  try {\r
    const [AreaMeasurementAnalysis] = await loadModules([\r
      'esri/analysis/AreaMeasurementAnalysis',\r
    ])\r
    activeAnalysis = markRaw(new AreaMeasurementAnalysis({ unit: 'metric' }))\r
    view.analyses.add(activeAnalysis)\r
    analysisView = markRaw(await view.whenAnalysisView(activeAnalysis))\r
    analysisView.interactive = true\r
    watchResults('area')\r
\r
    abortController = new AbortController()\r
    await analysisView.place({ signal: abortController.signal })\r
    hasAnalysis.value = true\r
    setStatus('面积量测完成。可拖动手柄调整，或重新量测', 'ok')\r
  } catch (err) {\r
    if (err?.name === 'AbortError' || String(err?.message || '').includes('Abort')) {\r
      setStatus('已取消面积量测')\r
      removeActiveAnalysis()\r
    } else {\r
      console.error('[3dMeasure] area', err)\r
      setStatus(\`面积量测失败：\${err?.message || err}\`, 'error')\r
      ElMessage.error('面积量测启动失败')\r
      removeActiveAnalysis()\r
    }\r
  } finally {\r
    abortController = null\r
    placing.value = false\r
  }\r
}\r
\r
function closeMeasure() {\r
  if (placing.value) {\r
    cancelPlace()\r
    setStatus('已取消放置')\r
    return\r
  }\r
  removeActiveAnalysis()\r
  setStatus('已关闭量测')\r
}\r
\r
async function loadOsgbLayer() {\r
  if (!map || !view) return\r
  osgbLoading.value = true\r
  setStatus('正在加载倾斜摄影样例…')\r
  removeByPrefix()\r
  try {\r
    const [IntegratedMeshLayer] = await loadModules(['esri/layers/IntegratedMeshLayer'])\r
    const layer = markRaw(\r
      new IntegratedMeshLayer({\r
        url: OSGB_URL,\r
        id: \`\${LAYER_ID_PREFIX}osgb\`,\r
        title: '量测样例网格',\r
      })\r
    )\r
    map.add(layer)\r
    await view.when()\r
    await layer.when()\r
    if (layer.fullExtent) {\r
      await view.goTo(layer.fullExtent).catch(() => {})\r
    }\r
    osgbLoaded.value = true\r
    setStatus('倾斜摄影样例已加载', 'ok')\r
  } catch (err) {\r
    console.error('[3dMeasure] osgb', err)\r
    removeByPrefix()\r
    osgbLoaded.value = false\r
    setStatus(\`样例加载失败：\${err?.message || err}\`, 'error')\r
    ElMessage.error('倾斜摄影加载失败')\r
  } finally {\r
    osgbLoading.value = false\r
  }\r
}\r
\r
function clearOsgbLayer() {\r
  removeByPrefix()\r
  osgbLoaded.value = false\r
  setStatus('已清除倾斜摄影样例')\r
}\r
\r
async function onOsgbCheck(event) {\r
  const checked = !!event?.target?.checked\r
  if (checked) {\r
    await loadOsgbLayer()\r
    if (!osgbLoaded.value && event?.target) {\r
      event.target.checked = false\r
    }\r
  } else {\r
    clearOsgbLayer()\r
  }\r
}\r
\r
onMounted(async () => {\r
  try {\r
    const ready = await waitForMapView()\r
    view = markRaw(ready.view)\r
    map = markRaw(ready.map)\r
    mapReady.value = true\r
    setStatus('地图就绪。点击测距或面积开始量测')\r
  } catch (err) {\r
    console.error('[3dMeasure]', err)\r
    setStatus(err?.message || '地图未就绪', 'error')\r
  }\r
})\r
\r
onBeforeUnmount(() => {\r
  cancelPlace()\r
  removeActiveAnalysis()\r
  removeAnalysesByKeyword(view, [\r
    'DirectLineMeasurement',\r
    'AreaMeasurement',\r
  ])\r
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
.tool-row {\r
  display: flex;\r
  gap: 8px;\r
  margin-bottom: 10px;\r
}\r
\r
.tool-btn {\r
  flex: 1;\r
  height: 34px;\r
  border-radius: 999px;\r
  border: 1px solid var(--border-color, #d0d7de);\r
  background: transparent;\r
  color: var(--color-text, #303133);\r
  font-size: 13px;\r
  font-weight: 600;\r
  cursor: pointer;\r
\r
  &:disabled {\r
    opacity: 0.45;\r
    cursor: not-allowed;\r
  }\r
\r
  &:not(:disabled):hover {\r
    border-color: var(--color-accent, #409eff);\r
    color: var(--color-accent-strong, #409eff);\r
  }\r
\r
  &.active {\r
    border-color: var(--color-accent-strong, #409eff);\r
    background: color-mix(in srgb, var(--color-accent) 16%, transparent);\r
    color: var(--color-accent-strong, #409eff);\r
  }\r
}\r
\r
.result-box {\r
  margin-bottom: 10px;\r
  padding: 8px 10px;\r
  border-radius: 8px;\r
  border: 1px solid var(--border-color, #d0d7de);\r
  background: color-mix(in srgb, var(--color-accent, #409eff) 8%, transparent);\r
}\r
\r
.result-row {\r
  display: flex;\r
  justify-content: space-between;\r
  gap: 8px;\r
  font-size: 12px;\r
  color: var(--color-text-secondary, #656d76);\r
  line-height: 1.6;\r
\r
  strong {\r
    color: var(--color-text, #303133);\r
    font-variant-numeric: tabular-nums;\r
  }\r
}\r
\r
.check {\r
  display: flex;\r
  align-items: center;\r
  gap: 8px;\r
  font-size: 12px;\r
  color: var(--color-text, #303133);\r
  cursor: pointer;\r
\r
  input {\r
    accent-color: var(--color-accent-strong, #409eff);\r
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
`,tr={class:"tool-row"},ar=["disabled"],sr=["disabled"],lr={key:0,class:"result-box"},ir={class:"check"},or=["checked","disabled"],cr={class:"actions"},ur=["disabled"],dr=["disabled"],O="widget-3dMeasure-",vr="https://tiles.arcgis.com/tiles/cFEFS0EWrhfDeVw9/arcgis/rest/services/Buildings_Frankfurt_2021/SceneServer",fr={__name:"index",setup(mr){let t=null,u=null,d=null,s=null,i=null,m=null;const p=v(!1),o=v(!1),x=v(!1),b=v("distance"),h=v(!1),R=v(!1),D=v(""),C=v("info"),g=v([]);function a(r,e="info"){D.value=r,C.value=e}function k(){var e,n;if(!(u!=null&&u.layers))return;(((n=(e=u.layers.filter(c=>String(c.id||"").startsWith(O)))==null?void 0:e.toArray)==null?void 0:n.call(e))||[]).forEach(c=>u.remove(c))}function L(r){if(!r)return"--";const e=r.value??r,n=r.unit||"";if(!Number.isFinite(e))return"--";if(e>=1e3&&(!n||n==="meters"||n==="metric"))return`${(e/1e3).toFixed(2)} km`;const c=n==="meters"||n==="metric"||!n?"m":n==="kilometers"?"km":n;return`${e.toFixed(2)} ${c}`}function U(r){if(!r)return"--";const e=r.value??r,n=r.unit||"";return Number.isFinite(e)?e>=1e6&&(!n||n.includes("meter"))?`${(e/1e6).toFixed(3)} km²`:!n||n.includes("meter")?`${e.toFixed(1)} m²`:`${e.toFixed(2)} ${n}`:"--"}function E(){var r;(r=m==null?void 0:m.remove)==null||r.call(m),m=null}function f(){if(E(),s)try{s.interactive=!1}catch{}if(t!=null&&t.analyses&&d)try{t.analyses.remove(d)}catch{}d=null,s=null,x.value=!1,g.value=[]}function M(){var r;try{(r=i==null?void 0:i.abort)==null||r.call(i)}catch{}i=null,o.value=!1}function B(r){if(E(),!s)return;const e=()=>{const n=s.result;if(!n){g.value=[];return}r==="distance"?g.value=[{label:"直线距离",value:L(n.directDistance)},{label:"水平距离",value:L(n.horizontalDistance)},{label:"垂直距离",value:L(n.verticalDistance)}]:g.value=[{label:"面积",value:U(n.area)},{label:"周长",value:L(n.perimeter)}]};e(),S(["esri/core/reactiveUtils"]).then(([n])=>{E(),m=n.watch(()=>s==null?void 0:s.result,()=>e(),{initial:!0})}).catch(()=>{e()})}async function T(){if(t){M(),f(),b.value="distance",o.value=!0,a("测距：点击起点与终点");try{const[r]=await S(["esri/analysis/DirectLineMeasurementAnalysis"]);d=y(new r({unit:"metric"})),t.analyses.add(d),s=y(await t.whenAnalysisView(d)),s.interactive=!0,B("distance"),i=new AbortController,await s.place({signal:i.signal}),x.value=!0,a("测距完成。可拖动手柄调整，或重新量测","ok")}catch(r){(r==null?void 0:r.name)==="AbortError"||String((r==null?void 0:r.message)||"").includes("Abort")?(a("已取消测距"),f()):(console.error("[3dMeasure] distance",r),a(`测距失败：${(r==null?void 0:r.message)||r}`,"error"),$.error("测距启动失败"),f())}finally{i=null,o.value=!1}}}async function P(){if(t){M(),f(),b.value="area",o.value=!0,a("面积：点击绘制多边形，双击结束");try{const[r]=await S(["esri/analysis/AreaMeasurementAnalysis"]);d=y(new r({unit:"metric"})),t.analyses.add(d),s=y(await t.whenAnalysisView(d)),s.interactive=!0,B("area"),i=new AbortController,await s.place({signal:i.signal}),x.value=!0,a("面积量测完成。可拖动手柄调整，或重新量测","ok")}catch(r){(r==null?void 0:r.name)==="AbortError"||String((r==null?void 0:r.message)||"").includes("Abort")?(a("已取消面积量测"),f()):(console.error("[3dMeasure] area",r),a(`面积量测失败：${(r==null?void 0:r.message)||r}`,"error"),$.error("面积量测启动失败"),f())}finally{i=null,o.value=!1}}}function z(){if(o.value){M(),a("已取消放置");return}f(),a("已关闭量测")}async function N(){if(!(!u||!t)){R.value=!0,a("正在加载倾斜摄影样例…"),k();try{const[r]=await S(["esri/layers/IntegratedMeshLayer"]),e=y(new r({url:vr,id:`${O}osgb`,title:"量测样例网格"}));u.add(e),await t.when(),await e.when(),e.fullExtent&&await t.goTo(e.fullExtent).catch(()=>{}),h.value=!0,a("倾斜摄影样例已加载","ok")}catch(r){console.error("[3dMeasure] osgb",r),k(),h.value=!1,a(`样例加载失败：${(r==null?void 0:r.message)||r}`,"error"),$.error("倾斜摄影加载失败")}finally{R.value=!1}}}function X(){k(),h.value=!1,a("已清除倾斜摄影样例")}async function Y(r){var n;!!((n=r==null?void 0:r.target)!=null&&n.checked)?(await N(),!h.value&&(r!=null&&r.target)&&(r.target.checked=!1)):X()}return G(async()=>{try{const r=await rr();t=y(r.view),u=y(r.map),p.value=!0,a("地图就绪。点击测距或面积开始量测")}catch(r){console.error("[3dMeasure]",r),a((r==null?void 0:r.message)||"地图未就绪","error")}}),K(()=>{M(),f(),er(t,["DirectLineMeasurement","AreaMeasurement"]),k(),t=null,u=null}),(r,e)=>{const n=J("WidgetShell");return w(),H(n,{title:"3D 量测",position:"left-top","max-width":380,source:q(nr)},{footer:I(()=>[l("div",cr,[l("button",{type:"button",class:"theme-btn theme-btn--ghost",disabled:!p.value||!x.value&&!o.value,onClick:z},A(o.value?"取消放置":"关闭量测"),9,ur),l("button",{type:"button",class:"theme-btn theme-btn--primary",disabled:!p.value||o.value,onClick:e[0]||(e[0]=c=>b.value==="area"?P():T())},A(o.value?"量测中…":"重新量测"),9,dr)])]),default:I(()=>[e[2]||(e[2]=l("p",{class:"hint"},[F(" 使用 "),l("code",null,"DirectLineMeasurementAnalysis"),F(" / "),l("code",null,"AreaMeasurementAnalysis"),F("（API 4.23+，替代已弃用的 Measurement widget）。测距：两点；面积：绘制多边形后双击结束。 ")],-1)),l("div",tr,[l("button",{type:"button",class:V(["tool-btn",{active:b.value==="distance"}]),disabled:!p.value||o.value,onClick:T}," 测距 ",10,ar),l("button",{type:"button",class:V(["tool-btn",{active:b.value==="area"}]),disabled:!p.value||o.value,onClick:P}," 面积|周长 ",10,sr)]),g.value.length?(w(),_("div",lr,[(w(!0),_(Q,null,Z(g.value,c=>(w(),_("div",{key:c.label,class:"result-row"},[l("span",null,A(c.label),1),l("strong",null,A(c.value),1)]))),128))])):W("",!0),l("label",ir,[l("input",{type:"checkbox",checked:h.value,disabled:!p.value||R.value,onChange:Y},null,40,or),e[1]||(e[1]=l("span",null,"加载倾斜摄影样例（可选）",-1))]),D.value?(w(),_("p",{key:1,class:V(["status",C.value])},A(D.value),3)):W("",!0)]),_:1},8,["source"])}}},br=j(fr,[["__scopeId","data-v-66972ad8"]]);export{br as default};
