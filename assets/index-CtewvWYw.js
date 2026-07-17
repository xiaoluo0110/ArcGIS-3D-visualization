import{_ as S,o as B,m as _,a as D,c as U,w as l,u as G,r as o,l as j,b as p,d as k,e as t,q as f,f as V,g as z,n as Y,t as I,i as O}from"./index-KPTzmcoZ.js";import{w as $}from"./waitForMapView-tLU6yz8E.js";const F="/ArcGIS-3D-visualization/assets/fujian230905-BXu0MEmi.png",N=`<!--
 * @Author: luobr
 * @Date: 2022-04-12 23:04:19
 * @LastEditors: luobr
 * @LastEditTime: 2026-07-16 21:20:00
 * @Description: 加载已知坐标范围的图片/视频（MediaLayer）
-->
<template>\r
  <WidgetShell title="多媒体资源" position="left-top" :max-width="340" :source="source">\r
    <p class="hint">在指定地理范围内叠加图片或视频图层，可调节透明度。</p>\r
\r
    <div class="field">\r
      <span class="label">媒体类型</span>\r
      <el-radio-group v-model="mediaValue" @change="handleChange">\r
        <el-radio value="img">图片</el-radio>\r
        <el-radio value="video">视频</el-radio>\r
      </el-radio-group>\r
    </div>\r
\r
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
\r
    <p v-if="statusText" class="status" :class="statusType">{{ statusText }}</p>\r
\r
    <template #footer>\r
      <div class="actions">\r
        <button\r
          type="button"\r
          class="theme-btn theme-btn--ghost"\r
          :disabled="!mapReady || !hasLayer"\r
          @click="clearMedia"\r
        >\r
          清除\r
        </button>\r
        <button\r
          type="button"\r
          class="theme-btn theme-btn--primary"\r
          :disabled="!mapReady || loading"\r
          @click="handleChange(mediaValue)"\r
        >\r
          {{ loading ? '加载中…' : '重新加载' }}\r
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
import imgUrl from './img/fujian230905.png'\r
import source from './index.vue?raw'\r
\r
defineOptions({ name: 'loadMedia' })\r
\r
const LAYER_ID = 'widget-media-layer'\r
const video_url =\r
  'https://arcgis.github.io/arcgis-samples-javascript/sample-data/media-layer/videos/hurricanes_aerosol-aug.mp4'\r
\r
let map = null\r
let view = null\r
\r
const mediaValue = ref('img')\r
const opacity = ref(100)\r
const mapReady = ref(false)\r
const hasLayer = ref(false)\r
const loading = ref(false)\r
const statusText = ref('')\r
const statusType = ref('info')\r
\r
function setStatus(text, type = 'info') {\r
  statusText.value = text\r
  statusType.value = type\r
}\r
\r
function formatTooltip(val) {\r
  return \`\${val}%\`\r
}\r
\r
function changeLayerOpacity(value) {\r
  const mediaLayer = map?.findLayerById(LAYER_ID)\r
  if (mediaLayer) {\r
    mediaLayer.opacity = value / 100\r
  }\r
}\r
\r
function removeLayer() {\r
  if (!map) return\r
  const mediaLayer = map.findLayerById(LAYER_ID)\r
  if (mediaLayer) {\r
    map.remove(mediaLayer)\r
  }\r
  hasLayer.value = false\r
}\r
\r
function clearMedia() {\r
  removeLayer()\r
  setStatus('已清除媒体图层')\r
}\r
\r
async function handleChange(value) {\r
  if (!map || !view) return\r
  loading.value = true\r
  removeLayer()\r
  setStatus('')\r
\r
  try {\r
    const [\r
      Extent,\r
      ExtentAndRotationGeoreference,\r
      MediaLayer,\r
      VideoElement,\r
      ImageElement,\r
    ] = await loadModules([\r
      'esri/geometry/Extent',\r
      'esri/layers/support/ExtentAndRotationGeoreference',\r
      'esri/layers/MediaLayer',\r
      'esri/layers/support/VideoElement',\r
      'esri/layers/support/ImageElement',\r
    ])\r
\r
    let element\r
    if (value === 'img') {\r
      element = new ImageElement({\r
        image: imgUrl,\r
        georeference: new ExtentAndRotationGeoreference({\r
          extent: new Extent({\r
            xmin: 115.853363,\r
            ymin: 23.54899,\r
            xmax: 120.725566,\r
            ymax: 28.31207,\r
            spatialReference: { wkid: 4326 },\r
          }),\r
        }),\r
      })\r
    } else {\r
      element = new VideoElement({\r
        video: video_url,\r
        georeference: new ExtentAndRotationGeoreference({\r
          extent: new Extent({\r
            xmin: -150,\r
            ymin: 1,\r
            xmax: 20,\r
            ymax: 80,\r
            spatialReference: { wkid: 4326 },\r
          }),\r
        }),\r
      })\r
    }\r
\r
    const layer = markRaw(\r
      new MediaLayer({\r
        source: [element],\r
        opacity: opacity.value / 100,\r
        id: LAYER_ID,\r
        title: value === 'img' ? '示例图片' : '示例视频',\r
      })\r
    )\r
    map.add(layer)\r
    hasLayer.value = true\r
\r
    await view.when()\r
    await layer.when()\r
    if (layer.fullExtent) {\r
      await view.goTo(layer.fullExtent).catch(() => {})\r
    }\r
    setStatus(value === 'img' ? '图片图层已加载（福建范围）' : '视频图层已加载', 'ok')\r
  } catch (err) {\r
    console.error('[loadMedia]', err)\r
    removeLayer()\r
    setStatus(\`加载失败：\${err?.message || err}\`, 'error')\r
  } finally {\r
    loading.value = false\r
  }\r
}\r
\r
onMounted(async () => {\r
  try {\r
    const ready = await waitForMapView()\r
    view = markRaw(ready.view)\r
    map = markRaw(ready.map)\r
    mapReady.value = true\r
    await handleChange('img')\r
  } catch (err) {\r
    console.error('[loadMedia]', err)\r
    setStatus('地图未就绪', 'error')\r
  }\r
})\r
\r
onBeforeUnmount(() => {\r
  removeLayer()\r
})\r
<\/script>\r
\r
<style scoped lang="scss">\r
.hint {\r
  margin: 0 0 10px;\r
  font-size: 12px;\r
  line-height: 1.5;\r
  color: var(--color-text-secondary, #656d76);\r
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
  margin: 0;\r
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
  transition:\r
    transform 0.15s ease,\r
    opacity 0.2s ease,\r
    background 0.25s ease,\r
    border-color 0.25s ease;\r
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
:deep(.el-slider) {\r
  width: 100%;\r
  padding: 0 8px;\r
}\r
</style>\r
`,W={class:"field"},q={class:"field"},X={class:"actions"},H=["disabled"],J=["disabled"],M="widget-media-layer",K="https://arcgis.github.io/arcgis-samples-javascript/sample-data/media-layer/videos/hurricanes_aerosol-aug.mp4",P=Object.assign({name:"loadMedia"},{__name:"index",setup(Q){let n=null,d=null;const y=o("img"),g=o(100),v=o(!1),x=o(!1),m=o(!1),w=o(""),R=o("info");function i(r,e="info"){w.value=r,R.value=e}function T(r){return`${r}%`}function A(r){const e=n==null?void 0:n.findLayerById(M);e&&(e.opacity=r/100)}function c(){if(!n)return;const r=n.findLayerById(M);r&&n.remove(r),x.value=!1}function C(){c(),i("已清除媒体图层")}async function h(r){if(!(!n||!d)){m.value=!0,c(),i("");try{const[e,s,b,L,E]=await j(["esri/geometry/Extent","esri/layers/support/ExtentAndRotationGeoreference","esri/layers/MediaLayer","esri/layers/support/VideoElement","esri/layers/support/ImageElement"]);let a;r==="img"?a=new E({image:F,georeference:new s({extent:new e({xmin:115.853363,ymin:23.54899,xmax:120.725566,ymax:28.31207,spatialReference:{wkid:4326}})})}):a=new L({video:K,georeference:new s({extent:new e({xmin:-150,ymin:1,xmax:20,ymax:80,spatialReference:{wkid:4326}})})});const u=_(new b({source:[a],opacity:g.value/100,id:M,title:r==="img"?"示例图片":"示例视频"}));n.add(u),x.value=!0,await d.when(),await u.when(),u.fullExtent&&await d.goTo(u.fullExtent).catch(()=>{}),i(r==="img"?"图片图层已加载（福建范围）":"视频图层已加载","ok")}catch(e){console.error("[loadMedia]",e),c(),i(`加载失败：${(e==null?void 0:e.message)||e}`,"error")}finally{m.value=!1}}}return B(async()=>{try{const r=await $();d=_(r.view),n=_(r.map),v.value=!0,await h("img")}catch(r){console.error("[loadMedia]",r),i("地图未就绪","error")}}),D(()=>{c()}),(r,e)=>{const s=p("el-radio"),b=p("el-radio-group"),L=p("el-slider"),E=p("WidgetShell");return k(),U(E,{title:"多媒体资源",position:"left-top","max-width":340,source:G(N)},{footer:l(()=>[t("div",X,[t("button",{type:"button",class:"theme-btn theme-btn--ghost",disabled:!v.value||!x.value,onClick:C}," 清除 ",8,H),t("button",{type:"button",class:"theme-btn theme-btn--primary",disabled:!v.value||m.value,onClick:e[2]||(e[2]=a=>h(y.value))},I(m.value?"加载中…":"重新加载"),9,J)])]),default:l(()=>[e[7]||(e[7]=t("p",{class:"hint"},"在指定地理范围内叠加图片或视频图层，可调节透明度。",-1)),t("div",W,[e[5]||(e[5]=t("span",{class:"label"},"媒体类型",-1)),f(b,{modelValue:y.value,"onUpdate:modelValue":e[0]||(e[0]=a=>y.value=a),onChange:h},{default:l(()=>[f(s,{value:"img"},{default:l(()=>[...e[3]||(e[3]=[V("图片",-1)])]),_:1}),f(s,{value:"video"},{default:l(()=>[...e[4]||(e[4]=[V("视频",-1)])]),_:1})]),_:1},8,["modelValue"])]),t("div",q,[e[6]||(e[6]=t("span",{class:"label"},"图层透明度",-1)),f(L,{modelValue:g.value,"onUpdate:modelValue":e[1]||(e[1]=a=>g.value=a),min:0,max:100,"format-tooltip":T,onChange:A},null,8,["modelValue"])]),w.value?(k(),z("p",{key:0,class:Y(["status",R.value])},I(w.value),3)):O("",!0)]),_:1},8,["source"])}}}),re=S(P,[["__scopeId","data-v-98128b9f"]]);export{re as default};
