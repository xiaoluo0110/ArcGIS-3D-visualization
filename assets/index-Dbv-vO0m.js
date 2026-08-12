import{_ as G,r as i,o as Q,m as y,a as q,c as J,w as z,u as K,b as Z,d as b,e as a,f as R,j as T,v as A,g as _,F as ee,h as ne,n as V,t as D,i as W,E,l as $}from"./index-BkBnj0TF.js";import{w as re}from"./waitForMapView-tLU6yz8E.js";import{d as te}from"./destroyEsriWidget-CqISPuEC.js";const ae=`<!--\r
 * @Author: luobr\r
 * @Date: 2026-08-11\r
 * @Description: 阴影分析 — ShadowCast 累计遮阴（与日照互补）\r
-->\r
<template>\r
  <WidgetShell title="阴影分析" position="left-top" :max-width="400" :source="source">\r
    <p class="hint">\r
      使用 ArcGIS <code>ShadowCast</code> 统计一段时间内三维物体的累计阴影，适合规划合规类演示；与「日照分析」的实时太阳阴影互补。右上角会出现官方控件。\r
    </p>\r
\r
    <label class="field">\r
      <span>分析日期</span>\r
      <input v-model="dateStr" type="date" :disabled="!mapReady" @change="applyDate" />\r
    </label>\r
\r
    <div class="field">\r
      <span>可视化类型</span>\r
      <div class="seg" role="group" aria-label="可视化类型">\r
        <button\r
          v-for="opt in vizOptions"\r
          :key="opt.value"\r
          type="button"\r
          class="seg-btn"\r
          :class="{ active: visualizationType === opt.value }"\r
          :disabled="!mapReady"\r
          @click="setVisualization(opt.value)"\r
        >\r
          {{ opt.label }}\r
        </button>\r
      </div>\r
    </div>\r
\r
    <label v-if="visualizationType === 'threshold'" class="field">\r
      <span>遮阴阈值（小时）：{{ thresholdHours }}</span>\r
      <input\r
        v-model.number="thresholdHours"\r
        type="range"\r
        min="1"\r
        max="8"\r
        step="1"\r
        :disabled="!mapReady"\r
        @input="applyThreshold"\r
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
      <span>加载建筑样例（阴影更明显）</span>\r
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
          @click="stopShadowCast"\r
        >\r
          关闭分析\r
        </button>\r
        <button\r
          type="button"\r
          class="theme-btn theme-btn--primary"\r
          :disabled="!mapReady || widgetActive"\r
          @click="startShadowCast"\r
        >\r
          启动阴影分析\r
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
import { destroyEsriUiWidget } from '@/sdk/destroyEsriWidget.js'\r
import source from './index.vue?raw'\r
\r
defineOptions({ name: 'shadowCast' })\r
\r
const LAYER_ID_PREFIX = 'widget-shadowCast-'\r
const SAMPLE_URL =\r
  'https://tiles.arcgis.com/tiles/z2tnIkrLQ2BRzr6P/arcgis/rest/services/New_York_LoD2_3D_Buildings/SceneServer'\r
\r
const vizOptions = [\r
  { value: 'threshold', label: '阈值' },\r
  { value: 'duration', label: '时长' },\r
  { value: 'discrete', label: '离散' },\r
]\r
\r
let view = null\r
let map = null\r
let activeWidget = null\r
let savedDirectShadows = null\r
\r
const mapReady = ref(false)\r
const widgetActive = ref(false)\r
const visualizationType = ref('threshold')\r
const thresholdHours = ref(3)\r
const dateStr = ref(toDateInputValue(new Date()))\r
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
function toDateInputValue(date) {\r
  const d = date instanceof Date ? date : new Date()\r
  const y = d.getFullYear()\r
  const m = String(d.getMonth() + 1).padStart(2, '0')\r
  const day = String(d.getDate()).padStart(2, '0')\r
  return \`\${y}-\${m}-\${day}\`\r
}\r
\r
function parseDateStr(value) {\r
  if (!value) return new Date()\r
  const [y, m, d] = value.split('-').map(Number)\r
  return new Date(y, (m || 1) - 1, d || 1, 12, 0, 0, 0)\r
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
  widgetActive.value = false\r
}\r
\r
function applyViewModelSettings() {\r
  const vm = activeWidget?.viewModel\r
  if (!vm) return\r
  vm.date = parseDateStr(dateStr.value)\r
  vm.visualizationType = visualizationType.value\r
  if (vm.thresholdOptions) {\r
    vm.thresholdOptions = {\r
      ...vm.thresholdOptions,\r
      value: thresholdHours.value * 3600 * 1000,\r
      color: [207, 34, 46, 0.45],\r
    }\r
  }\r
}\r
\r
function applyDate() {\r
  applyViewModelSettings()\r
  if (widgetActive.value) {\r
    setStatus(\`已切换分析日期为 \${dateStr.value}\`, 'ok')\r
  }\r
}\r
\r
function setVisualization(type) {\r
  visualizationType.value = type\r
  applyViewModelSettings()\r
  if (widgetActive.value) {\r
    const label = vizOptions.find((item) => item.value === type)?.label || type\r
    setStatus(\`可视化：\${label}\`, 'ok')\r
  }\r
}\r
\r
function applyThreshold() {\r
  applyViewModelSettings()\r
  if (widgetActive.value) {\r
    setStatus(\`遮阴阈值：\${thresholdHours.value} 小时\`, 'ok')\r
  }\r
}\r
\r
async function startShadowCast() {\r
  if (!view) {\r
    ElMessage.warning('地图尚未就绪')\r
    return\r
  }\r
  destroyWidget()\r
  try {\r
    if (view.environment?.lighting) {\r
      savedDirectShadows = !!view.environment.lighting.directShadowsEnabled\r
      // ShadowCast 使用自有叠加可视化，关闭直射阴影避免干扰\r
      view.environment.lighting.directShadowsEnabled = false\r
    }\r
    const [ShadowCast] = await loadModules(['esri/widgets/ShadowCast'])\r
    activeWidget = markRaw(\r
      new ShadowCast({\r
        view,\r
        visibleElements: {\r
          timezone: false,\r
        },\r
      })\r
    )\r
    applyViewModelSettings()\r
    view.ui.add(activeWidget, 'top-right')\r
    widgetActive.value = true\r
    setStatus('已启动阴影分析：可在右上角控件调整时段与可视化', 'ok')\r
  } catch (err) {\r
    console.error('[shadowCast]', err)\r
    setStatus(\`启动失败：\${err?.message || err}\`, 'error')\r
    ElMessage.error('阴影分析控件加载失败')\r
  }\r
}\r
\r
function stopShadowCast() {\r
  destroyWidget()\r
  if (view?.environment?.lighting && savedDirectShadows != null) {\r
    view.environment.lighting.directShadowsEnabled = savedDirectShadows\r
  }\r
  setStatus('已关闭阴影分析')\r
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
        title: '阴影样例建筑',\r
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
    setStatus('建筑样例已加载，便于观察累计遮阴', 'ok')\r
  } catch (err) {\r
    console.error('[shadowCast] sample', err)\r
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
    setStatus('地图就绪。建议加载建筑样例后启动阴影分析')\r
  } catch (err) {\r
    console.error('[shadowCast]', err)\r
    setStatus(err?.message || '地图未就绪', 'error')\r
  }\r
})\r
\r
onBeforeUnmount(() => {\r
  destroyWidget()\r
  removeByPrefix()\r
  if (view?.environment?.lighting && savedDirectShadows != null) {\r
    view.environment.lighting.directShadowsEnabled = savedDirectShadows\r
  }\r
  view = null\r
  map = null\r
  savedDirectShadows = null\r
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
  input[type='range'],\r
  input[type='date'] {\r
    width: 100%;\r
  }\r
\r
  input[type='date'] {\r
    height: 32px;\r
    padding: 0 8px;\r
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
`,se={class:"field"},oe=["disabled"],le={class:"field"},ie={class:"seg",role:"group","aria-label":"可视化类型"},de=["disabled","onClick"],ce={key:0,class:"field"},ue=["disabled"],pe={class:"check"},ve=["checked","disabled"],fe={class:"actions"},he=["disabled"],me=["disabled"],B="widget-shadowCast-",ge="https://tiles.arcgis.com/tiles/z2tnIkrLQ2BRzr6P/arcgis/rest/services/New_York_LoD2_3D_Buildings/SceneServer",we=Object.assign({name:"shadowCast"},{__name:"index",setup(ye){const C=[{value:"threshold",label:"阈值"},{value:"duration",label:"时长"},{value:"discrete",label:"离散"}];let r=null,l=null,d=null,p=null;const u=i(!1),c=i(!1),f=i("threshold"),v=i(3),h=i(I(new Date)),m=i(!1),S=i(!1),x=i(""),L=i("info");function s(e,n="info"){x.value=e,L.value=n}function I(e){const n=e instanceof Date?e:new Date,o=n.getFullYear(),t=String(n.getMonth()+1).padStart(2,"0"),M=String(n.getDate()).padStart(2,"0");return`${o}-${t}-${M}`}function P(e){if(!e)return new Date;const[n,o,t]=e.split("-").map(Number);return new Date(n,(o||1)-1,t||1,12,0,0,0)}function g(){var n,o;if(!(l!=null&&l.layers))return;(((o=(n=l.layers.filter(t=>String(t.id||"").startsWith(B)))==null?void 0:n.toArray)==null?void 0:o.call(n))||[]).forEach(t=>l.remove(t))}function k(){if(!d){c.value=!1;return}d=te(r,d),c.value=!1}function w(){const e=d==null?void 0:d.viewModel;e&&(e.date=P(h.value),e.visualizationType=f.value,e.thresholdOptions&&(e.thresholdOptions={...e.thresholdOptions,value:v.value*3600*1e3,color:[207,34,46,.45]}))}function F(){w(),c.value&&s(`已切换分析日期为 ${h.value}`,"ok")}function O(e){var n;if(f.value=e,w(),c.value){const o=((n=C.find(t=>t.value===e))==null?void 0:n.label)||e;s(`可视化：${o}`,"ok")}}function U(){w(),c.value&&s(`遮阴阈值：${v.value} 小时`,"ok")}async function Y(){var e;if(!r){E.warning("地图尚未就绪");return}k();try{(e=r.environment)!=null&&e.lighting&&(p=!!r.environment.lighting.directShadowsEnabled,r.environment.lighting.directShadowsEnabled=!1);const[n]=await $(["esri/widgets/ShadowCast"]);d=y(new n({view:r,visibleElements:{timezone:!1}})),w(),r.ui.add(d,"top-right"),c.value=!0,s("已启动阴影分析：可在右上角控件调整时段与可视化","ok")}catch(n){console.error("[shadowCast]",n),s(`启动失败：${(n==null?void 0:n.message)||n}`,"error"),E.error("阴影分析控件加载失败")}}function N(){var e;k(),(e=r==null?void 0:r.environment)!=null&&e.lighting&&p!=null&&(r.environment.lighting.directShadowsEnabled=p),s("已关闭阴影分析")}async function H(){if(!(!l||!r)){S.value=!0,s("正在加载建筑样例…"),g();try{const[e]=await $(["esri/layers/SceneLayer"]),n=y(new e({url:ge,id:`${B}buildings`,title:"阴影样例建筑",popupEnabled:!1}));l.add(n),await r.when(),await n.when(),n.fullExtent&&await r.goTo(n.fullExtent).catch(()=>{}),m.value=!0,s("建筑样例已加载，便于观察累计遮阴","ok")}catch(e){console.error("[shadowCast] sample",e),g(),m.value=!1,s(`样例加载失败：${(e==null?void 0:e.message)||e}`,"error"),E.error("建筑样例加载失败")}finally{S.value=!1}}}function j(){g(),m.value=!1,s("已清除建筑样例")}function X(e){e.target.checked?H():j()}return Q(async()=>{try{const e=await re();r=y(e.view),l=y(e.map),u.value=!0,s("地图就绪。建议加载建筑样例后启动阴影分析")}catch(e){console.error("[shadowCast]",e),s((e==null?void 0:e.message)||"地图未就绪","error")}}),q(()=>{var e;k(),g(),(e=r==null?void 0:r.environment)!=null&&e.lighting&&p!=null&&(r.environment.lighting.directShadowsEnabled=p),r=null,l=null,p=null}),(e,n)=>{const o=Z("WidgetShell");return b(),J(o,{title:"阴影分析",position:"left-top","max-width":400,source:K(ae)},{footer:z(()=>[a("div",fe,[a("button",{type:"button",class:"theme-btn theme-btn--ghost",disabled:!u.value||!c.value,onClick:N}," 关闭分析 ",8,he),a("button",{type:"button",class:"theme-btn theme-btn--primary",disabled:!u.value||c.value,onClick:Y}," 启动阴影分析 ",8,me)])]),default:z(()=>[n[5]||(n[5]=a("p",{class:"hint"},[R(" 使用 ArcGIS "),a("code",null,"ShadowCast"),R(" 统计一段时间内三维物体的累计阴影，适合规划合规类演示；与「日照分析」的实时太阳阴影互补。右上角会出现官方控件。 ")],-1)),a("label",se,[n[2]||(n[2]=a("span",null,"分析日期",-1)),T(a("input",{"onUpdate:modelValue":n[0]||(n[0]=t=>h.value=t),type:"date",disabled:!u.value,onChange:F},null,40,oe),[[A,h.value]])]),a("div",le,[n[3]||(n[3]=a("span",null,"可视化类型",-1)),a("div",ie,[(b(),_(ee,null,ne(C,t=>a("button",{key:t.value,type:"button",class:V(["seg-btn",{active:f.value===t.value}]),disabled:!u.value,onClick:M=>O(t.value)},D(t.label),11,de)),64))])]),f.value==="threshold"?(b(),_("label",ce,[a("span",null,"遮阴阈值（小时）："+D(v.value),1),T(a("input",{"onUpdate:modelValue":n[1]||(n[1]=t=>v.value=t),type:"range",min:"1",max:"8",step:"1",disabled:!u.value,onInput:U},null,40,ue),[[A,v.value,void 0,{number:!0}]])])):W("",!0),a("label",pe,[a("input",{type:"checkbox",checked:m.value,disabled:!u.value||S.value,onChange:X},null,40,ve),n[4]||(n[4]=a("span",null,"加载建筑样例（阴影更明显）",-1))]),x.value?(b(),_("p",{key:1,class:V(["status",L.value])},D(x.value),3)):W("",!0)]),_:1},8,["source"])}}}),ke=G(we,[["__scopeId","data-v-cbd075a2"]]);export{ke as default};
