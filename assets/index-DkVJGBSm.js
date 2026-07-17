import{_ as M,o as E,m as N,a as T,c as q,w,u as D,r as a,b as C,d as m,e as t,j as h,v as b,g,i as x,n as P,t as y,E as k}from"./index-KPTzmcoZ.js";import{w as V}from"./waitForMapView-tLU6yz8E.js";const $=`<!--
 * @Author: luobr
 * @Date: 2022-04-12 23:05:09
 * @LastEditors: luobr
 * @LastEditTime: 2026-07-16 21:20:00
 * @Description: 屏幕截图 — view.takeScreenshot 下载 PNG
-->
<template>\r
  <WidgetShell title="屏幕截图" position="left-top" :max-width="360" :source="source">\r
    <p class="hint">捕获当前三维场景视图并下载为 PNG。可调整输出宽度与图像质量。</p>\r
\r
    <label class="field">\r
      <span>输出宽度（px，高度按比例）</span>\r
      <input v-model.number="width" type="number" min="320" max="4096" step="16" />\r
    </label>\r
\r
    <label class="field">\r
      <span>质量（0–1）</span>\r
      <input v-model.number="quality" type="number" min="0.1" max="1" step="0.05" />\r
    </label>\r
\r
    <div v-if="previewUrl" class="preview">\r
      <img :src="previewUrl" alt="截图预览" />\r
    </div>\r
\r
    <p v-if="statusText" class="status" :class="statusType">{{ statusText }}</p>\r
\r
    <template #footer>\r
      <div class="actions">\r
        <button\r
          type="button"\r
          class="theme-btn theme-btn--ghost"\r
          :disabled="!previewUrl"\r
          @click="clearPreview"\r
        >\r
          清除预览\r
        </button>\r
        <button\r
          type="button"\r
          class="theme-btn theme-btn--primary"\r
          :disabled="!mapReady || capturing"\r
          @click="capture"\r
        >\r
          {{ capturing ? '截图中…' : '截图并下载' }}\r
        </button>\r
      </div>\r
    </template>\r
  </WidgetShell>\r
</template>\r
\r
<script setup>\r
import { ref, onMounted, onBeforeUnmount, markRaw } from 'vue'\r
import { ElMessage } from 'element-plus'\r
import { waitForMapView } from '@/sdk/waitForMapView.js'\r
import source from './index.vue?raw'\r
\r
let view = null\r
\r
const mapReady = ref(false)\r
const capturing = ref(false)\r
const width = ref(1280)\r
const quality = ref(0.92)\r
const previewUrl = ref('')\r
const statusText = ref('')\r
const statusType = ref('info')\r
\r
function setStatus(text, type = 'info') {\r
  statusText.value = text\r
  statusType.value = type\r
}\r
\r
function clearPreview() {\r
  previewUrl.value = ''\r
  setStatus('已清除预览')\r
}\r
\r
function downloadDataUrl(dataUrl, filename) {\r
  const link = document.createElement('a')\r
  link.href = dataUrl\r
  link.download = filename\r
  link.rel = 'noopener'\r
  document.body.appendChild(link)\r
  link.click()\r
  link.remove()\r
}\r
\r
async function capture() {\r
  if (!view) {\r
    ElMessage.warning('地图尚未就绪')\r
    return\r
  }\r
\r
  const w = Number(width.value) || 1280\r
  const q = Math.min(1, Math.max(0.1, Number(quality.value) || 0.92))\r
\r
  capturing.value = true\r
  setStatus('正在捕获场景…')\r
\r
  try {\r
    await view.when()\r
    const screenshot = await view.takeScreenshot({\r
      width: w,\r
      format: 'png',\r
      quality: q,\r
    })\r
    if (!screenshot?.dataUrl) {\r
      throw new Error('未获得截图数据')\r
    }\r
    previewUrl.value = screenshot.dataUrl\r
    const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)\r
    downloadDataUrl(screenshot.dataUrl, \`scene-\${stamp}.png\`)\r
    setStatus(\`已下载 PNG（\${screenshot.width}×\${screenshot.height}）\`, 'ok')\r
  } catch (err) {\r
    console.error('[screenStop]', err)\r
    setStatus(\`截图失败：\${err?.message || err}\`, 'error')\r
    ElMessage.error('屏幕截图失败')\r
  } finally {\r
    capturing.value = false\r
  }\r
}\r
\r
onMounted(async () => {\r
  try {\r
    const ready = await waitForMapView()\r
    view = markRaw(ready.view)\r
    mapReady.value = true\r
    setStatus('地图就绪，可截取当前视图')\r
  } catch (err) {\r
    console.error('[screenStop]', err)\r
    setStatus(err?.message || '地图未就绪', 'error')\r
  }\r
})\r
\r
onBeforeUnmount(() => {\r
  previewUrl.value = ''\r
  view = null\r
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
  margin-bottom: 8px;\r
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
.preview {\r
  margin-top: 8px;\r
  border-radius: 8px;\r
  overflow: hidden;\r
  border: 1px solid var(--border-color, #d0d7de);\r
  max-height: 160px;\r
\r
  img {\r
    display: block;\r
    width: 100%;\r
    height: auto;\r
    max-height: 160px;\r
    object-fit: cover;\r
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
`,B={class:"field"},R={class:"field"},z={key:0,class:"preview"},G=["src"],F={class:"actions"},W=["disabled"],j=["disabled"],I={__name:"index",setup(L){let l=null;const f=a(!1),c=a(!1),u=a(1280),p=a(.92),o=a(""),d=a(""),v=a("info");function s(e,n="info"){d.value=e,v.value=n}function S(){o.value="",s("已清除预览")}function U(e,n){const r=document.createElement("a");r.href=e,r.download=n,r.rel="noopener",document.body.appendChild(r),r.click(),r.remove()}async function _(){if(!l){k.warning("地图尚未就绪");return}const e=Number(u.value)||1280,n=Math.min(1,Math.max(.1,Number(p.value)||.92));c.value=!0,s("正在捕获场景…");try{await l.when();const r=await l.takeScreenshot({width:e,format:"png",quality:n});if(!(r!=null&&r.dataUrl))throw new Error("未获得截图数据");o.value=r.dataUrl;const i=new Date().toISOString().replace(/[:.]/g,"-").slice(0,19);U(r.dataUrl,`scene-${i}.png`),s(`已下载 PNG（${r.width}×${r.height}）`,"ok")}catch(r){console.error("[screenStop]",r),s(`截图失败：${(r==null?void 0:r.message)||r}`,"error"),k.error("屏幕截图失败")}finally{c.value=!1}}return E(async()=>{try{const e=await V();l=N(e.view),f.value=!0,s("地图就绪，可截取当前视图")}catch(e){console.error("[screenStop]",e),s((e==null?void 0:e.message)||"地图未就绪","error")}}),T(()=>{o.value="",l=null}),(e,n)=>{const r=C("WidgetShell");return m(),q(r,{title:"屏幕截图",position:"left-top","max-width":360,source:D($)},{footer:w(()=>[t("div",F,[t("button",{type:"button",class:"theme-btn theme-btn--ghost",disabled:!o.value,onClick:S}," 清除预览 ",8,W),t("button",{type:"button",class:"theme-btn theme-btn--primary",disabled:!f.value||c.value,onClick:_},y(c.value?"截图中…":"截图并下载"),9,j)])]),default:w(()=>[n[4]||(n[4]=t("p",{class:"hint"},"捕获当前三维场景视图并下载为 PNG。可调整输出宽度与图像质量。",-1)),t("label",B,[n[2]||(n[2]=t("span",null,"输出宽度（px，高度按比例）",-1)),h(t("input",{"onUpdate:modelValue":n[0]||(n[0]=i=>u.value=i),type:"number",min:"320",max:"4096",step:"16"},null,512),[[b,u.value,void 0,{number:!0}]])]),t("label",R,[n[3]||(n[3]=t("span",null,"质量（0–1）",-1)),h(t("input",{"onUpdate:modelValue":n[1]||(n[1]=i=>p.value=i),type:"number",min:"0.1",max:"1",step:"0.05"},null,512),[[b,p.value,void 0,{number:!0}]])]),o.value?(m(),g("div",z,[t("img",{src:o.value,alt:"截图预览"},null,8,G)])):x("",!0),d.value?(m(),g("p",{key:1,class:P(["status",v.value])},y(d.value),3)):x("",!0)]),_:1},8,["source"])}}},H=M(I,[["__scopeId","data-v-7535172c"]]);export{H as default};
