import{_ as D,o as U,m as R,a as j,c as G,w as m,u as Y,r as o,l as O,b as f,d as I,e as a,p as g,f as T,g as $,n as F,t as M,i as N}from"./index-BkBnj0TF.js";import{w as W}from"./waitForMapView-tLU6yz8E.js";import{z as S}from"./zoomToLayer-RXG33FUT.js";const X="/ArcGIS-3D-visualization/assets/fujian230905-BXu0MEmi.png",q=`<!--\r
 * @Author: luobr\r
 * @Date: 2022-04-12 23:04:19\r
 * @LastEditors: luobr\r
 * @LastEditTime: 2026-07-16 21:20:00\r
 * @Description: 加载已知坐标范围的图片/视频（MediaLayer）\r
-->\r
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
          :disabled="!mapReady || !hasLayer || locating"\r
          @click="clearMedia"\r
        >\r
          清除\r
        </button>\r
        <button\r
          type="button"\r
          class="theme-btn theme-btn--ghost"\r
          :disabled="!mapReady || !hasLayer || loading || locating"\r
          @click="locateLayer"\r
        >\r
          {{ locating ? '定位中…' : '定位到图层' }}\r
        </button>\r
        <button\r
          type="button"\r
          class="theme-btn theme-btn--primary"\r
          :disabled="!mapReady || loading || locating"\r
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
import { zoomToLayer } from '@/sdk/zoomToLayer.js'\r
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
const locating = ref(false)\r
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
async function locateLayer() {\r
  const mediaLayer = map?.findLayerById(LAYER_ID)\r
  if (!mediaLayer) {\r
    setStatus('请先加载媒体图层', 'error')\r
    return\r
  }\r
  locating.value = true\r
  try {\r
    const ok = await zoomToLayer(view, mediaLayer)\r
    setStatus(ok ? '已定位到媒体图层' : '未获取到图层范围', ok ? 'ok' : 'error')\r
  } finally {\r
    locating.value = false\r
  }\r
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
    await zoomToLayer(view, layer)\r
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
`,H={class:"field"},J={class:"field"},K={class:"actions"},P=["disabled"],Q=["disabled"],Z=["disabled"],v="widget-media-layer",ee="https://arcgis.github.io/arcgis-samples-javascript/sample-data/media-layer/videos/hurricanes_aerosol-aug.mp4",re=Object.assign({name:"loadMedia"},{__name:"index",setup(ne){let n=null,l=null;const x=o("img"),w=o(100),u=o(!1),p=o(!1),d=o(!1),s=o(!1),h=o(""),V=o("info");function i(r,e="info"){h.value=r,V.value=e}function A(r){return`${r}%`}function B(r){const e=n==null?void 0:n.findLayerById(v);e&&(e.opacity=r/100)}function y(){if(!n)return;const r=n.findLayerById(v);r&&n.remove(r),p.value=!1}function C(){y(),i("已清除媒体图层")}async function z(){const r=n==null?void 0:n.findLayerById(v);if(!r){i("请先加载媒体图层","error");return}s.value=!0;try{const e=await S(l,r);i(e?"已定位到媒体图层":"未获取到图层范围",e?"ok":"error")}finally{s.value=!1}}async function b(r){if(!(!n||!l)){d.value=!0,y(),i("");try{const[e,c,L,_,k]=await O(["esri/geometry/Extent","esri/layers/support/ExtentAndRotationGeoreference","esri/layers/MediaLayer","esri/layers/support/VideoElement","esri/layers/support/ImageElement"]);let t;r==="img"?t=new k({image:X,georeference:new c({extent:new e({xmin:115.853363,ymin:23.54899,xmax:120.725566,ymax:28.31207,spatialReference:{wkid:4326}})})}):t=new _({video:ee,georeference:new c({extent:new e({xmin:-150,ymin:1,xmax:20,ymax:80,spatialReference:{wkid:4326}})})});const E=R(new L({source:[t],opacity:w.value/100,id:v,title:r==="img"?"示例图片":"示例视频"}));n.add(E),p.value=!0,await l.when(),await E.when(),await S(l,E),i(r==="img"?"图片图层已加载（福建范围）":"视频图层已加载","ok")}catch(e){console.error("[loadMedia]",e),y(),i(`加载失败：${(e==null?void 0:e.message)||e}`,"error")}finally{d.value=!1}}}return U(async()=>{try{const r=await W();l=R(r.view),n=R(r.map),u.value=!0,await b("img")}catch(r){console.error("[loadMedia]",r),i("地图未就绪","error")}}),j(()=>{y()}),(r,e)=>{const c=f("el-radio"),L=f("el-radio-group"),_=f("el-slider"),k=f("WidgetShell");return I(),G(k,{title:"多媒体资源",position:"left-top","max-width":340,source:Y(q)},{footer:m(()=>[a("div",K,[a("button",{type:"button",class:"theme-btn theme-btn--ghost",disabled:!u.value||!p.value||s.value,onClick:C}," 清除 ",8,P),a("button",{type:"button",class:"theme-btn theme-btn--ghost",disabled:!u.value||!p.value||d.value||s.value,onClick:z},M(s.value?"定位中…":"定位到图层"),9,Q),a("button",{type:"button",class:"theme-btn theme-btn--primary",disabled:!u.value||d.value||s.value,onClick:e[2]||(e[2]=t=>b(x.value))},M(d.value?"加载中…":"重新加载"),9,Z)])]),default:m(()=>[e[7]||(e[7]=a("p",{class:"hint"},"在指定地理范围内叠加图片或视频图层，可调节透明度。",-1)),a("div",H,[e[5]||(e[5]=a("span",{class:"label"},"媒体类型",-1)),g(L,{modelValue:x.value,"onUpdate:modelValue":e[0]||(e[0]=t=>x.value=t),onChange:b},{default:m(()=>[g(c,{value:"img"},{default:m(()=>[...e[3]||(e[3]=[T("图片",-1)])]),_:1}),g(c,{value:"video"},{default:m(()=>[...e[4]||(e[4]=[T("视频",-1)])]),_:1})]),_:1},8,["modelValue"])]),a("div",J,[e[6]||(e[6]=a("span",{class:"label"},"图层透明度",-1)),g(_,{modelValue:w.value,"onUpdate:modelValue":e[1]||(e[1]=t=>w.value=t),min:0,max:100,"format-tooltip":A,onChange:B},null,8,["modelValue"])]),h.value?(I(),$("p",{key:0,class:F(["status",V.value])},M(h.value),3)):N("",!0)]),_:1},8,["source"])}}}),ie=D(re,[["__scopeId","data-v-70d0bfe4"]]);export{ie as default};
