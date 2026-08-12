import{_ as H,o as Q,m as k,a as Z,c as rr,w as g,u as er,r as n,b as v,d as b,e as s,f as A,p as f,g as G,i as R,t as I,n as tr,l as B}from"./index-BkBnj0TF.js";import{w as ar}from"./waitForMapView-tLU6yz8E.js";import{C as or}from"./coordTransfer-Dks61m2P.js";import{g as lr}from"./amap-DNENwqvv.js";const sr=`<!--\r
 * @Author: luobr\r
 * @Date: 2026-08-11\r
 * @Description: 地址检索 / 地理编码 — 面板联想 + 选中即定位（高德 / ArcGIS Locator）\r
-->\r
<template>\r
  <WidgetShell title="地址检索" position="left-top" :max-width="400" :source="source">\r
    <p class="hint">\r
      输入地名并<strong>从下拉列表选择</strong>，地图会立即飞到目标并标注。与「定位」（百度）互补；国内推荐高德源。\r
    </p>\r
\r
    <div class="field">\r
      <span class="label">检索数据源</span>\r
      <el-radio-group v-model="sourceKey" :disabled="!mapReady || locating" @change="onSourceChange">\r
        <el-radio value="amap">高德（国内）</el-radio>\r
        <el-radio value="arcgis">ArcGIS 世界地理编码</el-radio>\r
      </el-radio-group>\r
    </div>\r
\r
    <label v-if="sourceKey === 'arcgis'" class="field">\r
      <span class="label">API Key（可选）</span>\r
      <el-input\r
        v-model.trim="apiKey"\r
        size="default"\r
        clearable\r
        class="geo-input"\r
        placeholder="VITE_ARCGIS_API_KEY 或在此填写"\r
        :disabled="!mapReady || locating"\r
      />\r
    </label>\r
\r
    <label v-if="sourceKey === 'amap'" class="field">\r
      <span class="label">限定城市</span>\r
      <el-input\r
        v-model.trim="city"\r
        size="default"\r
        clearable\r
        class="geo-input"\r
        placeholder="如：深圳市"\r
        :disabled="!mapReady || locating"\r
      />\r
    </label>\r
\r
    <label class="field">\r
      <span class="label">搜索地名</span>\r
      <el-autocomplete\r
        v-model="keyword"\r
        class="geo-input"\r
        size="default"\r
        clearable\r
        teleported\r
        :fit-input-width="true"\r
        popper-class="geocode-suggest-popper"\r
        :fetch-suggestions="querySuggest"\r
        :trigger-on-focus="false"\r
        :disabled="!mapReady || locating"\r
        placeholder="输入后选择下拉建议…"\r
        @select="onSelect"\r
      >\r
        <template #default="{ item }">\r
          <div class="suggest-item">\r
            <span class="suggest-item__name">{{ item.value }}</span>\r
            <span v-if="item.sub" class="suggest-item__sub">{{ item.sub }}</span>\r
          </div>\r
        </template>\r
      </el-autocomplete>\r
    </label>\r
\r
    <p v-if="statusText" class="status" :class="statusType">{{ statusText }}</p>\r
\r
    <template #footer>\r
      <div class="actions">\r
        <button\r
          type="button"\r
          class="theme-btn theme-btn--ghost"\r
          :disabled="!mapReady || !hasMarker || locating"\r
          @click="clearMarker"\r
        >\r
          清除标注\r
        </button>\r
        <button\r
          type="button"\r
          class="theme-btn theme-btn--primary"\r
          :disabled="!mapReady || !selected || locating"\r
          @click="locateSelected"\r
        >\r
          {{ locating ? '定位中…' : '再次定位' }}\r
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
import CoordTransfer from '@/sdk/coordTransfer.js'\r
import { getAmapInputTips } from '@/api/amap.js'\r
import source from './index.vue?raw'\r
\r
defineOptions({ name: 'geocodeSearch' })\r
\r
const LAYER_ID_PREFIX = 'widget-geocodeSearch-'\r
const ARCGIS_GEOCODE_URL =\r
  'https://geocode-api.arcgis.com/arcgis/rest/services/World/GeocodeServer'\r
\r
let view = null\r
let map = null\r
let graphicsLayer = null\r
\r
const mapReady = ref(false)\r
const locating = ref(false)\r
const hasMarker = ref(false)\r
const sourceKey = ref('amap')\r
const apiKey = ref(import.meta.env.VITE_ARCGIS_API_KEY || '')\r
const city = ref('深圳市')\r
const keyword = ref('')\r
const selected = ref(null)\r
const statusText = ref('')\r
const statusType = ref('info')\r
\r
function setStatus(text, type = 'info') {\r
  statusText.value = text\r
  statusType.value = type\r
}\r
\r
function parseAmapLocation(location) {\r
  if (!location || typeof location !== 'string') return null\r
  const parts = location.split(',').map(Number)\r
  if (parts.length < 2 || !Number.isFinite(parts[0]) || !Number.isFinite(parts[1])) {\r
    return null\r
  }\r
  return { lng: parts[0], lat: parts[1] }\r
}\r
\r
function removeMarker() {\r
  if (!map?.layers) return\r
  const list =\r
    typeof map.layers.filter === 'function'\r
      ? map.layers.filter((layer) => String(layer.id || '').startsWith(LAYER_ID_PREFIX))\r
      : []\r
  const arr = typeof list.toArray === 'function' ? list.toArray() : [...list]\r
  arr.forEach((layer) => map.remove(layer))\r
  graphicsLayer = null\r
  hasMarker.value = false\r
}\r
\r
async function placeMarker(lng, lat, name) {\r
  removeMarker()\r
  const [Graphic, GraphicsLayer] = await loadModules([\r
    'esri/Graphic',\r
    'esri/layers/GraphicsLayer',\r
  ])\r
  const graphic = markRaw(\r
    new Graphic({\r
      geometry: {\r
        type: 'point',\r
        longitude: lng,\r
        latitude: lat,\r
      },\r
      symbol: {\r
        type: 'simple-marker',\r
        color: [64, 158, 255],\r
        size: 12,\r
        outline: { color: [255, 255, 255], width: 2 },\r
      },\r
      attributes: { name },\r
      popupTemplate: {\r
        title: '{name}',\r
        content: \`经度 \${lng.toFixed(6)}<br/>纬度 \${lat.toFixed(6)}\`,\r
      },\r
    })\r
  )\r
  graphicsLayer = markRaw(\r
    new GraphicsLayer({\r
      id: \`\${LAYER_ID_PREFIX}marker\`,\r
      title: '地址检索标注',\r
      listMode: 'hide',\r
    })\r
  )\r
  graphicsLayer.add(graphic)\r
  map.add(graphicsLayer)\r
  hasMarker.value = true\r
}\r
\r
async function flyTo(lng, lat, name) {\r
  if (!view) return\r
  locating.value = true\r
  try {\r
    await view\r
      .goTo(\r
        {\r
          center: [lng, lat],\r
          zoom: 15,\r
          tilt: 55,\r
        },\r
        { duration: 1000 }\r
      )\r
      .catch((err) => {\r
        if (err?.name !== 'AbortError') throw err\r
      })\r
    await placeMarker(lng, lat, name)\r
    setStatus(\`已定位到：\${name}\`, 'ok')\r
  } finally {\r
    locating.value = false\r
  }\r
}\r
\r
async function suggestAmap(term) {\r
  const data = await getAmapInputTips(term, city.value || '深圳市')\r
  if (data?.info !== 'OK' || data?.status !== '1') return []\r
  return (data.tips || [])\r
    .map((tip) => {\r
      const loc = parseAmapLocation(tip.location)\r
      if (!tip.name || !loc) return null\r
      return {\r
        value: tip.district ? \`\${tip.name}（\${tip.district}）\` : tip.name,\r
        sub: tip.address || tip.district || '',\r
        lng: loc.lng,\r
        lat: loc.lat,\r
        source: 'amap',\r
      }\r
    })\r
    .filter(Boolean)\r
}\r
\r
async function suggestArcgis(term) {\r
  const [locator, esriConfig] = await loadModules([\r
    'esri/rest/locator',\r
    'esri/config',\r
  ])\r
  if (apiKey.value) {\r
    esriConfig.apiKey = apiKey.value\r
  }\r
  const results = await locator.addressToLocations(ARCGIS_GEOCODE_URL, {\r
    address: { SingleLine: term },\r
    maxLocations: 8,\r
    outFields: ['*'],\r
  })\r
  return (results || [])\r
    .map((item) => {\r
      const lon = item.location?.longitude ?? item.location?.x\r
      const lat = item.location?.latitude ?? item.location?.y\r
      if (!Number.isFinite(lon) || !Number.isFinite(lat)) return null\r
      return {\r
        value: item.address || term,\r
        sub: item.attributes?.Addr_type || item.attributes?.Type || '',\r
        lng: lon,\r
        lat,\r
        source: 'arcgis',\r
      }\r
    })\r
    .filter(Boolean)\r
}\r
\r
function querySuggest(queryString, callback) {\r
  const term = String(queryString || '').trim()\r
  if (!term) {\r
    callback([])\r
    return\r
  }\r
  const runner = sourceKey.value === 'amap' ? suggestAmap(term) : suggestArcgis(term)\r
  runner\r
    .then((list) => callback(list.length ? list : [{ value: '无匹配结果', disabled: true }]))\r
    .catch((err) => {\r
      console.error('[geocodeSearch] suggest', err)\r
      setStatus(\`联想失败：\${err?.message || err}\`, 'error')\r
      callback([{ value: '检索失败，请重试', disabled: true }])\r
    })\r
}\r
\r
async function onSelect(item) {\r
  if (!item || item.disabled || !Number.isFinite(item.lng) || !Number.isFinite(item.lat)) {\r
    selected.value = null\r
    setStatus('请选择有效的下拉建议项', 'error')\r
    return\r
  }\r
  selected.value = item\r
  keyword.value = item.value\r
\r
  let lng = item.lng\r
  let lat = item.lat\r
  // 高德为 GCJ-02，SceneView 使用 WGS84\r
  if (item.source === 'amap') {\r
    const wgs = CoordTransfer.transformGCJ2WGS({ lng, lat })\r
    lng = wgs.lng\r
    lat = wgs.lat\r
  }\r
\r
  try {\r
    await flyTo(lng, lat, item.value)\r
  } catch (err) {\r
    console.error('[geocodeSearch] locate', err)\r
    setStatus(\`定位失败：\${err?.message || err}\`, 'error')\r
  }\r
}\r
\r
async function locateSelected() {\r
  const item = selected.value\r
  if (!item) return\r
  await onSelect(item)\r
}\r
\r
function clearMarker() {\r
  removeMarker()\r
  setStatus('已清除标注')\r
}\r
\r
function onSourceChange() {\r
  selected.value = null\r
  keyword.value = ''\r
  setStatus(\r
    sourceKey.value === 'amap'\r
      ? '已切换为高德源，请输入地名并选择建议'\r
      : '已切换为 ArcGIS 源，请输入地名并选择建议'\r
  )\r
}\r
\r
onMounted(async () => {\r
  try {\r
    const ready = await waitForMapView()\r
    view = markRaw(ready.view)\r
    map = markRaw(ready.map)\r
    mapReady.value = true\r
    setStatus('地图就绪。输入地名并从下拉列表选择即可定位')\r
  } catch (err) {\r
    console.error('[geocodeSearch]', err)\r
    setStatus(err?.message || '地图未就绪', 'error')\r
  }\r
})\r
\r
onBeforeUnmount(() => {\r
  removeMarker()\r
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
.geo-input {\r
  width: 100%;\r
\r
  :deep(.el-input__wrapper) {\r
    border-radius: calc(var(--radius-ui, 14px) - 4px);\r
    box-shadow: 0 0 0 1px var(--border-color, #d0d7de) inset;\r
    background: color-mix(in srgb, var(--bg-panel, #fff) 88%, transparent);\r
    transition: box-shadow 0.2s ease;\r
\r
    &:hover,\r
    &.is-focus {\r
      box-shadow: 0 0 0 1px var(--color-accent-strong, #409eff) inset;\r
    }\r
  }\r
}\r
\r
.suggest-item {\r
  display: flex;\r
  flex-direction: column;\r
  gap: 2px;\r
  line-height: 1.3;\r
  padding: 2px 0;\r
}\r
\r
.suggest-item__name {\r
  font-size: 13px;\r
  color: var(--color-text, #303133);\r
}\r
\r
.suggest-item__sub {\r
  font-size: 11px;\r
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
\r
:deep(.el-radio-group) {\r
  display: flex;\r
  flex-direction: column;\r
  align-items: flex-start;\r
  gap: 6px;\r
}\r
</style>\r
\r
<!-- 下拉挂到 body，需高于 FloatPanel(z-index:4000) -->\r
<style lang="scss">\r
.geocode-suggest-popper {\r
  z-index: 5000 !important;\r
}\r
</style>\r
`,nr={class:"field"},ir={key:0,class:"field"},cr={key:1,class:"field"},ur={class:"field"},dr={class:"suggest-item"},pr={class:"suggest-item__name"},mr={key:0,class:"suggest-item__sub"},gr={class:"actions"},fr=["disabled"],yr=["disabled"],W="widget-geocodeSearch-",vr="https://geocode-api.arcgis.com/arcgis/rest/services/World/GeocodeServer",br=Object.assign({name:"geocodeSearch"},{__name:"index",setup(hr){let h=null,i=null,w=null;const d=n(!1),c=n(!1),M=n(!1),p=n("amap"),_=n(""),T=n("深圳市"),x=n(""),y=n(null),C=n(""),F=n("info");function u(e,r="info"){C.value=e,F.value=r}function D(e){if(!e||typeof e!="string")return null;const r=e.split(",").map(Number);return r.length<2||!Number.isFinite(r[0])||!Number.isFinite(r[1])?null:{lng:r[0],lat:r[1]}}function L(){if(!(i!=null&&i.layers))return;const e=typeof i.layers.filter=="function"?i.layers.filter(t=>String(t.id||"").startsWith(W)):[];(typeof e.toArray=="function"?e.toArray():[...e]).forEach(t=>i.remove(t)),w=null,M.value=!1}async function O(e,r,t){L();const[a,o]=await B(["esri/Graphic","esri/layers/GraphicsLayer"]),m=k(new a({geometry:{type:"point",longitude:e,latitude:r},symbol:{type:"simple-marker",color:[64,158,255],size:12,outline:{color:[255,255,255],width:2}},attributes:{name:t},popupTemplate:{title:"{name}",content:`经度 ${e.toFixed(6)}<br/>纬度 ${r.toFixed(6)}`}}));w=k(new o({id:`${W}marker`,title:"地址检索标注",listMode:"hide"})),w.add(m),i.add(w),M.value=!0}async function P(e,r,t){if(h){c.value=!0;try{await h.goTo({center:[e,r],zoom:15,tilt:55},{duration:1e3}).catch(a=>{if((a==null?void 0:a.name)!=="AbortError")throw a}),await O(e,r,t),u(`已定位到：${t}`,"ok")}finally{c.value=!1}}}async function U(e){const r=await lr(e,T.value||"深圳市");return(r==null?void 0:r.info)!=="OK"||(r==null?void 0:r.status)!=="1"?[]:(r.tips||[]).map(t=>{const a=D(t.location);return!t.name||!a?null:{value:t.district?`${t.name}（${t.district}）`:t.name,sub:t.address||t.district||"",lng:a.lng,lat:a.lat,source:"amap"}}).filter(Boolean)}async function Y(e){const[r,t]=await B(["esri/rest/locator","esri/config"]);return _.value&&(t.apiKey=_.value),(await r.addressToLocations(vr,{address:{SingleLine:e},maxLocations:8,outFields:["*"]})||[]).map(o=>{var l,V,K,z,N,$;const m=((l=o.location)==null?void 0:l.longitude)??((V=o.location)==null?void 0:V.x),S=((K=o.location)==null?void 0:K.latitude)??((z=o.location)==null?void 0:z.y);return!Number.isFinite(m)||!Number.isFinite(S)?null:{value:o.address||e,sub:((N=o.attributes)==null?void 0:N.Addr_type)||(($=o.attributes)==null?void 0:$.Type)||"",lng:m,lat:S,source:"arcgis"}}).filter(Boolean)}function q(e,r){const t=String(e||"").trim();if(!t){r([]);return}(p.value==="amap"?U(t):Y(t)).then(o=>r(o.length?o:[{value:"无匹配结果",disabled:!0}])).catch(o=>{console.error("[geocodeSearch] suggest",o),u(`联想失败：${(o==null?void 0:o.message)||o}`,"error"),r([{value:"检索失败，请重试",disabled:!0}])})}async function E(e){if(!e||e.disabled||!Number.isFinite(e.lng)||!Number.isFinite(e.lat)){y.value=null,u("请选择有效的下拉建议项","error");return}y.value=e,x.value=e.value;let r=e.lng,t=e.lat;if(e.source==="amap"){const a=or.transformGCJ2WGS({lng:r,lat:t});r=a.lng,t=a.lat}try{await P(r,t,e.value)}catch(a){console.error("[geocodeSearch] locate",a),u(`定位失败：${(a==null?void 0:a.message)||a}`,"error")}}async function j(){const e=y.value;e&&await E(e)}function X(){L(),u("已清除标注")}function J(){y.value=null,x.value="",u(p.value==="amap"?"已切换为高德源，请输入地名并选择建议":"已切换为 ArcGIS 源，请输入地名并选择建议")}return Q(async()=>{try{const e=await ar();h=k(e.view),i=k(e.map),d.value=!0,u("地图就绪。输入地名并从下拉列表选择即可定位")}catch(e){console.error("[geocodeSearch]",e),u((e==null?void 0:e.message)||"地图未就绪","error")}}),Z(()=>{L(),h=null,i=null}),(e,r)=>{const t=v("el-radio"),a=v("el-radio-group"),o=v("el-input"),m=v("el-autocomplete"),S=v("WidgetShell");return b(),rr(S,{title:"地址检索",position:"left-top","max-width":400,source:er(sr)},{footer:g(()=>[s("div",gr,[s("button",{type:"button",class:"theme-btn theme-btn--ghost",disabled:!d.value||!M.value||c.value,onClick:X}," 清除标注 ",8,fr),s("button",{type:"button",class:"theme-btn theme-btn--primary",disabled:!d.value||!y.value||c.value,onClick:j},I(c.value?"定位中…":"再次定位"),9,yr)])]),default:g(()=>[r[10]||(r[10]=s("p",{class:"hint"},[A(" 输入地名并"),s("strong",null,"从下拉列表选择"),A("，地图会立即飞到目标并标注。与「定位」（百度）互补；国内推荐高德源。 ")],-1)),s("div",nr,[r[6]||(r[6]=s("span",{class:"label"},"检索数据源",-1)),f(a,{modelValue:p.value,"onUpdate:modelValue":r[0]||(r[0]=l=>p.value=l),disabled:!d.value||c.value,onChange:J},{default:g(()=>[f(t,{value:"amap"},{default:g(()=>[...r[4]||(r[4]=[A("高德（国内）",-1)])]),_:1}),f(t,{value:"arcgis"},{default:g(()=>[...r[5]||(r[5]=[A("ArcGIS 世界地理编码",-1)])]),_:1})]),_:1},8,["modelValue","disabled"])]),p.value==="arcgis"?(b(),G("label",ir,[r[7]||(r[7]=s("span",{class:"label"},"API Key（可选）",-1)),f(o,{modelValue:_.value,"onUpdate:modelValue":r[1]||(r[1]=l=>_.value=l),modelModifiers:{trim:!0},size:"default",clearable:"",class:"geo-input",placeholder:"VITE_ARCGIS_API_KEY 或在此填写",disabled:!d.value||c.value},null,8,["modelValue","disabled"])])):R("",!0),p.value==="amap"?(b(),G("label",cr,[r[8]||(r[8]=s("span",{class:"label"},"限定城市",-1)),f(o,{modelValue:T.value,"onUpdate:modelValue":r[2]||(r[2]=l=>T.value=l),modelModifiers:{trim:!0},size:"default",clearable:"",class:"geo-input",placeholder:"如：深圳市",disabled:!d.value||c.value},null,8,["modelValue","disabled"])])):R("",!0),s("label",ur,[r[9]||(r[9]=s("span",{class:"label"},"搜索地名",-1)),f(m,{modelValue:x.value,"onUpdate:modelValue":r[3]||(r[3]=l=>x.value=l),class:"geo-input",size:"default",clearable:"",teleported:"","fit-input-width":!0,"popper-class":"geocode-suggest-popper","fetch-suggestions":q,"trigger-on-focus":!1,disabled:!d.value||c.value,placeholder:"输入后选择下拉建议…",onSelect:E},{default:g(({item:l})=>[s("div",dr,[s("span",pr,I(l.value),1),l.sub?(b(),G("span",mr,I(l.sub),1)):R("",!0)])]),_:1},8,["modelValue","disabled"])]),C.value?(b(),G("p",{key:2,class:tr(["status",F.value])},I(C.value),3)):R("",!0)]),_:1},8,["source"])}}}),kr=H(br,[["__scopeId","data-v-0ae99bfc"]]);export{kr as default};
