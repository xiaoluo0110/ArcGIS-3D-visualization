import{_ as M,o as T,m as v,a as R,c as k,w as o,u as U,r as f,b as i,d as z,e as a,q as s,n as B,t as O,l as S}from"./index-KPTzmcoZ.js";import{w as F}from"./waitForMapView-tLU6yz8E.js";const W=`<!--
 * @Author: luobr
 * @Date: 2022-04-12 23:07:15
 * @LastEditors: luobr
 * @LastEditTime: 2026-07-16 21:20:00
 * @Description: 地上地下
-->
<template>\r
  <WidgetShell title="地上地下" position="left-top" :max-width="320" :source="source">\r
    <p class="hint">开启后允许相机进入地面以下，并可调节地面透明度观察地下空间。</p>\r
\r
    <div class="field row">\r
      <span class="label">地下模式</span>\r
      <el-switch v-model="isUnderground" @change="changeView">\r
        <template #active-action>\r
          <el-icon><Bottom /></el-icon>\r
        </template>\r
        <template #inactive-action>\r
          <el-icon><Top /></el-icon>\r
        </template>\r
      </el-switch>\r
    </div>\r
\r
    <div class="field">\r
      <span class="label">地面透明度</span>\r
      <el-slider\r
        v-model="opacity"\r
        :min="0"\r
        :max="100"\r
        :format-tooltip="formatTooltip"\r
        @change="changeGroundOpacity"\r
      />\r
    </div>\r
\r
    <p class="status" :class="{ active: isUnderground }">\r
      {{ isUnderground ? '当前：地下视角' : '当前：地上视角' }}\r
    </p>\r
\r
    <template #footer>\r
      <div class="actions">\r
        <button\r
          type="button"\r
          class="theme-btn theme-btn--ghost"\r
          :disabled="!mapReady"\r
          @click="resetView"\r
        >\r
          恢复初始\r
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
import source from './index.vue?raw'\r
\r
defineOptions({ name: 'groundView' })\r
\r
let view = null\r
let originCamera = null\r
\r
const isUnderground = ref(false)\r
const opacity = ref(100)\r
const mapReady = ref(false)\r
\r
function formatTooltip(val) {\r
  return \`\${val}%\`\r
}\r
\r
function changeGroundOpacity(value) {\r
  if (!view?.map?.ground) return\r
  view.map.ground.opacity = value / 100\r
}\r
\r
function changeView(status) {\r
  if (!view) return\r
  const mult = status ? -1 : 1\r
  view.when(() => {\r
    const currentCamera = view.camera\r
    loadModules(['esri/Camera']).then(([Camera]) => {\r
      if (status) {\r
        view.map.ground.navigationConstraint = { type: 'none' }\r
      } else {\r
        view.map.ground.navigationConstraint = null\r
      }\r
      const newCamera = new Camera({\r
        position: {\r
          x: currentCamera.position.x,\r
          y: currentCamera.position.y,\r
          z: mult * Math.abs(currentCamera.position.z),\r
          spatialReference: view.spatialReference,\r
        },\r
        heading: currentCamera.heading,\r
        tilt: 90 - mult * Math.abs(90 - currentCamera.tilt),\r
        fov: currentCamera.fov,\r
      })\r
      view.goTo(newCamera, { duration: 1000 }).catch(() => {})\r
    })\r
  })\r
}\r
\r
function resetView() {\r
  if (!view) return\r
  isUnderground.value = false\r
  opacity.value = 100\r
  view.map.ground.navigationConstraint = null\r
  view.map.ground.opacity = 1\r
  if (originCamera) {\r
    view.goTo(originCamera, { duration: 1000 }).catch(() => {})\r
  }\r
}\r
\r
function resumeCamera() {\r
  if (!view) return\r
  view.map.ground.navigationConstraint = null\r
  view.map.ground.opacity = 1\r
  if (originCamera) {\r
    view.goTo(originCamera, { duration: 1000 }).catch(() => {})\r
  }\r
}\r
\r
onMounted(async () => {\r
  try {\r
    const ready = await waitForMapView()\r
    view = markRaw(ready.view)\r
    originCamera = markRaw(view.camera.clone())\r
    mapReady.value = true\r
  } catch (err) {\r
    console.error('[groundView]', err)\r
  }\r
})\r
\r
onBeforeUnmount(() => {\r
  resumeCamera()\r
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
\r
  &.row {\r
    flex-direction: row;\r
    align-items: center;\r
    justify-content: space-between;\r
  }\r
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
  font-weight: 600;\r
  color: var(--color-text-secondary, #656d76);\r
\r
  &.active {\r
    color: var(--color-accent-strong, #409eff);\r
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
  transition:\r
    transform 0.15s ease,\r
    opacity 0.2s ease,\r
    background 0.25s ease,\r
    border-color 0.25s ease;\r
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
:deep(.el-slider) {\r
  width: 100%;\r
  padding: 0 8px;\r
}\r
</style>\r
`,j={class:"field row"},D={class:"field"},G={class:"actions"},E=["disabled"],L=Object.assign({name:"groundView"},{__name:"index",setup(N){let n=null,l=null;const c=f(!1),u=f(100),g=f(!1);function w(e){return`${e}%`}function h(e){var r;(r=n==null?void 0:n.map)!=null&&r.ground&&(n.map.ground.opacity=e/100)}function y(e){if(!n)return;const r=e?-1:1;n.when(()=>{const t=n.camera;S(["esri/Camera"]).then(([d])=>{e?n.map.ground.navigationConstraint={type:"none"}:n.map.ground.navigationConstraint=null;const p=new d({position:{x:t.position.x,y:t.position.y,z:r*Math.abs(t.position.z),spatialReference:n.spatialReference},heading:t.heading,tilt:90-r*Math.abs(90-t.tilt),fov:t.fov});n.goTo(p,{duration:1e3}).catch(()=>{})})})}function b(){n&&(c.value=!1,u.value=100,n.map.ground.navigationConstraint=null,n.map.ground.opacity=1,l&&n.goTo(l,{duration:1e3}).catch(()=>{}))}function C(){n&&(n.map.ground.navigationConstraint=null,n.map.ground.opacity=1,l&&n.goTo(l,{duration:1e3}).catch(()=>{}))}return T(async()=>{try{const e=await F();n=v(e.view),l=v(n.camera.clone()),g.value=!0}catch(e){console.error("[groundView]",e)}}),R(()=>{C()}),(e,r)=>{const t=i("Bottom"),d=i("el-icon"),p=i("Top"),x=i("el-switch"),_=i("el-slider"),V=i("WidgetShell");return z(),k(V,{title:"地上地下",position:"left-top","max-width":320,source:U(W)},{footer:o(()=>[a("div",G,[a("button",{type:"button",class:"theme-btn theme-btn--ghost",disabled:!g.value,onClick:b}," 恢复初始 ",8,E)])]),default:o(()=>[r[4]||(r[4]=a("p",{class:"hint"},"开启后允许相机进入地面以下，并可调节地面透明度观察地下空间。",-1)),a("div",j,[r[2]||(r[2]=a("span",{class:"label"},"地下模式",-1)),s(x,{modelValue:c.value,"onUpdate:modelValue":r[0]||(r[0]=m=>c.value=m),onChange:y},{"active-action":o(()=>[s(d,null,{default:o(()=>[s(t)]),_:1})]),"inactive-action":o(()=>[s(d,null,{default:o(()=>[s(p)]),_:1})]),_:1},8,["modelValue"])]),a("div",D,[r[3]||(r[3]=a("span",{class:"label"},"地面透明度",-1)),s(_,{modelValue:u.value,"onUpdate:modelValue":r[1]||(r[1]=m=>u.value=m),min:0,max:100,"format-tooltip":w,onChange:h},null,8,["modelValue"])]),a("p",{class:B(["status",{active:c.value}])},O(c.value?"当前：地下视角":"当前：地上视角"),3)]),_:1},8,["source"])}}}),A=M(L,[["__scopeId","data-v-4244d17b"]]);export{A as default};
