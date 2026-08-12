import{_ as oe,o as ie,m as P,a as le,g as C,p as _,w,u as se,c as de,e as m,T as ue,i as Y,F as ce,r as u,H as me,b as W,l as pe,d as A,f as x,n as fe,t as U}from"./index-DicjBakf.js";import{w as ve}from"./waitForMapView-tLU6yz8E.js";import{d as ge}from"./destroyEsriWidget-CqISPuEC.js";const ye=`<!--\r
 * @Author: luobr\r
 * @Date: 2026-08-10\r
 * @Description: 时序数据 — TimeSlider + 客户端时序点图层（不依赖外网时序服务）\r
-->\r
<template>\r
  <WidgetShell title="时序数据" position="left-top" :max-width="380" :source="source">\r
    <p class="hint">\r
      使用 <code>TimeSlider</code> 驱动视图\r
      <code>timeExtent</code>，过滤带时间字段的监测点。样例为本地生成的时序点，不依赖外网服务。\r
    </p>\r
\r
    <div class="field">\r
      <span class="label">播放模式</span>\r
      <el-radio-group\r
        v-model="mode"\r
        :disabled="!mapReady || !sliderActive || loading"\r
        @change="onModeChange"\r
      >\r
        <el-radio value="time-window">时间窗口</el-radio>\r
        <el-radio value="cumulative-from-start">累计（从头）</el-radio>\r
        <el-radio value="instant">瞬时</el-radio>\r
      </el-radio-group>\r
    </div>\r
\r
    <p v-if="statusText" class="status" :class="statusType">{{ statusText }}</p>\r
    <p v-if="timeLabel" class="time-label">当前：{{ timeLabel }}</p>\r
\r
    <template #footer>\r
      <div class="actions">\r
        <button\r
          type="button"\r
          class="theme-btn theme-btn--ghost"\r
          :disabled="!mapReady || !sliderActive || loading"\r
          @click="stopSlider"\r
        >\r
          关闭\r
        </button>\r
        <button\r
          type="button"\r
          class="theme-btn theme-btn--primary"\r
          :disabled="!mapReady || sliderActive || loading"\r
          @click="startSlider"\r
        >\r
          {{ loading ? '加载中…' : '加载并启动' }}\r
        </button>\r
      </div>\r
    </template>\r
  </WidgetShell>\r
\r
  <Teleport v-if="teleportReady && sliderActive" :to="teleportTarget">\r
    <div ref="sliderHostRef" class="time-slider-host"></div>\r
  </Teleport>\r
</template>\r
\r
<script setup>\r
import { ref, onMounted, onBeforeUnmount, nextTick, markRaw } from 'vue'\r
import { loadModules } from 'esri-loader'\r
import { waitForMapView } from '@/sdk/waitForMapView.js'\r
import { destroyEsriUiWidget } from '@/sdk/destroyEsriWidget.js'\r
import source from './index.vue?raw'\r
\r
defineOptions({ name: 'timeSlider' })\r
\r
const LAYER_ID_PREFIX = 'widget-timeSlider-'\r
const LAYER_ID = \`\${LAYER_ID_PREFIX}events\`\r
const SAMPLE_MONTHS = 12\r
const POINTS_PER_MONTH = 8\r
\r
let view = null\r
let map = null\r
let timeSlider = null\r
let timeWatchHandle = null\r
let GraphicCtor = null\r
let PointCtor = null\r
let TimeExtentCtor = null\r
\r
const sliderHostRef = ref(null)\r
const teleportTarget = ref('body')\r
const teleportReady = ref(false)\r
const mapReady = ref(false)\r
const sliderActive = ref(false)\r
const loading = ref(false)\r
const mode = ref('time-window')\r
const statusText = ref('')\r
const statusType = ref('info')\r
const timeLabel = ref('')\r
\r
function setStatus(text, type = 'info') {\r
  statusText.value = text\r
  statusType.value = type\r
}\r
\r
function resolveTeleport() {\r
  const el = document.querySelector('.main-container .map-container')\r
  teleportTarget.value = el || 'body'\r
  teleportReady.value = true\r
}\r
\r
function formatTimeExtent(extent) {\r
  if (!extent) return ''\r
  const fmt = (d) => {\r
    if (!d) return '—'\r
    const date = d instanceof Date ? d : new Date(d)\r
    if (Number.isNaN(date.getTime())) return '—'\r
    const y = date.getFullYear()\r
    const m = String(date.getMonth() + 1).padStart(2, '0')\r
    const day = String(date.getDate()).padStart(2, '0')\r
    return \`\${y}-\${m}-\${day}\`\r
  }\r
  if (mode.value === 'instant') {\r
    return fmt(extent.start || extent.end)\r
  }\r
  return \`\${fmt(extent.start)} → \${fmt(extent.end)}\`\r
}\r
\r
function removeLayers() {\r
  if (!map?.layers) return\r
  const list =\r
    typeof map.layers.filter === 'function'\r
      ? map.layers.filter((l) => String(l.id || '').startsWith(LAYER_ID_PREFIX))\r
      : []\r
  const arr = typeof list.toArray === 'function' ? list.toArray() : [...list]\r
  arr.forEach((layer) => map.remove(layer))\r
}\r
\r
function clearTimeWatch() {\r
  try {\r
    timeWatchHandle?.remove?.()\r
  } catch {\r
    /* ignore */\r
  }\r
  timeWatchHandle = null\r
}\r
\r
function destroySlider() {\r
  clearTimeWatch()\r
  if (timeSlider) {\r
    // 容器不在 view.ui 时，destroyEsriUiWidget 仍会尝试 remove，可忽略\r
    destroyEsriUiWidget(view, timeSlider)\r
    timeSlider = null\r
  }\r
  if (view) {\r
    view.timeExtent = null\r
  }\r
  timeLabel.value = ''\r
  sliderActive.value = false\r
}\r
\r
function buildSampleGraphics(centerLon, centerLat) {\r
  const graphics = []\r
  const end = new Date(2026, 7, 1) // 2026-08\r
  let oid = 1\r
\r
  for (let m = 0; m < SAMPLE_MONTHS; m += 1) {\r
    const monthDate = new Date(end.getFullYear(), end.getMonth() - (SAMPLE_MONTHS - 1 - m), 15)\r
    for (let i = 0; i < POINTS_PER_MONTH; i += 1) {\r
      const angle = ((m * POINTS_PER_MONTH + i) / (SAMPLE_MONTHS * POINTS_PER_MONTH)) * Math.PI * 2\r
      const radius = 0.02 + (i % 4) * 0.008\r
      const lon = centerLon + Math.cos(angle) * radius\r
      const lat = centerLat + Math.sin(angle) * radius * 0.8\r
      const value = Math.round(40 + m * 4 + Math.random() * 20)\r
\r
      graphics.push(\r
        new GraphicCtor({\r
          geometry: new PointCtor({\r
            longitude: lon,\r
            latitude: lat,\r
            spatialReference: { wkid: 4326 },\r
          }),\r
          attributes: {\r
            ObjectID: oid,\r
            name: \`监测点-\${m + 1}-\${i + 1}\`,\r
            event_date: monthDate.getTime(),\r
            value,\r
            month_label: \`\${monthDate.getFullYear()}-\${String(monthDate.getMonth() + 1).padStart(2, '0')}\`,\r
          },\r
        })\r
      )\r
      oid += 1\r
    }\r
  }\r
  return graphics\r
}\r
\r
function getFullTimeExtent() {\r
  const end = new Date(2026, 7, 1)\r
  const start = new Date(end.getFullYear(), end.getMonth() - (SAMPLE_MONTHS - 1), 1)\r
  const last = new Date(end.getFullYear(), end.getMonth() + 1, 0, 23, 59, 59)\r
  return new TimeExtentCtor({ start, end: last })\r
}\r
\r
async function createLayerAndSlider() {\r
  if (!sliderHostRef.value || !view || !map) {\r
    throw new Error('时序控件容器未就绪')\r
  }\r
\r
  const [FeatureLayer, Graphic, Point, TimeSlider, TimeExtent, TimeInterval, reactiveUtils] =\r
    await loadModules([\r
      'esri/layers/FeatureLayer',\r
      'esri/Graphic',\r
      'esri/geometry/Point',\r
      'esri/widgets/TimeSlider',\r
      'esri/time/TimeExtent',\r
      'esri/time/TimeInterval',\r
      'esri/core/reactiveUtils',\r
    ])\r
\r
  GraphicCtor = Graphic\r
  PointCtor = Point\r
  TimeExtentCtor = TimeExtent\r
\r
  const center = view.center\r
  const lon = Number.isFinite(center?.longitude) ? center.longitude : 113.26\r
  const lat = Number.isFinite(center?.latitude) ? center.latitude : 35.17\r
\r
  removeLayers()\r
\r
  const graphics = buildSampleGraphics(lon, lat)\r
  const layer = markRaw(\r
    new FeatureLayer({\r
      id: LAYER_ID,\r
      title: '时序监测点',\r
      source: graphics,\r
      objectIdField: 'ObjectID',\r
      fields: [\r
        { name: 'ObjectID', type: 'oid' },\r
        { name: 'name', type: 'string' },\r
        { name: 'event_date', type: 'date' },\r
        { name: 'value', type: 'double' },\r
        { name: 'month_label', type: 'string' },\r
      ],\r
      geometryType: 'point',\r
      spatialReference: { wkid: 4326 },\r
      timeInfo: {\r
        startField: 'event_date',\r
        interval: new TimeInterval({\r
          value: 1,\r
          unit: 'months',\r
        }),\r
      },\r
      elevationInfo: {\r
        mode: 'relative-to-ground',\r
        offset: 20,\r
      },\r
      renderer: {\r
        type: 'simple',\r
        symbol: {\r
          type: 'point-3d',\r
          symbolLayers: [\r
            {\r
              type: 'icon',\r
              resource: { primitive: 'circle' },\r
              material: { color: [64, 158, 255, 0.92] },\r
              size: 11,\r
              outline: { color: [255, 255, 255, 0.9], size: 1 },\r
            },\r
          ],\r
        },\r
        visualVariables: [\r
          {\r
            type: 'color',\r
            field: 'value',\r
            stops: [\r
              { value: 40, color: [82, 196, 26, 0.9] },\r
              { value: 70, color: [250, 173, 20, 0.9] },\r
              { value: 100, color: [245, 34, 45, 0.9] },\r
            ],\r
          },\r
        ],\r
      },\r
      popupTemplate: {\r
        title: '{name}',\r
        content: '月份：{month_label}<br/>数值：{value}',\r
      },\r
      outFields: ['*'],\r
    })\r
  )\r
\r
  map.add(layer)\r
  await layer.when()\r
\r
  const fullTimeExtent = getFullTimeExtent()\r
  const firstMonthEnd = new Date(fullTimeExtent.start)\r
  firstMonthEnd.setMonth(firstMonthEnd.getMonth() + 1)\r
  firstMonthEnd.setDate(0)\r
  firstMonthEnd.setHours(23, 59, 59, 999)\r
\r
  timeSlider = markRaw(\r
    new TimeSlider({\r
      container: sliderHostRef.value,\r
      view,\r
      mode: mode.value,\r
      playRate: 1200,\r
      fullTimeExtent,\r
      timeExtent:\r
        mode.value === 'instant'\r
          ? new TimeExtent({\r
              start: fullTimeExtent.start,\r
              end: fullTimeExtent.start,\r
            })\r
          : new TimeExtent({\r
              start: fullTimeExtent.start,\r
              end: firstMonthEnd,\r
            }),\r
      stops: {\r
        interval: new TimeInterval({\r
          value: 1,\r
          unit: 'months',\r
        }),\r
      },\r
    })\r
  )\r
\r
  clearTimeWatch()\r
  timeWatchHandle = reactiveUtils.watch(\r
    () => timeSlider?.timeExtent,\r
    (extent) => {\r
      timeLabel.value = formatTimeExtent(extent)\r
    },\r
    { initial: true }\r
  )\r
\r
  await view.goTo(\r
    {\r
      target: layer.fullExtent || graphics.map((g) => g.geometry),\r
      tilt: 55,\r
    },\r
    { duration: 800 }\r
  ).catch(() => {})\r
}\r
\r
async function startSlider() {\r
  if (!mapReady.value || sliderActive.value || loading.value) return\r
  loading.value = true\r
  setStatus('正在生成时序样例并启动 TimeSlider…')\r
  try {\r
    resolveTeleport()\r
    sliderActive.value = true\r
    await nextTick()\r
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))\r
    await createLayerAndSlider()\r
    setStatus(\r
      \`已加载 \${SAMPLE_MONTHS * POINTS_PER_MONTH} 个监测点（近 \${SAMPLE_MONTHS} 个月），可拖动或播放时间轴\`,\r
      'ok'\r
    )\r
  } catch (err) {\r
    console.error('[timeSlider]', err)\r
    destroySlider()\r
    removeLayers()\r
    setStatus(\`启动失败：\${err?.message || err}\`, 'error')\r
  } finally {\r
    loading.value = false\r
  }\r
}\r
\r
function stopSlider() {\r
  destroySlider()\r
  removeLayers()\r
  setStatus('已关闭时序控件并清除样例点')\r
}\r
\r
function onModeChange() {\r
  if (!timeSlider) return\r
  timeSlider.mode = mode.value\r
  const full = timeSlider.fullTimeExtent\r
  if (!full?.start) return\r
\r
  if (mode.value === 'instant') {\r
    timeSlider.timeExtent = new TimeExtentCtor({\r
      start: full.start,\r
      end: full.start,\r
    })\r
  } else if (mode.value === 'cumulative-from-start') {\r
    const end = new Date(full.start)\r
    end.setMonth(end.getMonth() + 1)\r
    end.setDate(0)\r
    end.setHours(23, 59, 59, 999)\r
    timeSlider.timeExtent = new TimeExtentCtor({\r
      start: null,\r
      end,\r
    })\r
  } else {\r
    const end = new Date(full.start)\r
    end.setMonth(end.getMonth() + 1)\r
    end.setDate(0)\r
    end.setHours(23, 59, 59, 999)\r
    timeSlider.timeExtent = new TimeExtentCtor({\r
      start: full.start,\r
      end,\r
    })\r
  }\r
\r
  setStatus(\r
    mode.value === 'time-window'\r
      ? '已切换为时间窗口模式'\r
      : mode.value === 'cumulative-from-start'\r
        ? '已切换为累计模式（从头）'\r
        : '已切换为瞬时模式',\r
    'ok'\r
  )\r
}\r
\r
onMounted(async () => {\r
  try {\r
    const ready = await waitForMapView()\r
    view = markRaw(ready.view)\r
    map = markRaw(ready.map)\r
    mapReady.value = true\r
    resolveTeleport()\r
    setStatus('地图就绪。点击「加载并启动」生成时序监测点')\r
    await startSlider()\r
  } catch (err) {\r
    console.error('[timeSlider]', err)\r
    setStatus(err?.message || '地图未就绪', 'error')\r
  }\r
})\r
\r
onBeforeUnmount(() => {\r
  destroySlider()\r
  removeLayers()\r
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
    padding: 0 4px;\r
    border-radius: 4px;\r
    background: color-mix(in srgb, var(--color-accent, #409eff) 12%, transparent);\r
  }\r
}\r
\r
.field {\r
  display: flex;\r
  flex-direction: column;\r
  gap: 8px;\r
  margin-bottom: 12px;\r
  text-align: left;\r
}\r
\r
.label {\r
  font-size: 12px;\r
  font-weight: 600;\r
  color: var(--color-text-secondary, #656d76);\r
}\r
\r
.status {\r
  margin: 0 0 6px;\r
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
.time-label {\r
  margin: 0;\r
  font-size: 12px;\r
  font-weight: 600;\r
  color: var(--color-accent-strong, #409eff);\r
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
  transition:\r
    transform 0.15s ease,\r
    opacity 0.2s ease;\r
\r
  &:disabled {\r
    opacity: 0.45;\r
    cursor: not-allowed;\r
  }\r
\r
  &:not(:disabled):hover {\r
    transform: translateY(-1px);\r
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
  box-shadow: 0 6px 16px color-mix(in srgb, var(--color-accent) 35%, transparent);\r
}\r
\r
:deep(.el-radio-group) {\r
  display: flex;\r
  flex-direction: column;\r
  align-items: flex-start;\r
  gap: 6px;\r
}\r
</style>\r
\r
<style lang="scss">\r
.time-slider-host {\r
  position: absolute;\r
  left: 50%;\r
  bottom: 56px;\r
  z-index: 15;\r
  width: min(720px, calc(100% - 48px));\r
  transform: translateX(-50%);\r
  pointer-events: auto;\r
}\r
\r
.time-slider-host .esri-time-slider {\r
  width: 100%;\r
  background: var(--bg-panel, rgba(255, 255, 255, 0.96));\r
  border: 1px solid var(--border-color, #d0d7de);\r
  border-radius: 12px;\r
  box-shadow: var(--shadow-soft, 0 10px 28px rgba(0, 0, 0, 0.16));\r
}\r
</style>\r
`,he={class:"field"},we={key:1,class:"time-label"},xe={class:"actions"},be=["disabled"],Te=["disabled"],K="widget-timeSlider-",b=12,k=8,Se=Object.assign({name:"timeSlider"},{__name:"index",setup(Ee){const Q=`${K}events`;let c=null,l=null,a=null,p=null,V=null,z=null,T=null;const N=u(null),G=u("body"),j=u(!1),S=u(!1),f=u(!1),v=u(!1),s=u("time-window"),H=u(""),B=u("info"),D=u("");function g(e,r="info"){H.value=e,B.value=r}function q(){const e=document.querySelector(".main-container .map-container");G.value=e||"body",j.value=!0}function Z(e){if(!e)return"";const r=n=>{if(!n)return"—";const i=n instanceof Date?n:new Date(n);if(Number.isNaN(i.getTime()))return"—";const d=i.getFullYear(),o=String(i.getMonth()+1).padStart(2,"0"),y=String(i.getDate()).padStart(2,"0");return`${d}-${o}-${y}`};return s.value==="instant"?r(e.start||e.end):`${r(e.start)} → ${r(e.end)}`}function R(){if(!(l!=null&&l.layers))return;const e=typeof l.layers.filter=="function"?l.layers.filter(n=>String(n.id||"").startsWith(K)):[];(typeof e.toArray=="function"?e.toArray():[...e]).forEach(n=>l.remove(n))}function X(){var e;try{(e=p==null?void 0:p.remove)==null||e.call(p)}catch{}p=null}function O(){X(),a&&(ge(c,a),a=null),c&&(c.timeExtent=null),D.value="",f.value=!1}function ee(e,r){const n=[],i=new Date(2026,7,1);let d=1;for(let o=0;o<b;o+=1){const y=new Date(i.getFullYear(),i.getMonth()-(b-1-o),15);for(let t=0;t<k;t+=1){const F=(o*k+t)/(b*k)*Math.PI*2,L=.02+t%4*.008,I=e+Math.cos(F)*L,E=r+Math.sin(F)*L*.8,h=Math.round(40+o*4+Math.random()*20);n.push(new V({geometry:new z({longitude:I,latitude:E,spatialReference:{wkid:4326}}),attributes:{ObjectID:d,name:`监测点-${o+1}-${t+1}`,event_date:y.getTime(),value:h,month_label:`${y.getFullYear()}-${String(y.getMonth()+1).padStart(2,"0")}`}})),d+=1}}return n}function re(){const e=new Date(2026,7,1),r=new Date(e.getFullYear(),e.getMonth()-(b-1),1),n=new Date(e.getFullYear(),e.getMonth()+1,0,23,59,59);return new T({start:r,end:n})}async function ne(){if(!N.value||!c||!l)throw new Error("时序控件容器未就绪");const[e,r,n,i,d,o,y]=await pe(["esri/layers/FeatureLayer","esri/Graphic","esri/geometry/Point","esri/widgets/TimeSlider","esri/time/TimeExtent","esri/time/TimeInterval","esri/core/reactiveUtils"]);V=r,z=n,T=d;const t=c.center,F=Number.isFinite(t==null?void 0:t.longitude)?t.longitude:113.26,L=Number.isFinite(t==null?void 0:t.latitude)?t.latitude:35.17;R();const I=ee(F,L),E=P(new e({id:Q,title:"时序监测点",source:I,objectIdField:"ObjectID",fields:[{name:"ObjectID",type:"oid"},{name:"name",type:"string"},{name:"event_date",type:"date"},{name:"value",type:"double"},{name:"month_label",type:"string"}],geometryType:"point",spatialReference:{wkid:4326},timeInfo:{startField:"event_date",interval:new o({value:1,unit:"months"})},elevationInfo:{mode:"relative-to-ground",offset:20},renderer:{type:"simple",symbol:{type:"point-3d",symbolLayers:[{type:"icon",resource:{primitive:"circle"},material:{color:[64,158,255,.92]},size:11,outline:{color:[255,255,255,.9],size:1}}]},visualVariables:[{type:"color",field:"value",stops:[{value:40,color:[82,196,26,.9]},{value:70,color:[250,173,20,.9]},{value:100,color:[245,34,45,.9]}]}]},popupTemplate:{title:"{name}",content:"月份：{month_label}<br/>数值：{value}"},outFields:["*"]}));l.add(E),await E.when();const h=re(),M=new Date(h.start);M.setMonth(M.getMonth()+1),M.setDate(0),M.setHours(23,59,59,999),a=P(new i({container:N.value,view:c,mode:s.value,playRate:1200,fullTimeExtent:h,timeExtent:s.value==="instant"?new d({start:h.start,end:h.start}):new d({start:h.start,end:M}),stops:{interval:new o({value:1,unit:"months"})}})),X(),p=y.watch(()=>a==null?void 0:a.timeExtent,$=>{D.value=Z($)},{initial:!0}),await c.goTo({target:E.fullExtent||I.map($=>$.geometry),tilt:55},{duration:800}).catch(()=>{})}async function J(){if(!(!S.value||f.value||v.value)){v.value=!0,g("正在生成时序样例并启动 TimeSlider…");try{q(),f.value=!0,await me(),await new Promise(e=>requestAnimationFrame(()=>requestAnimationFrame(e))),await ne(),g(`已加载 ${b*k} 个监测点（近 ${b} 个月），可拖动或播放时间轴`,"ok")}catch(e){console.error("[timeSlider]",e),O(),R(),g(`启动失败：${(e==null?void 0:e.message)||e}`,"error")}finally{v.value=!1}}}function te(){O(),R(),g("已关闭时序控件并清除样例点")}function ae(){if(!a)return;a.mode=s.value;const e=a.fullTimeExtent;if(e!=null&&e.start){if(s.value==="instant")a.timeExtent=new T({start:e.start,end:e.start});else if(s.value==="cumulative-from-start"){const r=new Date(e.start);r.setMonth(r.getMonth()+1),r.setDate(0),r.setHours(23,59,59,999),a.timeExtent=new T({start:null,end:r})}else{const r=new Date(e.start);r.setMonth(r.getMonth()+1),r.setDate(0),r.setHours(23,59,59,999),a.timeExtent=new T({start:e.start,end:r})}g(s.value==="time-window"?"已切换为时间窗口模式":s.value==="cumulative-from-start"?"已切换为累计模式（从头）":"已切换为瞬时模式","ok")}}return ie(async()=>{try{const e=await ve();c=P(e.view),l=P(e.map),S.value=!0,q(),g("地图就绪。点击「加载并启动」生成时序监测点"),await J()}catch(e){console.error("[timeSlider]",e),g((e==null?void 0:e.message)||"地图未就绪","error")}}),le(()=>{O(),R(),c=null,l=null}),(e,r)=>{const n=W("el-radio"),i=W("el-radio-group"),d=W("WidgetShell");return A(),C(ce,null,[_(d,{title:"时序数据",position:"left-top","max-width":380,source:se(ye)},{footer:w(()=>[m("div",xe,[m("button",{type:"button",class:"theme-btn theme-btn--ghost",disabled:!S.value||!f.value||v.value,onClick:te}," 关闭 ",8,be),m("button",{type:"button",class:"theme-btn theme-btn--primary",disabled:!S.value||f.value||v.value,onClick:J},U(v.value?"加载中…":"加载并启动"),9,Te)])]),default:w(()=>[r[5]||(r[5]=m("p",{class:"hint"},[x(" 使用 "),m("code",null,"TimeSlider"),x(" 驱动视图 "),m("code",null,"timeExtent"),x("，过滤带时间字段的监测点。样例为本地生成的时序点，不依赖外网服务。 ")],-1)),m("div",he,[r[4]||(r[4]=m("span",{class:"label"},"播放模式",-1)),_(i,{modelValue:s.value,"onUpdate:modelValue":r[0]||(r[0]=o=>s.value=o),disabled:!S.value||!f.value||v.value,onChange:ae},{default:w(()=>[_(n,{value:"time-window"},{default:w(()=>[...r[1]||(r[1]=[x("时间窗口",-1)])]),_:1}),_(n,{value:"cumulative-from-start"},{default:w(()=>[...r[2]||(r[2]=[x("累计（从头）",-1)])]),_:1}),_(n,{value:"instant"},{default:w(()=>[...r[3]||(r[3]=[x("瞬时",-1)])]),_:1})]),_:1},8,["modelValue","disabled"])]),H.value?(A(),C("p",{key:0,class:fe(["status",B.value])},U(H.value),3)):Y("",!0),D.value?(A(),C("p",we,"当前："+U(D.value),1)):Y("",!0)]),_:1},8,["source"]),j.value&&f.value?(A(),de(ue,{key:0,to:G.value},[m("div",{ref_key:"sliderHostRef",ref:N,class:"time-slider-host"},null,512)],8,["to"])):Y("",!0)],64)}}}),Re=oe(Se,[["__scopeId","data-v-8af74791"]]);export{Re as default};
