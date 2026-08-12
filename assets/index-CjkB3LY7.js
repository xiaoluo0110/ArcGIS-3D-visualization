import{_ as X,X as Y,o as J,m as U,l as j,a as K,c as Q,w as V,u as Z,r as p,E as A,b as ee,k as T,d as S,e as l,f as B,g as R,F as ne,h as re,j as I,Y as te,t as f,v as ae,n as oe,i as L}from"./index-DicjBakf.js";import{w as ie}from"./waitForMapView-tLU6yz8E.js";const le=`<!--\r
 * @Author: luobr\r
 * @Date: 2026-07-16 20:00:00\r
 * @LastEditors: luobr\r
 * @LastEditTime: 2026-07-16 21:20:00\r
 * @Description: 天气模拟 — 晴 / 雨 / 雪 / 雾（environment.weather）\r
-->\r
<template>\r
  <WidgetShell title="天气模拟" position="left-top" :max-width="400" :source="source">\r
    <p class="hint">\r
      通过 <code>view.environment.weather</code> 切换晴、雨、雪、雾（API 4.22+，本项目\r
      4.34）。须开启大气、全球场景，并靠近地面；若看不到效果，先点「飞到低空预览」。\r
    </p>\r
\r
    <div class="weather-types" role="radiogroup" aria-label="天气类型">\r
      <label v-for="opt in weatherOptions" :key="opt.value" class="weather-type">\r
        <input\r
          v-model="weatherType"\r
          type="radio"\r
          name="weatherType"\r
          :value="opt.value"\r
          :disabled="!mapReady"\r
        />\r
        <span>{{ opt.label }}</span>\r
      </label>\r
    </div>\r
\r
    <label class="field">\r
      <span>{{ intensityLabel }}：{{ intensityPct }}%</span>\r
      <input\r
        v-model.number="intensity"\r
        type="range"\r
        min="0"\r
        max="100"\r
        step="5"\r
        :disabled="!mapReady"\r
      />\r
    </label>\r
\r
    <p v-if="statusText" class="status" :class="statusType">{{ statusText }}</p>\r
    <p v-if="weatherHint" class="hint-warn">{{ weatherHint }}</p>\r
\r
    <template #footer>\r
      <div class="actions actions--stack">\r
        <div class="actions__row">\r
          <button\r
            type="button"\r
            class="theme-btn theme-btn--ghost"\r
            :disabled="!mapReady || flying"\r
            @click="flyNearGround"\r
          >\r
            {{ flying ? '飞行中…' : '飞到低空预览' }}\r
          </button>\r
          <button\r
            type="button"\r
            class="theme-btn theme-btn--primary"\r
            :disabled="!mapReady"\r
            @click="applyWeather"\r
          >\r
            应用天气\r
          </button>\r
        </div>\r
        <button\r
          type="button"\r
          class="theme-btn theme-btn--ghost theme-btn--full"\r
          :disabled="!mapReady"\r
          @click="resetWeather"\r
        >\r
          恢复默认\r
        </button>\r
      </div>\r
    </template>\r
  </WidgetShell>\r
</template>\r
\r
<script setup>\r
import { ref, computed, watch, onMounted, onBeforeUnmount, markRaw } from 'vue'\r
import { loadModules } from 'esri-loader'\r
import { ElMessage } from 'element-plus'\r
import { waitForMapView } from '@/sdk/waitForMapView.js'\r
import source from './index.vue?raw'\r
\r
defineOptions({ name: 'weatherSimulation' })\r
\r
const weatherOptions = [\r
  { value: 'sunny', label: '晴' },\r
  { value: 'rainy', label: '雨' },\r
  { value: 'snowy', label: '雪' },\r
  { value: 'foggy', label: '雾' },\r
]\r
\r
/** 官方天气类构造器（加载后赋值） */\r
let WeatherCtors = null\r
\r
let view = null\r
let savedWeather = null\r
let savedAtmosphere = null\r
let savedStars = null\r
let cameraWatch = null\r
\r
const mapReady = ref(false)\r
const weatherType = ref('rainy')\r
const intensity = ref(80)\r
const flying = ref(false)\r
const weatherAvailable = ref(false)\r
const statusText = ref('')\r
const statusType = ref('info')\r
\r
const intensityPct = computed(() => Math.round(intensity.value))\r
const intensityLabel = computed(() => {\r
  switch (weatherType.value) {\r
    case 'rainy':\r
    case 'snowy':\r
      return '降水强度'\r
    case 'foggy':\r
      return '雾强度'\r
    default:\r
      return '云量'\r
  }\r
})\r
\r
const weatherHint = computed(() => {\r
  if (!mapReady.value) return ''\r
  if (!weatherAvailable.value) {\r
    return '当前视角天气可视化不可用（过高或大气未开）。请点「飞到低空预览」后再看雨/雪/雾。'\r
  }\r
  return ''\r
})\r
\r
function setStatus(text, type = 'info') {\r
  statusText.value = text\r
  statusType.value = type\r
}\r
\r
function refreshAvailability() {\r
  weatherAvailable.value = !!view?.environment?.weatherAvailable\r
}\r
\r
function cloneWeather(weather) {\r
  if (!weather) return { type: 'sunny', cloudCover: 0.5 }\r
  const type = weather.type || 'sunny'\r
  const cloned = { type }\r
  if (typeof weather.cloudCover === 'number') cloned.cloudCover = weather.cloudCover\r
  if (typeof weather.precipitation === 'number') cloned.precipitation = weather.precipitation\r
  if (typeof weather.fogStrength === 'number') cloned.fogStrength = weather.fogStrength\r
  return cloned\r
}\r
\r
async function loadWeatherModules() {\r
  if (WeatherCtors) return WeatherCtors\r
  const [SunnyWeather, RainyWeather, SnowyWeather, FoggyWeather] = await loadModules([\r
    'esri/views/3d/environment/SunnyWeather',\r
    'esri/views/3d/environment/RainyWeather',\r
    'esri/views/3d/environment/SnowyWeather',\r
    'esri/views/3d/environment/FoggyWeather',\r
  ])\r
  WeatherCtors = { SunnyWeather, RainyWeather, SnowyWeather, FoggyWeather }\r
  return WeatherCtors\r
}\r
\r
function prepareEnvironment() {\r
  if (!view?.environment) return\r
  view.environment.atmosphereEnabled = true\r
  if (view.environment.starsEnabled === false) {\r
    view.environment.starsEnabled = true\r
  }\r
  // 高品质大气有助于云层/雾可见（部分版本支持）\r
  try {\r
    if (view.environment.atmosphere) {\r
      view.environment.atmosphere.quality = 'high'\r
    }\r
  } catch {\r
    /* ignore */\r
  }\r
}\r
\r
function buildWeatherInstance(ctors) {\r
  const t = Math.min(1, Math.max(0, intensity.value / 100))\r
  const { SunnyWeather, RainyWeather, SnowyWeather, FoggyWeather } = ctors\r
\r
  switch (weatherType.value) {\r
    case 'rainy':\r
      return new RainyWeather({\r
        cloudCover: Math.min(1, 0.55 + t * 0.45),\r
        precipitation: Math.max(0.15, t),\r
      })\r
    case 'snowy':\r
      return new SnowyWeather({\r
        cloudCover: Math.min(1, 0.55 + t * 0.45),\r
        precipitation: Math.max(0.15, t),\r
      })\r
    case 'foggy':\r
      return new FoggyWeather({\r
        fogStrength: Math.max(0.2, t),\r
      })\r
    case 'sunny':\r
    default:\r
      return new SunnyWeather({\r
        cloudCover: t,\r
      })\r
  }\r
}\r
\r
/** 无构造器时回退 autocast 对象 */\r
function buildWeatherConfig() {\r
  const t = Math.min(1, Math.max(0, intensity.value / 100))\r
  switch (weatherType.value) {\r
    case 'rainy':\r
      return {\r
        type: 'rainy',\r
        cloudCover: Math.min(1, 0.55 + t * 0.45),\r
        precipitation: Math.max(0.15, t),\r
      }\r
    case 'snowy':\r
      return {\r
        type: 'snowy',\r
        cloudCover: Math.min(1, 0.55 + t * 0.45),\r
        precipitation: Math.max(0.15, t),\r
      }\r
    case 'foggy':\r
      return {\r
        type: 'foggy',\r
        fogStrength: Math.max(0.2, t),\r
      }\r
    case 'sunny':\r
    default:\r
      return {\r
        type: 'sunny',\r
        cloudCover: t,\r
      }\r
  }\r
}\r
\r
async function applyWeather() {\r
  if (!view?.environment) {\r
    ElMessage.warning('地图尚未就绪')\r
    return\r
  }\r
  try {\r
    prepareEnvironment()\r
    let weatherObj\r
    try {\r
      const ctors = await loadWeatherModules()\r
      weatherObj = markRaw(buildWeatherInstance(ctors))\r
    } catch (loadErr) {\r
      console.warn('[weatherSimulation] weather modules fallback to autocast', loadErr)\r
      weatherObj = buildWeatherConfig()\r
    }\r
    view.environment.weather = weatherObj\r
    refreshAvailability()\r
\r
    const label =\r
      weatherOptions.find((o) => o.value === weatherType.value)?.label || weatherType.value\r
    const avail = weatherAvailable.value ? '可视' : '当前视角可能不可见'\r
    setStatus(\`已应用「\${label}」，强度 \${intensityPct.value}%（\${avail}）\`, 'ok')\r
\r
    if (!weatherAvailable.value && weatherType.value !== 'sunny') {\r
      ElMessage.info('天气已设置，但当前视角效果较弱，建议「飞到低空预览」')\r
    }\r
  } catch (err) {\r
    console.error('[weatherSimulation]', err)\r
    setStatus(\`应用失败：\${err?.message || err}\`, 'error')\r
    ElMessage.error('天气设置失败')\r
  }\r
}\r
\r
async function flyNearGround() {\r
  if (!view) return\r
  flying.value = true\r
  setStatus('正在飞到低空预览位置…')\r
  try {\r
    const center = view.center\r
    const lng = center?.longitude ?? view.camera?.position?.longitude ?? 113.257\r
    const lat = center?.latitude ?? view.camera?.position?.latitude ?? 35.173\r
    await view.goTo(\r
      {\r
        position: {\r
          longitude: lng,\r
          latitude: lat,\r
          z: 400,\r
        },\r
        heading: view.camera?.heading ?? 0,\r
        tilt: 75,\r
      },\r
      { duration: 1200 }\r
    )\r
    prepareEnvironment()\r
    refreshAvailability()\r
    await applyWeather()\r
    setStatus(\r
      weatherAvailable.value\r
        ? '已到达低空，天气效果应更明显'\r
        : '已到达低空；若仍不可见，请稍等场景加载后再试',\r
      weatherAvailable.value ? 'ok' : 'info'\r
    )\r
  } catch (err) {\r
    if (err?.name !== 'AbortError') {\r
      console.error('[weatherSimulation] fly', err)\r
      setStatus(\`飞行失败：\${err?.message || err}\`, 'error')\r
    }\r
  } finally {\r
    flying.value = false\r
  }\r
}\r
\r
function resetWeather() {\r
  if (!view?.environment) return\r
  try {\r
    view.environment.weather = cloneWeather(savedWeather) || { type: 'sunny', cloudCover: 0.5 }\r
    if (typeof savedAtmosphere === 'boolean') {\r
      view.environment.atmosphereEnabled = savedAtmosphere\r
    }\r
    if (typeof savedStars === 'boolean') {\r
      view.environment.starsEnabled = savedStars\r
    }\r
    const w = view.environment.weather\r
    weatherType.value = w?.type && weatherOptions.some((o) => o.value === w.type) ? w.type : 'sunny'\r
    if (typeof w?.precipitation === 'number') {\r
      intensity.value = Math.round(w.precipitation * 100)\r
    } else if (typeof w?.fogStrength === 'number') {\r
      intensity.value = Math.round(w.fogStrength * 100)\r
    } else if (typeof w?.cloudCover === 'number') {\r
      intensity.value = Math.round(w.cloudCover * 100)\r
    } else {\r
      intensity.value = 50\r
    }\r
    refreshAvailability()\r
    setStatus('已恢复进入页面前的天气', 'ok')\r
  } catch (err) {\r
    console.error('[weatherSimulation] reset', err)\r
    setStatus(\`恢复失败：\${err?.message || err}\`, 'error')\r
  }\r
}\r
\r
watch([weatherType, intensity], () => {\r
  if (!mapReady.value) return\r
  applyWeather()\r
})\r
\r
onMounted(async () => {\r
  try {\r
    const ready = await waitForMapView()\r
    view = markRaw(ready.view)\r
    savedWeather = cloneWeather(view.environment?.weather)\r
    savedAtmosphere =\r
      typeof view.environment?.atmosphereEnabled === 'boolean'\r
        ? view.environment.atmosphereEnabled\r
        : true\r
    savedStars =\r
      typeof view.environment?.starsEnabled === 'boolean' ? view.environment.starsEnabled : true\r
\r
    prepareEnvironment()\r
    try {\r
      await loadWeatherModules()\r
    } catch (err) {\r
      console.warn('[weatherSimulation] modules preload', err)\r
    }\r
\r
    const [reactiveUtils] = await loadModules(['esri/core/reactiveUtils'])\r
    cameraWatch?.remove?.()\r
    cameraWatch = reactiveUtils.watch(\r
      () => view?.camera,\r
      () => refreshAvailability()\r
    )\r
    refreshAvailability()\r
    mapReady.value = true\r
    await applyWeather()\r
  } catch (err) {\r
    console.error('[weatherSimulation]', err)\r
    setStatus(err?.message || '地图未就绪', 'error')\r
  }\r
})\r
\r
onBeforeUnmount(() => {\r
  cameraWatch?.remove?.()\r
  cameraWatch = null\r
  if (view?.environment) {\r
    try {\r
      view.environment.weather = cloneWeather(savedWeather) || { type: 'sunny', cloudCover: 0.5 }\r
      if (typeof savedAtmosphere === 'boolean') {\r
        view.environment.atmosphereEnabled = savedAtmosphere\r
      }\r
      if (typeof savedStars === 'boolean') {\r
        view.environment.starsEnabled = savedStars\r
      }\r
    } catch {\r
      /* ignore */\r
    }\r
  }\r
  view = null\r
  savedWeather = null\r
  savedAtmosphere = null\r
  savedStars = null\r
  WeatherCtors = null\r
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
.hint-warn {\r
  margin: 8px 0 0;\r
  font-size: 12px;\r
  line-height: 1.45;\r
  color: #b54708;\r
}\r
\r
.weather-types {\r
  display: grid;\r
  grid-template-columns: repeat(4, 1fr);\r
  gap: 6px;\r
  margin-bottom: 12px;\r
}\r
\r
.weather-type {\r
  display: flex;\r
  align-items: center;\r
  justify-content: center;\r
  gap: 4px;\r
  padding: 8px 4px;\r
  border-radius: 8px;\r
  border: 1px solid var(--border-color, #d0d7de);\r
  font-size: 12px;\r
  color: var(--color-text, #303133);\r
  cursor: pointer;\r
  user-select: none;\r
\r
  input {\r
    margin: 0;\r
  }\r
\r
  &:has(input:checked) {\r
    border-color: var(--color-accent-strong, #409eff);\r
    background: color-mix(in srgb, var(--color-accent, #409eff) 12%, transparent);\r
    color: var(--color-accent-strong, #409eff);\r
    font-weight: 600;\r
  }\r
}\r
\r
.field {\r
  display: flex;\r
  flex-direction: column;\r
  gap: 6px;\r
  font-size: 12px;\r
  color: var(--color-text, #303133);\r
\r
  input[type='range'] {\r
    width: 100%;\r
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
`,se={class:"weather-types",role:"radiogroup","aria-label":"天气类型"},ue=["value","disabled"],ce={class:"field"},de=["disabled"],he={key:1,class:"hint-warn"},pe={class:"actions actions--stack"},ve={class:"actions__row"},ye=["disabled"],me=["disabled"],fe=["disabled"],we=Object.assign({name:"weatherSimulation"},{__name:"index",setup(be){const M=[{value:"sunny",label:"晴"},{value:"rainy",label:"雨"},{value:"snowy",label:"雪"},{value:"foggy",label:"雾"}];let w=null,n=null,g=null,v=null,y=null,s=null;const d=p(!1),u=p("rainy"),c=p(80),x=p(!1),m=p(!1),C=p(""),F=p("info"),O=T(()=>Math.round(c.value)),N=T(()=>{switch(u.value){case"rainy":case"snowy":return"降水强度";case"foggy":return"雾强度";default:return"云量"}}),$=T(()=>d.value?m.value?"":"当前视角天气可视化不可用（过高或大气未开）。请点「飞到低空预览」后再看雨/雪/雾。":"");function h(e,r="info"){C.value=e,F.value=r}function b(){var e;m.value=!!((e=n==null?void 0:n.environment)!=null&&e.weatherAvailable)}function E(e){if(!e)return{type:"sunny",cloudCover:.5};const o={type:e.type||"sunny"};return typeof e.cloudCover=="number"&&(o.cloudCover=e.cloudCover),typeof e.precipitation=="number"&&(o.precipitation=e.precipitation),typeof e.fogStrength=="number"&&(o.fogStrength=e.fogStrength),o}async function z(){if(w)return w;const[e,r,o,i]=await j(["esri/views/3d/environment/SunnyWeather","esri/views/3d/environment/RainyWeather","esri/views/3d/environment/SnowyWeather","esri/views/3d/environment/FoggyWeather"]);return w={SunnyWeather:e,RainyWeather:r,SnowyWeather:o,FoggyWeather:i},w}function k(){if(n!=null&&n.environment){n.environment.atmosphereEnabled=!0,n.environment.starsEnabled===!1&&(n.environment.starsEnabled=!0);try{n.environment.atmosphere&&(n.environment.atmosphere.quality="high")}catch{}}}function P(e){const r=Math.min(1,Math.max(0,c.value/100)),{SunnyWeather:o,RainyWeather:i,SnowyWeather:t,FoggyWeather:a}=e;switch(u.value){case"rainy":return new i({cloudCover:Math.min(1,.55+r*.45),precipitation:Math.max(.15,r)});case"snowy":return new t({cloudCover:Math.min(1,.55+r*.45),precipitation:Math.max(.15,r)});case"foggy":return new a({fogStrength:Math.max(.2,r)});case"sunny":default:return new o({cloudCover:r})}}function D(){const e=Math.min(1,Math.max(0,c.value/100));switch(u.value){case"rainy":return{type:"rainy",cloudCover:Math.min(1,.55+e*.45),precipitation:Math.max(.15,e)};case"snowy":return{type:"snowy",cloudCover:Math.min(1,.55+e*.45),precipitation:Math.max(.15,e)};case"foggy":return{type:"foggy",fogStrength:Math.max(.2,e)};case"sunny":default:return{type:"sunny",cloudCover:e}}}async function W(){var e;if(!(n!=null&&n.environment)){A.warning("地图尚未就绪");return}try{k();let r;try{const t=await z();r=U(P(t))}catch(t){console.warn("[weatherSimulation] weather modules fallback to autocast",t),r=D()}n.environment.weather=r,b();const o=((e=M.find(t=>t.value===u.value))==null?void 0:e.label)||u.value,i=m.value?"可视":"当前视角可能不可见";h(`已应用「${o}」，强度 ${O.value}%（${i}）`,"ok"),!m.value&&u.value!=="sunny"&&A.info("天气已设置，但当前视角效果较弱，建议「飞到低空预览」")}catch(r){console.error("[weatherSimulation]",r),h(`应用失败：${(r==null?void 0:r.message)||r}`,"error"),A.error("天气设置失败")}}async function H(){var e,r,o,i,t;if(n){x.value=!0,h("正在飞到低空预览位置…");try{const a=n.center,_=(a==null?void 0:a.longitude)??((r=(e=n.camera)==null?void 0:e.position)==null?void 0:r.longitude)??113.257,q=(a==null?void 0:a.latitude)??((i=(o=n.camera)==null?void 0:o.position)==null?void 0:i.latitude)??35.173;await n.goTo({position:{longitude:_,latitude:q,z:400},heading:((t=n.camera)==null?void 0:t.heading)??0,tilt:75},{duration:1200}),k(),b(),await W(),h(m.value?"已到达低空，天气效果应更明显":"已到达低空；若仍不可见，请稍等场景加载后再试",m.value?"ok":"info")}catch(a){(a==null?void 0:a.name)!=="AbortError"&&(console.error("[weatherSimulation] fly",a),h(`飞行失败：${(a==null?void 0:a.message)||a}`,"error"))}finally{x.value=!1}}}function G(){if(n!=null&&n.environment)try{n.environment.weather=E(g)||{type:"sunny",cloudCover:.5},typeof v=="boolean"&&(n.environment.atmosphereEnabled=v),typeof y=="boolean"&&(n.environment.starsEnabled=y);const e=n.environment.weather;u.value=e!=null&&e.type&&M.some(r=>r.value===e.type)?e.type:"sunny",typeof(e==null?void 0:e.precipitation)=="number"?c.value=Math.round(e.precipitation*100):typeof(e==null?void 0:e.fogStrength)=="number"?c.value=Math.round(e.fogStrength*100):typeof(e==null?void 0:e.cloudCover)=="number"?c.value=Math.round(e.cloudCover*100):c.value=50,b(),h("已恢复进入页面前的天气","ok")}catch(e){console.error("[weatherSimulation] reset",e),h(`恢复失败：${(e==null?void 0:e.message)||e}`,"error")}}return Y([u,c],()=>{d.value&&W()}),J(async()=>{var e,r,o,i;try{const t=await ie();n=U(t.view),g=E((e=n.environment)==null?void 0:e.weather),v=typeof((r=n.environment)==null?void 0:r.atmosphereEnabled)=="boolean"?n.environment.atmosphereEnabled:!0,y=typeof((o=n.environment)==null?void 0:o.starsEnabled)=="boolean"?n.environment.starsEnabled:!0,k();try{await z()}catch(_){console.warn("[weatherSimulation] modules preload",_)}const[a]=await j(["esri/core/reactiveUtils"]);(i=s==null?void 0:s.remove)==null||i.call(s),s=a.watch(()=>n==null?void 0:n.camera,()=>b()),b(),d.value=!0,await W()}catch(t){console.error("[weatherSimulation]",t),h((t==null?void 0:t.message)||"地图未就绪","error")}}),K(()=>{var e;if((e=s==null?void 0:s.remove)==null||e.call(s),s=null,n!=null&&n.environment)try{n.environment.weather=E(g)||{type:"sunny",cloudCover:.5},typeof v=="boolean"&&(n.environment.atmosphereEnabled=v),typeof y=="boolean"&&(n.environment.starsEnabled=y)}catch{}n=null,g=null,v=null,y=null,w=null}),(e,r)=>{const o=ee("WidgetShell");return S(),Q(o,{title:"天气模拟",position:"left-top","max-width":400,source:Z(le)},{footer:V(()=>[l("div",pe,[l("div",ve,[l("button",{type:"button",class:"theme-btn theme-btn--ghost",disabled:!d.value||x.value,onClick:H},f(x.value?"飞行中…":"飞到低空预览"),9,ye),l("button",{type:"button",class:"theme-btn theme-btn--primary",disabled:!d.value,onClick:W}," 应用天气 ",8,me)]),l("button",{type:"button",class:"theme-btn theme-btn--ghost theme-btn--full",disabled:!d.value,onClick:G}," 恢复默认 ",8,fe)])]),default:V(()=>[r[2]||(r[2]=l("p",{class:"hint"},[B(" 通过 "),l("code",null,"view.environment.weather"),B(" 切换晴、雨、雪、雾（API 4.22+，本项目 4.34）。须开启大气、全球场景，并靠近地面；若看不到效果，先点「飞到低空预览」。 ")],-1)),l("div",se,[(S(),R(ne,null,re(M,i=>l("label",{key:i.value,class:"weather-type"},[I(l("input",{"onUpdate:modelValue":r[0]||(r[0]=t=>u.value=t),type:"radio",name:"weatherType",value:i.value,disabled:!d.value},null,8,ue),[[te,u.value]]),l("span",null,f(i.label),1)])),64))]),l("label",ce,[l("span",null,f(N.value)+"："+f(O.value)+"%",1),I(l("input",{"onUpdate:modelValue":r[1]||(r[1]=i=>c.value=i),type:"range",min:"0",max:"100",step:"5",disabled:!d.value},null,8,de),[[ae,c.value,void 0,{number:!0}]])]),C.value?(S(),R("p",{key:0,class:oe(["status",F.value])},f(C.value),3)):L("",!0),$.value?(S(),R("p",he,f($.value),1)):L("",!0)]),_:1},8,["source"])}}}),We=X(we,[["__scopeId","data-v-d52b0e97"]]);export{We as default};
