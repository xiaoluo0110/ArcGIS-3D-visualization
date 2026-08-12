import{U as V,_ as W,o as O,m as R,a as J,c as X,w as A,u as Z,r as M,b as j,d as P,e as b,p as Y,D as K,t as L,g as I,i as $,n as Q,E as B,k as H,l as rr}from"./index-BkBnj0TF.js";import{C as er}from"./coordTransfer-Dks61m2P.js";import{w as nr}from"./waitForMapView-tLU6yz8E.js";var S={exports:{}},T={exports:{}},z,U;function tr(){if(U)return z;U=1;var m=1e3,e=m*60,c=e*60,p=c*24,l=p*365.25;z=function(r,n){n=n||{};var o=typeof r;if(o==="string"&&r.length>0)return i(r);if(o==="number"&&isNaN(r)===!1)return n.long?h(r):f(r);throw new Error("val is not a non-empty string or a valid number. val="+JSON.stringify(r))};function i(r){if(r=String(r),!(r.length>100)){var n=/^((?:\d+)?\.?\d+) *(milliseconds?|msecs?|ms|seconds?|secs?|s|minutes?|mins?|m|hours?|hrs?|h|days?|d|years?|yrs?|y)?$/i.exec(r);if(n){var o=parseFloat(n[1]),s=(n[2]||"ms").toLowerCase();switch(s){case"years":case"year":case"yrs":case"yr":case"y":return o*l;case"days":case"day":case"d":return o*p;case"hours":case"hour":case"hrs":case"hr":case"h":return o*c;case"minutes":case"minute":case"mins":case"min":case"m":return o*e;case"seconds":case"second":case"secs":case"sec":case"s":return o*m;case"milliseconds":case"millisecond":case"msecs":case"msec":case"ms":return o;default:return}}}}function f(r){return r>=p?Math.round(r/p)+"d":r>=c?Math.round(r/c)+"h":r>=e?Math.round(r/e)+"m":r>=m?Math.round(r/m)+"s":r+"ms"}function h(r){return d(r,p,"day")||d(r,c,"hour")||d(r,e,"minute")||d(r,m,"second")||r+" ms"}function d(r,n,o){if(!(r<n))return r<n*1.5?Math.floor(r/n)+" "+o:Math.ceil(r/n)+" "+o+"s"}return z}var q;function or(){return q||(q=1,(function(m,e){e=m.exports=l.debug=l.default=l,e.coerce=d,e.disable=f,e.enable=i,e.enabled=h,e.humanize=tr(),e.names=[],e.skips=[],e.formatters={};var c;function p(r){var n=0,o;for(o in r)n=(n<<5)-n+r.charCodeAt(o),n|=0;return e.colors[Math.abs(n)%e.colors.length]}function l(r){function n(){if(n.enabled){var o=n,s=+new Date,g=s-(c||s);o.diff=g,o.prev=c,o.curr=s,c=s;for(var u=new Array(arguments.length),v=0;v<u.length;v++)u[v]=arguments[v];u[0]=e.coerce(u[0]),typeof u[0]!="string"&&u.unshift("%O");var w=0;u[0]=u[0].replace(/%([a-zA-Z%])/g,function(x,C){if(x==="%%")return x;w++;var t=e.formatters[C];if(typeof t=="function"){var a=u[w];x=t.call(o,a),u.splice(w,1),w--}return x}),e.formatArgs.call(o,u);var k=n.log||e.log||console.log.bind(console);k.apply(o,u)}}return n.namespace=r,n.enabled=e.enabled(r),n.useColors=e.useColors(),n.color=p(r),typeof e.init=="function"&&e.init(n),n}function i(r){e.save(r),e.names=[],e.skips=[];for(var n=(typeof r=="string"?r:"").split(/[\s,]+/),o=n.length,s=0;s<o;s++)n[s]&&(r=n[s].replace(/\*/g,".*?"),r[0]==="-"?e.skips.push(new RegExp("^"+r.substr(1)+"$")):e.names.push(new RegExp("^"+r+"$")))}function f(){e.enable("")}function h(r){var n,o;for(n=0,o=e.skips.length;n<o;n++)if(e.skips[n].test(r))return!1;for(n=0,o=e.names.length;n<o;n++)if(e.names[n].test(r))return!0;return!1}function d(r){return r instanceof Error?r.stack||r.message:r}})(T,T.exports)),T.exports}var F;function ar(){return F||(F=1,(function(m,e){var c={};e=m.exports=or(),e.log=i,e.formatArgs=l,e.save=f,e.load=h,e.useColors=p,e.storage=typeof chrome<"u"&&typeof chrome.storage<"u"?chrome.storage.local:d(),e.colors=["lightseagreen","forestgreen","goldenrod","dodgerblue","darkorchid","crimson"];function p(){return typeof window<"u"&&window.process&&window.process.type==="renderer"?!0:typeof document<"u"&&document.documentElement&&document.documentElement.style&&document.documentElement.style.WebkitAppearance||typeof window<"u"&&window.console&&(window.console.firebug||window.console.exception&&window.console.table)||typeof navigator<"u"&&navigator.userAgent&&navigator.userAgent.toLowerCase().match(/firefox\/(\d+)/)&&parseInt(RegExp.$1,10)>=31||typeof navigator<"u"&&navigator.userAgent&&navigator.userAgent.toLowerCase().match(/applewebkit\/(\d+)/)}e.formatters.j=function(r){try{return JSON.stringify(r)}catch(n){return"[UnexpectedJSONParseError]: "+n.message}};function l(r){var n=this.useColors;if(r[0]=(n?"%c":"")+this.namespace+(n?" %c":" ")+r[0]+(n?"%c ":" ")+"+"+e.humanize(this.diff),!!n){var o="color: "+this.color;r.splice(1,0,o,"color: inherit");var s=0,g=0;r[0].replace(/%[a-zA-Z%]/g,function(u){u!=="%%"&&(s++,u==="%c"&&(g=s))}),r.splice(g,0,o)}}function i(){return typeof console=="object"&&console.log&&Function.prototype.apply.call(console.log,console,arguments)}function f(r){try{r==null?e.storage.removeItem("debug"):e.storage.debug=r}catch{}}function h(){var r;try{r=e.storage.debug}catch{}return!r&&typeof process<"u"&&"env"in process&&(r=c.DEBUG),r}e.enable(h());function d(){try{return window.localStorage}catch{}}})(S,S.exports)),S.exports}var D,G;function sr(){if(G)return D;G=1;var m=ar()("jsonp");D=p;var e=0;function c(){}function p(l,i,f){typeof i=="function"&&(f=i,i={}),i||(i={});var h=i.prefix||"__jp",d=i.name||h+e++,r=i.param||"callback",n=i.timeout!=null?i.timeout:6e4,o=encodeURIComponent,s=document.getElementsByTagName("script")[0]||document.head,g,u;n&&(u=setTimeout(function(){v(),f&&f(new Error("Timeout"))},n));function v(){g.parentNode&&g.parentNode.removeChild(g),window[d]=c,u&&clearTimeout(u)}function w(){window[d]&&v()}return window[d]=function(k){m("jsonp got",k),v(),f&&f(null,k)},l+=(~l.indexOf("?")?"&":"?")+r+"="+o(d),l=l.replace("?&","?"),m('jsonp req "%s"',l),g=document.createElement("script"),g.src=l,s.parentNode.insertBefore(g,s),w}return D}var ir=sr();const cr=V(ir),lr="7BL8eWZ2gDeqW6Upkl8ZURoOZs4GWQvX";function ur(m,e="全国"){const c=`https://api.map.baidu.com/place/v2/suggestion?query=${encodeURIComponent(m)}&region=${encodeURIComponent(e)}&output=json&ak=${lr}`;return new Promise((p,l)=>{cr(c,null,(i,f)=>{if(i){l(i);return}const h=((f==null?void 0:f.result)||[]).map(d=>({...d,value:d.name}));p(h)})})}const dr=`<!--\r
 * @Author: luobr\r
 * @Date: 2022-11-19 13:36:42\r
 * @LastEditors: luobr\r
 * @LastEditTime: 2026-07-16 21:20:00\r
 * @Description: 定位 — 地址搜索 + 飞入定位\r
-->\r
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
        teleported\r
        :fit-input-width="true"\r
        popper-class="location-suggest-popper"\r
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
\r
<style lang="scss">\r
.location-suggest-popper {\r
  z-index: 5000 !important;\r
}\r
</style>\r
`,fr={class:"field"},pr={class:"suggest-item"},mr={class:"suggest-item__name"},gr={key:0,class:"suggest-item__addr"},hr={class:"actions"},vr=["disabled"],yr=["disabled"],N="widget-location-",wr=Object.assign({name:"location"},{__name:"index",setup(m){let e=null,c=null,p=null;const l=M(""),i=M(null),f=M(!1),h=M(!1),d=M(""),r=M("info"),n=H(()=>{var t;return!!((t=i.value)!=null&&t.location)});function o(t){return[t.city,t.district,t.business].filter(Boolean).join(" · ")}function s(t,a="info"){d.value=t,r.value=a}function g(){var a,y;if(!(e!=null&&e.layers))return;(((y=(a=e.layers.filter(_=>String(_.id||"").startsWith(N)))==null?void 0:a.toArray)==null?void 0:y.call(a))||[]).forEach(_=>e.remove(_)),p=null,h.value=!1}function u(t,a){if(!(t!=null&&t.trim())){a([]);return}ur(t).then(y=>a(y||[])).catch(y=>{console.error("[location] suggest",y),a([])})}function v(t){i.value=t,s(`已选择：${t.value||l.value}`,"ok")}async function w(){if(!c||!e){B.warning("地图尚未就绪");return}const{location:t}=i.value||{};if(!t){B.warning("请先从下拉列表选择地址");return}try{const a=er.BDTo84(t);await k(a),s(`已定位到 ${l.value||"目标位置"}`,"ok")}catch(a){console.error("[location]",a),s(`定位失败：${(a==null?void 0:a.message)||a}`,"error"),B.error("定位失败")}}async function k(t){await c.goTo({center:[t.lng,t.lat],zoom:Math.max(c.zoom||12,14)}).catch(a=>{if((a==null?void 0:a.name)!=="AbortError")throw a}),await x(t)}async function x(t){g();const[a,y]=await rr(["esri/Graphic","esri/layers/GraphicsLayer"]),_=R(new a({geometry:{type:"point",longitude:t.lng,latitude:t.lat},symbol:{type:"simple-marker",color:[95,138,100],size:12,outline:{color:[255,255,255],width:2}}}));p=R(new y({id:`${N}marker`,title:"定位标注",listMode:"hide"})),p.add(_),e.add(p),h.value=!0}function C(){g(),s("已清除定位标注")}return O(async()=>{try{const t=await nr();c=R(t.view),e=R(t.map),f.value=!0,s("地图就绪。输入地址并选择建议后点击定位")}catch(t){console.error("[location]",t),s((t==null?void 0:t.message)||"地图未就绪","error")}}),J(()=>{g(),c=null,e=null}),(t,a)=>{const y=j("el-autocomplete"),_=j("WidgetShell");return P(),X(_,{title:"定位",position:"left-top","max-width":380,source:Z(dr)},{footer:A(()=>[b("div",hr,[b("button",{type:"button",class:"theme-btn theme-btn--ghost",disabled:!f.value||!h.value,onClick:C}," 清除标注 ",8,vr),b("button",{type:"button",class:"theme-btn theme-btn--primary",disabled:!f.value||!n.value,onClick:w}," 定位 ",8,yr)])]),default:A(()=>[a[2]||(a[2]=b("p",{class:"hint"},"输入地址并选择下拉建议，再点击定位飞到目标位置并标注。",-1)),b("label",fr,[a[1]||(a[1]=b("span",null,"地址",-1)),Y(y,{modelValue:l.value,"onUpdate:modelValue":a[0]||(a[0]=E=>l.value=E),class:"locate-input",size:"default",clearable:"",teleported:"","fit-input-width":!0,"popper-class":"location-suggest-popper","fetch-suggestions":u,placeholder:"请输入地址…","trigger-on-focus":!1,onSelect:v,onKeyup:K(w,["enter"])},{default:A(({item:E})=>[b("div",pr,[b("span",mr,L(E.value),1),o(E)?(P(),I("span",gr,L(o(E)),1)):$("",!0)])]),_:1},8,["modelValue"])]),d.value?(P(),I("p",{key:0,class:Q(["status",r.value])},L(d.value),3)):$("",!0)]),_:1},8,["source"])}}}),xr=W(wr,[["__scopeId","data-v-6cc601b2"]]);export{xr as default};
