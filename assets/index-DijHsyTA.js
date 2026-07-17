import{_ as A,o as W,m as h,E as L,a as U,c as j,w as R,u as X,l as Y,r as d,b as N,d as b,e as o,g,F as _,h as D,n as f,t as P,i as E}from"./index-KPTzmcoZ.js";import{w as q}from"./waitForMapView-tLU6yz8E.js";const H=`<!--
 * @Author: luobr
 * @Date: 2022-04-12 23:06:05
 * @LastEditors: luobr
 * @LastEditTime: 2026-07-16 21:20:00
 * @Description: 3D 绘制 — SketchViewModel（点/线/面等）
-->
<template>\r
  <WidgetShell title="3D 绘制" position="left-top" :max-width="400" :source="source">\r
    <p class="hint">\r
      支持点、折线、多边形、矩形、圆，以及手绘线/面（SceneView 不支持多点）。线与面双击结束。完成后可选中拖拽或调高度（Z）。\r
    </p>\r
\r
    <div class="section-label">基础图形</div>\r
    <div class="tool-row">\r
      <button\r
        v-for="tool in basicTools"\r
        :key="tool.type"\r
        type="button"\r
        class="tool-btn"\r
        :class="{ active: activeTool === tool.type && !freehand }"\r
        :disabled="!mapReady"\r
        @click="startDraw(tool.type, false)"\r
      >\r
        {{ tool.label }}\r
      </button>\r
    </div>\r
\r
    <template v-if="activeTool === 'point'">\r
      <div class="section-label">点样式</div>\r
      <div class="tool-row">\r
        <button\r
          v-for="p in pointPrimitives"\r
          :key="p.value"\r
          type="button"\r
          class="tool-btn tool-btn--sm"\r
          :class="{ active: pointPrimitive === p.value }"\r
          :disabled="!mapReady"\r
          @click="setPointPrimitive(p.value)"\r
        >\r
          {{ p.label }}\r
        </button>\r
      </div>\r
    </template>\r
\r
    <div class="section-label">手绘</div>\r
    <div class="tool-row">\r
      <button\r
        type="button"\r
        class="tool-btn"\r
        :class="{ active: activeTool === 'polyline' && freehand }"\r
        :disabled="!mapReady"\r
        @click="startDraw('polyline', true)"\r
      >\r
        手绘线\r
      </button>\r
      <button\r
        type="button"\r
        class="tool-btn"\r
        :class="{ active: activeTool === 'polygon' && freehand }"\r
        :disabled="!mapReady"\r
        @click="startDraw('polygon', true)"\r
      >\r
        手绘面\r
      </button>\r
    </div>\r
\r
    <p v-if="statusText" class="status" :class="statusType">{{ statusText }}</p>\r
\r
    <template #footer>\r
      <div class="actions actions--stack">\r
        <div class="actions__row">\r
          <button\r
            type="button"\r
            class="theme-btn theme-btn--ghost"\r
            :disabled="!mapReady || graphicCount === 0"\r
            @click="deleteSelected"\r
          >\r
            删除选中\r
          </button>\r
          <button\r
            type="button"\r
            class="theme-btn theme-btn--ghost"\r
            :disabled="!mapReady || graphicCount === 0"\r
            @click="clearGraphics"\r
          >\r
            清除全部\r
          </button>\r
        </div>\r
        <button\r
          type="button"\r
          class="theme-btn theme-btn--primary theme-btn--full"\r
          :disabled="!mapReady || !activeTool"\r
          @click="cancelDraw"\r
        >\r
          取消绘制\r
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
import source from './index.vue?raw'\r
\r
defineOptions({ name: '3dPainting' })\r
\r
const LAYER_ID_PREFIX = 'widget-3dPainting-'\r
\r
const basicTools = [\r
  { type: 'point', label: '点' },\r
  { type: 'polyline', label: '折线' },\r
  { type: 'polygon', label: '多边形' },\r
  { type: 'rectangle', label: '矩形' },\r
  { type: 'circle', label: '圆' },\r
]\r
\r
const pointPrimitives = [\r
  { value: 'sphere', label: '球体' },\r
  { value: 'cylinder', label: '圆柱' },\r
  { value: 'cone', label: '圆锥' },\r
  { value: 'cube', label: '立方体' },\r
]\r
\r
let view = null\r
let map = null\r
let graphicsLayer = null\r
let sketchVM = null\r
\r
const mapReady = ref(false)\r
const activeTool = ref('')\r
const freehand = ref(false)\r
const pointPrimitive = ref('sphere')\r
const graphicCount = ref(0)\r
const statusText = ref('')\r
const statusType = ref('info')\r
\r
function setStatus(text, type = 'info') {\r
  statusText.value = text\r
  statusType.value = type\r
}\r
\r
function syncCount() {\r
  graphicCount.value = graphicsLayer?.graphics?.length ?? 0\r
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
function buildPointSymbol(primitive) {\r
  const size = primitive === 'sphere' ? 36 : 48\r
  return {\r
    type: 'point-3d',\r
    symbolLayers: [\r
      {\r
        type: 'object',\r
        resource: { primitive },\r
        material: { color: [64, 158, 255, 0.92] },\r
        height: size,\r
        width: size * (primitive === 'cylinder' || primitive === 'cone' ? 0.55 : 1),\r
        depth: size * (primitive === 'cylinder' || primitive === 'cone' ? 0.55 : 1),\r
      },\r
    ],\r
  }\r
}\r
\r
function applyPointSymbol() {\r
  if (!sketchVM) return\r
  sketchVM.pointSymbol = buildPointSymbol(pointPrimitive.value)\r
}\r
\r
async function setupSketch() {\r
  const [GraphicsLayer, SketchViewModel] = await loadModules([\r
    'esri/layers/GraphicsLayer',\r
    'esri/widgets/Sketch/SketchViewModel',\r
  ])\r
\r
  removeByPrefix()\r
\r
  graphicsLayer = markRaw(\r
    new GraphicsLayer({\r
      id: \`\${LAYER_ID_PREFIX}draw\`,\r
      title: '3D 绘制',\r
      elevationInfo: { mode: 'absolute-height' },\r
    })\r
  )\r
  map.add(graphicsLayer)\r
\r
  sketchVM = markRaw(\r
    new SketchViewModel({\r
      view,\r
      layer: graphicsLayer,\r
      defaultCreateOptions: { hasZ: true },\r
      defaultUpdateOptions: {\r
        enableZ: true,\r
        tool: 'transform',\r
      },\r
      snappingOptions: {\r
        enabled: true,\r
        featureEnabled: true,\r
        selfEnabled: true,\r
      },\r
      pointSymbol: buildPointSymbol(pointPrimitive.value),\r
      polylineSymbol: {\r
        type: 'line-3d',\r
        symbolLayers: [\r
          {\r
            type: 'line',\r
            size: 3,\r
            material: { color: [95, 138, 100, 1] },\r
          },\r
        ],\r
      },\r
      polygonSymbol: {\r
        type: 'polygon-3d',\r
        symbolLayers: [\r
          {\r
            type: 'fill',\r
            material: { color: [95, 138, 100, 0.35] },\r
            outline: { color: [95, 138, 100, 1], size: '2px' },\r
          },\r
        ],\r
      },\r
    })\r
  )\r
\r
  sketchVM.on('create', (event) => {\r
    if (event.state === 'complete') {\r
      activeTool.value = ''\r
      freehand.value = false\r
      syncCount()\r
      setStatus(\`已完成绘制，共 \${graphicCount.value} 个图形\`, 'ok')\r
    } else if (event.state === 'cancel') {\r
      activeTool.value = ''\r
      freehand.value = false\r
      setStatus('已取消绘制')\r
    }\r
  })\r
\r
  sketchVM.on('update', () => {\r
    syncCount()\r
  })\r
\r
  sketchVM.on('delete', () => {\r
    syncCount()\r
    setStatus(\`已删除，剩余 \${graphicCount.value} 个图形\`)\r
  })\r
}\r
\r
function startDraw(type, isFreehand = false) {\r
  if (!sketchVM) return\r
  activeTool.value = type\r
  freehand.value = !!isFreehand\r
\r
  const createOptions = { hasZ: true }\r
  if (isFreehand && (type === 'polyline' || type === 'polygon')) {\r
    createOptions.mode = 'freehand'\r
  }\r
\r
  sketchVM.create(type, createOptions)\r
\r
  const labels = {\r
    point: '点',\r
    polyline: isFreehand ? '手绘线' : '折线',\r
    polygon: isFreehand ? '手绘面' : '多边形',\r
    rectangle: '矩形',\r
    circle: '圆',\r
  }\r
  const tip =\r
    type === 'rectangle' || type === 'circle'\r
      ? '拖拽绘制'\r
      : isFreehand\r
        ? '按住拖动画线，松开结束'\r
        : type === 'point'\r
          ? '点击放置'\r
          : '点击加点，双击结束'\r
  setStatus(\`正在绘制「\${labels[type] || type}」… \${tip}\`)\r
}\r
\r
function setPointPrimitive(value) {\r
  pointPrimitive.value = value\r
  applyPointSymbol()\r
  // 切换样式后继续点绘制，便于立即看到效果\r
  if (activeTool.value === 'point' && sketchVM) {\r
    sketchVM.create('point', { hasZ: true })\r
  }\r
  setStatus(\`点样式已切换为「\${pointPrimitives.find((p) => p.value === value)?.label}」，点击场景放置\`)\r
}\r
\r
function cancelDraw() {\r
  if (!sketchVM) return\r
  sketchVM.cancel()\r
  activeTool.value = ''\r
  freehand.value = false\r
  setStatus('已取消绘制')\r
}\r
\r
function deleteSelected() {\r
  if (!sketchVM) return\r
  const selected = sketchVM.updateGraphics\r
  if (selected?.length) {\r
    sketchVM.delete()\r
    syncCount()\r
    setStatus(\`已删除选中图形，剩余 \${graphicCount.value} 个\`)\r
    return\r
  }\r
  ElMessage.info('请先点击选中场景中的图形')\r
}\r
\r
function clearGraphics() {\r
  if (!graphicsLayer) return\r
  graphicsLayer.removeAll()\r
  sketchVM?.cancel()\r
  activeTool.value = ''\r
  freehand.value = false\r
  syncCount()\r
  setStatus('已清除全部图形')\r
}\r
\r
onMounted(async () => {\r
  try {\r
    const ready = await waitForMapView()\r
    view = markRaw(ready.view)\r
    map = markRaw(ready.map)\r
    await setupSketch()\r
    mapReady.value = true\r
    setStatus('地图就绪，选择工具开始绘制')\r
  } catch (err) {\r
    console.error('[3dPainting]', err)\r
    setStatus(err?.message || '地图未就绪', 'error')\r
    ElMessage.error('3D 绘制初始化失败')\r
  }\r
})\r
\r
onBeforeUnmount(() => {\r
  try {\r
    sketchVM?.cancel()\r
    sketchVM?.destroy?.()\r
  } catch {\r
    /* ignore */\r
  }\r
  sketchVM = null\r
  graphicsLayer = null\r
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
}\r
\r
.section-label {\r
  margin: 8px 0 6px;\r
  font-size: 12px;\r
  font-weight: 600;\r
  color: var(--color-text, #303133);\r
\r
  &:first-of-type {\r
    margin-top: 0;\r
  }\r
}\r
\r
.tool-row {\r
  display: flex;\r
  gap: 6px;\r
  flex-wrap: wrap;\r
  margin-bottom: 4px;\r
}\r
\r
.tool-btn {\r
  flex: 1;\r
  min-width: 56px;\r
  height: 32px;\r
  border-radius: 999px;\r
  border: 1px solid var(--border-color, #d0d7de);\r
  background: transparent;\r
  color: var(--color-text, #303133);\r
  font-size: 12px;\r
  font-weight: 600;\r
  cursor: pointer;\r
  transition:\r
    background 0.15s ease,\r
    border-color 0.15s ease,\r
    color 0.15s ease;\r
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
.tool-btn--sm {\r
  min-width: 48px;\r
  font-size: 11px;\r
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
`,J={class:"tool-row"},K=["disabled","onClick"],Q={class:"tool-row"},nn=["disabled","onClick"],en={class:"tool-row"},rn=["disabled"],tn=["disabled"],on={class:"actions actions--stack"},an={class:"actions__row"},ln=["disabled"],sn=["disabled"],cn=["disabled"],$="widget-3dPainting-",un=Object.assign({name:"3dPainting"},{__name:"index",setup(pn){const z=[{type:"point",label:"点"},{type:"polyline",label:"折线"},{type:"polygon",label:"多边形"},{type:"rectangle",label:"矩形"},{type:"circle",label:"圆"}],M=[{value:"sphere",label:"球体"},{value:"cylinder",label:"圆柱"},{value:"cone",label:"圆锥"},{value:"cube",label:"立方体"}];let w=null,c=null,i=null,r=null;const u=d(!1),l=d(""),p=d(!1),m=d("sphere"),y=d(0),k=d(""),C=d("info");function s(n,e="info"){k.value=n,C.value=e}function v(){var n;y.value=((n=i==null?void 0:i.graphics)==null?void 0:n.length)??0}function V(){var e,a;if(!(c!=null&&c.layers))return;(((a=(e=c.layers.filter(t=>String(t.id||"").startsWith($)))==null?void 0:e.toArray)==null?void 0:a.call(e))||[]).forEach(t=>c.remove(t))}function T(n){const e=n==="sphere"?36:48;return{type:"point-3d",symbolLayers:[{type:"object",resource:{primitive:n},material:{color:[64,158,255,.92]},height:e,width:e*(n==="cylinder"||n==="cone"?.55:1),depth:e*(n==="cylinder"||n==="cone"?.55:1)}]}}function F(){r&&(r.pointSymbol=T(m.value))}async function O(){const[n,e]=await Y(["esri/layers/GraphicsLayer","esri/widgets/Sketch/SketchViewModel"]);V(),i=h(new n({id:`${$}draw`,title:"3D 绘制",elevationInfo:{mode:"absolute-height"}})),c.add(i),r=h(new e({view:w,layer:i,defaultCreateOptions:{hasZ:!0},defaultUpdateOptions:{enableZ:!0,tool:"transform"},snappingOptions:{enabled:!0,featureEnabled:!0,selfEnabled:!0},pointSymbol:T(m.value),polylineSymbol:{type:"line-3d",symbolLayers:[{type:"line",size:3,material:{color:[95,138,100,1]}}]},polygonSymbol:{type:"polygon-3d",symbolLayers:[{type:"fill",material:{color:[95,138,100,.35]},outline:{color:[95,138,100,1],size:"2px"}}]}})),r.on("create",a=>{a.state==="complete"?(l.value="",p.value=!1,v(),s(`已完成绘制，共 ${y.value} 个图形`,"ok")):a.state==="cancel"&&(l.value="",p.value=!1,s("已取消绘制"))}),r.on("update",()=>{v()}),r.on("delete",()=>{v(),s(`已删除，剩余 ${y.value} 个图形`)})}function x(n,e=!1){if(!r)return;l.value=n,p.value=!!e;const a={hasZ:!0};e&&(n==="polyline"||n==="polygon")&&(a.mode="freehand"),r.create(n,a);const t={point:"点",polyline:e?"手绘线":"折线",polygon:e?"手绘面":"多边形",rectangle:"矩形",circle:"圆"},S=n==="rectangle"||n==="circle"?"拖拽绘制":e?"按住拖动画线，松开结束":n==="point"?"点击放置":"点击加点，双击结束";s(`正在绘制「${t[n]||n}」… ${S}`)}function B(n){var e;m.value=n,F(),l.value==="point"&&r&&r.create("point",{hasZ:!0}),s(`点样式已切换为「${(e=M.find(a=>a.value===n))==null?void 0:e.label}」，点击场景放置`)}function I(){r&&(r.cancel(),l.value="",p.value=!1,s("已取消绘制"))}function G(){if(!r)return;const n=r.updateGraphics;if(n!=null&&n.length){r.delete(),v(),s(`已删除选中图形，剩余 ${y.value} 个`);return}L.info("请先点击选中场景中的图形")}function Z(){i&&(i.removeAll(),r==null||r.cancel(),l.value="",p.value=!1,v(),s("已清除全部图形"))}return W(async()=>{try{const n=await q();w=h(n.view),c=h(n.map),await O(),u.value=!0,s("地图就绪，选择工具开始绘制")}catch(n){console.error("[3dPainting]",n),s((n==null?void 0:n.message)||"地图未就绪","error"),L.error("3D 绘制初始化失败")}}),U(()=>{var n;try{r==null||r.cancel(),(n=r==null?void 0:r.destroy)==null||n.call(r)}catch{}r=null,i=null,V(),w=null,c=null}),(n,e)=>{const a=N("WidgetShell");return b(),j(a,{title:"3D 绘制",position:"left-top","max-width":400,source:X(H)},{footer:R(()=>[o("div",on,[o("div",an,[o("button",{type:"button",class:"theme-btn theme-btn--ghost",disabled:!u.value||y.value===0,onClick:G}," 删除选中 ",8,ln),o("button",{type:"button",class:"theme-btn theme-btn--ghost",disabled:!u.value||y.value===0,onClick:Z}," 清除全部 ",8,sn)]),o("button",{type:"button",class:"theme-btn theme-btn--primary theme-btn--full",disabled:!u.value||!l.value,onClick:I}," 取消绘制 ",8,cn)])]),default:R(()=>[e[3]||(e[3]=o("p",{class:"hint"}," 支持点、折线、多边形、矩形、圆，以及手绘线/面（SceneView 不支持多点）。线与面双击结束。完成后可选中拖拽或调高度（Z）。 ",-1)),e[4]||(e[4]=o("div",{class:"section-label"},"基础图形",-1)),o("div",J,[(b(),g(_,null,D(z,t=>o("button",{key:t.type,type:"button",class:f(["tool-btn",{active:l.value===t.type&&!p.value}]),disabled:!u.value,onClick:S=>x(t.type,!1)},P(t.label),11,K)),64))]),l.value==="point"?(b(),g(_,{key:0},[e[2]||(e[2]=o("div",{class:"section-label"},"点样式",-1)),o("div",Q,[(b(),g(_,null,D(M,t=>o("button",{key:t.value,type:"button",class:f(["tool-btn tool-btn--sm",{active:m.value===t.value}]),disabled:!u.value,onClick:S=>B(t.value)},P(t.label),11,nn)),64))])],64)):E("",!0),e[5]||(e[5]=o("div",{class:"section-label"},"手绘",-1)),o("div",en,[o("button",{type:"button",class:f(["tool-btn",{active:l.value==="polyline"&&p.value}]),disabled:!u.value,onClick:e[0]||(e[0]=t=>x("polyline",!0))}," 手绘线 ",10,rn),o("button",{type:"button",class:f(["tool-btn",{active:l.value==="polygon"&&p.value}]),disabled:!u.value,onClick:e[1]||(e[1]=t=>x("polygon",!0))}," 手绘面 ",10,tn)]),k.value?(b(),g("p",{key:1,class:f(["status",C.value])},P(k.value),3)):E("",!0)]),_:1},8,["source"])}}}),vn=A(un,[["__scopeId","data-v-ceb07444"]]);export{vn as default};
