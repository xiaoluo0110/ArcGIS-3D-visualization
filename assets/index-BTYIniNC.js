import{_ as kn,o as Pn,m as B,E as W,a as Mn,c as En,w as rn,u as en,l as Sn,r as p,b as Rn,d as G,e as a,n as T,t as w,g as Z,i as tn,F as _n,h as Ln,j as X,v as Y,k as an}from"./index-BkBnj0TF.js";import{w as Cn}from"./waitForMapView-tLU6yz8E.js";const Tn=`<!--\r
 * @Author: luobr\r
 * @Date: 2022-04-12 23:08:16\r
 * @LastEditors: luobr\r
 * @LastEditTime: 2026-08-12\r
 * @Description: 路径漫游 — 姿态标签 + 相对地表/绝对海拔 + goTo\r
-->\r
<template>\r
  <WidgetShell title="路径漫游" position="left-top" :max-width="420" :source="source">\r
    <p class="hint">\r
      手绘折线路径后，选择姿态标签快速套用相机参数；高度可设为相对地表或绝对海拔。标签应用后仍可手动微调高度 /\r
      tilt / 速度。\r
    </p>\r
\r
    <div class="tool-row">\r
      <button\r
        type="button"\r
        class="tool-btn"\r
        :class="{ active: drawing }"\r
        :disabled="!mapReady || isRoaming"\r
        @click="startDrawPath"\r
      >\r
        {{ drawing ? '绘制中…' : '绘制路径' }}\r
      </button>\r
      <button\r
        type="button"\r
        class="tool-btn"\r
        :disabled="!mapReady || isRoaming || vertexCount === 0"\r
        @click="clearPath"\r
      >\r
        清除路径\r
      </button>\r
    </div>\r
\r
    <div class="meta" v-if="vertexCount > 0">\r
      <span>顶点 {{ vertexCount }}</span>\r
      <span>采样点 {{ sampleCount }}</span>\r
    </div>\r
\r
    <label class="check">\r
      <input\r
        type="checkbox"\r
        :checked="showPathLine"\r
        :disabled="!mapReady || drawing"\r
        @change="onShowPathChange"\r
      />\r
      <span>显示漫游线路</span>\r
    </label>\r
\r
    <div class="field">\r
      <span>漫游姿态</span>\r
      <div class="seg" role="group" aria-label="漫游姿态">\r
        <button\r
          v-for="pose in POSE_LIST"\r
          :key="pose.id"\r
          type="button"\r
          class="seg-btn"\r
          :class="{ active: poseId === pose.id }"\r
          :disabled="!mapReady || isRoaming"\r
          :title="pose.desc"\r
          @click="applyPose(pose.id)"\r
        >\r
          {{ pose.label }}\r
        </button>\r
      </div>\r
      <p class="tip">{{ currentPose?.desc }}</p>\r
    </div>\r
\r
    <div class="field">\r
      <span>高度模式</span>\r
      <div class="seg" role="group" aria-label="高度模式">\r
        <button\r
          type="button"\r
          class="seg-btn"\r
          :class="{ active: heightMode === 'relative' }"\r
          :disabled="!mapReady || isRoaming"\r
          @click="heightMode = 'relative'"\r
        >\r
          相对地表\r
        </button>\r
        <button\r
          type="button"\r
          class="seg-btn"\r
          :class="{ active: heightMode === 'absolute' }"\r
          :disabled="!mapReady || isRoaming"\r
          @click="heightMode = 'absolute'"\r
        >\r
          绝对海拔\r
        </button>\r
      </div>\r
    </div>\r
\r
    <label class="field">\r
      <span>{{ heightMode === 'relative' ? '离地高度（m）' : '绝对海拔 Z（m）' }}</span>\r
      <input\r
        v-model.number="altitude"\r
        type="number"\r
        :min="heightMode === 'relative' ? 1 : -500"\r
        max="50000"\r
        step="10"\r
        :disabled="!mapReady || isRoaming"\r
      />\r
    </label>\r
\r
    <label class="field">\r
      <span>俯仰角 tilt {{ tilt }}°（0=垂直俯视，90≈平视）</span>\r
      <input\r
        v-model.number="tilt"\r
        type="range"\r
        min="0"\r
        max="90"\r
        step="1"\r
        :disabled="!mapReady || isRoaming"\r
      />\r
    </label>\r
\r
    <label class="field">\r
      <span>速度（点/秒）{{ speed }}</span>\r
      <input\r
        v-model.number="speed"\r
        type="range"\r
        min="2"\r
        max="20"\r
        step="1"\r
        :disabled="!mapReady || isRoaming"\r
      />\r
    </label>\r
\r
    <div class="status-pill" :class="{ active: isRoaming }">\r
      <span class="status-dot"></span>\r
      <span>{{ statusLabel }}</span>\r
    </div>\r
\r
    <p v-if="statusText" class="status" :class="statusType">{{ statusText }}</p>\r
\r
    <template #footer>\r
      <div class="actions">\r
        <button\r
          type="button"\r
          class="theme-btn theme-btn--primary"\r
          :disabled="!mapReady || isRoaming || vertexCount < 2"\r
          @click="startRoam"\r
        >\r
          开始漫游\r
        </button>\r
        <button\r
          type="button"\r
          class="theme-btn theme-btn--danger"\r
          :disabled="!isRoaming"\r
          @click="stopRoam"\r
        >\r
          停止\r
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
import { waitForMapView } from '@/sdk/waitForMapView.js'\r
import source from './index.vue?raw'\r
\r
defineOptions({ name: 'pathView' })\r
\r
const LAYER_ID_PREFIX = 'widget-pathView-'\r
/** 路径采样间距（度，约 100m 量级） */\r
const SAMPLE_STEP_DEG = 0.0008\r
\r
/**\r
 * 姿态标签：应用后写入高度/tilt/速度/高度模式，之后仍可手动改\r
 * look:\r
 * - forward  镜头朝向下一段（第一人称 / 鸟瞰 / 巡航）\r
 * - nadir    垂直对准当前路径点（俯视，tilt 建议 0）\r
 */\r
const POSE_PRESETS = {\r
  firstPerson: {\r
    id: 'firstPerson',\r
    label: '第一人称',\r
    desc: '镜头朝前，近似人眼/车载跟随',\r
    altitude: 12,\r
    tilt: 88,\r
    speed: 6,\r
    heightMode: 'relative',\r
    look: 'forward',\r
  },\r
  topDown: {\r
    id: 'topDown',\r
    label: '俯视',\r
    desc: '镜头垂直对准绘制路线',\r
    altitude: 900,\r
    tilt: 0,\r
    speed: 8,\r
    heightMode: 'relative',\r
    look: 'nadir',\r
  },\r
  birdEye: {\r
    id: 'birdEye',\r
    label: '鸟瞰',\r
    desc: '斜上方俯瞰，沿线展示',\r
    altitude: 550,\r
    tilt: 55,\r
    speed: 8,\r
    heightMode: 'relative',\r
    look: 'forward',\r
  },\r
  cruise: {\r
    id: 'cruise',\r
    label: '巡航',\r
    desc: '较高飞行，适合总览线路',\r
    altitude: 1600,\r
    tilt: 62,\r
    speed: 10,\r
    heightMode: 'relative',\r
    look: 'forward',\r
  },\r
}\r
\r
const POSE_LIST = Object.values(POSE_PRESETS)\r
\r
let view = null\r
let map = null\r
let graphicsLayer = null\r
let sketchVM = null\r
let webMercatorUtils = null\r
let PointCtor = null\r
let roamToken = 0\r
let goToAbort = null\r
let pathPoints = []\r
\r
const mapReady = ref(false)\r
const drawing = ref(false)\r
const isRoaming = ref(false)\r
const showPathLine = ref(true)\r
const vertexCount = ref(0)\r
const sampleCount = ref(0)\r
const roamIndex = ref(0)\r
const poseId = ref('birdEye')\r
const heightMode = ref('relative')\r
const altitude = ref(POSE_PRESETS.birdEye.altitude)\r
const tilt = ref(POSE_PRESETS.birdEye.tilt)\r
const speed = ref(POSE_PRESETS.birdEye.speed)\r
const statusText = ref('')\r
const statusType = ref('info')\r
\r
const currentPose = computed(() => POSE_PRESETS[poseId.value] || POSE_PRESETS.birdEye)\r
\r
const statusLabel = computed(() => {\r
  if (drawing.value) return '绘制路径中…'\r
  if (isRoaming.value) {\r
    return \`漫游中 · \${roamIndex.value + 1}/\${Math.max(sampleCount.value, 1)} · \${currentPose.value.label}\`\r
  }\r
  if (vertexCount.value >= 2) return \`路径就绪 · \${currentPose.value.label}\`\r
  return '未开始'\r
})\r
\r
function setStatus(text, type = 'info') {\r
  statusText.value = text\r
  statusType.value = type\r
}\r
\r
function applyPose(id) {\r
  const pose = POSE_PRESETS[id]\r
  if (!pose) return\r
  poseId.value = id\r
  altitude.value = pose.altitude\r
  tilt.value = pose.tilt\r
  speed.value = pose.speed\r
  heightMode.value = pose.heightMode\r
  setStatus(\`已应用「\${pose.label}」，可再微调参数\`, 'ok')\r
}\r
\r
function applyPathVisibility() {\r
  if (!graphicsLayer) return\r
  // 绘制过程中始终显示，便于看顶点\r
  graphicsLayer.visible = drawing.value ? true : showPathLine.value\r
}\r
\r
function onShowPathChange(event) {\r
  showPathLine.value = !!event?.target?.checked\r
  applyPathVisibility()\r
  setStatus(showPathLine.value ? '已显示漫游线路' : '已隐藏漫游线路', 'ok')\r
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
function abortGoTo() {\r
  try {\r
    goToAbort?.abort?.()\r
  } catch {\r
    /* ignore */\r
  }\r
  goToAbort = null\r
}\r
\r
function sleep(ms) {\r
  return new Promise((resolve) => setTimeout(resolve, ms))\r
}\r
\r
function syncPathFromLayer() {\r
  pathPoints = []\r
  const graphic = graphicsLayer?.graphics?.getItemAt?.(0) || graphicsLayer?.graphics?.items?.[0]\r
  const geom = graphic?.geometry\r
  if (!geom || geom.type !== 'polyline') {\r
    vertexCount.value = 0\r
    sampleCount.value = 0\r
    return\r
  }\r
\r
  const ring = geom.paths?.[0] || []\r
  const isGeographic =\r
    geom.spatialReference?.isGeographic ||\r
    geom.spatialReference?.wkid === 4326 ||\r
    Math.abs(ring[0]?.[0] ?? 999) <= 180\r
\r
  pathPoints = ring\r
    .map((c) => {\r
      if (isGeographic) {\r
        return { longitude: c[0], latitude: c[1], z: c[2] }\r
      }\r
      if (webMercatorUtils) {\r
        try {\r
          const [lng, lat] = webMercatorUtils.xyToLngLat(c[0], c[1])\r
          return { longitude: lng, latitude: lat, z: c[2] }\r
        } catch {\r
          /* fall through */\r
        }\r
      }\r
      return null\r
    })\r
    .filter((p) => p && Number.isFinite(p.longitude) && Number.isFinite(p.latitude))\r
\r
  vertexCount.value = pathPoints.length\r
  sampleCount.value = densifyPath(pathPoints, SAMPLE_STEP_DEG).length\r
}\r
\r
function densifyPath(points, stepDeg) {\r
  if (!points?.length) return []\r
  if (points.length === 1) return [{ ...points[0] }]\r
\r
  const samples = [{ ...points[0] }]\r
  for (let i = 0; i < points.length - 1; i++) {\r
    const a = points[i]\r
    const b = points[i + 1]\r
    const dLng = b.longitude - a.longitude\r
    const dLat = b.latitude - a.latitude\r
    const dist = Math.sqrt(dLng * dLng + dLat * dLat)\r
    const n = Math.max(1, Math.ceil(dist / stepDeg))\r
    for (let k = 1; k <= n; k++) {\r
      const t = k / n\r
      samples.push({\r
        longitude: a.longitude + dLng * t,\r
        latitude: a.latitude + dLat * t,\r
        z: Number.isFinite(a.z) && Number.isFinite(b.z) ? a.z + (b.z - a.z) * t : undefined,\r
      })\r
    }\r
  }\r
  return samples\r
}\r
\r
/** 两点间方位角（度，正北为 0，顺时针） */\r
function bearing(a, b) {\r
  const φ1 = (a.latitude * Math.PI) / 180\r
  const φ2 = (b.latitude * Math.PI) / 180\r
  const Δλ = ((b.longitude - a.longitude) * Math.PI) / 180\r
  const y = Math.sin(Δλ) * Math.cos(φ2)\r
  const x = Math.cos(φ1) * Math.sin(φ2) - Math.sin(φ1) * Math.cos(φ2) * Math.cos(Δλ)\r
  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360\r
}\r
\r
async function resolveCameraZ(longitude, latitude) {\r
  const alt = Number(altitude.value)\r
  const safeAlt = Number.isFinite(alt) ? alt : 100\r
  if (heightMode.value === 'absolute') {\r
    return safeAlt\r
  }\r
\r
  // 相对地表：查询地面高程 + 离地高度\r
  try {\r
    if (view?.map?.ground?.queryElevation && PointCtor) {\r
      const pt = new PointCtor({\r
        longitude,\r
        latitude,\r
        spatialReference: { wkid: 4326 },\r
      })\r
      const result = await view.map.ground.queryElevation(pt)\r
      const groundZ = result?.geometry?.z\r
      if (Number.isFinite(groundZ)) {\r
        return groundZ + Math.max(1, safeAlt)\r
      }\r
    }\r
  } catch (err) {\r
    console.warn('[pathView] queryElevation failed, fallback absolute', err)\r
  }\r
  // 无高程服务时退化为把输入值当绝对 Z\r
  return Math.max(1, safeAlt)\r
}\r
\r
function resolveHeading(cur, next) {\r
  const look = currentPose.value?.look || 'forward'\r
  const pathHeading = bearing(cur, next)\r
  // 俯视仍用路径方位，保证路线在画面中方向稳定；tilt≈0 时即为垂直对准\r
  if (look === 'nadir') return pathHeading\r
  return pathHeading\r
}\r
\r
async function setupSketch() {\r
  const [GraphicsLayer, SketchViewModel, webMercator, Point] = await loadModules([\r
    'esri/layers/GraphicsLayer',\r
    'esri/widgets/Sketch/SketchViewModel',\r
    'esri/geometry/support/webMercatorUtils',\r
    'esri/geometry/Point',\r
  ])\r
  webMercatorUtils = webMercator\r
  PointCtor = Point\r
\r
  removeByPrefix()\r
\r
  graphicsLayer = markRaw(\r
    new GraphicsLayer({\r
      id: \`\${LAYER_ID_PREFIX}path\`,\r
      title: '路径漫游',\r
      elevationInfo: { mode: 'on-the-ground' },\r
      visible: showPathLine.value,\r
    })\r
  )\r
  map.add(graphicsLayer)\r
\r
  sketchVM = markRaw(\r
    new SketchViewModel({\r
      view,\r
      layer: graphicsLayer,\r
      polylineSymbol: {\r
        type: 'line-3d',\r
        symbolLayers: [\r
          {\r
            type: 'line',\r
            size: 3,\r
            material: { color: [95, 138, 100, 1] },\r
          },\r
        ],\r
      },\r
    })\r
  )\r
\r
  sketchVM.on('create', (event) => {\r
    if (event.state === 'complete') {\r
      drawing.value = false\r
      const items = graphicsLayer.graphics?.toArray?.() || []\r
      if (items.length > 1) {\r
        items.slice(0, -1).forEach((g) => graphicsLayer.remove(g))\r
      }\r
      syncPathFromLayer()\r
      applyPathVisibility()\r
      setStatus(\`路径已绘制，\${vertexCount.value} 个顶点\`, 'ok')\r
    } else if (event.state === 'cancel') {\r
      drawing.value = false\r
      applyPathVisibility()\r
      setStatus('已取消绘制')\r
    }\r
  })\r
\r
  sketchVM.on('update', () => {\r
    syncPathFromLayer()\r
  })\r
\r
  sketchVM.on('delete', () => {\r
    syncPathFromLayer()\r
    setStatus('路径已删除')\r
  })\r
}\r
\r
function startDrawPath() {\r
  if (!sketchVM) return\r
  stopRoam()\r
  graphicsLayer?.removeAll()\r
  syncPathFromLayer()\r
  drawing.value = true\r
  applyPathVisibility()\r
  sketchVM.create('polyline')\r
  setStatus('点击添加顶点，双击结束绘制')\r
}\r
\r
function clearPath() {\r
  stopRoam()\r
  sketchVM?.cancel()\r
  drawing.value = false\r
  graphicsLayer?.removeAll()\r
  syncPathFromLayer()\r
  applyPathVisibility()\r
  setStatus('已清除路径')\r
}\r
\r
async function startRoam() {\r
  if (!view || isRoaming.value) return\r
  syncPathFromLayer()\r
  const samples = densifyPath(pathPoints, SAMPLE_STEP_DEG)\r
  if (samples.length < 2) {\r
    ElMessage.warning('请先绘制至少两个顶点的路径')\r
    return\r
  }\r
\r
  sketchVM?.cancel()\r
  drawing.value = false\r
  isRoaming.value = true\r
  roamIndex.value = 0\r
  sampleCount.value = samples.length\r
  const token = ++roamToken\r
  setStatus(\`漫游中（\${currentPose.value.label} · \${heightMode.value === 'relative' ? '相对地表' : '绝对海拔'}）…\`)\r
\r
  const intervalMs = Math.max(50, Math.round(1000 / Math.max(1, speed.value)))\r
\r
  for (let i = 0; i < samples.length; i += 1) {\r
    if (!isRoaming.value || token !== roamToken || !view) break\r
    roamIndex.value = i\r
\r
    const cur = samples[i]\r
    const next = samples[Math.min(i + 1, samples.length - 1)]\r
    const heading = resolveHeading(cur, next)\r
    const z = await resolveCameraZ(cur.longitude, cur.latitude)\r
    if (!isRoaming.value || token !== roamToken) break\r
\r
    abortGoTo()\r
    goToAbort = typeof AbortController !== 'undefined' ? new AbortController() : null\r
\r
    try {\r
      await view.goTo(\r
        {\r
          position: {\r
            longitude: cur.longitude,\r
            latitude: cur.latitude,\r
            z,\r
          },\r
          heading,\r
          tilt: Number(tilt.value) || 0,\r
        },\r
        {\r
          animate: false,\r
          signal: goToAbort?.signal,\r
        }\r
      )\r
    } catch {\r
      /* aborted */\r
    }\r
\r
    if (!isRoaming.value || token !== roamToken) break\r
    if (i < samples.length - 1) {\r
      await sleep(intervalMs)\r
    }\r
  }\r
\r
  if (token === roamToken && isRoaming.value) {\r
    stopRoam()\r
    setStatus('漫游完成', 'ok')\r
    ElMessage.success('路径漫游完成')\r
  }\r
}\r
\r
function stopRoam() {\r
  isRoaming.value = false\r
  roamToken += 1\r
  abortGoTo()\r
}\r
\r
onMounted(async () => {\r
  try {\r
    const ready = await waitForMapView()\r
    view = markRaw(ready.view)\r
    map = markRaw(ready.map)\r
    await setupSketch()\r
    mapReady.value = true\r
    setStatus('地图就绪：绘制路径并选择姿态后开始漫游')\r
  } catch (err) {\r
    console.error('[pathView]', err)\r
    setStatus(err?.message || '地图未就绪', 'error')\r
    ElMessage.error('路径漫游初始化失败')\r
  }\r
})\r
\r
onBeforeUnmount(() => {\r
  stopRoam()\r
  try {\r
    sketchVM?.cancel()\r
    sketchVM?.destroy?.()\r
  } catch {\r
    /* ignore */\r
  }\r
  sketchVM = null\r
  graphicsLayer = null\r
  webMercatorUtils = null\r
  PointCtor = null\r
  pathPoints = []\r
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
.tool-row {\r
  display: flex;\r
  gap: 8px;\r
  margin-bottom: 10px;\r
}\r
\r
.tool-btn {\r
  flex: 1;\r
  height: 34px;\r
  border-radius: 999px;\r
  border: 1px solid var(--border-color, #d0d7de);\r
  background: transparent;\r
  color: var(--color-text, #303133);\r
  font-size: 13px;\r
  font-weight: 600;\r
  cursor: pointer;\r
\r
  &:disabled {\r
    opacity: 0.45;\r
    cursor: not-allowed;\r
  }\r
\r
  &.active {\r
    border-color: var(--color-accent-strong, #409eff);\r
    background: color-mix(in srgb, var(--color-accent) 16%, transparent);\r
    color: var(--color-accent-strong, #409eff);\r
  }\r
}\r
\r
.meta {\r
  display: flex;\r
  justify-content: space-between;\r
  margin-bottom: 10px;\r
  padding: 6px 10px;\r
  border-radius: 8px;\r
  border: 1px solid var(--border-color);\r
  background: var(--bg-menu-hover);\r
  font-size: 12px;\r
  color: var(--color-text-secondary);\r
}\r
\r
.field {\r
  display: flex;\r
  flex-direction: column;\r
  gap: 6px;\r
  margin-bottom: 10px;\r
  font-size: 12px;\r
  font-weight: 600;\r
  color: var(--color-text, #303133);\r
\r
  input[type='number'] {\r
    height: 32px;\r
    padding: 0 10px;\r
    border-radius: 8px;\r
    border: 1px solid var(--border-color);\r
    background: var(--bg-panel);\r
    color: var(--color-text);\r
    font-weight: 400;\r
  }\r
\r
  input[type='range'] {\r
    width: 100%;\r
  }\r
}\r
\r
.seg {\r
  display: flex;\r
  flex-wrap: wrap;\r
  gap: 6px;\r
}\r
\r
.seg-btn {\r
  min-width: 64px;\r
  height: 30px;\r
  padding: 0 10px;\r
  border-radius: 8px;\r
  border: 1px solid var(--border-color, #d0d7de);\r
  background: var(--bg-panel, #fff);\r
  color: var(--color-text, #303133);\r
  font-size: 12px;\r
  font-weight: 600;\r
  cursor: pointer;\r
\r
  &.active {\r
    color: #fff;\r
    background: var(--color-accent-strong, #409eff);\r
    border-color: var(--color-accent-strong, #409eff);\r
  }\r
\r
  &:disabled {\r
    opacity: 0.45;\r
    cursor: not-allowed;\r
  }\r
}\r
\r
.tip {\r
  margin: 0;\r
  font-size: 11px;\r
  font-weight: 400;\r
  line-height: 1.4;\r
  color: var(--color-text-secondary, #656d76);\r
}\r
\r
.check {\r
  display: inline-flex;\r
  align-items: center;\r
  gap: 6px;\r
  margin-bottom: 10px;\r
  font-size: 12px;\r
  font-weight: 500;\r
  color: var(--color-text, #303133);\r
  cursor: pointer;\r
\r
  input {\r
    margin: 0;\r
  }\r
}\r
\r
.status-pill {\r
  display: inline-flex;\r
  align-items: center;\r
  gap: 8px;\r
  padding: 6px 10px;\r
  border-radius: 999px;\r
  background: var(--bg-menu-hover);\r
  border: 1px solid var(--border-color);\r
  color: var(--color-text-secondary);\r
  font-size: 12px;\r
  font-weight: 600;\r
\r
  &.active {\r
    color: var(--color-accent-strong);\r
    border-color: var(--color-accent);\r
    background: color-mix(in srgb, var(--color-accent) 16%, transparent);\r
  }\r
}\r
\r
.status-dot {\r
  width: 8px;\r
  height: 8px;\r
  border-radius: 50%;\r
  background: var(--color-text-secondary);\r
}\r
\r
.status-pill.active .status-dot {\r
  background: var(--color-accent-strong);\r
  box-shadow: 0 0 0 4px color-mix(in srgb, var(--color-accent) 28%, transparent);\r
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
.theme-btn--primary {\r
  color: #fff;\r
  background: var(--color-accent-strong);\r
  border-color: var(--color-accent-strong);\r
}\r
\r
.theme-btn--danger {\r
  color: var(--color-accent-strong);\r
  background: color-mix(in srgb, var(--color-accent) 12%, transparent);\r
  border-color: var(--border-color);\r
}\r
</style>\r
`,zn={class:"tool-row"},In=["disabled"],Vn=["disabled"],Fn={key:0,class:"meta"},An={class:"check"},Dn=["checked","disabled"],$n={class:"field"},Gn={class:"seg",role:"group","aria-label":"漫游姿态"},Nn=["disabled","title","onClick"],On={class:"tip"},Un={class:"field"},Bn={class:"seg",role:"group","aria-label":"高度模式"},Zn=["disabled"],qn=["disabled"],Hn={class:"field"},jn=["min","disabled"],Wn={class:"field"},Xn=["disabled"],Yn={class:"field"},Jn=["disabled"],Kn={class:"actions"},Qn=["disabled"],nr=["disabled"],on="widget-pathView-",ln=8e-4,rr=Object.assign({name:"pathView"},{__name:"index",setup(er){const E={firstPerson:{id:"firstPerson",label:"第一人称",desc:"镜头朝前，近似人眼/车载跟随",altitude:12,tilt:88,speed:6,heightMode:"relative",look:"forward"},topDown:{id:"topDown",label:"俯视",desc:"镜头垂直对准绘制路线",altitude:900,tilt:0,speed:8,heightMode:"relative",look:"nadir"},birdEye:{id:"birdEye",label:"鸟瞰",desc:"斜上方俯瞰，沿线展示",altitude:550,tilt:55,speed:8,heightMode:"relative",look:"forward"},cruise:{id:"cruise",label:"巡航",desc:"较高飞行，适合总览线路",altitude:1600,tilt:62,speed:10,heightMode:"relative",look:"forward"}},sn=Object.values(E);let g=null,k=null,s=null,l=null,N=null,O=null,S=0,m=null,R=[];const v=p(!1),b=p(!1),u=p(!1),z=p(!0),P=p(0),I=p(0),q=p(0),H=p("birdEye"),x=p("relative"),U=p(E.birdEye.altitude),V=p(E.birdEye.tilt),F=p(E.birdEye.speed),j=p(""),J=p("info"),A=an(()=>E[H.value]||E.birdEye),un=an(()=>b.value?"绘制路径中…":u.value?`漫游中 · ${q.value+1}/${Math.max(I.value,1)} · ${A.value.label}`:P.value>=2?`路径就绪 · ${A.value.label}`:"未开始");function h(r,n="info"){j.value=r,J.value=n}function cn(r){const n=E[r];n&&(H.value=r,U.value=n.altitude,V.value=n.tilt,F.value=n.speed,x.value=n.heightMode,h(`已应用「${n.label}」，可再微调参数`,"ok"))}function D(){s&&(s.visible=b.value?!0:z.value)}function dn(r){var n;z.value=!!((n=r==null?void 0:r.target)!=null&&n.checked),D(),h(z.value?"已显示漫游线路":"已隐藏漫游线路","ok")}function K(){var n,o;if(!(k!=null&&k.layers))return;(((o=(n=k.layers.filter(t=>String(t.id||"").startsWith(on)))==null?void 0:n.toArray)==null?void 0:o.call(n))||[]).forEach(t=>k.remove(t))}function Q(){var r;try{(r=m==null?void 0:m.abort)==null||r.call(m)}catch{}m=null}function pn(r){return new Promise(n=>setTimeout(n,r))}function _(){var e,i,c,d,f,M,L,C;R=[];const r=((i=(e=s==null?void 0:s.graphics)==null?void 0:e.getItemAt)==null?void 0:i.call(e,0))||((d=(c=s==null?void 0:s.graphics)==null?void 0:c.items)==null?void 0:d[0]),n=r==null?void 0:r.geometry;if(!n||n.type!=="polyline"){P.value=0,I.value=0;return}const o=((f=n.paths)==null?void 0:f[0])||[],t=((M=n.spatialReference)==null?void 0:M.isGeographic)||((L=n.spatialReference)==null?void 0:L.wkid)===4326||Math.abs(((C=o[0])==null?void 0:C[0])??999)<=180;R=o.map(y=>{if(t)return{longitude:y[0],latitude:y[1],z:y[2]};if(N)try{const[wn,xn]=N.xyToLngLat(y[0],y[1]);return{longitude:wn,latitude:xn,z:y[2]}}catch{}return null}).filter(y=>y&&Number.isFinite(y.longitude)&&Number.isFinite(y.latitude)),P.value=R.length,I.value=nn(R,ln).length}function nn(r,n){if(!(r!=null&&r.length))return[];if(r.length===1)return[{...r[0]}];const o=[{...r[0]}];for(let t=0;t<r.length-1;t++){const e=r[t],i=r[t+1],c=i.longitude-e.longitude,d=i.latitude-e.latitude,f=Math.sqrt(c*c+d*d),M=Math.max(1,Math.ceil(f/n));for(let L=1;L<=M;L++){const C=L/M;o.push({longitude:e.longitude+c*C,latitude:e.latitude+d*C,z:Number.isFinite(e.z)&&Number.isFinite(i.z)?e.z+(i.z-e.z)*C:void 0})}}return o}function vn(r,n){const o=r.latitude*Math.PI/180,t=n.latitude*Math.PI/180,e=(n.longitude-r.longitude)*Math.PI/180,i=Math.sin(e)*Math.cos(t),c=Math.cos(o)*Math.sin(t)-Math.sin(o)*Math.cos(t)*Math.cos(e);return(Math.atan2(i,c)*180/Math.PI+360)%360}async function hn(r,n){var e,i,c;const o=Number(U.value),t=Number.isFinite(o)?o:100;if(x.value==="absolute")return t;try{if((i=(e=g==null?void 0:g.map)==null?void 0:e.ground)!=null&&i.queryElevation&&O){const d=new O({longitude:r,latitude:n,spatialReference:{wkid:4326}}),f=await g.map.ground.queryElevation(d),M=(c=f==null?void 0:f.geometry)==null?void 0:c.z;if(Number.isFinite(M))return M+Math.max(1,t)}}catch(d){console.warn("[pathView] queryElevation failed, fallback absolute",d)}return Math.max(1,t)}function gn(r,n){var e;const o=((e=A.value)==null?void 0:e.look)||"forward",t=vn(r,n);return t}async function mn(){const[r,n,o,t]=await Sn(["esri/layers/GraphicsLayer","esri/widgets/Sketch/SketchViewModel","esri/geometry/support/webMercatorUtils","esri/geometry/Point"]);N=o,O=t,K(),s=B(new r({id:`${on}path`,title:"路径漫游",elevationInfo:{mode:"on-the-ground"},visible:z.value})),k.add(s),l=B(new n({view:g,layer:s,polylineSymbol:{type:"line-3d",symbolLayers:[{type:"line",size:3,material:{color:[95,138,100,1]}}]}})),l.on("create",e=>{var i,c;if(e.state==="complete"){b.value=!1;const d=((c=(i=s.graphics)==null?void 0:i.toArray)==null?void 0:c.call(i))||[];d.length>1&&d.slice(0,-1).forEach(f=>s.remove(f)),_(),D(),h(`路径已绘制，${P.value} 个顶点`,"ok")}else e.state==="cancel"&&(b.value=!1,D(),h("已取消绘制"))}),l.on("update",()=>{_()}),l.on("delete",()=>{_(),h("路径已删除")})}function bn(){l&&($(),s==null||s.removeAll(),_(),b.value=!0,D(),l.create("polyline"),h("点击添加顶点，双击结束绘制"))}function fn(){$(),l==null||l.cancel(),b.value=!1,s==null||s.removeAll(),_(),D(),h("已清除路径")}async function yn(){if(!g||u.value)return;_();const r=nn(R,ln);if(r.length<2){W.warning("请先绘制至少两个顶点的路径");return}l==null||l.cancel(),b.value=!1,u.value=!0,q.value=0,I.value=r.length;const n=++S;h(`漫游中（${A.value.label} · ${x.value==="relative"?"相对地表":"绝对海拔"}）…`);const o=Math.max(50,Math.round(1e3/Math.max(1,F.value)));for(let t=0;t<r.length&&!(!u.value||n!==S||!g);t+=1){q.value=t;const e=r[t],i=r[Math.min(t+1,r.length-1)],c=gn(e,i),d=await hn(e.longitude,e.latitude);if(!u.value||n!==S)break;Q(),m=typeof AbortController<"u"?new AbortController:null;try{await g.goTo({position:{longitude:e.longitude,latitude:e.latitude,z:d},heading:c,tilt:Number(V.value)||0},{animate:!1,signal:m==null?void 0:m.signal})}catch{}if(!u.value||n!==S)break;t<r.length-1&&await pn(o)}n===S&&u.value&&($(),h("漫游完成","ok"),W.success("路径漫游完成"))}function $(){u.value=!1,S+=1,Q()}return Pn(async()=>{try{const r=await Cn();g=B(r.view),k=B(r.map),await mn(),v.value=!0,h("地图就绪：绘制路径并选择姿态后开始漫游")}catch(r){console.error("[pathView]",r),h((r==null?void 0:r.message)||"地图未就绪","error"),W.error("路径漫游初始化失败")}}),Mn(()=>{var r;$();try{l==null||l.cancel(),(r=l==null?void 0:l.destroy)==null||r.call(l)}catch{}l=null,s=null,N=null,O=null,R=[],K(),g=null,k=null}),(r,n)=>{const o=Rn("WidgetShell");return G(),En(o,{title:"路径漫游",position:"left-top","max-width":420,source:en(Tn)},{footer:rn(()=>[a("div",Kn,[a("button",{type:"button",class:"theme-btn theme-btn--primary",disabled:!v.value||u.value||P.value<2,onClick:yn}," 开始漫游 ",8,Qn),a("button",{type:"button",class:"theme-btn theme-btn--danger",disabled:!u.value,onClick:$}," 停止 ",8,nr)])]),default:rn(()=>{var t;return[n[9]||(n[9]=a("p",{class:"hint"}," 手绘折线路径后，选择姿态标签快速套用相机参数；高度可设为相对地表或绝对海拔。标签应用后仍可手动微调高度 / tilt / 速度。 ",-1)),a("div",zn,[a("button",{type:"button",class:T(["tool-btn",{active:b.value}]),disabled:!v.value||u.value,onClick:bn},w(b.value?"绘制中…":"绘制路径"),11,In),a("button",{type:"button",class:"tool-btn",disabled:!v.value||u.value||P.value===0,onClick:fn}," 清除路径 ",8,Vn)]),P.value>0?(G(),Z("div",Fn,[a("span",null,"顶点 "+w(P.value),1),a("span",null,"采样点 "+w(I.value),1)])):tn("",!0),a("label",An,[a("input",{type:"checkbox",checked:z.value,disabled:!v.value||b.value,onChange:dn},null,40,Dn),n[5]||(n[5]=a("span",null,"显示漫游线路",-1))]),a("div",$n,[n[6]||(n[6]=a("span",null,"漫游姿态",-1)),a("div",Gn,[(G(!0),Z(_n,null,Ln(en(sn),e=>(G(),Z("button",{key:e.id,type:"button",class:T(["seg-btn",{active:H.value===e.id}]),disabled:!v.value||u.value,title:e.desc,onClick:i=>cn(e.id)},w(e.label),11,Nn))),128))]),a("p",On,w((t=A.value)==null?void 0:t.desc),1)]),a("div",Un,[n[7]||(n[7]=a("span",null,"高度模式",-1)),a("div",Bn,[a("button",{type:"button",class:T(["seg-btn",{active:x.value==="relative"}]),disabled:!v.value||u.value,onClick:n[0]||(n[0]=e=>x.value="relative")}," 相对地表 ",10,Zn),a("button",{type:"button",class:T(["seg-btn",{active:x.value==="absolute"}]),disabled:!v.value||u.value,onClick:n[1]||(n[1]=e=>x.value="absolute")}," 绝对海拔 ",10,qn)])]),a("label",Hn,[a("span",null,w(x.value==="relative"?"离地高度（m）":"绝对海拔 Z（m）"),1),X(a("input",{"onUpdate:modelValue":n[2]||(n[2]=e=>U.value=e),type:"number",min:x.value==="relative"?1:-500,max:"50000",step:"10",disabled:!v.value||u.value},null,8,jn),[[Y,U.value,void 0,{number:!0}]])]),a("label",Wn,[a("span",null,"俯仰角 tilt "+w(V.value)+"°（0=垂直俯视，90≈平视）",1),X(a("input",{"onUpdate:modelValue":n[3]||(n[3]=e=>V.value=e),type:"range",min:"0",max:"90",step:"1",disabled:!v.value||u.value},null,8,Xn),[[Y,V.value,void 0,{number:!0}]])]),a("label",Yn,[a("span",null,"速度（点/秒）"+w(F.value),1),X(a("input",{"onUpdate:modelValue":n[4]||(n[4]=e=>F.value=e),type:"range",min:"2",max:"20",step:"1",disabled:!v.value||u.value},null,8,Jn),[[Y,F.value,void 0,{number:!0}]])]),a("div",{class:T(["status-pill",{active:u.value}])},[n[8]||(n[8]=a("span",{class:"status-dot"},null,-1)),a("span",null,w(un.value),1)],2),j.value?(G(),Z("p",{key:1,class:T(["status",J.value])},w(j.value),3)):tn("",!0)]}),_:1},8,["source"])}}}),or=kn(rr,[["__scopeId","data-v-65fda944"]]);export{or as default};
