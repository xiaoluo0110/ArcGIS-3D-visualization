import{_ as z,o as U,m as h,a as C,c as x,w as y,u as F,l as R,b as m,r as i,d as b,e as l,q as g,g as W,F as $,h as A,f as N,t as k}from"./index-DQEUNMe_.js";import{w as O}from"./waitForMapView-tLU6yz8E.js";import{z as _}from"./zoomToLayer-RXG33FUT.js";const j=`<!--\r
 * @Author: luobr\r
 * @Date: 2022-04-12 23:07:53\r
 * @LastEditors: luobr\r
 * @LastEditTime: 2026-07-16 21:20:00\r
 * @Description: 加载动态图层\r
-->\r
<template>\r
  <WidgetShell title="动态图层" position="left-top" :min-width="300" :max-width="420" :source="source">\r
    <div class="layer-panel">\r
      <div class="field">\r
        <span class="label">图层可见性</span>\r
        <el-checkbox-group v-model="checkLayer" @change="handlecheckedsubLayer">\r
          <el-checkbox\r
            v-for="layer in sublayers"\r
            :key="layer.id"\r
            :value="layer"\r
          >\r
            {{ layer.title }}\r
          </el-checkbox>\r
        </el-checkbox-group>\r
      </div>\r
      <div class="field">\r
        <span class="label">人口筛选（pop2000 &gt;）</span>\r
        <el-slider\r
          v-model="population"\r
          :min="0"\r
          :max="1000000"\r
          :step="10000"\r
          @change="changepopulationValue"\r
        />\r
      </div>\r
      <div class="field">\r
        <span class="label">图层透明度</span>\r
        <el-slider\r
          v-model="opacity"\r
          :min="0"\r
          :max="100"\r
          :format-tooltip="formatTooltip"\r
          @change="changeLayerOpacity"\r
        />\r
      </div>\r
    </div>\r
\r
    <template #footer>\r
      <div class="actions">\r
        <button\r
          type="button"\r
          class="theme-btn theme-btn--ghost"\r
          :disabled="!hasLayer || locating"\r
          @click="locateLayer"\r
        >\r
          {{ locating ? '定位中…' : '定位到图层' }}\r
        </button>\r
      </div>\r
    </template>\r
  </WidgetShell>\r
</template>\r
\r
<script setup>\r
import { ref, onMounted, onBeforeUnmount, markRaw } from 'vue'\r
import { loadModules } from 'esri-loader'\r
import { waitForMapView } from '@/sdk/waitForMapView.js'\r
import { zoomToLayer } from '@/sdk/zoomToLayer.js'\r
import source from './index.vue?raw'\r
\r
let view = null\r
let map = null\r
let currentlayer = null\r
\r
const opacity = ref(100)\r
const sublayers = ref([])\r
const checkLayer = ref([])\r
const population = ref(100000)\r
const locating = ref(false)\r
const hasLayer = ref(false)\r
\r
function formatTooltip(val) {\r
  return \`\${val}%\`\r
}\r
\r
function changeLayerOpacity(value) {\r
  const layer = map?.findLayerById('DinamicLayer')\r
  if (layer) {\r
    layer.opacity = value / 100\r
  }\r
}\r
\r
function handlecheckedsubLayer() {\r
  if (!currentlayer) return\r
  const visibleIds = checkLayer.value.map((layer) => layer.id)\r
  currentlayer.sublayers.forEach((sublayer) => {\r
    sublayer.visible = visibleIds.includes(sublayer.id)\r
  })\r
}\r
\r
function changepopulationValue() {\r
  if (!currentlayer) return\r
  const cities = currentlayer.findSublayerById(0)\r
  if (cities) {\r
    cities.definitionExpression = \`pop2000 > \${population.value}\`\r
  }\r
}\r
\r
async function locateLayer() {\r
  if (!currentlayer || !view) return\r
  locating.value = true\r
  try {\r
    await zoomToLayer(view, currentlayer)\r
  } finally {\r
    locating.value = false\r
  }\r
}\r
\r
function loadDamicLayer() {\r
  loadModules(['esri/layers/MapImageLayer']).then(([MapImageLayer]) => {\r
    if (!map) return\r
    const layer = new MapImageLayer({\r
      url: 'https://sampleserver6.arcgisonline.com/arcgis/rest/services/USA/MapServer',\r
      id: 'DinamicLayer',\r
    })\r
    currentlayer = markRaw(layer)\r
    map.add(layer)\r
    view.when(() => {\r
      layer.when(async () => {\r
        hasLayer.value = true\r
        await zoomToLayer(view, layer)\r
        const list = []\r
        layer.sublayers?.forEach((sublayer) => {\r
          list.push({\r
            id: sublayer.id,\r
            title: sublayer.title,\r
            visible: sublayer.visible,\r
          })\r
        })\r
        sublayers.value = list\r
        checkLayer.value = list.filter((item) => item.visible)\r
      })\r
    })\r
  })\r
}\r
\r
function removeLayer() {\r
  if (!map) return\r
  const layer = map.findLayerById('DinamicLayer')\r
  if (layer) {\r
    map.remove(layer)\r
  }\r
  currentlayer = null\r
  hasLayer.value = false\r
}\r
\r
onMounted(async () => {\r
  try {\r
    const ready = await waitForMapView()\r
    view = markRaw(ready.view)\r
    map = markRaw(ready.map)\r
    loadDamicLayer()\r
  } catch (err) {\r
    console.error('[loadMapImageLayer]', err)\r
  }\r
})\r
\r
onBeforeUnmount(() => {\r
  removeLayer()\r
})\r
<\/script>\r
\r
<style scoped lang="scss">\r
.layer-panel {\r
  display: flex;\r
  flex-direction: column;\r
  gap: 14px;\r
  text-align: left;\r
}\r
\r
.field {\r
  display: flex;\r
  flex-direction: column;\r
  gap: 8px;\r
}\r
\r
.label {\r
  font-size: 12px;\r
  font-weight: 600;\r
  color: var(--color-text-secondary, #656d76);\r
}\r
\r
.actions {\r
  display: flex;\r
  gap: 8px;\r
}\r
\r
.theme-btn {\r
  flex: 1;\r
  min-width: 0;\r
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
:deep(.el-checkbox-group) {\r
  display: flex;\r
  flex-direction: column;\r
  align-items: flex-start;\r
  gap: 4px;\r
}\r
\r
:deep(.el-slider) {\r
  width: 100%;\r
  padding: 0 8px;\r
}\r
</style>\r
`,q={class:"layer-panel"},G={class:"field"},H={class:"field"},J={class:"field"},K={class:"actions"},P=["disabled"],Q={__name:"index",setup(X){let s=null,n=null,t=null;const L=i(100),w=i([]),u=i([]),f=i(1e5),d=i(!1),v=i(!1);function V(e){return`${e}%`}function M(e){const r=n==null?void 0:n.findLayerById("DinamicLayer");r&&(r.opacity=e/100)}function I(){if(!t)return;const e=u.value.map(r=>r.id);t.sublayers.forEach(r=>{r.visible=e.includes(r.id)})}function B(){if(!t)return;const e=t.findSublayerById(0);e&&(e.definitionExpression=`pop2000 > ${f.value}`)}async function D(){if(!(!t||!s)){d.value=!0;try{await _(s,t)}finally{d.value=!1}}}function S(){R(["esri/layers/MapImageLayer"]).then(([e])=>{if(!n)return;const r=new e({url:"https://sampleserver6.arcgisonline.com/arcgis/rest/services/USA/MapServer",id:"DinamicLayer"});t=h(r),n.add(r),s.when(()=>{r.when(async()=>{var p;v.value=!0,await _(s,r);const c=[];(p=r.sublayers)==null||p.forEach(o=>{c.push({id:o.id,title:o.title,visible:o.visible})}),w.value=c,u.value=c.filter(o=>o.visible)})})})}function T(){if(!n)return;const e=n.findLayerById("DinamicLayer");e&&n.remove(e),t=null,v.value=!1}return U(async()=>{try{const e=await O();s=h(e.view),n=h(e.map),S()}catch(e){console.error("[loadMapImageLayer]",e)}}),C(()=>{T()}),(e,r)=>{const c=m("el-checkbox"),p=m("el-checkbox-group"),o=m("el-slider"),E=m("WidgetShell");return b(),x(E,{title:"动态图层",position:"left-top","min-width":300,"max-width":420,source:F(j)},{footer:y(()=>[l("div",K,[l("button",{type:"button",class:"theme-btn theme-btn--ghost",disabled:!v.value||d.value,onClick:D},k(d.value?"定位中…":"定位到图层"),9,P)])]),default:y(()=>[l("div",q,[l("div",G,[r[3]||(r[3]=l("span",{class:"label"},"图层可见性",-1)),g(p,{modelValue:u.value,"onUpdate:modelValue":r[0]||(r[0]=a=>u.value=a),onChange:I},{default:y(()=>[(b(!0),W($,null,A(w.value,a=>(b(),x(c,{key:a.id,value:a},{default:y(()=>[N(k(a.title),1)]),_:2},1032,["value"]))),128))]),_:1},8,["modelValue"])]),l("div",H,[r[4]||(r[4]=l("span",{class:"label"},"人口筛选（pop2000 >）",-1)),g(o,{modelValue:f.value,"onUpdate:modelValue":r[1]||(r[1]=a=>f.value=a),min:0,max:1e6,step:1e4,onChange:B},null,8,["modelValue"])]),l("div",J,[r[5]||(r[5]=l("span",{class:"label"},"图层透明度",-1)),g(o,{modelValue:L.value,"onUpdate:modelValue":r[2]||(r[2]=a=>L.value=a),min:0,max:100,"format-tooltip":V,onChange:M},null,8,["modelValue"])])])]),_:1},8,["source"])}}},er=z(Q,[["__scopeId","data-v-91587b51"]]);export{er as default};
