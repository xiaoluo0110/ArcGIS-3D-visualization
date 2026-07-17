import{_ as E,o as M,m as g,a as T,c as R,w as S,u as V,r as d,b as B,d as F,e as n,j as b,v as h,g as I,n as q,t as W,i as C,p as D,E as L,l as G}from"./index-KPTzmcoZ.js";import{w as U}from"./waitForMapView-tLU6yz8E.js";const z=`<!--\r
 * @Author: luobr\r
 * @Date: 2024-03-13 11:15:58\r
 * @LastEditors: luobr\r
 * @LastEditTime: 2026-07-17 20:10:00\r
 * @Description: WFS 图层加载（迁自 vue3witharcgis）\r
-->\r
<template>\r
  <WidgetShell title="WFS 图层" position="left-top" :max-width="400" :source="source">\r
    <p class="hint">\r
      通过 OGC WFS 加载矢量要素。部分服务需公网可达且允许跨域；失败时可换自有 GeoServer。\r
    </p>\r
\r
    <label class="field">\r
      <span>WFS 地址</span>\r
      <input v-model.trim="form.url" type="text" />\r
    </label>\r
    <label class="field">\r
      <span>图层名（typeName）</span>\r
      <input v-model.trim="form.name" type="text" placeholder="如 workspace:layer" />\r
    </label>\r
    <label class="field">\r
      <span>图层标题</span>\r
      <input v-model.trim="form.title" type="text" />\r
    </label>\r
\r
    <p v-if="statusText" class="status" :class="statusType">{{ statusText }}</p>\r
\r
    <template #footer>\r
      <div class="actions">\r
        <button\r
          type="button"\r
          class="theme-btn theme-btn--ghost"\r
          :disabled="!mapReady || !hasLayer"\r
          @click="removeLayer"\r
        >\r
          移除\r
        </button>\r
        <button\r
          type="button"\r
          class="theme-btn theme-btn--primary"\r
          :disabled="!mapReady || loading"\r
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
import { reactive, ref, onMounted, onBeforeUnmount, markRaw } from 'vue'\r
import { loadModules } from 'esri-loader'\r
import { ElMessage } from 'element-plus'\r
import { waitForMapView } from '@/sdk/waitForMapView.js'\r
import source from './index.vue?raw'\r
\r
defineOptions({ name: 'loadWFSLayer' })\r
\r
const LAYER_ID = 'widget-wfs-layer'\r
\r
let view = null\r
let map = null\r
let layer = null\r
\r
const mapReady = ref(false)\r
const hasLayer = ref(false)\r
const loading = ref(false)\r
const statusText = ref('')\r
const statusType = ref('info')\r
\r
const form = reactive({\r
  // 经 Vite /geoserver-demo 代理，避免跨域（生产环境请换成自有服务）\r
  url: '/geoserver-demo/geoserver/wfs',\r
  name: 'topp:states',\r
  title: 'WFS 示例（美国州界）',\r
})\r
\r
function setStatus(text, type = 'info') {\r
  statusText.value = text\r
  statusType.value = type\r
}\r
\r
function removeLayer() {\r
  if (map && layer) {\r
    try {\r
      map.remove(layer)\r
    } catch {\r
      /* ignore */\r
    }\r
  }\r
  const leftover = map?.findLayerById?.(LAYER_ID)\r
  if (leftover) map.remove(leftover)\r
  layer = null\r
  hasLayer.value = false\r
  setStatus('已移除 WFS 图层')\r
}\r
\r
async function addLayer() {\r
  if (!map || !view) return\r
  if (!form.url || !form.name) {\r
    ElMessage.warning('请填写 WFS 地址与图层名')\r
    return\r
  }\r
  loading.value = true\r
  removeLayer()\r
  setStatus('正在加载 WFS…')\r
  try {\r
    const [WFSLayer] = await loadModules(['esri/layers/WFSLayer'])\r
    layer = markRaw(\r
      new WFSLayer({\r
        url: form.url,\r
        name: form.name,\r
        title: form.title || 'WFS',\r
        id: LAYER_ID,\r
        elevationInfo: { mode: 'on-the-ground' },\r
      })\r
    )\r
    map.add(layer)\r
    await view.when()\r
    await layer.load()\r
    await layer.when()\r
    const extent = layer.fullExtent || layer.extent\r
    if (extent) {\r
      await view.goTo(extent).catch(() => {})\r
    } else {\r
      // 部分 WFS 无 fullExtent，尝试查询要素范围\r
      try {\r
        const query = layer.createQuery()\r
        query.where = '1=1'\r
        query.returnGeometry = true\r
        query.num = 1\r
        const featureSet = await layer.queryFeatures(query)\r
        if (featureSet?.features?.[0]?.geometry) {\r
          await view.goTo(featureSet.features[0].geometry).catch(() => {})\r
        }\r
      } catch {\r
        /* ignore */\r
      }\r
    }\r
    hasLayer.value = true\r
    setStatus('WFS 图层已加载', 'ok')\r
  } catch (err) {\r
    console.error('[loadWFSLayer]', err)\r
    removeLayer()\r
    setStatus(\`加载失败：\${err?.message || err}\`, 'error')\r
    ElMessage.error('WFS 加载失败，请检查地址、图层名与跨域')\r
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
    setStatus('地图就绪，可添加 WFS')\r
  } catch (err) {\r
    console.error('[loadWFSLayer]', err)\r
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
.field {\r
  display: flex;\r
  flex-direction: column;\r
  gap: 6px;\r
  margin-bottom: 10px;\r
  font-size: 12px;\r
  font-weight: 600;\r
  text-align: left;\r
\r
  input {\r
    height: 34px;\r
    padding: 0 10px;\r
    border-radius: 8px;\r
    border: 1px solid var(--border-color);\r
    background: var(--bg-panel);\r
    color: var(--color-text);\r
    font-weight: 400;\r
  }\r
}\r
.status {\r
  margin: 0;\r
  font-size: 12px;\r
  &.ok {\r
    color: #2da44e;\r
  }\r
  &.error {\r
    color: #cf222e;\r
  }\r
}\r
.actions {\r
  display: flex;\r
  gap: 10px;\r
}\r
.theme-btn {\r
  flex: 1;\r
  height: 34px;\r
  border-radius: 999px;\r
  border: 1px solid transparent;\r
  font-size: 13px;\r
  font-weight: 600;\r
  cursor: pointer;\r
  &:disabled {\r
    opacity: 0.45;\r
    cursor: not-allowed;\r
  }\r
}\r
.theme-btn--ghost {\r
  color: var(--color-text);\r
  background: transparent;\r
  border-color: var(--border-color);\r
}\r
.theme-btn--primary {\r
  color: #fff;\r
  background: var(--color-accent-strong, #409eff);\r
  border-color: var(--color-accent-strong, #409eff);\r
}\r
</style>\r
`,A={class:"field"},N={class:"field"},O={class:"field"},Y={class:"actions"},j=["disabled"],Q=["disabled"],k="widget-wfs-layer",$=Object.assign({name:"loadWFSLayer"},{__name:"index",setup(H){let u=null,t=null,a=null;const y=d(!1),v=d(!1),c=d(!1),w=d(""),x=d("info"),o=D({url:"/geoserver-demo/geoserver/wfs",name:"topp:states",title:"WFS 示例（美国州界）"});function i(e,r="info"){w.value=e,x.value=r}function m(){var r;if(t&&a)try{t.remove(a)}catch{}const e=(r=t==null?void 0:t.findLayerById)==null?void 0:r.call(t,k);e&&t.remove(e),a=null,v.value=!1,i("已移除 WFS 图层")}async function _(){var e,r;if(!(!t||!u)){if(!o.url||!o.name){L.warning("请填写 WFS 地址与图层名");return}c.value=!0,m(),i("正在加载 WFS…");try{const[l]=await G(["esri/layers/WFSLayer"]);a=g(new l({url:o.url,name:o.name,title:o.title||"WFS",id:k,elevationInfo:{mode:"on-the-ground"}})),t.add(a),await u.when(),await a.load(),await a.when();const s=a.fullExtent||a.extent;if(s)await u.goTo(s).catch(()=>{});else try{const p=a.createQuery();p.where="1=1",p.returnGeometry=!0,p.num=1;const f=await a.queryFeatures(p);(r=(e=f==null?void 0:f.features)==null?void 0:e[0])!=null&&r.geometry&&await u.goTo(f.features[0].geometry).catch(()=>{})}catch{}v.value=!0,i("WFS 图层已加载","ok")}catch(l){console.error("[loadWFSLayer]",l),m(),i(`加载失败：${(l==null?void 0:l.message)||l}`,"error"),L.error("WFS 加载失败，请检查地址、图层名与跨域")}finally{c.value=!1}}}return M(async()=>{try{const e=await U();u=g(e.view),t=g(e.map),y.value=!0,i("地图就绪，可添加 WFS")}catch(e){console.error("[loadWFSLayer]",e),i("地图未就绪","error")}}),T(()=>{m()}),(e,r)=>{const l=B("WidgetShell");return F(),R(l,{title:"WFS 图层",position:"left-top","max-width":400,source:V(z)},{footer:S(()=>[n("div",Y,[n("button",{type:"button",class:"theme-btn theme-btn--ghost",disabled:!y.value||!v.value,onClick:m}," 移除 ",8,j),n("button",{type:"button",class:"theme-btn theme-btn--primary",disabled:!y.value||c.value,onClick:_},W(c.value?"加载中…":"添加图层"),9,Q)])]),default:S(()=>[r[6]||(r[6]=n("p",{class:"hint"}," 通过 OGC WFS 加载矢量要素。部分服务需公网可达且允许跨域；失败时可换自有 GeoServer。 ",-1)),n("label",A,[r[3]||(r[3]=n("span",null,"WFS 地址",-1)),b(n("input",{"onUpdate:modelValue":r[0]||(r[0]=s=>o.url=s),type:"text"},null,512),[[h,o.url,void 0,{trim:!0}]])]),n("label",N,[r[4]||(r[4]=n("span",null,"图层名（typeName）",-1)),b(n("input",{"onUpdate:modelValue":r[1]||(r[1]=s=>o.name=s),type:"text",placeholder:"如 workspace:layer"},null,512),[[h,o.name,void 0,{trim:!0}]])]),n("label",O,[r[5]||(r[5]=n("span",null,"图层标题",-1)),b(n("input",{"onUpdate:modelValue":r[2]||(r[2]=s=>o.title=s),type:"text"},null,512),[[h,o.title,void 0,{trim:!0}]])]),w.value?(F(),I("p",{key:0,class:q(["status",x.value])},W(w.value),3)):C("",!0)]),_:1},8,["source"])}}}),P=E($,[["__scopeId","data-v-baeb64dc"]]);export{P as default};
