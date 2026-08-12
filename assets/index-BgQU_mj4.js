import{_ as X,o as O,m as F,a as J,c as K,w as V,u as Z,r as u,b as rr,d as g,e as a,j as er,v as nr,g as w,F as R,h as q,t as b,n as tr,i as $,E as T,l as M}from"./index-BkBnj0TF.js";import{w as ar}from"./waitForMapView-tLU6yz8E.js";const lr=`<!--
 * @Author: luobr
 * @Date: 2022-04-12 23:07:06
 * @LastEditors: luobr
 * @LastEditTime: 2026-07-16 21:20:00
 * @Description: 几何查询 — hitTest 点击拾取要素并展示属性
-->
<template>\r
  <WidgetShell title="几何查询" position="left-top" :max-width="380" :source="source">\r
    <p class="hint">\r
      加载示例三维建筑 SceneLayer 后，点击场景中的要素查看属性。也可对地图上已有可拾取图层做 hitTest。\r
    </p>\r
\r
    <label class="field">\r
      <span>服务 URL</span>\r
      <input v-model.trim="serviceUrl" type="text" spellcheck="false" />\r
    </label>\r
\r
    <div class="presets">\r
      <button\r
        v-for="item in presets"\r
        :key="item.url"\r
        type="button"\r
        class="preset"\r
        @click="serviceUrl = item.url"\r
      >\r
        {{ item.label }}\r
      </button>\r
    </div>\r
\r
    <p v-if="statusText" class="status" :class="statusType">{{ statusText }}</p>\r
\r
    <div v-if="attrs.length" class="attrs">\r
      <div class="attrs__title">拾取结果</div>\r
      <dl class="attrs__list">\r
        <template v-for="row in attrs" :key="row.key">\r
          <dt>{{ row.key }}</dt>\r
          <dd>{{ row.value }}</dd>\r
        </template>\r
      </dl>\r
    </div>\r
\r
    <template #footer>\r
      <div class="actions">\r
        <button\r
          type="button"\r
          class="theme-btn theme-btn--ghost"\r
          :disabled="!loaded || loading"\r
          @click="clearLayer"\r
        >\r
          清除图层\r
        </button>\r
        <button\r
          type="button"\r
          class="theme-btn theme-btn--primary"\r
          :disabled="loading || !serviceUrl || !mapReady"\r
          @click="loadLayer"\r
        >\r
          {{ loading ? '加载中…' : '加载并启用查询' }}\r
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
const LAYER_ID_PREFIX = 'widget-geometryQuery-'\r
\r
const DEFAULT_URL =\r
  'https://tiles.arcgis.com/tiles/z2tnIkrLQ2BRzr6P/arcgis/rest/services/New_York_LoD2_3D_Buildings/SceneServer'\r
\r
const presets = [\r
  {\r
    label: '纽约建筑',\r
    url: DEFAULT_URL,\r
  },\r
  {\r
    label: '法兰克福网格',\r
    url: 'https://tiles.arcgis.com/tiles/cFEFS0EWrhfDeVw9/arcgis/rest/services/Buildings_Frankfurt_2021/SceneServer',\r
  },\r
]\r
\r
let view = null\r
let map = null\r
let queryLayer = null\r
let clickHandle = null\r
let highlightHandle = null\r
\r
const serviceUrl = ref(DEFAULT_URL)\r
const mapReady = ref(false)\r
const loading = ref(false)\r
const loaded = ref(false)\r
const querying = ref(false)\r
const statusText = ref('')\r
const statusType = ref('info')\r
const attrs = ref([])\r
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
function clearHighlight() {\r
  highlightHandle?.remove?.()\r
  highlightHandle = null\r
}\r
\r
function formatValue(value) {\r
  if (value == null || value === '') return '—'\r
  if (typeof value === 'object') {\r
    try {\r
      return JSON.stringify(value)\r
    } catch {\r
      return String(value)\r
    }\r
  }\r
  return String(value)\r
}\r
\r
function attrsFromGraphic(graphic) {\r
  const raw = graphic?.attributes || {}\r
  return Object.keys(raw)\r
    .filter((key) => !String(key).startsWith('_'))\r
    .slice(0, 24)\r
    .map((key) => ({ key, value: formatValue(raw[key]) }))\r
}\r
\r
async function highlightGraphic(graphic) {\r
  clearHighlight()\r
  if (!view || !graphic?.layer) return\r
  try {\r
    const layerView = await view.whenLayerView(graphic.layer)\r
    if (layerView?.highlight) {\r
      highlightHandle = layerView.highlight(graphic)\r
    }\r
  } catch {\r
    /* 部分图层不支持 highlight */\r
  }\r
}\r
\r
async function onViewClick(event) {\r
  if (!view || querying.value) return\r
  querying.value = true\r
  try {\r
    const options = queryLayer ? { include: queryLayer } : undefined\r
    const response = await view.hitTest(event, options)\r
    const hit = (response?.results || []).find((r) => r.graphic?.attributes)\r
    if (!hit) {\r
      attrs.value = []\r
      clearHighlight()\r
      setStatus('未拾取到带属性的要素，请点击建筑或要素面')\r
      return\r
    }\r
    attrs.value = attrsFromGraphic(hit.graphic)\r
    await highlightGraphic(hit.graphic)\r
    const title =\r
      hit.graphic.layer?.title || hit.graphic.layer?.id || hit.graphic.layer?.type || '要素'\r
    setStatus(\`已拾取：\${title}（\${attrs.value.length} 个字段）\`, 'ok')\r
  } catch (err) {\r
    console.error('[geometryQuery] hitTest', err)\r
    setStatus(\`查询失败：\${err?.message || err}\`, 'error')\r
  } finally {\r
    querying.value = false\r
  }\r
}\r
\r
function bindClick() {\r
  unbindClick()\r
  if (!view) return\r
  clickHandle = view.on('click', onViewClick)\r
}\r
\r
function unbindClick() {\r
  clickHandle?.remove?.()\r
  clickHandle = null\r
}\r
\r
function clearLayer() {\r
  clearHighlight()\r
  removeByPrefix()\r
  queryLayer = null\r
  loaded.value = false\r
  attrs.value = []\r
  setStatus('已清除查询图层；仍可对地图现有图层点击查询')\r
}\r
\r
async function loadLayer() {\r
  if (!map || !view) {\r
    ElMessage.warning('地图尚未就绪')\r
    return\r
  }\r
  const url = serviceUrl.value\r
  if (!url) {\r
    ElMessage.warning('请输入服务 URL')\r
    return\r
  }\r
\r
  loading.value = true\r
  setStatus('正在加载…')\r
  clearHighlight()\r
  removeByPrefix()\r
  attrs.value = []\r
\r
  try {\r
    const lower = url.toLowerCase()\r
    let layer\r
    if (lower.includes('featureserver') || lower.includes('/mapserver/')) {\r
      const [FeatureLayer] = await loadModules(['esri/layers/FeatureLayer'])\r
      layer = new FeatureLayer({\r
        url,\r
        id: \`\${LAYER_ID_PREFIX}layer\`,\r
        title: '几何查询图层',\r
        outFields: ['*'],\r
        popupEnabled: false,\r
      })\r
    } else if (lower.includes('buildings_frankfurt') || lower.includes('integratedmesh')) {\r
      const [IntegratedMeshLayer] = await loadModules(['esri/layers/IntegratedMeshLayer'])\r
      layer = new IntegratedMeshLayer({\r
        url,\r
        id: \`\${LAYER_ID_PREFIX}layer\`,\r
        title: '几何查询图层',\r
      })\r
    } else {\r
      const [SceneLayer] = await loadModules(['esri/layers/SceneLayer'])\r
      layer = new SceneLayer({\r
        url,\r
        id: \`\${LAYER_ID_PREFIX}layer\`,\r
        title: '几何查询图层',\r
        outFields: ['*'],\r
        popupEnabled: false,\r
      })\r
    }\r
\r
    queryLayer = markRaw(layer)\r
    map.add(queryLayer)\r
    await view.when()\r
    await queryLayer.when()\r
    if (queryLayer.fullExtent) {\r
      await view.goTo(queryLayer.fullExtent).catch(() => {})\r
    }\r
    loaded.value = true\r
    bindClick()\r
    setStatus('图层已加载，点击场景要素查看属性', 'ok')\r
  } catch (err) {\r
    console.error('[geometryQuery]', err)\r
    removeByPrefix()\r
    queryLayer = null\r
    loaded.value = false\r
    setStatus(\`加载失败：\${err?.message || err}\`, 'error')\r
    ElMessage.error('查询图层加载失败')\r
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
    bindClick()\r
    setStatus('地图就绪。可先加载示例图层，或直接点击已有要素')\r
  } catch (err) {\r
    console.error('[geometryQuery]', err)\r
    setStatus(err?.message || '地图未就绪', 'error')\r
  }\r
})\r
\r
onBeforeUnmount(() => {\r
  unbindClick()\r
  clearHighlight()\r
  removeByPrefix()\r
  queryLayer = null\r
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
.field {\r
  display: flex;\r
  flex-direction: column;\r
  gap: 6px;\r
  font-size: 12px;\r
  font-weight: 600;\r
  color: var(--color-text, #303133);\r
\r
  input {\r
    height: 34px;\r
    padding: 0 10px;\r
    border-radius: 8px;\r
    border: 1px solid var(--border-color, #d0d7de);\r
    background: var(--bg-panel, #fff);\r
    color: var(--color-text, #303133);\r
    font-size: 12px;\r
    font-weight: 400;\r
    outline: none;\r
\r
    &:focus {\r
      border-color: var(--color-accent, #409eff);\r
    }\r
  }\r
}\r
\r
.presets {\r
  display: flex;\r
  flex-wrap: wrap;\r
  gap: 6px;\r
  margin-top: 8px;\r
}\r
\r
.preset {\r
  height: 28px;\r
  padding: 0 10px;\r
  border-radius: 999px;\r
  border: 1px solid var(--border-color, #d0d7de);\r
  background: transparent;\r
  color: var(--color-text-secondary, #656d76);\r
  font-size: 12px;\r
  cursor: pointer;\r
\r
  &:hover {\r
    border-color: var(--color-accent, #409eff);\r
    color: var(--color-accent-strong, #409eff);\r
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
.attrs {\r
  margin-top: 12px;\r
  max-height: 220px;\r
  overflow: auto;\r
  border: 1px solid var(--border-color, #d0d7de);\r
  border-radius: 8px;\r
  padding: 8px 10px;\r
  background: color-mix(in srgb, var(--bg-panel, #fff) 80%, transparent);\r
}\r
\r
.attrs__title {\r
  font-size: 12px;\r
  font-weight: 700;\r
  margin-bottom: 6px;\r
  color: var(--color-title, #1f2328);\r
}\r
\r
.attrs__list {\r
  display: grid;\r
  grid-template-columns: minmax(72px, 38%) 1fr;\r
  gap: 4px 8px;\r
  margin: 0;\r
  font-size: 12px;\r
\r
  dt {\r
    margin: 0;\r
    color: var(--color-text-secondary, #656d76);\r
    word-break: break-all;\r
  }\r
\r
  dd {\r
    margin: 0;\r
    color: var(--color-text, #303133);\r
    word-break: break-all;\r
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
`,sr={class:"field"},ir={class:"presets"},or=["onClick"],cr={key:1,class:"attrs"},ur={class:"attrs__list"},dr={class:"actions"},fr=["disabled"],yr=["disabled"],_="widget-geometryQuery-",P="https://tiles.arcgis.com/tiles/z2tnIkrLQ2BRzr6P/arcgis/rest/services/New_York_LoD2_3D_Buildings/SceneServer",pr={__name:"index",setup(gr){const z=[{label:"纽约建筑",url:P},{label:"法兰克福网格",url:"https://tiles.arcgis.com/tiles/cFEFS0EWrhfDeVw9/arcgis/rest/services/Buildings_Frankfurt_2021/SceneServer"}];let l=null,i=null,s=null,d=null,f=null;const h=u(P),U=u(!1),v=u(!1),x=u(!1),L=u(!1),S=u(""),C=u("info"),y=u([]);function o(r,e="info"){S.value=r,C.value=e}function k(){var e,t;if(!(i!=null&&i.layers))return;(((t=(e=i.layers.filter(n=>String(n.id||"").startsWith(_)))==null?void 0:e.toArray)==null?void 0:t.call(e))||[]).forEach(n=>i.remove(n))}function m(){var r;(r=f==null?void 0:f.remove)==null||r.call(f),f=null}function A(r){if(r==null||r==="")return"—";if(typeof r=="object")try{return JSON.stringify(r)}catch{return String(r)}return String(r)}function Q(r){const e=(r==null?void 0:r.attributes)||{};return Object.keys(e).filter(t=>!String(t).startsWith("_")).slice(0,24).map(t=>({key:t,value:A(e[t])}))}async function W(r){if(m(),!(!l||!(r!=null&&r.layer)))try{const e=await l.whenLayerView(r.layer);e!=null&&e.highlight&&(f=e.highlight(r))}catch{}}async function H(r){var e,t,n;if(!(!l||L.value)){L.value=!0;try{const c=s?{include:s}:void 0,E=await l.hitTest(r,c),p=((E==null?void 0:E.results)||[]).find(N=>{var B;return(B=N.graphic)==null?void 0:B.attributes});if(!p){y.value=[],m(),o("未拾取到带属性的要素，请点击建筑或要素面");return}y.value=Q(p.graphic),await W(p.graphic);const G=((e=p.graphic.layer)==null?void 0:e.title)||((t=p.graphic.layer)==null?void 0:t.id)||((n=p.graphic.layer)==null?void 0:n.type)||"要素";o(`已拾取：${G}（${y.value.length} 个字段）`,"ok")}catch(c){console.error("[geometryQuery] hitTest",c),o(`查询失败：${(c==null?void 0:c.message)||c}`,"error")}finally{L.value=!1}}}function D(){I(),l&&(d=l.on("click",H))}function I(){var r;(r=d==null?void 0:d.remove)==null||r.call(d),d=null}function Y(){m(),k(),s=null,x.value=!1,y.value=[],o("已清除查询图层；仍可对地图现有图层点击查询")}async function j(){if(!i||!l){T.warning("地图尚未就绪");return}const r=h.value;if(!r){T.warning("请输入服务 URL");return}v.value=!0,o("正在加载…"),m(),k(),y.value=[];try{const e=r.toLowerCase();let t;if(e.includes("featureserver")||e.includes("/mapserver/")){const[n]=await M(["esri/layers/FeatureLayer"]);t=new n({url:r,id:`${_}layer`,title:"几何查询图层",outFields:["*"],popupEnabled:!1})}else if(e.includes("buildings_frankfurt")||e.includes("integratedmesh")){const[n]=await M(["esri/layers/IntegratedMeshLayer"]);t=new n({url:r,id:`${_}layer`,title:"几何查询图层"})}else{const[n]=await M(["esri/layers/SceneLayer"]);t=new n({url:r,id:`${_}layer`,title:"几何查询图层",outFields:["*"],popupEnabled:!1})}s=F(t),i.add(s),await l.when(),await s.when(),s.fullExtent&&await l.goTo(s.fullExtent).catch(()=>{}),x.value=!0,D(),o("图层已加载，点击场景要素查看属性","ok")}catch(e){console.error("[geometryQuery]",e),k(),s=null,x.value=!1,o(`加载失败：${(e==null?void 0:e.message)||e}`,"error"),T.error("查询图层加载失败")}finally{v.value=!1}}return O(async()=>{try{const r=await ar();l=F(r.view),i=F(r.map),U.value=!0,D(),o("地图就绪。可先加载示例图层，或直接点击已有要素")}catch(r){console.error("[geometryQuery]",r),o((r==null?void 0:r.message)||"地图未就绪","error")}}),J(()=>{I(),m(),k(),s=null,l=null,i=null}),(r,e)=>{const t=rr("WidgetShell");return g(),K(t,{title:"几何查询",position:"left-top","max-width":380,source:Z(lr)},{footer:V(()=>[a("div",dr,[a("button",{type:"button",class:"theme-btn theme-btn--ghost",disabled:!x.value||v.value,onClick:Y}," 清除图层 ",8,fr),a("button",{type:"button",class:"theme-btn theme-btn--primary",disabled:v.value||!h.value||!U.value,onClick:j},b(v.value?"加载中…":"加载并启用查询"),9,yr)])]),default:V(()=>[e[3]||(e[3]=a("p",{class:"hint"}," 加载示例三维建筑 SceneLayer 后，点击场景中的要素查看属性。也可对地图上已有可拾取图层做 hitTest。 ",-1)),a("label",sr,[e[1]||(e[1]=a("span",null,"服务 URL",-1)),er(a("input",{"onUpdate:modelValue":e[0]||(e[0]=n=>h.value=n),type:"text",spellcheck:"false"},null,512),[[nr,h.value,void 0,{trim:!0}]])]),a("div",ir,[(g(),w(R,null,q(z,n=>a("button",{key:n.url,type:"button",class:"preset",onClick:c=>h.value=n.url},b(n.label),9,or)),64))]),S.value?(g(),w("p",{key:0,class:tr(["status",C.value])},b(S.value),3)):$("",!0),y.value.length?(g(),w("div",cr,[e[2]||(e[2]=a("div",{class:"attrs__title"},"拾取结果",-1)),a("dl",ur,[(g(!0),w(R,null,q(y.value,n=>(g(),w(R,{key:n.key},[a("dt",null,b(n.key),1),a("dd",null,b(n.value),1)],64))),128))])])):$("",!0)]),_:1},8,["source"])}}},mr=X(pr,[["__scopeId","data-v-ee230ca0"]]);export{mr as default};
