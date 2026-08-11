import{_ as j,o as B,m as b,a as Y,c as X,w as U,u as Z,b as K,r as f,d as C,e,g as V,F as q,h as H,n as _,t as W,j as l,v as c,A as I,z as J,i as Q,p as E,k as rr,E as g,l as R}from"./index-DQEUNMe_.js";import{w as er}from"./waitForMapView-tLU6yz8E.js";import{z as L}from"./zoomToLayer-RXG33FUT.js";const nr=`<!--\r
 * @Description: OGC 服务加载：WMS / WFS / WMTS 合一页\r
-->\r
<template>\r
  <WidgetShell title="OGC 服务" position="left-top" :min-width="380" :max-width="420" :source="source">\r
    <div class="tabs">\r
      <button\r
        v-for="tab in tabs"\r
        :key="tab.id"\r
        type="button"\r
        class="tab"\r
        :class="{ active: activeTab === tab.id }"\r
        @click="switchTab(tab.id)"\r
      >\r
        {{ tab.label }}\r
      </button>\r
    </div>\r
\r
    <!-- WMS -->\r
    <div v-show="activeTab === 'wms'" class="panel">\r
      <p class="hint">通过 OGC WMS 服务地址加载栅格图层。</p>\r
      <label class="field">\r
        <span>WMS 地址</span>\r
        <input v-model.trim="wms.url" type="text" placeholder="https://.../wms" />\r
      </label>\r
      <label class="field">\r
        <span>子图层名（name）</span>\r
        <input v-model.trim="wms.subLayerName" type="text" placeholder="如 topp:states" />\r
      </label>\r
      <label class="field">\r
        <span>图层标题</span>\r
        <input v-model.trim="wms.title" type="text" />\r
      </label>\r
    </div>\r
\r
    <!-- WFS -->\r
    <div v-show="activeTab === 'wfs'" class="panel">\r
      <p class="hint">通过 OGC WFS 加载矢量要素。</p>\r
      <label class="field">\r
        <span>WFS 地址</span>\r
        <input v-model.trim="wfs.url" type="text" placeholder="https://.../wfs" />\r
      </label>\r
      <label class="field">\r
        <span>图层名（typeName）</span>\r
        <input v-model.trim="wfs.name" type="text" placeholder="如 topp:states" />\r
      </label>\r
      <label class="field">\r
        <span>图层标题</span>\r
        <input v-model.trim="wfs.title" type="text" />\r
      </label>\r
    </div>\r
\r
    <!-- WMTS -->\r
    <div v-show="activeTab === 'wmts'" class="panel">\r
      <p class="hint">通过 OGC WMTS 瓦片服务加载底图或专题图层。</p>\r
      <label class="field">\r
        <span>WMTS 地址</span>\r
        <input v-model.trim="wmts.url" type="text" placeholder="https://.../wmts" />\r
      </label>\r
      <label class="field">\r
        <span>图层标识（layerId）</span>\r
        <input v-model.trim="wmts.layerId" type="text" placeholder="如 topp:states" />\r
      </label>\r
      <label class="field">\r
        <span>图层标题</span>\r
        <input v-model.trim="wmts.title" type="text" />\r
      </label>\r
      <label class="field">\r
        <span>切片格式</span>\r
        <select v-model="wmts.format">\r
          <option value="image/png">image/png</option>\r
          <option value="image/jpeg">image/jpeg</option>\r
          <option value="image/png8">image/png8</option>\r
        </select>\r
      </label>\r
    </div>\r
\r
    <p v-if="statusText" class="status" :class="statusType">{{ statusText }}</p>\r
\r
    <template #footer>\r
      <div class="actions">\r
        <button\r
          type="button"\r
          class="theme-btn theme-btn--ghost"\r
          :disabled="!hasLayer || busy"\r
          @click="removeLayer"\r
        >\r
          移除\r
        </button>\r
        <button\r
          type="button"\r
          class="theme-btn theme-btn--ghost"\r
          :disabled="!hasLayer || busy"\r
          @click="locateLayer"\r
        >\r
          {{ locating ? '定位中…' : '定位到图层' }}\r
        </button>\r
        <button\r
          type="button"\r
          class="theme-btn theme-btn--primary"\r
          :disabled="busy"\r
          @click="addLayer"\r
        >\r
          {{ loading ? '加载中…' : '添加图层' }}\r
        </button>\r
      </div>\r
    </template>\r
  </WidgetShell>\r
</template>\r
\r
<script setup>\r
import { reactive, ref, computed, onMounted, onBeforeUnmount, markRaw } from 'vue'\r
import { loadModules } from 'esri-loader'\r
import { ElMessage } from 'element-plus'\r
import { waitForMapView } from '@/sdk/waitForMapView.js'\r
import { zoomToLayer } from '@/sdk/zoomToLayer.js'\r
import source from './index.vue?raw'\r
\r
defineOptions({ name: 'loadOGC' })\r
\r
const LAYER_ID_PREFIX = 'widget-ogc-'\r
\r
const tabs = [\r
  { id: 'wms', label: 'WMS' },\r
  { id: 'wfs', label: 'WFS' },\r
  { id: 'wmts', label: 'WMTS' },\r
]\r
\r
let view = null\r
let map = null\r
/** @type {any} */\r
let currentLayer = null\r
\r
const activeTab = ref('wms')\r
const loading = ref(false)\r
const locating = ref(false)\r
const hasLayer = ref(false)\r
const statusText = ref('')\r
const statusType = ref('info')\r
\r
const busy = computed(() => loading.value || locating.value)\r
\r
const wms = reactive({\r
  url: '/geoserver-demo/geoserver/wms',\r
  subLayerName: 'topp:states',\r
  title: 'WMS 示例（美国州界）',\r
})\r
\r
const wfs = reactive({\r
  url: '/geoserver-demo/geoserver/wfs',\r
  name: 'topp:states',\r
  title: 'WFS 示例（美国州界）',\r
})\r
\r
const wmts = reactive({\r
  url: 'https://sampleserver6.arcgisonline.com/arcgis/rest/services/WorldTimeZones/MapServer/WMTS',\r
  layerId: 'WorldTimeZones',\r
  title: 'WMTS 示例',\r
  format: 'image/png',\r
})\r
\r
function setStatus(text, type = 'info') {\r
  statusText.value = text\r
  statusType.value = type\r
}\r
\r
function removeLayer() {\r
  if (map && currentLayer) {\r
    try {\r
      map.remove(currentLayer)\r
    } catch {\r
      // ignore\r
    }\r
  }\r
  // 兜底按 id 前缀清理\r
  const leftovers =\r
    map?.layers\r
      ?.filter?.((l) => String(l.id || '').startsWith(LAYER_ID_PREFIX))\r
      ?.toArray?.() || []\r
  leftovers.forEach((l) => map.remove(l))\r
\r
  currentLayer = null\r
  hasLayer.value = false\r
  setStatus(\`已移除 \${activeTab.value.toUpperCase()} 图层\`)\r
}\r
\r
async function locateLayer() {\r
  if (!currentLayer) {\r
    ElMessage.warning('请先添加图层')\r
    return\r
  }\r
  locating.value = true\r
  try {\r
    const ok = await zoomToLayer(view, currentLayer)\r
    setStatus(ok ? '已定位到图层' : '未获取到图层范围', ok ? 'ok' : 'error')\r
  } finally {\r
    locating.value = false\r
  }\r
}\r
\r
async function addLayer() {\r
  if (!map || !view) return\r
  loading.value = true\r
  removeLayer()\r
  setStatus(\`正在加载 \${activeTab.value.toUpperCase()}…\`)\r
  try {\r
    if (activeTab.value === 'wms') await addWMS()\r
    else if (activeTab.value === 'wfs') await addWFS()\r
    else if (activeTab.value === 'wmts') await addWMTS()\r
  } catch (err) {\r
    console.error('[loadOGC]', err)\r
    removeLayer()\r
    setStatus(\`加载失败：\${err?.message || err}\`, 'error')\r
    ElMessage.error(\`\${activeTab.value.toUpperCase()} 加载失败\`)\r
  } finally {\r
    loading.value = false\r
  }\r
}\r
\r
async function addWMS() {\r
  if (!wms.url || !wms.subLayerName) {\r
    ElMessage.warning('请填写 WMS 地址与子图层名')\r
    return\r
  }\r
  const [WMSLayer] = await loadModules(['esri/layers/WMSLayer'])\r
  currentLayer = markRaw(\r
    new WMSLayer({\r
      url: wms.url,\r
      title: wms.title || 'WMS',\r
      id: \`\${LAYER_ID_PREFIX}wms\`,\r
      sublayers: [{ name: wms.subLayerName }],\r
      listMode: 'show',\r
      elevationInfo: { mode: 'on-the-ground' },\r
      customParameters: { transparent: true },\r
    })\r
  )\r
  map.add(currentLayer)\r
  await view.when()\r
  await currentLayer.load()\r
  await currentLayer.when()\r
  await zoomToLayer(view, currentLayer)\r
  hasLayer.value = true\r
  setStatus('WMS 图层已加载', 'ok')\r
}\r
\r
async function addWFS() {\r
  if (!wfs.url || !wfs.name) {\r
    ElMessage.warning('请填写 WFS 地址与图层名')\r
    return\r
  }\r
  const [WFSLayer] = await loadModules(['esri/layers/WFSLayer'])\r
  currentLayer = markRaw(\r
    new WFSLayer({\r
      url: wfs.url,\r
      name: wfs.name,\r
      title: wfs.title || 'WFS',\r
      id: \`\${LAYER_ID_PREFIX}wfs\`,\r
      elevationInfo: { mode: 'on-the-ground' },\r
    })\r
  )\r
  map.add(currentLayer)\r
  await view.when()\r
  await currentLayer.load()\r
  await currentLayer.when()\r
  await zoomToLayer(view, currentLayer)\r
  hasLayer.value = true\r
  setStatus('WFS 图层已加载', 'ok')\r
}\r
\r
async function addWMTS() {\r
  if (!wmts.url || !wmts.layerId) {\r
    ElMessage.warning('请填写 WMTS 地址与图层标识')\r
    return\r
  }\r
  const [WMTSLayer, TileInfo, SpatialReference] = await loadModules([\r
    'esri/layers/WMTSLayer',\r
    'esri/layers/support/TileInfo',\r
    'esri/geometry/SpatialReference',\r
  ])\r
  currentLayer = markRaw(\r
    new WMTSLayer({\r
      url: wmts.url,\r
      title: wmts.title || 'WMTS',\r
      id: \`\${LAYER_ID_PREFIX}wmts\`,\r
      layerFormat: wmts.format || 'image/png',\r
      serviceMode: 'KVP',\r
    })\r
  )\r
  map.add(currentLayer)\r
  await view.when()\r
  await currentLayer.load()\r
  await currentLayer.when()\r
  await zoomToLayer(view, currentLayer)\r
  hasLayer.value = true\r
  setStatus('WMTS 图层已加载', 'ok')\r
}\r
\r
function switchTab(tabId) {\r
  if (activeTab.value === tabId) return\r
  if (hasLayer.value) removeLayer()\r
  activeTab.value = tabId\r
}\r
\r
onMounted(async () => {\r
  try {\r
    const ready = await waitForMapView()\r
    view = markRaw(ready.view)\r
    map = markRaw(ready.map)\r
    setStatus('地图就绪，可添加 OGC 图层')\r
  } catch (err) {\r
    console.error('[loadOGC]', err)\r
    setStatus(err?.message || '地图未就绪', 'error')\r
  }\r
})\r
\r
onBeforeUnmount(() => {\r
  removeLayer()\r
  view = null\r
  map = null\r
})\r
<\/script>\r
\r
<style scoped lang="scss">\r
.tabs {\r
  display: flex;\r
  gap: 6px;\r
  margin-bottom: 12px;\r
  padding: 4px;\r
  border-radius: 999px;\r
  background: var(--bg-menu-hover, rgba(0, 0, 0, 0.04));\r
  border: 1px solid var(--border-color, #d0d7de);\r
}\r
\r
.tab {\r
  flex: 1;\r
  height: 30px;\r
  border: none;\r
  border-radius: 999px;\r
  background: transparent;\r
  color: var(--color-text-secondary, #656d76);\r
  font-size: 13px;\r
  font-weight: 600;\r
  cursor: pointer;\r
\r
  &.active {\r
    background: var(--bg-panel, #fff);\r
    color: var(--color-accent-strong, #409eff);\r
    box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);\r
  }\r
}\r
\r
.panel {\r
  display: flex;\r
  flex-direction: column;\r
  gap: 10px;\r
}\r
\r
.hint {\r
  margin: 0;\r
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
  input,\r
  select {\r
    height: 34px;\r
    padding: 0 10px;\r
    border-radius: 8px;\r
    border: 1px solid var(--border-color, #d0d7de);\r
    background: var(--bg-panel, #fff);\r
    color: var(--color-text, #303133);\r
    font-size: 13px;\r
    font-weight: 400;\r
    outline: none;\r
\r
    &:focus {\r
      border-color: var(--color-accent, #409eff);\r
    }\r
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
</style>\r
`,tr={class:"tabs"},ar=["onClick"],sr={class:"panel"},lr={class:"field"},or={class:"field"},ir={class:"field"},ur={class:"panel"},dr={class:"field"},pr={class:"field"},mr={class:"field"},cr={class:"panel"},vr={class:"field"},fr={class:"field"},wr={class:"field"},yr={class:"field"},br={class:"actions"},gr=["disabled"],Sr=["disabled"],hr=["disabled"],x="widget-ogc-",Wr=Object.assign({name:"loadOGC"},{__name:"index",setup(Lr){const G=[{id:"wms",label:"WMS"},{id:"wfs",label:"WFS"},{id:"wmts",label:"WMTS"}];let p=null,o=null,a=null;const i=f("wms"),S=f(!1),h=f(!1),v=f(!1),M=f(""),O=f("info"),T=rr(()=>S.value||h.value),u=E({url:"/geoserver-demo/geoserver/wms",subLayerName:"topp:states",title:"WMS 示例（美国州界）"}),d=E({url:"/geoserver-demo/geoserver/wfs",name:"topp:states",title:"WFS 示例（美国州界）"}),s=E({url:"https://sampleserver6.arcgisonline.com/arcgis/rest/services/WorldTimeZones/MapServer/WMTS",layerId:"WorldTimeZones",title:"WMTS 示例",format:"image/png"});function m(n,r="info"){M.value=n,O.value=r}function w(){var r,y,t,k;if(o&&a)try{o.remove(a)}catch{}(((k=(t=(y=(r=o==null?void 0:o.layers)==null?void 0:r.filter)==null?void 0:y.call(r,F=>String(F.id||"").startsWith(x)))==null?void 0:t.toArray)==null?void 0:k.call(t))||[]).forEach(F=>o.remove(F)),a=null,v.value=!1,m(`已移除 ${i.value.toUpperCase()} 图层`)}async function z(){if(!a){g.warning("请先添加图层");return}h.value=!0;try{const n=await L(p,a);m(n?"已定位到图层":"未获取到图层范围",n?"ok":"error")}finally{h.value=!1}}async function $(){if(!(!o||!p)){S.value=!0,w(),m(`正在加载 ${i.value.toUpperCase()}…`);try{i.value==="wms"?await N():i.value==="wfs"?await P():i.value==="wmts"&&await A()}catch(n){console.error("[loadOGC]",n),w(),m(`加载失败：${(n==null?void 0:n.message)||n}`,"error"),g.error(`${i.value.toUpperCase()} 加载失败`)}finally{S.value=!1}}}async function N(){if(!u.url||!u.subLayerName){g.warning("请填写 WMS 地址与子图层名");return}const[n]=await R(["esri/layers/WMSLayer"]);a=b(new n({url:u.url,title:u.title||"WMS",id:`${x}wms`,sublayers:[{name:u.subLayerName}],listMode:"show",elevationInfo:{mode:"on-the-ground"},customParameters:{transparent:!0}})),o.add(a),await p.when(),await a.load(),await a.when(),await L(p,a),v.value=!0,m("WMS 图层已加载","ok")}async function P(){if(!d.url||!d.name){g.warning("请填写 WFS 地址与图层名");return}const[n]=await R(["esri/layers/WFSLayer"]);a=b(new n({url:d.url,name:d.name,title:d.title||"WFS",id:`${x}wfs`,elevationInfo:{mode:"on-the-ground"}})),o.add(a),await p.when(),await a.load(),await a.when(),await L(p,a),v.value=!0,m("WFS 图层已加载","ok")}async function A(){if(!s.url||!s.layerId){g.warning("请填写 WMTS 地址与图层标识");return}const[n,r,y]=await R(["esri/layers/WMTSLayer","esri/layers/support/TileInfo","esri/geometry/SpatialReference"]);a=b(new n({url:s.url,title:s.title||"WMTS",id:`${x}wmts`,layerFormat:s.format||"image/png",serviceMode:"KVP"})),o.add(a),await p.when(),await a.load(),await a.when(),await L(p,a),v.value=!0,m("WMTS 图层已加载","ok")}function D(n){i.value!==n&&(v.value&&w(),i.value=n)}return B(async()=>{try{const n=await er();p=b(n.view),o=b(n.map),m("地图就绪，可添加 OGC 图层")}catch(n){console.error("[loadOGC]",n),m((n==null?void 0:n.message)||"地图未就绪","error")}}),Y(()=>{w(),p=null,o=null}),(n,r)=>{const y=K("WidgetShell");return C(),X(y,{title:"OGC 服务",position:"left-top","min-width":380,"max-width":420,source:Z(nr)},{footer:U(()=>[e("div",br,[e("button",{type:"button",class:"theme-btn theme-btn--ghost",disabled:!v.value||T.value,onClick:w}," 移除 ",8,gr),e("button",{type:"button",class:"theme-btn theme-btn--ghost",disabled:!v.value||T.value,onClick:z},W(h.value?"定位中…":"定位到图层"),9,Sr),e("button",{type:"button",class:"theme-btn theme-btn--primary",disabled:T.value,onClick:$},W(S.value?"加载中…":"添加图层"),9,hr)])]),default:U(()=>[e("div",tr,[(C(),V(q,null,H(G,t=>e("button",{key:t.id,type:"button",class:_(["tab",{active:i.value===t.id}]),onClick:k=>D(t.id)},W(t.label),11,ar)),64))]),l(e("div",sr,[r[13]||(r[13]=e("p",{class:"hint"},"通过 OGC WMS 服务地址加载栅格图层。",-1)),e("label",lr,[r[10]||(r[10]=e("span",null,"WMS 地址",-1)),l(e("input",{"onUpdate:modelValue":r[0]||(r[0]=t=>u.url=t),type:"text",placeholder:"https://.../wms"},null,512),[[c,u.url,void 0,{trim:!0}]])]),e("label",or,[r[11]||(r[11]=e("span",null,"子图层名（name）",-1)),l(e("input",{"onUpdate:modelValue":r[1]||(r[1]=t=>u.subLayerName=t),type:"text",placeholder:"如 topp:states"},null,512),[[c,u.subLayerName,void 0,{trim:!0}]])]),e("label",ir,[r[12]||(r[12]=e("span",null,"图层标题",-1)),l(e("input",{"onUpdate:modelValue":r[2]||(r[2]=t=>u.title=t),type:"text"},null,512),[[c,u.title,void 0,{trim:!0}]])])],512),[[I,i.value==="wms"]]),l(e("div",ur,[r[17]||(r[17]=e("p",{class:"hint"},"通过 OGC WFS 加载矢量要素。",-1)),e("label",dr,[r[14]||(r[14]=e("span",null,"WFS 地址",-1)),l(e("input",{"onUpdate:modelValue":r[3]||(r[3]=t=>d.url=t),type:"text",placeholder:"https://.../wfs"},null,512),[[c,d.url,void 0,{trim:!0}]])]),e("label",pr,[r[15]||(r[15]=e("span",null,"图层名（typeName）",-1)),l(e("input",{"onUpdate:modelValue":r[4]||(r[4]=t=>d.name=t),type:"text",placeholder:"如 topp:states"},null,512),[[c,d.name,void 0,{trim:!0}]])]),e("label",mr,[r[16]||(r[16]=e("span",null,"图层标题",-1)),l(e("input",{"onUpdate:modelValue":r[5]||(r[5]=t=>d.title=t),type:"text"},null,512),[[c,d.title,void 0,{trim:!0}]])])],512),[[I,i.value==="wfs"]]),l(e("div",cr,[r[23]||(r[23]=e("p",{class:"hint"},"通过 OGC WMTS 瓦片服务加载底图或专题图层。",-1)),e("label",vr,[r[18]||(r[18]=e("span",null,"WMTS 地址",-1)),l(e("input",{"onUpdate:modelValue":r[6]||(r[6]=t=>s.url=t),type:"text",placeholder:"https://.../wmts"},null,512),[[c,s.url,void 0,{trim:!0}]])]),e("label",fr,[r[19]||(r[19]=e("span",null,"图层标识（layerId）",-1)),l(e("input",{"onUpdate:modelValue":r[7]||(r[7]=t=>s.layerId=t),type:"text",placeholder:"如 topp:states"},null,512),[[c,s.layerId,void 0,{trim:!0}]])]),e("label",wr,[r[20]||(r[20]=e("span",null,"图层标题",-1)),l(e("input",{"onUpdate:modelValue":r[8]||(r[8]=t=>s.title=t),type:"text"},null,512),[[c,s.title,void 0,{trim:!0}]])]),e("label",yr,[r[22]||(r[22]=e("span",null,"切片格式",-1)),l(e("select",{"onUpdate:modelValue":r[9]||(r[9]=t=>s.format=t)},[...r[21]||(r[21]=[e("option",{value:"image/png"},"image/png",-1),e("option",{value:"image/jpeg"},"image/jpeg",-1),e("option",{value:"image/png8"},"image/png8",-1)])],512),[[J,s.format]])])],512),[[I,i.value==="wmts"]]),M.value?(C(),V("p",{key:0,class:_(["status",O.value])},W(M.value),3)):Q("",!0)]),_:1},8,["source"])}}}),kr=j(Wr,[["__scopeId","data-v-72d5bc51"]]);export{kr as default};
