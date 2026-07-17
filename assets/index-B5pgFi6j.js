import{_ as H,o as Y,m as w,a as N,c as j,w as R,u as X,r as o,b as G,d as M,e as t,f as L,t as W,j as O,v as Q,g as q,n as J,i as K,k as Z,E as k,l as A}from"./index-KPTzmcoZ.js";import{w as nn}from"./waitForMapView-tLU6yz8E.js";import{d as en}from"./destroyEsriWidget-CqISPuEC.js";const rn=`<!--
 * @Author: luobr
 * @Date: 2022-04-12 23:04:46
 * @LastEditors: luobr
 * @LastEditTime: 2026-07-16 21:20:00
 * @Description: 日照分析 — Daylight / SunLighting + 时间滑条
-->
<template>\r
  <WidgetShell title="日照分析" position="left-top" :max-width="380" :source="source">\r
    <p class="hint">\r
      使用 ArcGIS <code>Daylight</code> 控件与 <code>SunLighting</code>：按日期/时刻调整太阳位置，观察阴影变化。右上角会出现官方日照控件。\r
    </p>\r
\r
    <label class="field">\r
      <span>时刻（小时）：{{ hourLabel }}</span>\r
      <input\r
        v-model.number="hour"\r
        type="range"\r
        min="0"\r
        max="23"\r
        step="1"\r
        :disabled="!mapReady"\r
        @input="applyHour"\r
      />\r
    </label>\r
\r
    <label class="check">\r
      <input\r
        type="checkbox"\r
        :checked="shadowsEnabled"\r
        :disabled="!mapReady"\r
        @change="onShadowCheck"\r
      />\r
      <span>显示直射光阴影</span>\r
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
          @click="stopDaylight"\r
        >\r
          关闭控件\r
        </button>\r
        <button\r
          type="button"\r
          class="theme-btn theme-btn--primary"\r
          :disabled="!mapReady || widgetActive"\r
          @click="startDaylight"\r
        >\r
          启动日照控件\r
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
import { destroyEsriUiWidget } from '@/sdk/destroyEsriWidget.js'\r
import source from './index.vue?raw'\r
\r
defineOptions({ name: 'sunSimulation' })\r
\r
const LAYER_ID_PREFIX = 'widget-sunSimulation-'\r
const SAMPLE_URL =\r
  'https://tiles.arcgis.com/tiles/z2tnIkrLQ2BRzr6P/arcgis/rest/services/New_York_LoD2_3D_Buildings/SceneServer'\r
\r
let view = null\r
let map = null\r
let activeWidget = null\r
let savedLighting = null\r
\r
const mapReady = ref(false)\r
const widgetActive = ref(false)\r
const hour = ref(12)\r
const shadowsEnabled = ref(true)\r
const sampleLoaded = ref(false)\r
const sampleLoading = ref(false)\r
const statusText = ref('')\r
const statusType = ref('info')\r
\r
const hourLabel = computed(() => \`\${String(hour.value).padStart(2, '0')}:00\`)\r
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
function snapshotLighting() {\r
  const lighting = view?.environment?.lighting\r
  if (!lighting) return null\r
  return {\r
    type: lighting.type,\r
    date: lighting.date ? new Date(lighting.date.getTime()) : new Date(),\r
    directShadowsEnabled: !!lighting.directShadowsEnabled,\r
  }\r
}\r
\r
function ensureSunLighting() {\r
  if (!view?.environment) return\r
  const date = new Date()\r
  date.setHours(hour.value, 0, 0, 0)\r
  view.environment.lighting = {\r
    type: 'sun',\r
    date,\r
    directShadowsEnabled: shadowsEnabled.value,\r
  }\r
}\r
\r
function applyHour() {\r
  if (!view?.environment?.lighting) return\r
  ensureSunLighting()\r
  setStatus(\`已设置为 \${hourLabel.value}\`, 'ok')\r
}\r
\r
function onShadowCheck(event) {\r
  shadowsEnabled.value = event.target.checked\r
  if (!view?.environment?.lighting) return\r
  if (view.environment.lighting.type === 'sun') {\r
    view.environment.lighting.directShadowsEnabled = shadowsEnabled.value\r
  } else {\r
    ensureSunLighting()\r
  }\r
  setStatus(shadowsEnabled.value ? '已开启阴影' : '已关闭阴影', 'ok')\r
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
async function startDaylight() {\r
  if (!view) {\r
    ElMessage.warning('地图尚未就绪')\r
    return\r
  }\r
  destroyWidget()\r
  ensureSunLighting()\r
  try {\r
    const [Daylight] = await loadModules(['esri/widgets/Daylight'])\r
    activeWidget = markRaw(\r
      new Daylight({\r
        view,\r
        playSpeedMultiplier: 2,\r
        visibleElements: {\r
          timezone: false,\r
        },\r
      })\r
    )\r
    view.ui.add(activeWidget, 'top-right')\r
    widgetActive.value = true\r
    setStatus('已启动日照控件：可拖动时间滑条或播放动画', 'ok')\r
  } catch (err) {\r
    console.error('[sunSimulation]', err)\r
    setStatus(\`启动失败：\${err?.message || err}\`, 'error')\r
    ElMessage.error('日照控件加载失败')\r
  }\r
}\r
\r
function stopDaylight() {\r
  destroyWidget()\r
  setStatus('已关闭日照控件')\r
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
        title: '日照样例建筑',\r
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
    setStatus('建筑样例已加载，阴影效果更明显', 'ok')\r
  } catch (err) {\r
    console.error('[sunSimulation] sample', err)\r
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
function restoreLighting() {\r
  if (!view?.environment || !savedLighting) return\r
  try {\r
    view.environment.lighting = {\r
      type: savedLighting.type || 'sun',\r
      date: savedLighting.date || new Date(),\r
      directShadowsEnabled: !!savedLighting.directShadowsEnabled,\r
    }\r
  } catch {\r
    /* ignore */\r
  }\r
}\r
\r
onMounted(async () => {\r
  try {\r
    const ready = await waitForMapView()\r
    view = markRaw(ready.view)\r
    map = markRaw(ready.map)\r
    savedLighting = snapshotLighting()\r
    const lightingDate = view.environment?.lighting?.date\r
    if (lightingDate instanceof Date) {\r
      hour.value = lightingDate.getHours()\r
    }\r
    shadowsEnabled.value = !!view.environment?.lighting?.directShadowsEnabled\r
    mapReady.value = true\r
    ensureSunLighting()\r
    setStatus('地图就绪。可调整时刻，或启动右上角日照控件')\r
  } catch (err) {\r
    console.error('[sunSimulation]', err)\r
    setStatus(err?.message || '地图未就绪', 'error')\r
  }\r
})\r
\r
onBeforeUnmount(() => {\r
  destroyWidget()\r
  removeByPrefix()\r
  restoreLighting()\r
  view = null\r
  map = null\r
  savedLighting = null\r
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
`,tn={class:"field"},an=["disabled"],sn={class:"check"},on=["checked","disabled"],ln={class:"check"},dn=["checked","disabled"],un={class:"actions"},cn=["disabled"],gn=["disabled"],B="widget-sunSimulation-",pn="https://tiles.arcgis.com/tiles/z2tnIkrLQ2BRzr6P/arcgis/rest/services/New_York_LoD2_3D_Buildings/SceneServer",hn=Object.assign({name:"sunSimulation"},{__name:"index",setup(mn){let e=null,i=null,p=null,u=null;const c=o(!1),h=o(!1),m=o(12),g=o(!0),f=o(!1),b=o(!1),S=o(""),E=o("info"),_=Z(()=>`${String(m.value).padStart(2,"0")}:00`);function a(n,r="info"){S.value=n,E.value=r}function v(){var r,l;if(!(i!=null&&i.layers))return;(((l=(r=i.layers.filter(s=>String(s.id||"").startsWith(B)))==null?void 0:r.toArray)==null?void 0:l.call(r))||[]).forEach(s=>i.remove(s))}function T(){var r;const n=(r=e==null?void 0:e.environment)==null?void 0:r.lighting;return n?{type:n.type,date:n.date?new Date(n.date.getTime()):new Date,directShadowsEnabled:!!n.directShadowsEnabled}:null}function y(){if(!(e!=null&&e.environment))return;const n=new Date;n.setHours(m.value,0,0,0),e.environment.lighting={type:"sun",date:n,directShadowsEnabled:g.value}}function P(){var n;(n=e==null?void 0:e.environment)!=null&&n.lighting&&(y(),a(`已设置为 ${_.value}`,"ok"))}function C(n){var r;g.value=n.target.checked,(r=e==null?void 0:e.environment)!=null&&r.lighting&&(e.environment.lighting.type==="sun"?e.environment.lighting.directShadowsEnabled=g.value:y(),a(g.value?"已开启阴影":"已关闭阴影","ok"))}function x(){if(!p){h.value=!1;return}p=en(e,p),h.value=!1}async function I(){if(!e){k.warning("地图尚未就绪");return}x(),y();try{const[n]=await A(["esri/widgets/Daylight"]);p=w(new n({view:e,playSpeedMultiplier:2,visibleElements:{timezone:!1}})),e.ui.add(p,"top-right"),h.value=!0,a("已启动日照控件：可拖动时间滑条或播放动画","ok")}catch(n){console.error("[sunSimulation]",n),a(`启动失败：${(n==null?void 0:n.message)||n}`,"error"),k.error("日照控件加载失败")}}function z(){x(),a("已关闭日照控件")}async function U(){if(!(!i||!e)){b.value=!0,a("正在加载建筑样例…"),v();try{const[n]=await A(["esri/layers/SceneLayer"]),r=w(new n({url:pn,id:`${B}buildings`,title:"日照样例建筑",popupEnabled:!1}));i.add(r),await e.when(),await r.when(),r.fullExtent&&await e.goTo(r.fullExtent).catch(()=>{}),f.value=!0,a("建筑样例已加载，阴影效果更明显","ok")}catch(n){console.error("[sunSimulation] sample",n),v(),f.value=!1,a(`样例加载失败：${(n==null?void 0:n.message)||n}`,"error"),k.error("建筑样例加载失败")}finally{b.value=!1}}}function $(){v(),f.value=!1,a("已清除建筑样例")}function F(n){n.target.checked?U():$()}function V(){if(!(!(e!=null&&e.environment)||!u))try{e.environment.lighting={type:u.type||"sun",date:u.date||new Date,directShadowsEnabled:!!u.directShadowsEnabled}}catch{}}return Y(async()=>{var n,r,l,s;try{const d=await nn();e=w(d.view),i=w(d.map),u=T();const D=(r=(n=e.environment)==null?void 0:n.lighting)==null?void 0:r.date;D instanceof Date&&(m.value=D.getHours()),g.value=!!((s=(l=e.environment)==null?void 0:l.lighting)!=null&&s.directShadowsEnabled),c.value=!0,y(),a("地图就绪。可调整时刻，或启动右上角日照控件")}catch(d){console.error("[sunSimulation]",d),a((d==null?void 0:d.message)||"地图未就绪","error")}}),N(()=>{x(),v(),V(),e=null,i=null,u=null}),(n,r)=>{const l=G("WidgetShell");return M(),j(l,{title:"日照分析",position:"left-top","max-width":380,source:X(rn)},{footer:R(()=>[t("div",un,[t("button",{type:"button",class:"theme-btn theme-btn--ghost",disabled:!c.value||!h.value,onClick:z}," 关闭控件 ",8,cn),t("button",{type:"button",class:"theme-btn theme-btn--primary",disabled:!c.value||h.value,onClick:I}," 启动日照控件 ",8,gn)])]),default:R(()=>[r[3]||(r[3]=t("p",{class:"hint"},[L(" 使用 ArcGIS "),t("code",null,"Daylight"),L(" 控件与 "),t("code",null,"SunLighting"),L("：按日期/时刻调整太阳位置，观察阴影变化。右上角会出现官方日照控件。 ")],-1)),t("label",tn,[t("span",null,"时刻（小时）："+W(_.value),1),O(t("input",{"onUpdate:modelValue":r[0]||(r[0]=s=>m.value=s),type:"range",min:"0",max:"23",step:"1",disabled:!c.value,onInput:P},null,40,an),[[Q,m.value,void 0,{number:!0}]])]),t("label",sn,[t("input",{type:"checkbox",checked:g.value,disabled:!c.value,onChange:C},null,40,on),r[1]||(r[1]=t("span",null,"显示直射光阴影",-1))]),t("label",ln,[t("input",{type:"checkbox",checked:f.value,disabled:!c.value||b.value,onChange:F},null,40,dn),r[2]||(r[2]=t("span",null,"加载建筑样例（阴影更明显）",-1))]),S.value?(M(),q("p",{key:0,class:J(["status",E.value])},W(S.value),3)):K("",!0)]),_:1},8,["source"])}}}),wn=H(hn,[["__scopeId","data-v-fae775ef"]]);export{wn as default};
