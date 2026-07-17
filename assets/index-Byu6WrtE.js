import{G as O,_ as J,o as X,m as x,a as Z,c as Y,w as A,u as K,r as L,b as D,d as P,e as M,q as H,H as Q,t as B,g as G,i as $,n as rr,E as z,k as er,l as nr}from"./index-KPTzmcoZ.js";import{w as tr}from"./waitForMapView-tLU6yz8E.js";var v=3.141592653589793;const I=3.141592653589793*3e3/180;class ar{constructor(){}transformGCJ2WGS(r){const t=r.lat,a=r.lng;let l=this.delta(t,a);return{lat:t-l.lat,lng:a-l.lon}}baiduTomars(r){var t={lng:0,lat:0},a=r.lng-.0065,l=r.lat-.006,c=Math.sqrt(a*a+l*l)-2e-5*Math.sin(l*I),u=Math.atan2(l,a)-3e-6*Math.cos(a*I);return t.lng=c*Math.cos(u),t.lat=c*Math.sin(u),t}BDTo84(r){let t=this.baiduTomars(r);return this.transformGCJ2WGS(t)}transformLat(r,t){var a=-100+2*r+3*t+.2*t*t+.1*r*t+.2*Math.sqrt(Math.abs(r));return a+=(20*Math.sin(6*r*v)+20*Math.sin(2*r*v))*2/3,a+=(20*Math.sin(t*v)+40*Math.sin(t/3*v))*2/3,a+=(160*Math.sin(t/12*v)+320*Math.sin(t*v/30))*2/3,a}transformLon(r,t){var a=300+r+2*t+.1*r*r+.1*r*t+.1*Math.sqrt(Math.abs(r));return a+=(20*Math.sin(6*r*v)+20*Math.sin(2*r*v))*2/3,a+=(20*Math.sin(r*v)+40*Math.sin(r/3*v))*2/3,a+=(150*Math.sin(r/12*v)+300*Math.sin(r/30*v))*2/3,a}delta(r,t){let a=6378245,l=.006693421622965943,c=this.transformLat(t-105,r-35),u=this.transformLon(t-105,r-35),p=r/180*v,d=Math.sin(p);d=1-l*d*d;let e=Math.sqrt(d);return c=c*180/(a*(1-l)/(d*e)*v),u=u*180/(a/e*Math.cos(p)*v),{lat:c,lon:u}}}const or=new ar;var S={exports:{}},R={exports:{}},j,F;function sr(){if(F)return j;F=1;var g=1e3,r=g*60,t=r*60,a=t*24,l=a*365.25;j=function(e,n){n=n||{};var s=typeof e;if(s==="string"&&e.length>0)return c(e);if(s==="number"&&isNaN(e)===!1)return n.long?p(e):u(e);throw new Error("val is not a non-empty string or a valid number. val="+JSON.stringify(e))};function c(e){if(e=String(e),!(e.length>100)){var n=/^((?:\d+)?\.?\d+) *(milliseconds?|msecs?|ms|seconds?|secs?|s|minutes?|mins?|m|hours?|hrs?|h|days?|d|years?|yrs?|y)?$/i.exec(e);if(n){var s=parseFloat(n[1]),f=(n[2]||"ms").toLowerCase();switch(f){case"years":case"year":case"yrs":case"yr":case"y":return s*l;case"days":case"day":case"d":return s*a;case"hours":case"hour":case"hrs":case"hr":case"h":return s*t;case"minutes":case"minute":case"mins":case"min":case"m":return s*r;case"seconds":case"second":case"secs":case"sec":case"s":return s*g;case"milliseconds":case"millisecond":case"msecs":case"msec":case"ms":return s;default:return}}}}function u(e){return e>=a?Math.round(e/a)+"d":e>=t?Math.round(e/t)+"h":e>=r?Math.round(e/r)+"m":e>=g?Math.round(e/g)+"s":e+"ms"}function p(e){return d(e,a,"day")||d(e,t,"hour")||d(e,r,"minute")||d(e,g,"second")||e+" ms"}function d(e,n,s){if(!(e<n))return e<n*1.5?Math.floor(e/n)+" "+s:Math.ceil(e/n)+" "+s+"s"}return j}var N;function ir(){return N||(N=1,(function(g,r){r=g.exports=l.debug=l.default=l,r.coerce=d,r.disable=u,r.enable=c,r.enabled=p,r.humanize=sr(),r.names=[],r.skips=[],r.formatters={};var t;function a(e){var n=0,s;for(s in e)n=(n<<5)-n+e.charCodeAt(s),n|=0;return r.colors[Math.abs(n)%r.colors.length]}function l(e){function n(){if(n.enabled){var s=n,f=+new Date,h=f-(t||f);s.diff=h,s.prev=t,s.curr=f,t=f;for(var m=new Array(arguments.length),y=0;y<m.length;y++)m[y]=arguments[y];m[0]=r.coerce(m[0]),typeof m[0]!="string"&&m.unshift("%O");var b=0;m[0]=m[0].replace(/%([a-zA-Z%])/g,function(E,C){if(E==="%%")return E;b++;var o=r.formatters[C];if(typeof o=="function"){var i=m[b];E=o.call(s,i),m.splice(b,1),b--}return E}),r.formatArgs.call(s,m);var k=n.log||r.log||console.log.bind(console);k.apply(s,m)}}return n.namespace=e,n.enabled=r.enabled(e),n.useColors=r.useColors(),n.color=a(e),typeof r.init=="function"&&r.init(n),n}function c(e){r.save(e),r.names=[],r.skips=[];for(var n=(typeof e=="string"?e:"").split(/[\s,]+/),s=n.length,f=0;f<s;f++)n[f]&&(e=n[f].replace(/\*/g,".*?"),e[0]==="-"?r.skips.push(new RegExp("^"+e.substr(1)+"$")):r.names.push(new RegExp("^"+e+"$")))}function u(){r.enable("")}function p(e){var n,s;for(n=0,s=r.skips.length;n<s;n++)if(r.skips[n].test(e))return!1;for(n=0,s=r.names.length;n<s;n++)if(r.names[n].test(e))return!0;return!1}function d(e){return e instanceof Error?e.stack||e.message:e}})(R,R.exports)),R.exports}var U;function lr(){return U||(U=1,(function(g,r){var t={};r=g.exports=ir(),r.log=c,r.formatArgs=l,r.save=u,r.load=p,r.useColors=a,r.storage=typeof chrome<"u"&&typeof chrome.storage<"u"?chrome.storage.local:d(),r.colors=["lightseagreen","forestgreen","goldenrod","dodgerblue","darkorchid","crimson"];function a(){return typeof window<"u"&&window.process&&window.process.type==="renderer"?!0:typeof document<"u"&&document.documentElement&&document.documentElement.style&&document.documentElement.style.WebkitAppearance||typeof window<"u"&&window.console&&(window.console.firebug||window.console.exception&&window.console.table)||typeof navigator<"u"&&navigator.userAgent&&navigator.userAgent.toLowerCase().match(/firefox\/(\d+)/)&&parseInt(RegExp.$1,10)>=31||typeof navigator<"u"&&navigator.userAgent&&navigator.userAgent.toLowerCase().match(/applewebkit\/(\d+)/)}r.formatters.j=function(e){try{return JSON.stringify(e)}catch(n){return"[UnexpectedJSONParseError]: "+n.message}};function l(e){var n=this.useColors;if(e[0]=(n?"%c":"")+this.namespace+(n?" %c":" ")+e[0]+(n?"%c ":" ")+"+"+r.humanize(this.diff),!!n){var s="color: "+this.color;e.splice(1,0,s,"color: inherit");var f=0,h=0;e[0].replace(/%[a-zA-Z%]/g,function(m){m!=="%%"&&(f++,m==="%c"&&(h=f))}),e.splice(h,0,s)}}function c(){return typeof console=="object"&&console.log&&Function.prototype.apply.call(console.log,console,arguments)}function u(e){try{e==null?r.storage.removeItem("debug"):r.storage.debug=e}catch{}}function p(){var e;try{e=r.storage.debug}catch{}return!e&&typeof process<"u"&&"env"in process&&(e=t.DEBUG),e}r.enable(p());function d(){try{return window.localStorage}catch{}}})(S,S.exports)),S.exports}var q,W;function cr(){if(W)return q;W=1;var g=lr()("jsonp");q=a;var r=0;function t(){}function a(l,c,u){typeof c=="function"&&(u=c,c={}),c||(c={});var p=c.prefix||"__jp",d=c.name||p+r++,e=c.param||"callback",n=c.timeout!=null?c.timeout:6e4,s=encodeURIComponent,f=document.getElementsByTagName("script")[0]||document.head,h,m;n&&(m=setTimeout(function(){y(),u&&u(new Error("Timeout"))},n));function y(){h.parentNode&&h.parentNode.removeChild(h),window[d]=t,m&&clearTimeout(m)}function b(){window[d]&&y()}return window[d]=function(k){g("jsonp got",k),y(),u&&u(null,k)},l+=(~l.indexOf("?")?"&":"?")+e+"="+s(d),l=l.replace("?&","?"),g('jsonp req "%s"',l),h=document.createElement("script"),h.src=l,f.parentNode.insertBefore(h,f),b}return q}var ur=cr();const dr=O(ur),fr="7BL8eWZ2gDeqW6Upkl8ZURoOZs4GWQvX";function mr(g,r="全国"){const t=`https://api.map.baidu.com/place/v2/suggestion?query=${encodeURIComponent(g)}&region=${encodeURIComponent(r)}&output=json&ak=${fr}`;return new Promise((a,l)=>{dr(t,null,(c,u)=>{if(c){l(c);return}const p=((u==null?void 0:u.result)||[]).map(d=>({...d,value:d.name}));a(p)})})}const pr=`<!--
 * @Author: luobr
 * @Date: 2022-11-19 13:36:42
 * @LastEditors: luobr
 * @LastEditTime: 2026-07-16 21:20:00
 * @Description: 定位 — 地址搜索 + 飞入定位
-->
<template>\r
  <WidgetShell title="定位" position="left-top" :max-width="380" :source="source">\r
    <p class="hint">输入地址并选择下拉建议，再点击定位飞到目标位置并标注。</p>\r
\r
    <label class="field">\r
      <span>地址</span>\r
      <el-autocomplete\r
        v-model="address"\r
        class="locate-input"\r
        size="default"\r
        clearable\r
        :fetch-suggestions="querySearchAsync"\r
        placeholder="请输入地址…"\r
        :trigger-on-focus="false"\r
        @select="handleSelect"\r
        @keyup.enter="locatePosition"\r
      >\r
        <template #default="{ item }">\r
          <div class="suggest-item">\r
            <span class="suggest-item__name">{{ item.value }}</span>\r
            <span v-if="suggestMeta(item)" class="suggest-item__addr">{{ suggestMeta(item) }}</span>\r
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
          :disabled="!mapReady || !hasMarker"\r
          @click="clearMarker"\r
        >\r
          清除标注\r
        </button>\r
        <button\r
          type="button"\r
          class="theme-btn theme-btn--primary"\r
          :disabled="!mapReady || !canLocate"\r
          @click="locatePosition"\r
        >\r
          定位\r
        </button>\r
      </div>\r
    </template>\r
  </WidgetShell>\r
</template>\r
\r
<script setup>\r
import { ref, computed, onMounted, onBeforeUnmount, markRaw } from 'vue'\r
import { loadModules } from 'esri-loader'\r
import { ElMessage } from 'element-plus'\r
import CoordTransfer from '@/sdk/coordTransfer.js'\r
import { fetchPlaceSuggestion } from '@/api'\r
import { waitForMapView } from '@/sdk/waitForMapView.js'\r
import source from './index.vue?raw'\r
\r
defineOptions({ name: 'location' })\r
\r
const LAYER_ID_PREFIX = 'widget-location-'\r
\r
let map = null\r
let view = null\r
let graphicsLayer = null\r
\r
const address = ref('')\r
const searchPoint = ref(null)\r
const mapReady = ref(false)\r
const hasMarker = ref(false)\r
const statusText = ref('')\r
const statusType = ref('info')\r
\r
const canLocate = computed(() => !!searchPoint.value?.location)\r
\r
function suggestMeta(item) {\r
  return [item.city, item.district, item.business].filter(Boolean).join(' · ')\r
}\r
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
  graphicsLayer = null\r
  hasMarker.value = false\r
}\r
\r
function querySearchAsync(queryString, callback) {\r
  if (!queryString?.trim()) {\r
    callback([])\r
    return\r
  }\r
  fetchPlaceSuggestion(queryString)\r
    .then((list) => callback(list || []))\r
    .catch((err) => {\r
      console.error('[location] suggest', err)\r
      callback([])\r
    })\r
}\r
\r
function handleSelect(item) {\r
  searchPoint.value = item\r
  setStatus(\`已选择：\${item.value || address.value}\`, 'ok')\r
}\r
\r
async function locatePosition() {\r
  if (!view || !map) {\r
    ElMessage.warning('地图尚未就绪')\r
    return\r
  }\r
  const { location } = searchPoint.value || {}\r
  if (!location) {\r
    ElMessage.warning('请先从下拉列表选择地址')\r
    return\r
  }\r
  try {\r
    const location2 = CoordTransfer.BDTo84(location)\r
    await flyToTarget(location2)\r
    setStatus(\`已定位到 \${address.value || '目标位置'}\`, 'ok')\r
  } catch (err) {\r
    console.error('[location]', err)\r
    setStatus(\`定位失败：\${err?.message || err}\`, 'error')\r
    ElMessage.error('定位失败')\r
  }\r
}\r
\r
async function flyToTarget(location) {\r
  await view\r
    .goTo({\r
      center: [location.lng, location.lat],\r
      zoom: Math.max(view.zoom || 12, 14),\r
    })\r
    .catch((error) => {\r
      if (error?.name !== 'AbortError') {\r
        throw error\r
      }\r
    })\r
  await generatePoint(location)\r
}\r
\r
async function generatePoint(location) {\r
  removeByPrefix()\r
  const [Graphic, GraphicsLayer] = await loadModules([\r
    'esri/Graphic',\r
    'esri/layers/GraphicsLayer',\r
  ])\r
  const graphic = markRaw(\r
    new Graphic({\r
      geometry: {\r
        type: 'point',\r
        longitude: location.lng,\r
        latitude: location.lat,\r
      },\r
      symbol: {\r
        type: 'simple-marker',\r
        color: [95, 138, 100],\r
        size: 12,\r
        outline: {\r
          color: [255, 255, 255],\r
          width: 2,\r
        },\r
      },\r
    })\r
  )\r
  graphicsLayer = markRaw(\r
    new GraphicsLayer({\r
      id: \`\${LAYER_ID_PREFIX}marker\`,\r
      title: '定位标注',\r
      listMode: 'hide',\r
    })\r
  )\r
  graphicsLayer.add(graphic)\r
  map.add(graphicsLayer)\r
  hasMarker.value = true\r
}\r
\r
function clearMarker() {\r
  removeByPrefix()\r
  setStatus('已清除定位标注')\r
}\r
\r
onMounted(async () => {\r
  try {\r
    const ready = await waitForMapView()\r
    view = markRaw(ready.view)\r
    map = markRaw(ready.map)\r
    mapReady.value = true\r
    setStatus('地图就绪。输入地址并选择建议后点击定位')\r
  } catch (err) {\r
    console.error('[location]', err)\r
    setStatus(err?.message || '地图未就绪', 'error')\r
  }\r
})\r
\r
onBeforeUnmount(() => {\r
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
.field {\r
  display: flex;\r
  flex-direction: column;\r
  gap: 6px;\r
  font-size: 12px;\r
  color: var(--color-text, #303133);\r
}\r
\r
.locate-input {\r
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
      box-shadow: 0 0 0 1px var(--color-accent-strong, #5f8a64) inset;\r
    }\r
  }\r
\r
  :deep(.el-input__inner) {\r
    color: var(--color-text, #303133);\r
\r
    &::placeholder {\r
      color: var(--color-text-secondary, #656d76);\r
    }\r
  }\r
}\r
\r
.suggest-item {\r
  display: flex;\r
  flex-direction: column;\r
  gap: 2px;\r
  padding: 2px 0;\r
  line-height: 1.35;\r
}\r
\r
.suggest-item__name {\r
  font-size: 13px;\r
  color: var(--color-text, #303133);\r
}\r
\r
.suggest-item__addr {\r
  font-size: 11px;\r
  color: var(--color-text-secondary, #656d76);\r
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
  background: var(--color-accent-strong, #5f8a64);\r
  border-color: var(--color-accent-strong, #5f8a64);\r
}\r
</style>\r
`,gr={class:"field"},hr={class:"suggest-item"},vr={class:"suggest-item__name"},yr={key:0,class:"suggest-item__addr"},wr={class:"actions"},br=["disabled"],Mr=["disabled"],V="widget-location-",_r=Object.assign({name:"location"},{__name:"index",setup(g){let r=null,t=null,a=null;const l=L(""),c=L(null),u=L(!1),p=L(!1),d=L(""),e=L("info"),n=er(()=>{var o;return!!((o=c.value)!=null&&o.location)});function s(o){return[o.city,o.district,o.business].filter(Boolean).join(" · ")}function f(o,i="info"){d.value=o,e.value=i}function h(){var i,w;if(!(r!=null&&r.layers))return;(((w=(i=r.layers.filter(_=>String(_.id||"").startsWith(V)))==null?void 0:i.toArray)==null?void 0:w.call(i))||[]).forEach(_=>r.remove(_)),a=null,p.value=!1}function m(o,i){if(!(o!=null&&o.trim())){i([]);return}mr(o).then(w=>i(w||[])).catch(w=>{console.error("[location] suggest",w),i([])})}function y(o){c.value=o,f(`已选择：${o.value||l.value}`,"ok")}async function b(){if(!t||!r){z.warning("地图尚未就绪");return}const{location:o}=c.value||{};if(!o){z.warning("请先从下拉列表选择地址");return}try{const i=or.BDTo84(o);await k(i),f(`已定位到 ${l.value||"目标位置"}`,"ok")}catch(i){console.error("[location]",i),f(`定位失败：${(i==null?void 0:i.message)||i}`,"error"),z.error("定位失败")}}async function k(o){await t.goTo({center:[o.lng,o.lat],zoom:Math.max(t.zoom||12,14)}).catch(i=>{if((i==null?void 0:i.name)!=="AbortError")throw i}),await E(o)}async function E(o){h();const[i,w]=await nr(["esri/Graphic","esri/layers/GraphicsLayer"]),_=x(new i({geometry:{type:"point",longitude:o.lng,latitude:o.lat},symbol:{type:"simple-marker",color:[95,138,100],size:12,outline:{color:[255,255,255],width:2}}}));a=x(new w({id:`${V}marker`,title:"定位标注",listMode:"hide"})),a.add(_),r.add(a),p.value=!0}function C(){h(),f("已清除定位标注")}return X(async()=>{try{const o=await tr();t=x(o.view),r=x(o.map),u.value=!0,f("地图就绪。输入地址并选择建议后点击定位")}catch(o){console.error("[location]",o),f((o==null?void 0:o.message)||"地图未就绪","error")}}),Z(()=>{h(),t=null,r=null}),(o,i)=>{const w=D("el-autocomplete"),_=D("WidgetShell");return P(),Y(_,{title:"定位",position:"left-top","max-width":380,source:K(pr)},{footer:A(()=>[M("div",wr,[M("button",{type:"button",class:"theme-btn theme-btn--ghost",disabled:!u.value||!p.value,onClick:C}," 清除标注 ",8,br),M("button",{type:"button",class:"theme-btn theme-btn--primary",disabled:!u.value||!n.value,onClick:b}," 定位 ",8,Mr)])]),default:A(()=>[i[2]||(i[2]=M("p",{class:"hint"},"输入地址并选择下拉建议，再点击定位飞到目标位置并标注。",-1)),M("label",gr,[i[1]||(i[1]=M("span",null,"地址",-1)),H(w,{modelValue:l.value,"onUpdate:modelValue":i[0]||(i[0]=T=>l.value=T),class:"locate-input",size:"default",clearable:"","fetch-suggestions":m,placeholder:"请输入地址…","trigger-on-focus":!1,onSelect:y,onKeyup:Q(b,["enter"])},{default:A(({item:T})=>[M("div",hr,[M("span",vr,B(T.value),1),s(T)?(P(),G("span",yr,B(s(T)),1)):$("",!0)])]),_:1},8,["modelValue"])]),d.value?(P(),G("p",{key:0,class:rr(["status",e.value])},B(d.value),3)):$("",!0)]),_:1},8,["source"])}}}),Lr=J(_r,[["__scopeId","data-v-aa1630f8"]]);export{Lr as default};
