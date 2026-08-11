import{_ as K,o as Q,m as P,a as X,g as $,q as j,w as G,u as ee,c as re,e as n,T as ne,i as W,F as te,r as a,s as ae,b as A,l as oe,x as se,y as le,d as V,f as S,t as F,n as ie}from"./index-DQEUNMe_.js";import{w as ce}from"./waitForMapView-tLU6yz8E.js";const ue=`<!--\r
 * @Author: luobr\r
 * @Date: 2026-08-10\r
 * @Description: 点聚合 — FeatureReductionCluster（仅 MapView，叠加二维视图 + 天地图）\r
-->\r
<template>\r
  <WidgetShell title="点聚合" position="left-top" :max-width="360" :source="source">\r
    <p class="hint">\r
      使用 <code>FeatureReductionCluster</code> 聚合大量点。聚合仅支持二维\r
      <code>MapView</code>，本页叠加二维视图，底图为天地图；样例点本地生成。\r
    </p>\r
\r
    <label class="check">\r
      <input\r
        type="checkbox"\r
        :checked="clusterEnabled"\r
        :disabled="!mapReady || !active || loading"\r
        @change="onClusterToggle"\r
      />\r
      <span>启用聚合</span>\r
    </label>\r
\r
    <div class="field">\r
      <span class="label">聚合半径：{{ clusterRadius }} px</span>\r
      <el-slider\r
        v-model="clusterRadius"\r
        :min="40"\r
        :max="120"\r
        :disabled="!mapReady || !active || !clusterEnabled || loading"\r
        @change="applyCluster"\r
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
          :disabled="!mapReady || !active || loading"\r
          @click="stopDemo"\r
        >\r
          关闭\r
        </button>\r
        <button\r
          type="button"\r
          class="theme-btn theme-btn--primary"\r
          :disabled="!mapReady || active || loading"\r
          @click="startDemo"\r
        >\r
          {{ loading ? '加载中…' : '加载聚合' }}\r
        </button>\r
      </div>\r
    </template>\r
  </WidgetShell>\r
\r
  <Teleport v-if="teleportReady && active" :to="teleportTarget">\r
    <div class="cluster-overlay">\r
      <div ref="mapRef" class="cluster-map"></div>\r
      <div class="cluster-badge">点聚合 · FeatureReductionCluster</div>\r
    </div>\r
  </Teleport>\r
</template>\r
\r
<script setup>\r
import { ref, onMounted, onBeforeUnmount, nextTick, markRaw } from 'vue'\r
import { loadModules } from 'esri-loader'\r
import { waitForMapView } from '@/sdk/waitForMapView.js'\r
import { createTiandituBasemap, getStoredBasemapType } from '@/sdk/tianditu.js'\r
import source from './index.vue?raw'\r
\r
defineOptions({ name: 'clusterPoints' })\r
\r
const LAYER_ID = 'widget-clusterPoints-points'\r
const POINT_COUNT = 500\r
\r
let mainView = null\r
let mapView = null\r
let pointLayer = null\r
let GraphicCtor = null\r
let PointCtor = null\r
\r
const mapRef = ref(null)\r
const teleportTarget = ref('body')\r
const teleportReady = ref(false)\r
const mapReady = ref(false)\r
const active = ref(false)\r
const loading = ref(false)\r
const clusterEnabled = ref(true)\r
const clusterRadius = ref(60)\r
const statusText = ref('')\r
const statusType = ref('info')\r
\r
function setStatus(text, type = 'info') {\r
  statusText.value = text\r
  statusType.value = type\r
}\r
\r
function resolveTeleport() {\r
  const el = document.querySelector('.main-container .map-container')\r
  teleportTarget.value = el || 'body'\r
  teleportReady.value = true\r
}\r
\r
function getCenter() {\r
  const c = mainView?.center\r
  return {\r
    lon: Number.isFinite(c?.longitude) ? c.longitude : 113.26,\r
    lat: Number.isFinite(c?.latitude) ? c.latitude : 35.17,\r
  }\r
}\r
\r
function buildGraphics(lon, lat) {\r
  const graphics = []\r
  const categories = ['住宅', '商业', '文教', '工业']\r
  const hubs = [\r
    [lon, lat, 120],\r
    [lon + 0.04, lat + 0.025, 90],\r
    [lon - 0.035, lat + 0.02, 80],\r
    [lon + 0.015, lat - 0.03, 70],\r
    [lon - 0.025, lat - 0.022, 60],\r
  ]\r
  let oid = 1\r
  hubs.forEach(([hx, hy, n], hubIndex) => {\r
    for (let i = 0; i < n; i += 1) {\r
      const a = Math.random() * Math.PI * 2\r
      const r = Math.random() ** 1.4 * 0.022\r
      graphics.push(\r
        new GraphicCtor({\r
          geometry: new PointCtor({\r
            longitude: hx + Math.cos(a) * r,\r
            latitude: hy + Math.sin(a) * r * 0.85,\r
            spatialReference: { wkid: 4326 },\r
          }),\r
          attributes: {\r
            ObjectID: oid,\r
            name: \`兴趣点-\${oid}\`,\r
            category: categories[hubIndex % categories.length],\r
          },\r
        })\r
      )\r
      oid += 1\r
    }\r
  })\r
  while (graphics.length < POINT_COUNT) {\r
    const a = Math.random() * Math.PI * 2\r
    const r = 0.01 + Math.random() * 0.055\r
    graphics.push(\r
      new GraphicCtor({\r
        geometry: new PointCtor({\r
          longitude: lon + Math.cos(a) * r,\r
          latitude: lat + Math.sin(a) * r * 0.85,\r
          spatialReference: { wkid: 4326 },\r
        }),\r
        attributes: {\r
          ObjectID: oid,\r
          name: \`兴趣点-\${oid}\`,\r
          category: categories[oid % categories.length],\r
        },\r
      })\r
    )\r
    oid += 1\r
  }\r
  return graphics\r
}\r
\r
function makeClusterReduction() {\r
  return {\r
    type: 'cluster',\r
    clusterRadius: \`\${clusterRadius.value}px\`,\r
    clusterMinSize: '24px',\r
    clusterMaxSize: '60px',\r
    popupTemplate: {\r
      title: '聚合点',\r
      content: '包含 <b>{cluster_count}</b> 个要素',\r
      fieldInfos: [\r
        {\r
          fieldName: 'cluster_count',\r
          format: { places: 0, digitSeparator: true },\r
        },\r
      ],\r
    },\r
    labelingInfo: [\r
      {\r
        deconflictionStrategy: 'none',\r
        labelExpressionInfo: {\r
          expression: "Text($feature.cluster_count, '#,###')",\r
        },\r
        symbol: {\r
          type: 'text',\r
          color: 'white',\r
          font: {\r
            weight: 'bold',\r
            family: 'Noto Sans',\r
            size: '12px',\r
          },\r
          haloColor: 'rgba(0,0,0,0.55)',\r
          haloSize: '1px',\r
        },\r
        labelPlacement: 'center-center',\r
      },\r
    ],\r
  }\r
}\r
\r
function applyCluster() {\r
  if (!pointLayer) return\r
  if (clusterEnabled.value) {\r
    pointLayer.featureReduction = makeClusterReduction()\r
    setStatus(\`已启用聚合，半径 \${clusterRadius.value}px\`, 'ok')\r
  } else {\r
    pointLayer.featureReduction = null\r
    setStatus('已关闭聚合，显示全部散点', 'ok')\r
  }\r
}\r
\r
function onClusterToggle(event) {\r
  clusterEnabled.value = !!event.target.checked\r
  applyCluster()\r
}\r
\r
function destroyMapView() {\r
  pointLayer = null\r
  if (mapView) {\r
    try {\r
      mapView.destroy()\r
    } catch {\r
      /* ignore */\r
    }\r
  }\r
  mapView = null\r
}\r
\r
async function createClusterMap() {\r
  if (!mapRef.value) throw new Error('聚合视图容器未就绪')\r
\r
  const [Map, MapView, FeatureLayer, Graphic, Point, Basemap, WebTileLayer, TileInfo] =\r
    await loadModules([\r
      'esri/Map',\r
      'esri/views/MapView',\r
      'esri/layers/FeatureLayer',\r
      'esri/Graphic',\r
      'esri/geometry/Point',\r
      'esri/Basemap',\r
      'esri/layers/WebTileLayer',\r
      'esri/layers/support/TileInfo',\r
    ])\r
\r
  GraphicCtor = Graphic\r
  PointCtor = Point\r
\r
  const { lon, lat } = getCenter()\r
  const graphics = buildGraphics(lon, lat)\r
  const basemapType = getStoredBasemapType() === 'img' ? 'img' : 'vec'\r
\r
  pointLayer = markRaw(\r
    new FeatureLayer({\r
      id: LAYER_ID,\r
      title: '聚合样例点',\r
      source: graphics,\r
      objectIdField: 'ObjectID',\r
      fields: [\r
        { name: 'ObjectID', type: 'oid' },\r
        { name: 'name', type: 'string' },\r
        { name: 'category', type: 'string' },\r
      ],\r
      geometryType: 'point',\r
      spatialReference: { wkid: 4326 },\r
      renderer: {\r
        type: 'simple',\r
        symbol: {\r
          type: 'simple-marker',\r
          size: 7,\r
          color: [64, 158, 255, 0.9],\r
          outline: { color: [255, 255, 255, 0.95], width: 1 },\r
        },\r
      },\r
      popupTemplate: {\r
        title: '{name}',\r
        content: '类别：{category}',\r
      },\r
      featureReduction: clusterEnabled.value ? makeClusterReduction() : null,\r
      outFields: ['*'],\r
    })\r
  )\r
\r
  mapView = markRaw(\r
    new MapView({\r
      container: mapRef.value,\r
      map: new Map({\r
        basemap: createTiandituBasemap(\r
          basemapType,\r
          Basemap,\r
          WebTileLayer,\r
          TileInfo,\r
          { idPrefix: 'widget-clusterPoints-' }\r
        ),\r
        layers: [pointLayer],\r
      }),\r
      center: [lon, lat],\r
      zoom: 12,\r
      constraints: { minZoom: 3, maxZoom: 18, rotationEnabled: false },\r
      ui: { components: [] },\r
      popup: null,\r
    })\r
  )\r
\r
  await mapView.when()\r
  await pointLayer.when()\r
  mapView.resize?.()\r
}\r
\r
async function startDemo() {\r
  if (!mapReady.value || active.value || loading.value) return\r
  loading.value = true\r
  setStatus('正在创建二维聚合视图…')\r
  try {\r
    resolveTeleport()\r
    active.value = true\r
    await nextTick()\r
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))\r
    await createClusterMap()\r
    setStatus(\`已加载 \${POINT_COUNT} 个样例点\${clusterEnabled.value ? '并启用聚合' : ''}\`, 'ok')\r
  } catch (err) {\r
    console.error('[clusterPoints]', err)\r
    destroyMapView()\r
    active.value = false\r
    setStatus(\`启动失败：\${err?.message || err}\`, 'error')\r
  } finally {\r
    loading.value = false\r
  }\r
}\r
\r
function stopDemo() {\r
  destroyMapView()\r
  active.value = false\r
  setStatus('已关闭点聚合')\r
}\r
\r
onMounted(async () => {\r
  try {\r
    const ready = await waitForMapView()\r
    mainView = markRaw(ready.view)\r
    mapReady.value = true\r
    resolveTeleport()\r
    setStatus('地图就绪。点击「加载聚合」开始演示')\r
    await startDemo()\r
  } catch (err) {\r
    console.error('[clusterPoints]', err)\r
    setStatus(err?.message || '地图未就绪', 'error')\r
  }\r
})\r
\r
onBeforeUnmount(() => {\r
  destroyMapView()\r
  active.value = false\r
  mainView = null\r
})\r
<\/script>\r
\r
<style scoped lang="scss">\r
.hint {\r
  margin: 0 0 10px;\r
  font-size: 12px;\r
  line-height: 1.5;\r
  color: var(--color-text-secondary, #656d76);\r
\r
  code {\r
    font-size: 11px;\r
    padding: 0 4px;\r
    border-radius: 4px;\r
    background: color-mix(in srgb, var(--color-accent, #409eff) 12%, transparent);\r
  }\r
}\r
\r
.check {\r
  display: flex;\r
  align-items: center;\r
  gap: 8px;\r
  margin-bottom: 12px;\r
  font-size: 13px;\r
  color: var(--color-text, #303133);\r
  text-align: left;\r
  cursor: pointer;\r
\r
  input {\r
    width: 15px;\r
    height: 15px;\r
  }\r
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
:deep(.el-slider) {\r
  width: 100%;\r
  padding: 0 8px;\r
}\r
</style>\r
\r
<style lang="scss">\r
.cluster-overlay {\r
  position: absolute;\r
  inset: 0;\r
  z-index: 8;\r
  overflow: hidden;\r
  background: #dce6f0;\r
  pointer-events: auto;\r
}\r
\r
.cluster-map {\r
  position: absolute;\r
  inset: 0;\r
  width: 100%;\r
  height: 100%;\r
}\r
\r
.cluster-map .esri-view,\r
.cluster-map .esri-view-root,\r
.cluster-map .esri-view-surface,\r
.cluster-map canvas {\r
  width: 100% !important;\r
  height: 100% !important;\r
}\r
\r
.cluster-badge {\r
  position: absolute;\r
  top: 12px;\r
  right: 12px;\r
  z-index: 2;\r
  padding: 6px 12px;\r
  border-radius: 999px;\r
  font-size: 12px;\r
  font-weight: 600;\r
  color: #fff;\r
  background: rgba(15, 23, 42, 0.72);\r
  pointer-events: none;\r
}\r
</style>\r
`,pe={class:"check"},de=["checked","disabled"],me={class:"field"},fe={class:"label"},ye={class:"actions"},ge=["disabled"],he=["disabled"],be={class:"cluster-overlay"},ve="widget-clusterPoints-points",U=500,we=Object.assign({name:"clusterPoints"},{__name:"index",setup(xe){let g=null,s=null,p=null,R=null,k=null;const C=a(null),z=a("body"),L=a(!1),d=a(!1),t=a(!1),l=a(!1),m=a(!0),h=a(60),_=a(""),D=a("info");function i(e,r="info"){_.value=e,D.value=r}function E(){const e=document.querySelector(".main-container .map-container");z.value=e||"body",L.value=!0}function q(){const e=g==null?void 0:g.center;return{lon:Number.isFinite(e==null?void 0:e.longitude)?e.longitude:113.26,lat:Number.isFinite(e==null?void 0:e.latitude)?e.latitude:35.17}}function Z(e,r){const c=[],u=["住宅","商业","文教","工业"],b=[[e,r,120],[e+.04,r+.025,90],[e-.035,r+.02,80],[e+.015,r-.03,70],[e-.025,r-.022,60]];let o=1;for(b.forEach(([f,y,w],x)=>{for(let T=0;T<w;T+=1){const M=Math.random()*Math.PI*2,v=Math.random()**1.4*.022;c.push(new R({geometry:new k({longitude:f+Math.cos(M)*v,latitude:y+Math.sin(M)*v*.85,spatialReference:{wkid:4326}}),attributes:{ObjectID:o,name:`兴趣点-${o}`,category:u[x%u.length]}})),o+=1}});c.length<U;){const f=Math.random()*Math.PI*2,y=.01+Math.random()*.055;c.push(new R({geometry:new k({longitude:e+Math.cos(f)*y,latitude:r+Math.sin(f)*y*.85,spatialReference:{wkid:4326}}),attributes:{ObjectID:o,name:`兴趣点-${o}`,category:u[o%u.length]}})),o+=1}return c}function N(){return{type:"cluster",clusterRadius:`${h.value}px`,clusterMinSize:"24px",clusterMaxSize:"60px",popupTemplate:{title:"聚合点",content:"包含 <b>{cluster_count}</b> 个要素",fieldInfos:[{fieldName:"cluster_count",format:{places:0,digitSeparator:!0}}]},labelingInfo:[{deconflictionStrategy:"none",labelExpressionInfo:{expression:"Text($feature.cluster_count, '#,###')"},symbol:{type:"text",color:"white",font:{weight:"bold",family:"Noto Sans",size:"12px"},haloColor:"rgba(0,0,0,0.55)",haloSize:"1px"},labelPlacement:"center-center"}]}}function B(){p&&(m.value?(p.featureReduction=N(),i(`已启用聚合，半径 ${h.value}px`,"ok")):(p.featureReduction=null,i("已关闭聚合，显示全部散点","ok")))}function Y(e){m.value=!!e.target.checked,B()}function I(){if(p=null,s)try{s.destroy()}catch{}s=null}async function H(){var v;if(!C.value)throw new Error("聚合视图容器未就绪");const[e,r,c,u,b,o,f,y]=await oe(["esri/Map","esri/views/MapView","esri/layers/FeatureLayer","esri/Graphic","esri/geometry/Point","esri/Basemap","esri/layers/WebTileLayer","esri/layers/support/TileInfo"]);R=u,k=b;const{lon:w,lat:x}=q(),T=Z(w,x),M=se()==="img"?"img":"vec";p=P(new c({id:ve,title:"聚合样例点",source:T,objectIdField:"ObjectID",fields:[{name:"ObjectID",type:"oid"},{name:"name",type:"string"},{name:"category",type:"string"}],geometryType:"point",spatialReference:{wkid:4326},renderer:{type:"simple",symbol:{type:"simple-marker",size:7,color:[64,158,255,.9],outline:{color:[255,255,255,.95],width:1}}},popupTemplate:{title:"{name}",content:"类别：{category}"},featureReduction:m.value?N():null,outFields:["*"]})),s=P(new r({container:C.value,map:new e({basemap:le(M,o,f,y,{idPrefix:"widget-clusterPoints-"}),layers:[p]}),center:[w,x],zoom:12,constraints:{minZoom:3,maxZoom:18,rotationEnabled:!1},ui:{components:[]},popup:null})),await s.when(),await p.when(),(v=s.resize)==null||v.call(s)}async function O(){if(!(!d.value||t.value||l.value)){l.value=!0,i("正在创建二维聚合视图…");try{E(),t.value=!0,await ae(),await new Promise(e=>requestAnimationFrame(()=>requestAnimationFrame(e))),await H(),i(`已加载 ${U} 个样例点${m.value?"并启用聚合":""}`,"ok")}catch(e){console.error("[clusterPoints]",e),I(),t.value=!1,i(`启动失败：${(e==null?void 0:e.message)||e}`,"error")}finally{l.value=!1}}}function J(){I(),t.value=!1,i("已关闭点聚合")}return Q(async()=>{try{const e=await ce();g=P(e.view),d.value=!0,E(),i("地图就绪。点击「加载聚合」开始演示"),await O()}catch(e){console.error("[clusterPoints]",e),i((e==null?void 0:e.message)||"地图未就绪","error")}}),X(()=>{I(),t.value=!1,g=null}),(e,r)=>{const c=A("el-slider"),u=A("WidgetShell");return V(),$(te,null,[j(u,{title:"点聚合",position:"left-top","max-width":360,source:ee(ue)},{footer:G(()=>[n("div",ye,[n("button",{type:"button",class:"theme-btn theme-btn--ghost",disabled:!d.value||!t.value||l.value,onClick:J}," 关闭 ",8,ge),n("button",{type:"button",class:"theme-btn theme-btn--primary",disabled:!d.value||t.value||l.value,onClick:O},F(l.value?"加载中…":"加载聚合"),9,he)])]),default:G(()=>[r[2]||(r[2]=n("p",{class:"hint"},[S(" 使用 "),n("code",null,"FeatureReductionCluster"),S(" 聚合大量点。聚合仅支持二维 "),n("code",null,"MapView"),S("，本页叠加二维视图，底图为天地图；样例点本地生成。 ")],-1)),n("label",pe,[n("input",{type:"checkbox",checked:m.value,disabled:!d.value||!t.value||l.value,onChange:Y},null,40,de),r[1]||(r[1]=n("span",null,"启用聚合",-1))]),n("div",me,[n("span",fe,"聚合半径："+F(h.value)+" px",1),j(c,{modelValue:h.value,"onUpdate:modelValue":r[0]||(r[0]=b=>h.value=b),min:40,max:120,disabled:!d.value||!t.value||!m.value||l.value,onChange:B},null,8,["modelValue","disabled"])]),_.value?(V(),$("p",{key:0,class:ie(["status",D.value])},F(_.value),3)):W("",!0)]),_:1},8,["source"]),L.value&&t.value?(V(),re(ne,{key:0,to:z.value},[n("div",be,[n("div",{ref_key:"mapRef",ref:C,class:"cluster-map"},null,512),r[3]||(r[3]=n("div",{class:"cluster-badge"},"点聚合 · FeatureReductionCluster",-1))])],8,["to"])):W("",!0)],64)}}}),Re=K(we,[["__scopeId","data-v-66a8cf65"]]);export{Re as default};
