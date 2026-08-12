import{l as F,_ as Nn,o as _n,m as Tn,a as jn,c as X,w as V,u as U,r as M,b as L,d as j,e as x,f as I,p as E,g as R,F as Z,h as nn,q as $n,y as En,i as en,t as W,n as Gn,G as Vn,E as Ln,V as tn}from"./index-BkBnj0TF.js";import{w as Rn}from"./waitForMapView-tLU6yz8E.js";import{a as J,g as On}from"./amap-DNENwqvv.js";var q=3.141592653589793*3e3/180,m=3.141592653589793,z=6378245,A=.006693421622965943,Wn=function(e,n){var e=+e,n=+n,a=e-.0065,o=n-.006,p=Math.sqrt(a*a+o*o)-2e-5*Math.sin(o*q),s=Math.atan2(o,a)-3e-6*Math.cos(a*q),d=p*Math.cos(s),h=p*Math.sin(s);return[d,h]},qn=function(n,e){var e=+e,n=+n,a=Math.sqrt(n*n+e*e)+2e-5*Math.sin(e*q),o=Math.atan2(e,n)+3e-6*Math.cos(n*q),p=a*Math.cos(o)+.0065,s=a*Math.sin(o)+.006;return[p,s]},zn=function(n,e){var e=+e,n=+n;if(on(n,e))return[n,e];var a=rn(n-105,e-35),o=an(n-105,e-35),p=e/180*m,s=Math.sin(p);s=1-A*s*s;var d=Math.sqrt(s);a=a*180/(z*(1-A)/(s*d)*m),o=o*180/(z/d*Math.cos(p)*m);var h=e+a,g=n+o;return[g,h]},An=function(n,e){var e=+e,n=+n;if(on(n,e))return[n,e];var a=rn(n-105,e-35),o=an(n-105,e-35),p=e/180*m,s=Math.sin(p);s=1-A*s*s;var d=Math.sqrt(s);a=a*180/(z*(1-A)/(s*d)*m),o=o*180/(z/d*Math.cos(p)*m);var h=e+a,g=n+o;return[n*2-g,e*2-h]},rn=function(n,e){var e=+e,n=+n,a=-100+2*n+3*e+.2*e*e+.1*n*e+.2*Math.sqrt(Math.abs(n));return a+=(20*Math.sin(6*n*m)+20*Math.sin(2*n*m))*2/3,a+=(20*Math.sin(e*m)+40*Math.sin(e/3*m))*2/3,a+=(160*Math.sin(e/12*m)+320*Math.sin(e*m/30))*2/3,a},an=function(n,e){var e=+e,n=+n,a=300+n+2*e+.1*n*n+.1*n*e+.1*Math.sqrt(Math.abs(n));return a+=(20*Math.sin(6*n*m)+20*Math.sin(2*n*m))*2/3,a+=(20*Math.sin(n*m)+40*Math.sin(n/3*m))*2/3,a+=(150*Math.sin(n/12*m)+300*Math.sin(n/30*m))*2/3,a},on=function(n,e){var e=+e,n=+n;return!(n>73.66&&n<135.05&&e>3.86&&e<53.55)};const H={bd09togcj02:Wn,gcj02tobd09:qn,wgs84togcj02:zn,gcj02towgs84:An};async function Fn(){const[f,l]=await F(["esri/Graphic","esri/layers/GraphicsLayer"]);return{Graphic:f,GraphicsLayer:l}}class Kn{constructor(l,c){this.view=l,this.apiKey=c||J(),this.layer=null,this.wayPointsCoords=[]}async search(l,c){const e=l.join(","),n=c.join(","),a=`/amap-rest/v4/direction/bicycling?key=${this.apiKey}&origin=${e}&destination=${n}`,o=await fetch(a).then(p=>p.json());return(o==null?void 0:o.errmsg)==="OK"&&await this.drawPath(o.data),o}async drawPath(l){const{Graphic:c,GraphicsLayer:e}=await Fn(),n=l.paths[0];this.layer&&(this.layer.removeAll(),this.view.map.remove(this.layer)),this.layer=new e({id:"widget-routePlan-bike"});let a=[];const o=[];n.steps.forEach(p=>{const s=[];p.polyline.split(";").forEach(d=>{const[h,g]=d.split(",").map(parseFloat),b=H.gcj02towgs84(h,g);o.push(b),s.push(b)}),a.length>0&&s[0]!=a&&s.unshift(a),a=s[s.length-1],this.layer.add(new c({geometry:{type:"polyline",paths:[s],spatialReference:{wkid:4326}},symbol:{type:"simple-line",color:"#1bac2e",width:4,join:"round",style:"dash"},attributes:{...p}}))}),this.wayPointsCoords=o,this.view.map.add(this.layer)}clear(){this.layer&&(this.view.map.remove(this.layer),this.layer=null)}}async function Dn(){const[f,l]=await F(["esri/Graphic","esri/layers/GraphicsLayer"]);return{Graphic:f,GraphicsLayer:l}}class Bn{constructor(l,c){this.view=l,this.apiKey=c??J(),this.layer=null,this.wayPointsCoords=[]}async search(l,c){const e=l.join(","),n=c.join(","),a=`/amap-rest/v3/direction/walking?key=${this.apiKey}&origin=${e}&destination=${n}`,o=await fetch(a).then(p=>p.json());return((o==null?void 0:o.info)==="ok"||(o==null?void 0:o.status)==="1")&&await this.drawPath(o.route),o}async drawPath(l){const{Graphic:c,GraphicsLayer:e}=await Dn(),n=l.paths[0];this.layer&&(this.layer.removeAll(),this.view.map.remove(this.layer)),this.layer=new e({id:"widget-routePlan-walking"});let a=[];const o=[];n.steps.forEach(p=>{const s=[];p.polyline.split(";").forEach(d=>{const[h,g]=d.split(",").map(parseFloat),b=H.gcj02towgs84(h,g);o.push(b),s.push(b)}),a.length>0&&s[0]!=a&&s.unshift(a),a=s[s.length-1],this.layer.add(new c({geometry:{type:"polyline",paths:[s],spatialReference:{wkid:4326}},symbol:{type:"simple-line",color:"#1bac2e",width:4},attributes:{...p}}))}),this.wayPointsCoords=o,this.view.map.add(this.layer)}clear(){this.layer&&(this.view.map.remove(this.layer),this.layer=null)}}async function Un(){const[f,l]=await F(["esri/Graphic","esri/layers/GraphicsLayer"]);return{Graphic:f,GraphicsLayer:l}}class In{constructor(l,c){this.view=l,this.apiKey=c??J(),this.colorMapping={畅通:"#1bac2e",拥堵:"#e94b37",缓行:"#ffa700",未知:"#adadad"},this.layer=null,this.wayPointsCoords=[]}async search(l,c,e){const n=l.join(","),a=c.join(",");let o="";e&&e.length>0&&(o=e.map(d=>d.join(",")).join(";"));const p=`/amap-rest/v3/direction/driving?key=${this.apiKey}&origin=${n}&destination=${a}&waypoints=${o}`,s=await fetch(p).then(d=>d.json());return(s==null?void 0:s.info)==="OK"&&await this.drawPath(s.route),s}async drawPath(l){const{Graphic:c,GraphicsLayer:e}=await Un(),n=l.paths[0];this.layer&&(this.layer.removeAll(),this.view.map.remove(this.layer)),this.layer=new e({id:"widget-routePlan-driving"});let a=[];const o=[];n.steps.forEach(p=>{p.tmcs.forEach(s=>{const d=[];s.polyline.split(";").forEach(h=>{const[g,b]=h.split(",").map(parseFloat),k=H.gcj02towgs84(g,b);o.push(k),d.push(k)}),a.length>0&&d[0]!=a&&d.unshift(a),a=d[d.length-1],this.layer.add(new c({geometry:{type:"polyline",paths:[d],spatialReference:{wkid:4326}},symbol:{type:"simple-line",color:this.colorMapping[s.status]||"#adadad",width:4},attributes:{...s}}))})}),this.wayPointsCoords=o,this.view.map.add(this.layer)}clear(){this.layer&&(this.view.map.remove(this.layer),this.layer=null)}}const Jn=f=>({type:"FeatureCollection",features:[{type:"Feature",geometry:{type:"LineString",coordinates:f},properties:{}}]}),Hn=(f,l)=>{const c=JSON.stringify(f,null,2),e=new Blob([c],{type:"application/json"}),n=URL.createObjectURL(e),a=document.createElement("a");a.href=n,a.download=l,a.click(),URL.revokeObjectURL(n)},Yn=`<!--\r
 * @Author: luobr\r
 * @Date: 2024-07-01 15:40:02\r
 * @LastEditors: luobr\r
 * @LastEditTime: 2026-07-17 20:20:00\r
 * @Description: 高德路径规划（步行/骑行/驾车）— 迁自 vue3witharcgis 并适配 esri-loader\r
-->\r
<template>\r
  <WidgetShell title="高德路径规划" position="left-top" :max-width="420" :source="source">\r
    <p class="hint">\r
      国内路网步行 / 骑行 / 驾车规划（高德 Web 服务）。需配置\r
      <code>VITE_AMAP_KEY</code>；与「路径规划」模块（ArcGIS 公开示例）互补。\r
    </p>\r
\r
    <el-tabs v-model="selectedTabs" type="border-card" class="tabs">\r
      <el-tab-pane\r
        v-for="item in tabs"\r
        :key="item.name"\r
        :label="item.label"\r
        :name="item.name"\r
      >\r
        <label class="field">\r
          <span>起点</span>\r
          <el-autocomplete\r
            v-model="startPlace"\r
            clearable\r
            placeholder="输入起点"\r
            :fetch-suggestions="querySearch1"\r
            @select="handleSelect1"\r
            @clear="clearStartPlace"\r
            value-key="value"\r
          />\r
        </label>\r
\r
        <div v-if="selectedTabs === '2'" class="waypoint-block">\r
          <div class="waypoint-head">\r
            <span>途经点</span>\r
            <el-button size="small" type="primary" :icon="Plus" @click="addWaypoint">\r
              添加\r
            </el-button>\r
          </div>\r
          <div v-for="(wp, index) in waypoints" :key="index" class="waypoint-row">\r
            <el-autocomplete\r
              v-model="wp.value"\r
              :fetch-suggestions="querySearch"\r
              :placeholder="'途经点 ' + (index + 1)"\r
              value-key="value"\r
              @select="(item) => handleSelectWaypoint(index, item)"\r
              @clear="clearWaypoint(index)"\r
            />\r
            <el-button type="danger" :icon="Delete" @click="removeWaypoint(index)" />\r
          </div>\r
        </div>\r
\r
        <label class="field">\r
          <span>终点</span>\r
          <el-autocomplete\r
            v-model="endPlace"\r
            clearable\r
            placeholder="输入终点"\r
            :fetch-suggestions="querySearch2"\r
            value-key="value"\r
            @select="handleSelect2"\r
            @clear="clearEndPlace"\r
          />\r
        </label>\r
\r
        <p class="meta">\r
          距离：{{ item.distance || 0 }} 米 · 耗时：{{ secondsToHMS(item.time) }}\r
        </p>\r
      </el-tab-pane>\r
    </el-tabs>\r
\r
    <p v-if="statusText" class="status" :class="statusType">{{ statusText }}</p>\r
\r
    <template #footer>\r
      <div class="actions">\r
        <button type="button" class="theme-btn theme-btn--ghost" :disabled="!mapReady" @click="clearTo(selectedTabs)">\r
          重置\r
        </button>\r
        <button type="button" class="theme-btn theme-btn--ghost" :disabled="!mapReady" @click="exportTo(selectedTabs)">\r
          导出\r
        </button>\r
        <button type="button" class="theme-btn theme-btn--primary" :disabled="!mapReady || planning" @click="goTo(selectedTabs)">\r
          {{ planning ? '规划中…' : '到这儿去' }}\r
        </button>\r
      </div>\r
    </template>\r
  </WidgetShell>\r
</template>\r
\r
<script setup>\r
import { ref, reactive, onMounted, onBeforeUnmount, markRaw } from 'vue'\r
import { ElMessage, ElMessageBox } from 'element-plus'\r
import { Delete, Plus } from '@element-plus/icons-vue'\r
import { loadModules } from 'esri-loader'\r
import { waitForMapView } from '@/sdk/waitForMapView.js'\r
import { getAmapInputTips } from '@/api/amap.js'\r
import Bicycling from './js/Bicycling.js'\r
import Walking from './js/Walking.js'\r
import Driving from './js/Driving.js'\r
import { createGeoJSON, downloadJSON } from './js/exportGeoJSON.js'\r
import source from './index.vue?raw'\r
\r
defineOptions({ name: 'routePlan' })\r
\r
let view = null\r
let driving = null\r
let walking = null\r
let bicycling = null\r
\r
const mapReady = ref(false)\r
const planning = ref(false)\r
const statusText = ref('')\r
const statusType = ref('info')\r
const selectedTabs = ref('0')\r
const tabs = reactive([\r
  { label: '步行', name: '0', distance: 0, time: 0 },\r
  { label: '骑行', name: '1', distance: 0, time: 0 },\r
  { label: '驾车', name: '2', distance: 0, time: 0 },\r
])\r
\r
const startPlace = ref('')\r
const endPlace = ref('')\r
let startNode = {}\r
let endNode = {}\r
const queryformList1 = ref([])\r
const queryformList2 = ref([])\r
const waypoints = ref([])\r
const waypointsArr = ref([])\r
const waypointsData = {\r
  0: { wayPointsCoords: [] },\r
  1: { wayPointsCoords: [] },\r
  2: { wayPointsCoords: [] },\r
}\r
\r
function setStatus(text, type = 'info') {\r
  statusText.value = text\r
  statusType.value = type\r
}\r
\r
function secondsToHMS(seconds) {\r
  const s = Number(seconds) || 0\r
  if (s >= 3600) {\r
    const hours = Math.floor(s / 3600)\r
    const minutes = Math.floor((s % 3600) / 60)\r
    return \`\${hours}时 \${minutes}分\`\r
  }\r
  if (s >= 60) return \`\${Math.floor(s / 60)}分 \${s % 60}秒\`\r
  return \`\${s}秒\`\r
}\r
\r
function convertStringToCoordinates(str) {\r
  if (typeof str === 'string') {\r
    if (!str || str === '[]') return []\r
    const parts = str.split(',').map((coord) => parseFloat(coord.trim()))\r
    return parts.length >= 2 && parts.every((n) => Number.isFinite(n))\r
      ? [parts[0], parts[1]]\r
      : []\r
  }\r
  if (str && typeof str === 'object' && Number.isFinite(str.lng) && Number.isFinite(str.lat)) {\r
    return [str.lng, str.lat]\r
  }\r
  return []\r
}\r
\r
function filterValue(originalArray) {\r
  return (originalArray || [])\r
    .map(({ name, location, ...rest }) => ({\r
      value: name,\r
      location: convertStringToCoordinates(location),\r
      ...rest,\r
    }))\r
    .filter((item) => item.value && item.location?.length === 2)\r
}\r
\r
async function tipSearch(keywords, listRef) {\r
  if (!keywords?.trim()) return []\r
  try {\r
    const result = await getAmapInputTips(keywords)\r
    if (result.info === 'OK' && result.status === '1') {\r
      const list = filterValue(result.tips)\r
      listRef.value = list\r
      return list.length ? list : [{ value: '无匹配数据', location: [] }]\r
    }\r
  } catch (err) {\r
    console.error('[routePlan] tips', err)\r
  }\r
  return [{ value: '无匹配数据', location: [] }]\r
}\r
\r
function querySearch1(keywords, callback) {\r
  tipSearch(keywords, queryformList1).then(callback)\r
}\r
function querySearch2(keywords, callback) {\r
  tipSearch(keywords, queryformList2).then(callback)\r
}\r
function querySearch(keywords, callback) {\r
  tipSearch(keywords, waypointsArr).then(callback)\r
}\r
\r
function handleSelect1(item) {\r
  if (!item?.location?.length) {\r
    startNode = {}\r
    return\r
  }\r
  startPlace.value = item.value\r
  startNode = { ...item }\r
}\r
function handleSelect2(item) {\r
  if (!item?.location?.length) {\r
    endNode = {}\r
    return\r
  }\r
  endPlace.value = item.value\r
  endNode = { ...item }\r
}\r
function clearStartPlace() {\r
  startPlace.value = ''\r
  startNode = {}\r
}\r
function clearEndPlace() {\r
  endPlace.value = ''\r
  endNode = {}\r
}\r
function addWaypoint() {\r
  waypoints.value.push({ value: '' })\r
}\r
function removeWaypoint(index) {\r
  waypoints.value.splice(index, 1)\r
}\r
function handleSelectWaypoint(index, item) {\r
  if (!item?.location?.length) return\r
  waypoints.value[index] = { ...item }\r
}\r
function clearWaypoint(index) {\r
  waypoints.value[index] = { value: '' }\r
}\r
\r
function removePlugin(value) {\r
  if (value === '0') walking?.clear()\r
  else if (value === '1') bicycling?.clear()\r
  else if (value === '2') driving?.clear()\r
  else {\r
    walking?.clear()\r
    bicycling?.clear()\r
    driving?.clear()\r
  }\r
}\r
\r
async function zoomToRouteCoords(coords) {\r
  if (!view || !coords?.length) return\r
  try {\r
    const [Polyline] = await loadModules(['esri/geometry/Polyline'])\r
    const line = new Polyline({\r
      paths: [coords],\r
      spatialReference: { wkid: 4326 },\r
    })\r
    const extent = line.extent?.expand?.(1.4) || line.extent\r
    if (extent) await view.goTo(extent)\r
  } catch (err) {\r
    console.warn('[routePlan] zoom', err)\r
  }\r
}\r
\r
function clearTo(value) {\r
  const idx = Number(value)\r
  tabs[idx].time = 0\r
  tabs[idx].distance = 0\r
  waypointsData[idx].wayPointsCoords = []\r
  removePlugin(value)\r
  setStatus('已重置当前模式路线')\r
}\r
\r
function exportTo(tab) {\r
  const coordinates = waypointsData[tab]?.wayPointsCoords\r
  if (!coordinates?.length) {\r
    ElMessage.warning('暂无路线坐标可导出')\r
    return\r
  }\r
  downloadJSON(createGeoJSON(coordinates), 'waypoints.geojson')\r
  setStatus('已导出 GeoJSON', 'ok')\r
}\r
\r
async function goTo(value) {\r
  if (!startPlace.value || !endPlace.value) {\r
    ElMessageBox.alert('请选择起点和终点', '提示')\r
    return\r
  }\r
  if (!startNode?.location?.length || !endNode?.location?.length) {\r
    ElMessageBox.alert('请从联想列表中选择有效起终点', '提示')\r
    return\r
  }\r
  planning.value = true\r
  setStatus('正在请求高德路径规划…')\r
  try {\r
    const idx = Number(value)\r
    if (value === '0') {\r
      walking?.clear()\r
      const result = await walking.search(startNode.location, endNode.location)\r
      const ok =\r
        String(result?.info || '').toLowerCase() === 'ok' || result?.status === '1'\r
      if (ok && result?.route?.paths?.[0]) {\r
        tabs[idx].distance = Number(result.route.paths[0].distance) || 0\r
        tabs[idx].time = Number(result.route.paths[0].duration) || 0\r
        waypointsData[0].wayPointsCoords = walking.wayPointsCoords\r
        await zoomToRouteCoords(walking.wayPointsCoords)\r
        setStatus('步行路线已绘制', 'ok')\r
      } else {\r
        setStatus(\`步行规划失败：\${result?.info || result?.infocode || '未知'}\`, 'error')\r
      }\r
    } else if (value === '1') {\r
      bicycling?.clear()\r
      const result = await bicycling.search(startNode.location, endNode.location)\r
      if (result?.errmsg === 'OK' && result?.data?.paths?.[0]) {\r
        tabs[idx].distance = Number(result.data.paths[0].distance) || 0\r
        tabs[idx].time = Number(result.data.paths[0].duration) || 0\r
        waypointsData[1].wayPointsCoords = bicycling.wayPointsCoords\r
        await zoomToRouteCoords(bicycling.wayPointsCoords)\r
        setStatus('骑行路线已绘制', 'ok')\r
      } else {\r
        setStatus(\`骑行规划失败：\${result?.errdetail || result?.errmsg || '未知'}\`, 'error')\r
      }\r
    } else if (value === '2') {\r
      driving?.clear()\r
      const waypointCoords = waypoints.value\r
        .filter((item) => item.location?.length === 2)\r
        .map((item) => item.location)\r
      const result = await driving.search(\r
        startNode.location,\r
        endNode.location,\r
        waypointCoords\r
      )\r
      if (result?.info === 'OK' && result?.route?.paths?.[0]) {\r
        tabs[idx].distance = Number(result.route.paths[0].distance) || 0\r
        tabs[idx].time = Number(result.route.paths[0].duration) || 0\r
        waypointsData[2].wayPointsCoords = driving.wayPointsCoords\r
        await zoomToRouteCoords(driving.wayPointsCoords)\r
        setStatus('驾车路线已绘制', 'ok')\r
      } else {\r
        setStatus(\`驾车规划失败：\${result?.info || result?.infocode || '检查 Key'}\`, 'error')\r
      }\r
    }\r
  } catch (err) {\r
    console.error('[routePlan]', err)\r
    setStatus(\`规划失败：\${err?.message || err}\`, 'error')\r
  } finally {\r
    planning.value = false\r
  }\r
}\r
\r
onMounted(async () => {\r
  try {\r
    const ready = await waitForMapView()\r
    view = markRaw(ready.view)\r
    driving = new Driving(view)\r
    walking = new Walking(view)\r
    bicycling = new Bicycling(view)\r
    mapReady.value = true\r
    setStatus('地图就绪。请选择起终点后规划')\r
  } catch (err) {\r
    console.error('[routePlan]', err)\r
    setStatus('地图未就绪', 'error')\r
  }\r
})\r
\r
onBeforeUnmount(() => {\r
  removePlugin()\r
  view = null\r
})\r
<\/script>\r
\r
<style scoped lang="scss">\r
.hint {\r
  margin: 0 0 10px;\r
  font-size: 12px;\r
  line-height: 1.5;\r
  color: var(--color-text-secondary);\r
  code {\r
    font-size: 11px;\r
  }\r
}\r
.tabs {\r
  --el-bg-color: transparent;\r
  border-radius: 8px;\r
  margin-bottom: 8px;\r
}\r
.field {\r
  display: flex;\r
  flex-direction: column;\r
  gap: 6px;\r
  margin-bottom: 10px;\r
  font-size: 12px;\r
  font-weight: 600;\r
  text-align: left;\r
}\r
.waypoint-block {\r
  margin-bottom: 10px;\r
}\r
.waypoint-head {\r
  display: flex;\r
  align-items: center;\r
  justify-content: space-between;\r
  margin-bottom: 8px;\r
  font-size: 12px;\r
  font-weight: 600;\r
}\r
.waypoint-row {\r
  display: flex;\r
  gap: 8px;\r
  margin-bottom: 8px;\r
}\r
.meta {\r
  margin: 0;\r
  font-size: 12px;\r
  color: var(--color-text-secondary);\r
}\r
.status {\r
  margin: 8px 0 0;\r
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
  gap: 8px;\r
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
`,Qn={class:"field"},Xn={key:0,class:"waypoint-block"},Zn={class:"waypoint-head"},ne={class:"field"},ee={class:"meta"},te={class:"actions"},re=["disabled"],ae=["disabled"],oe=["disabled"],se=Object.assign({name:"routePlan"},{__name:"index",setup(f){let l=null,c=null,e=null,n=null;const a=M(!1),o=M(!1),p=M(""),s=M("info"),d=M("0"),h=Vn([{label:"步行",name:"0",distance:0,time:0},{label:"骑行",name:"1",distance:0,time:0},{label:"驾车",name:"2",distance:0,time:0}]),g=M(""),b=M("");let k={},C={};const sn=M([]),ln=M([]),$=M([]),cn=M([]),G={0:{wayPointsCoords:[]},1:{wayPointsCoords:[]},2:{wayPointsCoords:[]}};function S(r,t="info"){p.value=r,s.value=t}function un(r){const t=Number(r)||0;if(t>=3600){const u=Math.floor(t/3600),v=Math.floor(t%3600/60);return`${u}时 ${v}分`}return t>=60?`${Math.floor(t/60)}分 ${t%60}秒`:`${t}秒`}function dn(r){if(typeof r=="string"){if(!r||r==="[]")return[];const t=r.split(",").map(u=>parseFloat(u.trim()));return t.length>=2&&t.every(u=>Number.isFinite(u))?[t[0],t[1]]:[]}return r&&typeof r=="object"&&Number.isFinite(r.lng)&&Number.isFinite(r.lat)?[r.lng,r.lat]:[]}function pn(r){return(r||[]).map(({name:t,location:u,...v})=>({value:t,location:dn(u),...v})).filter(t=>{var u;return t.value&&((u=t.location)==null?void 0:u.length)===2})}async function K(r,t){if(!(r!=null&&r.trim()))return[];try{const u=await On(r);if(u.info==="OK"&&u.status==="1"){const v=pn(u.tips);return t.value=v,v.length?v:[{value:"无匹配数据",location:[]}]}}catch(u){console.error("[routePlan] tips",u)}return[{value:"无匹配数据",location:[]}]}function hn(r,t){K(r,sn).then(t)}function fn(r,t){K(r,ln).then(t)}function yn(r,t){K(r,cn).then(t)}function mn(r){var t;if(!((t=r==null?void 0:r.location)!=null&&t.length)){k={};return}g.value=r.value,k={...r}}function vn(r){var t;if(!((t=r==null?void 0:r.location)!=null&&t.length)){C={};return}b.value=r.value,C={...r}}function gn(){g.value="",k={}}function wn(){b.value="",C={}}function bn(){$.value.push({value:""})}function Pn(r){$.value.splice(r,1)}function xn(r,t){var u;(u=t==null?void 0:t.location)!=null&&u.length&&($.value[r]={...t})}function kn(r){$.value[r]={value:""}}function Y(r){r==="0"?e==null||e.clear():r==="1"?n==null||n.clear():(r==="2"||(e==null||e.clear(),n==null||n.clear()),c==null||c.clear())}async function D(r){var t,u;if(!(!l||!(r!=null&&r.length)))try{const[v]=await F(["esri/geometry/Polyline"]),_=new v({paths:[r],spatialReference:{wkid:4326}}),T=((u=(t=_.extent)==null?void 0:t.expand)==null?void 0:u.call(t,1.4))||_.extent;T&&await l.goTo(T)}catch(v){console.warn("[routePlan] zoom",v)}}function Sn(r){const t=Number(r);h[t].time=0,h[t].distance=0,G[t].wayPointsCoords=[],Y(r),S("已重置当前模式路线")}function Mn(r){var u;const t=(u=G[r])==null?void 0:u.wayPointsCoords;if(!(t!=null&&t.length)){Ln.warning("暂无路线坐标可导出");return}Hn(Jn(t),"waypoints.geojson"),S("已导出 GeoJSON","ok")}async function Cn(r){var t,u,v,_,T,O,P,N;if(!g.value||!b.value){tn.alert("请选择起点和终点","提示");return}if(!((t=k==null?void 0:k.location)!=null&&t.length)||!((u=C==null?void 0:C.location)!=null&&u.length)){tn.alert("请从联想列表中选择有效起终点","提示");return}o.value=!0,S("正在请求高德路径规划…");try{const y=Number(r);if(r==="0"){e==null||e.clear();const i=await e.search(k.location,C.location);(String((i==null?void 0:i.info)||"").toLowerCase()==="ok"||(i==null?void 0:i.status)==="1")&&((_=(v=i==null?void 0:i.route)==null?void 0:v.paths)!=null&&_[0])?(h[y].distance=Number(i.route.paths[0].distance)||0,h[y].time=Number(i.route.paths[0].duration)||0,G[0].wayPointsCoords=e.wayPointsCoords,await D(e.wayPointsCoords),S("步行路线已绘制","ok")):S(`步行规划失败：${(i==null?void 0:i.info)||(i==null?void 0:i.infocode)||"未知"}`,"error")}else if(r==="1"){n==null||n.clear();const i=await n.search(k.location,C.location);(i==null?void 0:i.errmsg)==="OK"&&((O=(T=i==null?void 0:i.data)==null?void 0:T.paths)!=null&&O[0])?(h[y].distance=Number(i.data.paths[0].distance)||0,h[y].time=Number(i.data.paths[0].duration)||0,G[1].wayPointsCoords=n.wayPointsCoords,await D(n.wayPointsCoords),S("骑行路线已绘制","ok")):S(`骑行规划失败：${(i==null?void 0:i.errdetail)||(i==null?void 0:i.errmsg)||"未知"}`,"error")}else if(r==="2"){c==null||c.clear();const i=$.value.filter(B=>{var Q;return((Q=B.location)==null?void 0:Q.length)===2}).map(B=>B.location),w=await c.search(k.location,C.location,i);(w==null?void 0:w.info)==="OK"&&((N=(P=w==null?void 0:w.route)==null?void 0:P.paths)!=null&&N[0])?(h[y].distance=Number(w.route.paths[0].distance)||0,h[y].time=Number(w.route.paths[0].duration)||0,G[2].wayPointsCoords=c.wayPointsCoords,await D(c.wayPointsCoords),S("驾车路线已绘制","ok")):S(`驾车规划失败：${(w==null?void 0:w.info)||(w==null?void 0:w.infocode)||"检查 Key"}`,"error")}}catch(y){console.error("[routePlan]",y),S(`规划失败：${(y==null?void 0:y.message)||y}`,"error")}finally{o.value=!1}}return _n(async()=>{try{const r=await Rn();l=Tn(r.view),c=new In(l),e=new Bn(l),n=new Kn(l),a.value=!0,S("地图就绪。请选择起终点后规划")}catch(r){console.error("[routePlan]",r),S("地图未就绪","error")}}),jn(()=>{Y(),l=null}),(r,t)=>{const u=L("el-autocomplete"),v=L("el-button"),_=L("el-tab-pane"),T=L("el-tabs"),O=L("WidgetShell");return j(),X(O,{title:"高德路径规划",position:"left-top","max-width":420,source:U(Yn)},{footer:V(()=>[x("div",te,[x("button",{type:"button",class:"theme-btn theme-btn--ghost",disabled:!a.value,onClick:t[3]||(t[3]=P=>Sn(d.value))}," 重置 ",8,re),x("button",{type:"button",class:"theme-btn theme-btn--ghost",disabled:!a.value,onClick:t[4]||(t[4]=P=>Mn(d.value))}," 导出 ",8,ae),x("button",{type:"button",class:"theme-btn theme-btn--primary",disabled:!a.value||o.value,onClick:t[5]||(t[5]=P=>Cn(d.value))},W(o.value?"规划中…":"到这儿去"),9,oe)])]),default:V(()=>[t[10]||(t[10]=x("p",{class:"hint"},[I(" 国内路网步行 / 骑行 / 驾车规划（高德 Web 服务）。需配置 "),x("code",null,"VITE_AMAP_KEY"),I("；与「路径规划」模块（ArcGIS 公开示例）互补。 ")],-1)),E(T,{modelValue:d.value,"onUpdate:modelValue":t[2]||(t[2]=P=>d.value=P),type:"border-card",class:"tabs"},{default:V(()=>[(j(!0),R(Z,null,nn(h,P=>(j(),X(_,{key:P.name,label:P.label,name:P.name},{default:V(()=>[x("label",Qn,[t[6]||(t[6]=x("span",null,"起点",-1)),E(u,{modelValue:g.value,"onUpdate:modelValue":t[0]||(t[0]=N=>g.value=N),clearable:"",placeholder:"输入起点","fetch-suggestions":hn,onSelect:mn,onClear:gn,"value-key":"value"},null,8,["modelValue"])]),d.value==="2"?(j(),R("div",Xn,[x("div",Zn,[t[8]||(t[8]=x("span",null,"途经点",-1)),E(v,{size:"small",type:"primary",icon:U($n),onClick:bn},{default:V(()=>[...t[7]||(t[7]=[I(" 添加 ",-1)])]),_:1},8,["icon"])]),(j(!0),R(Z,null,nn($.value,(N,y)=>(j(),R("div",{key:y,class:"waypoint-row"},[E(u,{modelValue:N.value,"onUpdate:modelValue":i=>N.value=i,"fetch-suggestions":yn,placeholder:"途经点 "+(y+1),"value-key":"value",onSelect:i=>xn(y,i),onClear:i=>kn(y)},null,8,["modelValue","onUpdate:modelValue","placeholder","onSelect","onClear"]),E(v,{type:"danger",icon:U(En),onClick:i=>Pn(y)},null,8,["icon","onClick"])]))),128))])):en("",!0),x("label",ne,[t[9]||(t[9]=x("span",null,"终点",-1)),E(u,{modelValue:b.value,"onUpdate:modelValue":t[1]||(t[1]=N=>b.value=N),clearable:"",placeholder:"输入终点","fetch-suggestions":fn,"value-key":"value",onSelect:vn,onClear:wn},null,8,["modelValue"])]),x("p",ee," 距离："+W(P.distance||0)+" 米 · 耗时："+W(un(P.time)),1)]),_:2},1032,["label","name"]))),128))]),_:1},8,["modelValue"]),p.value?(j(),R("p",{key:0,class:Gn(["status",s.value])},W(p.value),3)):en("",!0)]),_:1},8,["source"])}}}),ue=Nn(se,[["__scopeId","data-v-9912c696"]]);export{ue as default};
