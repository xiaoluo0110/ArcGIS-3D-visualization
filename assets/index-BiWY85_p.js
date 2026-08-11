import{_ as k,r as i,x as y,C as S,D as C,G as E,o as I,m as M,a as B,c as A,w as g,u as h,b as F,d as s,e as d,g as l,F as U,h as N,n as w,t as b,i as R,H as D,l as V,E as W,I as $}from"./index-DQEUNMe_.js";import{w as z}from"./waitForMapView-tLU6yz8E.js";const j=`<!--\r
 * @Author: luobr\r
 * @Date: 2022-04-12 23:04:19\r
 * @LastEditors: luobr
 * @LastEditTime: 2026-07-16 21:20:00
 * @Description: 天地图说明页（底图已全局加载，切换器常驻右下角）\r
-->\r
<template>\r
  <WidgetShell title="天地图" position="left-top" :max-width="360" :source="source">\r
    <p class="hint">\r
      天地图已作为全局默认底图加载到所有页面。可在本面板切换类型，或打开右下角切换器。\r
    </p>\r
\r
    <div class="basemap-grid" role="listbox" aria-label="天地图底图类型">\r
      <button\r
        v-for="item in options"\r
        :key="item.id"\r
        type="button"\r
        class="basemap-card"\r
        :class="{ active: currentType === item.id }"\r
        role="option"\r
        :aria-selected="currentType === item.id"\r
        :disabled="!mapReady || switching"\r
        @click="switchType(item.id)"\r
      >\r
        <img v-if="item.cover" :src="item.cover" :alt="item.label" />\r
        <span v-else class="basemap-fallback">{{ item.label }}</span>\r
        <em>{{ item.label }}</em>\r
      </button>\r
    </div>\r
\r
    <p v-if="statusText" class="status" :class="statusType">{{ statusText }}</p>\r
\r
    <template #footer>\r
      <button\r
        type="button"\r
        class="theme-btn theme-btn--primary"\r
        :disabled="!mapReady"\r
        @click="focusSwitcher"\r
      >\r
        高亮右下角切换器\r
      </button>\r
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
  TIANDITU_BASEMAPS,\r
  TIANDITU_FOCUS_SWITCHER_EVENT,\r
  getStoredBasemapType,\r
  switchTiandituBasemap,\r
} from '@/sdk/tianditu.js'\r
import imgCover from './img/img-c.png'\r
import vecCover from './img/vec_c.png'\r
import source from './index.vue?raw'\r
\r
let map = null\r
\r
const mapReady = ref(false)\r
const switching = ref(false)\r
const currentType = ref(getStoredBasemapType())\r
const statusText = ref('')\r
const statusType = ref('info')\r
\r
const options = TIANDITU_BASEMAPS.map((item) => ({\r
  ...item,\r
  cover: item.id === 'img' ? imgCover : item.id === 'vec' ? vecCover : null,\r
}))\r
\r
function setStatus(text, type = 'info') {\r
  statusText.value = text\r
  statusType.value = type\r
}\r
\r
function syncTypeFromGlobal() {\r
  currentType.value = window.ArcCIM?.basemapType || getStoredBasemapType()\r
}\r
\r
async function switchType(nextType) {\r
  if (!map || nextType === currentType.value || switching.value) return\r
  switching.value = true\r
  setStatus('正在切换底图…')\r
  try {\r
    await switchTiandituBasemap(map, nextType, loadModules)\r
    currentType.value = nextType\r
    const label = options.find((o) => o.id === nextType)?.label || nextType\r
    setStatus(\`当前底图：\${label}\`, 'ok')\r
  } catch (err) {\r
    console.error('[loadtianditu]', err)\r
    setStatus(\`切换失败：\${err?.message || err}\`, 'error')\r
    ElMessage.error('天地图切换失败')\r
  } finally {\r
    switching.value = false\r
  }\r
}\r
\r
function focusSwitcher() {\r
  window.dispatchEvent(new CustomEvent(TIANDITU_FOCUS_SWITCHER_EVENT))\r
  setStatus('已高亮右下角底图切换器', 'ok')\r
}\r
\r
onMounted(async () => {\r
  try {\r
    const ready = await waitForMapView()\r
    map = markRaw(ready.map)\r
    mapReady.value = true\r
    syncTypeFromGlobal()\r
    const label = options.find((o) => o.id === currentType.value)?.label || currentType.value\r
    setStatus(\`地图就绪 · 当前底图：\${label}\`)\r
  } catch (err) {\r
    console.error('[loadtianditu]', err)\r
    setStatus(err?.message || '地图未就绪', 'error')\r
  }\r
})\r
\r
onBeforeUnmount(() => {\r
  map = null\r
})\r
<\/script>\r
\r
<style scoped lang="scss">\r
.hint {\r
  margin: 0 0 12px;\r
  font-size: 12px;\r
  line-height: 1.5;\r
  color: var(--color-text-secondary, #656d76);\r
}\r
\r
.basemap-grid {\r
  display: flex;\r
  gap: 10px;\r
  flex-wrap: wrap;\r
}\r
\r
.basemap-card {\r
  position: relative;\r
  width: 88px;\r
  height: 88px;\r
  padding: 0;\r
  border: 2px solid color-mix(in srgb, var(--border-color) 80%, #fff);\r
  border-radius: 8px;\r
  overflow: hidden;\r
  cursor: pointer;\r
  background: var(--bg-main, #f6f8fa);\r
  box-shadow: var(--shadow-soft, 0 1px 4px rgba(0, 0, 0, 0.08));\r
  transition:\r
    transform 0.2s ease,\r
    border-color 0.2s ease,\r
    opacity 0.2s ease;\r
\r
  img,\r
  .basemap-fallback {\r
    width: 100%;\r
    height: 100%;\r
    object-fit: cover;\r
    display: block;\r
  }\r
\r
  .basemap-fallback {\r
    display: flex;\r
    align-items: center;\r
    justify-content: center;\r
    font-size: 14px;\r
    font-weight: 700;\r
    color: #fff;\r
    background: linear-gradient(\r
      145deg,\r
      color-mix(in srgb, var(--color-accent) 55%, #7a9e5c),\r
      color-mix(in srgb, var(--color-accent-strong) 40%, #3d5c3a) 55%,\r
      #c4a574\r
    );\r
  }\r
\r
  em {\r
    position: absolute;\r
    left: 0;\r
    right: 0;\r
    bottom: 0;\r
    padding: 2px 0;\r
    font-style: normal;\r
    font-size: 12px;\r
    font-weight: 600;\r
    color: #fff;\r
    text-align: center;\r
    background: color-mix(in srgb, var(--color-title, #1f2328) 55%, transparent);\r
  }\r
\r
  &:hover:not(:disabled) {\r
    transform: translateY(-2px);\r
  }\r
\r
  &.active {\r
    border-color: var(--color-accent-strong, #409eff);\r
    box-shadow: 0 0 0 2px color-mix(in srgb, var(--color-accent) 35%, transparent);\r
  }\r
\r
  &:disabled {\r
    opacity: 0.5;\r
    cursor: not-allowed;\r
  }\r
}\r
\r
.status {\r
  margin: 12px 0 0;\r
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
.theme-btn {\r
  width: 100%;\r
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
.theme-btn--primary {\r
  color: #fff;\r
  background: var(--color-accent-strong, #409eff);\r
  border-color: var(--color-accent-strong, #409eff);\r
  box-shadow: 0 6px 16px color-mix(in srgb, var(--color-accent) 35%, transparent);\r
}\r
</style>\r
`,G={class:"basemap-grid",role:"listbox","aria-label":"天地图底图类型"},H=["aria-selected","disabled","onClick"],L=["src","alt"],O={key:1,class:"basemap-fallback"},P=["disabled"],Y={__name:"index",setup(q){let c=null;const u=i(!1),p=i(!1),a=i(y()),m=i(""),v=i("info"),f=S.map(r=>({...r,cover:r.id==="img"?C:r.id==="vec"?E:null}));function o(r,n="info"){m.value=r,v.value=n}function x(){var r;a.value=((r=window.ArcCIM)==null?void 0:r.basemapType)||y()}async function T(r){var n;if(!(!c||r===a.value||p.value)){p.value=!0,o("正在切换底图…");try{await D(c,r,V),a.value=r;const t=((n=f.find(e=>e.id===r))==null?void 0:n.label)||r;o(`当前底图：${t}`,"ok")}catch(t){console.error("[loadtianditu]",t),o(`切换失败：${(t==null?void 0:t.message)||t}`,"error"),W.error("天地图切换失败")}finally{p.value=!1}}}function _(){window.dispatchEvent(new CustomEvent($)),o("已高亮右下角底图切换器","ok")}return I(async()=>{var r;try{const n=await z();c=M(n.map),u.value=!0,x();const t=((r=f.find(e=>e.id===a.value))==null?void 0:r.label)||a.value;o(`地图就绪 · 当前底图：${t}`)}catch(n){console.error("[loadtianditu]",n),o((n==null?void 0:n.message)||"地图未就绪","error")}}),B(()=>{c=null}),(r,n)=>{const t=F("WidgetShell");return s(),A(t,{title:"天地图",position:"left-top","max-width":360,source:h(j)},{footer:g(()=>[d("button",{type:"button",class:"theme-btn theme-btn--primary",disabled:!u.value,onClick:_}," 高亮右下角切换器 ",8,P)]),default:g(()=>[n[0]||(n[0]=d("p",{class:"hint"}," 天地图已作为全局默认底图加载到所有页面。可在本面板切换类型，或打开右下角切换器。 ",-1)),d("div",G,[(s(!0),l(U,null,N(h(f),e=>(s(),l("button",{key:e.id,type:"button",class:w(["basemap-card",{active:a.value===e.id}]),role:"option","aria-selected":a.value===e.id,disabled:!u.value||p.value,onClick:J=>T(e.id)},[e.cover?(s(),l("img",{key:0,src:e.cover,alt:e.label},null,8,L)):(s(),l("span",O,b(e.label),1)),d("em",null,b(e.label),1)],10,H))),128))]),m.value?(s(),l("p",{key:0,class:w(["status",v.value])},b(m.value),3)):R("",!0)]),_:1},8,["source"])}}},X=k(Y,[["__scopeId","data-v-6a44690a"]]);export{X as default};
