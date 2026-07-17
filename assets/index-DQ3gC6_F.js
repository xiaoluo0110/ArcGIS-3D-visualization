import{_ as B,o as E,m,a as D,c as x,w as f,u as S,l as U,b as u,r as d,d as v,e as t,q as h,g as T,F,h as C,f as R,t as W}from"./index-KPTzmcoZ.js";import{w as $}from"./waitForMapView-tLU6yz8E.js";const A=`<!--\r
 * @Author: luobr\r
 * @Date: 2022-04-12 23:07:53\r
 * @LastEditors: luobr
 * @LastEditTime: 2026-07-16 21:20:00
 * @Description: 加载动态图层\r
-->\r
<template>\r
  <WidgetShell title="动态图层" position="left-top" :max-width="320" :source="source">\r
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
  </WidgetShell>\r
</template>\r
\r
<script setup>\r
import { ref, onMounted, onBeforeUnmount, markRaw } from 'vue'\r
import { loadModules } from 'esri-loader'\r
import { waitForMapView } from '@/sdk/waitForMapView.js'\r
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
      layer.when(() => {\r
        if (layer.fullExtent) view.goTo(layer.fullExtent).catch(() => {})\r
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
`,N={class:"layer-panel"},O={class:"field"},j={class:"field"},q={class:"field"},z={__name:"index",setup(G){let p=null,n=null,i=null;const b=d(100),g=d([]),s=d([]),y=d(1e5);function w(r){return`${r}%`}function L(r){const e=n==null?void 0:n.findLayerById("DinamicLayer");e&&(e.opacity=r/100)}function k(){if(!i)return;const r=s.value.map(e=>e.id);i.sublayers.forEach(e=>{e.visible=r.includes(e.id)})}function _(){if(!i)return;const r=i.findSublayerById(0);r&&(r.definitionExpression=`pop2000 > ${y.value}`)}function V(){U(["esri/layers/MapImageLayer"]).then(([r])=>{if(!n)return;const e=new r({url:"https://sampleserver6.arcgisonline.com/arcgis/rest/services/USA/MapServer",id:"DinamicLayer"});i=m(e),n.add(e),p.when(()=>{e.when(()=>{var c;e.fullExtent&&p.goTo(e.fullExtent).catch(()=>{});const o=[];(c=e.sublayers)==null||c.forEach(l=>{o.push({id:l.id,title:l.title,visible:l.visible})}),g.value=o,s.value=o.filter(l=>l.visible)})})})}function M(){if(!n)return;const r=n.findLayerById("DinamicLayer");r&&n.remove(r),i=null}return E(async()=>{try{const r=await $();p=m(r.view),n=m(r.map),V()}catch(r){console.error("[loadMapImageLayer]",r)}}),D(()=>{M()}),(r,e)=>{const o=u("el-checkbox"),c=u("el-checkbox-group"),l=u("el-slider"),I=u("WidgetShell");return v(),x(I,{title:"动态图层",position:"left-top","max-width":320,source:S(A)},{default:f(()=>[t("div",N,[t("div",O,[e[3]||(e[3]=t("span",{class:"label"},"图层可见性",-1)),h(c,{modelValue:s.value,"onUpdate:modelValue":e[0]||(e[0]=a=>s.value=a),onChange:k},{default:f(()=>[(v(!0),T(F,null,C(g.value,a=>(v(),x(o,{key:a.id,value:a},{default:f(()=>[R(W(a.title),1)]),_:2},1032,["value"]))),128))]),_:1},8,["modelValue"])]),t("div",j,[e[4]||(e[4]=t("span",{class:"label"},"人口筛选（pop2000 >）",-1)),h(l,{modelValue:y.value,"onUpdate:modelValue":e[1]||(e[1]=a=>y.value=a),min:0,max:1e6,step:1e4,onChange:_},null,8,["modelValue"])]),t("div",q,[e[5]||(e[5]=t("span",{class:"label"},"图层透明度",-1)),h(l,{modelValue:b.value,"onUpdate:modelValue":e[2]||(e[2]=a=>b.value=a),min:0,max:100,"format-tooltip":w,onChange:L},null,8,["modelValue"])])])]),_:1},8,["source"])}}},K=B(z,[["__scopeId","data-v-1eb88136"]]);export{K as default};
