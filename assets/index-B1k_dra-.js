import{_ as gr,o as hr,m as yr,a as kr,g as h,p as u,w as k,u as w,F as X,r as l,b as $,d as f,e as a,n as N,q as xr,h as _r,t as O,s as rr,x as wr,y as Sr,i as G,z as Tr,c as nr,A as Pr,B as Ir,C as Br,D as Or,k as E}from"./index-DicjBakf.js";import{w as zr}from"./waitForMapView-tLU6yz8E.js";const Ar=`<!--\r
 * @Author: luobr\r
 * @Date: 2026-08-11\r
 * @Description: 场景书签 — 列表/图片排布、弹窗保存（视角+截图）、播放翻页\r
-->\r
<template>\r
  <WidgetShell title="场景书签" position="left-top" :max-width="440" :source="source">\r
    <p class="hint">\r
      保存当前视角与场景截图到本地，支持列表/图片排布、手动翻页与自动播放。数据存于浏览器\r
      localStorage，暂无后台接口。\r
    </p>\r
\r
    <div class="toolbar">\r
      <div class="layout-switch" role="group" aria-label="排布方式">\r
        <button\r
          type="button"\r
          class="layout-btn"\r
          :class="{ active: layout === 'list' }"\r
          title="列表排布"\r
          :disabled="!mapReady"\r
          @click="layout = 'list'"\r
        >\r
          列表\r
        </button>\r
        <button\r
          type="button"\r
          class="layout-btn"\r
          :class="{ active: layout === 'grid' }"\r
          title="图片排布"\r
          :disabled="!mapReady"\r
          @click="layout = 'grid'"\r
        >\r
          图片\r
        </button>\r
      </div>\r
      <button\r
        type="button"\r
        class="add-btn"\r
        title="新增书签"\r
        :disabled="!mapReady || capturing"\r
        @click="openAddDialog"\r
      >\r
        <el-icon :size="18"><Plus /></el-icon>\r
      </button>\r
    </div>\r
\r
    <div class="bookmark-board" :class="\`is-\${layout}\`">\r
      <div\r
        v-for="item in bookmarks"\r
        :key="item.id"\r
        class="bookmark-card"\r
        :class="{ active: activeId === item.id, 'is-preset': item.preset }"\r
      >\r
        <button\r
          type="button"\r
          class="bookmark-card__main"\r
          :disabled="!mapReady || flying"\r
          @click="flyTo(item)"\r
        >\r
          <div class="bookmark-card__body">\r
            <strong>{{ item.name }}</strong>\r
            <span>{{ formatMeta(item) }}</span>\r
          </div>\r
          <div class="bookmark-card__thumb">\r
            <img v-if="item.thumbnail" :src="item.thumbnail" alt="" />\r
            <div v-else class="bookmark-card__placeholder">{{ item.name.slice(0, 1) }}</div>\r
          </div>\r
        </button>\r
        <div class="bookmark-card__actions">\r
          <button\r
            type="button"\r
            class="bookmark-card__edit"\r
            title="编辑书签"\r
            :disabled="!mapReady || capturing"\r
            @click.stop="openEditDialog(item)"\r
          >\r
            <el-icon :size="14"><Edit /></el-icon>\r
          </button>\r
          <button\r
            type="button"\r
            class="bookmark-card__del"\r
            title="删除书签"\r
            :disabled="!mapReady"\r
            @click.stop="removeBookmark(item.id)"\r
          >\r
            <el-icon :size="14"><Delete /></el-icon>\r
          </button>\r
        </div>\r
      </div>\r
      <p v-if="!bookmarks.length" class="empty">暂无书签，点击右上角 + 添加</p>\r
    </div>\r
\r
    <div class="player">\r
      <button\r
        type="button"\r
        class="player-btn"\r
        title="上一条"\r
        :disabled="!canGoPrev || flying"\r
        @click="goPrev"\r
      >\r
        <el-icon :size="16"><ArrowLeft /></el-icon>\r
      </button>\r
      <button\r
        type="button"\r
        class="player-btn player-btn--main"\r
        :title="playing ? '暂停' : '播放'"\r
        :disabled="!mapReady || bookmarks.length < 2"\r
        @click="togglePlay"\r
      >\r
        <el-icon :size="18">\r
          <VideoPause v-if="playing" />\r
          <VideoPlay v-else />\r
        </el-icon>\r
      </button>\r
      <button\r
        type="button"\r
        class="player-btn"\r
        title="下一条"\r
        :disabled="!canGoNext || flying"\r
        @click="goNext"\r
      >\r
        <el-icon :size="16"><ArrowRight /></el-icon>\r
      </button>\r
    </div>\r
\r
    <p v-if="statusText" class="status" :class="statusType">{{ statusText }}</p>\r
  </WidgetShell>\r
\r
  <el-dialog\r
    v-model="dialogVisible"\r
    :title="editingId ? '编辑场景书签' : '保存场景书签'"\r
    width="420px"\r
    append-to-body\r
    :close-on-click-modal="false"\r
    class="bookmark-dialog"\r
    @closed="onDialogClosed"\r
  >\r
    <label class="dialog-field">\r
      <span>视角名称</span>\r
      <el-input\r
        v-model.trim="draftName"\r
        maxlength="32"\r
        clearable\r
        placeholder="例如：入口鸟瞰"\r
        @keyup.enter="confirmSave"\r
      />\r
    </label>\r
    <div class="dialog-preview">\r
      <img v-if="draftThumb" :src="draftThumb" alt="视角预览" />\r
      <div v-else class="dialog-preview__empty">\r
        {{ capturing ? '正在截取场景…' : '暂无预览' }}\r
      </div>\r
    </div>\r
    <button\r
      v-if="editingId"\r
      type="button"\r
      class="refresh-btn"\r
      :disabled="!mapReady || capturing"\r
      @click="refreshDraftFromView"\r
    >\r
      用当前视角与截图更新\r
    </button>\r
    <template #footer>\r
      <button type="button" class="theme-btn theme-btn--ghost" :disabled="capturing" @click="dialogVisible = false">\r
        取消\r
      </button>\r
      <button\r
        type="button"\r
        class="theme-btn theme-btn--primary"\r
        :disabled="!draftName || !draftCamera || capturing"\r
        @click="confirmSave"\r
      >\r
        {{ capturing ? '处理中…' : '保存' }}\r
      </button>\r
    </template>\r
  </el-dialog>\r
</template>\r
\r
<script setup>\r
import { ref, computed, onMounted, onBeforeUnmount, markRaw } from 'vue'\r
import {\r
  ArrowLeft,\r
  ArrowRight,\r
  Delete,\r
  Edit,\r
  Plus,\r
  VideoPause,\r
  VideoPlay,\r
} from '@element-plus/icons-vue'\r
import { waitForMapView } from '@/sdk/waitForMapView.js'\r
import source from './index.vue?raw'\r
\r
defineOptions({ name: 'cameraBookmark' })\r
\r
const STORAGE_KEY = 'arcvue-camera-bookmarks-v2'\r
const PLAY_INTERVAL_MS = 2500\r
const THUMB_WIDTH = 320\r
const THUMB_QUALITY = 0.72\r
\r
const PRESET_BOOKMARKS = [\r
  {\r
    id: 'preset-home',\r
    name: '默认机位',\r
    preset: true,\r
    thumbnail: '',\r
    camera: {\r
      position: { longitude: 113.257, latitude: 35.173, z: 931 },\r
      heading: 356.073,\r
      tilt: 51.614,\r
    },\r
  },\r
  {\r
    id: 'preset-overview',\r
    name: '高空鸟瞰',\r
    preset: true,\r
    thumbnail: '',\r
    camera: {\r
      position: { longitude: 113.257, latitude: 35.16, z: 4200 },\r
      heading: 20,\r
      tilt: 35,\r
    },\r
  },\r
  {\r
    id: 'preset-street',\r
    name: '街道近景',\r
    preset: true,\r
    thumbnail: '',\r
    camera: {\r
      position: { longitude: 113.255, latitude: 35.175, z: 280 },\r
      heading: 90,\r
      tilt: 68,\r
    },\r
  },\r
]\r
\r
let view = null\r
let playTimer = null\r
\r
const mapReady = ref(false)\r
const flying = ref(false)\r
const capturing = ref(false)\r
const playing = ref(false)\r
const layout = ref('list')\r
const activeId = ref('')\r
const customBookmarks = ref([])\r
const hiddenPresetIds = ref([])\r
const presetOverrides = ref({})\r
const statusText = ref('')\r
const statusType = ref('info')\r
\r
const dialogVisible = ref(false)\r
const editingId = ref('')\r
const draftName = ref('')\r
const draftCamera = ref(null)\r
const draftThumb = ref('')\r
\r
const bookmarks = computed(() => [\r
  ...PRESET_BOOKMARKS.filter((item) => !hiddenPresetIds.value.includes(item.id)).map((item) => {\r
    const override = presetOverrides.value[item.id]\r
    return override ? { ...item, ...override, preset: true, id: item.id } : item\r
  }),\r
  ...customBookmarks.value,\r
])\r
\r
const activeIndex = computed(() => {\r
  if (!bookmarks.value.length) return -1\r
  const idx = bookmarks.value.findIndex((item) => item.id === activeId.value)\r
  return idx >= 0 ? idx : 0\r
})\r
\r
const canGoPrev = computed(\r
  () => mapReady.value && bookmarks.value.length > 1 && activeIndex.value > 0\r
)\r
\r
const canGoNext = computed(\r
  () =>\r
    mapReady.value &&\r
    bookmarks.value.length > 1 &&\r
    activeIndex.value >= 0 &&\r
    activeIndex.value < bookmarks.value.length - 1\r
)\r
\r
function setStatus(text, type = 'info') {\r
  statusText.value = text\r
  statusType.value = type\r
}\r
\r
function formatNum(n, digits = 0) {\r
  const v = Number(n)\r
  return Number.isFinite(v) ? v.toFixed(digits) : '—'\r
}\r
\r
function formatMeta(item) {\r
  const p = item.camera?.position || {}\r
  return \`H\${formatNum(item.camera?.heading)}° T\${formatNum(item.camera?.tilt)}° Z\${formatNum(p.z)}m\`\r
}\r
\r
function normalizeCustomList(list) {\r
  return Array.isArray(list)\r
    ? list\r
        .filter((item) => item?.id && item?.name && item?.camera?.position)\r
        .map((item) => ({ ...item, thumbnail: item.thumbnail || '', preset: false }))\r
    : []\r
}\r
\r
function normalizeOverrides(map) {\r
  if (!map || typeof map !== 'object' || Array.isArray(map)) return {}\r
  const next = {}\r
  for (const [id, value] of Object.entries(map)) {\r
    if (!value || typeof value !== 'object') continue\r
    if (!value.name || !value.camera?.position) continue\r
    next[id] = {\r
      name: String(value.name).slice(0, 32),\r
      camera: value.camera,\r
      thumbnail: value.thumbnail || '',\r
    }\r
  }\r
  return next\r
}\r
\r
function loadCustom() {\r
  try {\r
    const raw = localStorage.getItem(STORAGE_KEY)\r
    if (!raw) {\r
      const legacy = localStorage.getItem('arcvue-camera-bookmarks')\r
      if (legacy) {\r
        customBookmarks.value = normalizeCustomList(JSON.parse(legacy))\r
        hiddenPresetIds.value = []\r
        presetOverrides.value = {}\r
        persistStore()\r
        return\r
      }\r
      customBookmarks.value = []\r
      hiddenPresetIds.value = []\r
      presetOverrides.value = {}\r
      return\r
    }\r
    const parsed = JSON.parse(raw)\r
    if (Array.isArray(parsed)) {\r
      customBookmarks.value = normalizeCustomList(parsed)\r
      hiddenPresetIds.value = []\r
      presetOverrides.value = {}\r
      persistStore()\r
      return\r
    }\r
    customBookmarks.value = normalizeCustomList(parsed?.custom)\r
    hiddenPresetIds.value = Array.isArray(parsed?.hiddenPresetIds)\r
      ? parsed.hiddenPresetIds.filter((id) => typeof id === 'string')\r
      : []\r
    presetOverrides.value = normalizeOverrides(parsed?.presetOverrides)\r
  } catch {\r
    customBookmarks.value = []\r
    hiddenPresetIds.value = []\r
    presetOverrides.value = {}\r
  }\r
}\r
\r
function persistStore() {\r
  try {\r
    localStorage.setItem(\r
      STORAGE_KEY,\r
      JSON.stringify({\r
        custom: customBookmarks.value,\r
        hiddenPresetIds: hiddenPresetIds.value,\r
        presetOverrides: presetOverrides.value,\r
      })\r
    )\r
  } catch (err) {\r
    console.error('[cameraBookmark] persist', err)\r
    setStatus('本地存储失败（截图可能过大，请减少书签数量）', 'error')\r
  }\r
}\r
\r
function snapshotCamera() {\r
  const cam = view?.camera\r
  if (!cam?.position) return null\r
  return {\r
    position: {\r
      longitude: cam.position.longitude,\r
      latitude: cam.position.latitude,\r
      z: cam.position.z,\r
    },\r
    heading: cam.heading,\r
    tilt: cam.tilt,\r
  }\r
}\r
\r
async function captureThumb() {\r
  if (!view?.takeScreenshot) return ''\r
  const shot = await view.takeScreenshot({\r
    width: THUMB_WIDTH,\r
    format: 'jpg',\r
    quality: THUMB_QUALITY,\r
  })\r
  return shot?.dataUrl || ''\r
}\r
\r
function stopPlayTimer() {\r
  if (playTimer) {\r
    clearTimeout(playTimer)\r
    playTimer = null\r
  }\r
}\r
\r
function stopPlay() {\r
  playing.value = false\r
  stopPlayTimer()\r
}\r
\r
function currentIndex() {\r
  return activeIndex.value\r
}\r
\r
async function flyTo(item, { fromPlay = false } = {}) {\r
  if (!view || !item?.camera) return\r
  if (!fromPlay) stopPlay()\r
  flying.value = true\r
  activeId.value = item.id\r
  setStatus(\`正在飞往「\${item.name}」…\`)\r
  try {\r
    await view\r
      .goTo(\r
        {\r
          position: [\r
            item.camera.position.longitude,\r
            item.camera.position.latitude,\r
            item.camera.position.z,\r
          ],\r
          heading: item.camera.heading,\r
          tilt: item.camera.tilt,\r
        },\r
        { duration: 1100 }\r
      )\r
      .catch((err) => {\r
        if (err?.name !== 'AbortError') throw err\r
      })\r
    setStatus(\`已到达「\${item.name}」\`, 'ok')\r
  } catch (err) {\r
    console.error('[cameraBookmark] goTo', err)\r
    setStatus(\`飞行失败：\${err?.message || err}\`, 'error')\r
    stopPlay()\r
  } finally {\r
    flying.value = false\r
  }\r
}\r
\r
async function goByOffset(offset, { wrap = false } = {}) {\r
  const list = bookmarks.value\r
  if (!list.length) return\r
  const idx = currentIndex()\r
  let next = idx + offset\r
  if (wrap) {\r
    next = (next + list.length) % list.length\r
  } else if (next < 0 || next >= list.length) {\r
    return\r
  }\r
  await flyTo(list[next], { fromPlay: playing.value })\r
}\r
\r
function goPrev() {\r
  goByOffset(-1, { wrap: false })\r
}\r
\r
function goNext() {\r
  goByOffset(1, { wrap: false })\r
}\r
\r
function scheduleNextPlay() {\r
  stopPlayTimer()\r
  if (!playing.value) return\r
  playTimer = setTimeout(async () => {\r
    if (!playing.value) return\r
    await goByOffset(1, { wrap: true })\r
    if (playing.value) scheduleNextPlay()\r
  }, PLAY_INTERVAL_MS)\r
}\r
\r
async function togglePlay() {\r
  if (playing.value) {\r
    stopPlay()\r
    setStatus('已暂停播放')\r
    return\r
  }\r
  if (bookmarks.value.length < 2) {\r
    setStatus('至少需要 2 个书签才能播放', 'error')\r
    return\r
  }\r
  playing.value = true\r
  setStatus('开始自动播放书签…', 'ok')\r
  if (!activeId.value) {\r
    await flyTo(bookmarks.value[0], { fromPlay: true })\r
  }\r
  scheduleNextPlay()\r
}\r
\r
async function openAddDialog() {\r
  if (!view) return\r
  stopPlay()\r
  editingId.value = ''\r
  draftName.value = \`书签 \${customBookmarks.value.length + 1}\`\r
  draftCamera.value = snapshotCamera()\r
  draftThumb.value = ''\r
  dialogVisible.value = true\r
  capturing.value = true\r
  try {\r
    draftThumb.value = await captureThumb()\r
  } catch (err) {\r
    console.error('[cameraBookmark] thumb', err)\r
    setStatus('截图预览失败，仍可保存视角', 'error')\r
  } finally {\r
    capturing.value = false\r
  }\r
}\r
\r
function openEditDialog(item) {\r
  if (!item) return\r
  stopPlay()\r
  editingId.value = item.id\r
  draftName.value = item.name || ''\r
  draftCamera.value = item.camera ? { ...item.camera, position: { ...item.camera.position } } : null\r
  draftThumb.value = item.thumbnail || ''\r
  dialogVisible.value = true\r
}\r
\r
async function refreshDraftFromView() {\r
  if (!view) return\r
  capturing.value = true\r
  try {\r
    const camera = snapshotCamera()\r
    if (!camera) {\r
      setStatus('无法读取当前相机', 'error')\r
      return\r
    }\r
    draftCamera.value = camera\r
    draftThumb.value = await captureThumb()\r
    setStatus('已用当前视角更新预览', 'ok')\r
  } catch (err) {\r
    console.error('[cameraBookmark] refresh', err)\r
    setStatus('刷新预览失败', 'error')\r
  } finally {\r
    capturing.value = false\r
  }\r
}\r
\r
function onDialogClosed() {\r
  editingId.value = ''\r
  draftName.value = ''\r
  draftCamera.value = null\r
  draftThumb.value = ''\r
  capturing.value = false\r
}\r
\r
async function confirmSave() {\r
  const name = draftName.value.trim()\r
  if (!name) {\r
    setStatus('请填写视角名称', 'error')\r
    return\r
  }\r
  let camera = draftCamera.value || snapshotCamera()\r
  if (!camera) {\r
    setStatus('无法读取当前相机', 'error')\r
    return\r
  }\r
  capturing.value = true\r
  try {\r
    let thumbnail = draftThumb.value\r
    if (!thumbnail) {\r
      thumbnail = await captureThumb()\r
    }\r
    const id = editingId.value\r
    if (id) {\r
      const isPreset = PRESET_BOOKMARKS.some((item) => item.id === id)\r
      if (isPreset) {\r
        presetOverrides.value = {\r
          ...presetOverrides.value,\r
          [id]: { name, camera, thumbnail: thumbnail || '' },\r
        }\r
      } else {\r
        customBookmarks.value = customBookmarks.value.map((item) =>\r
          item.id === id\r
            ? { ...item, name, camera, thumbnail: thumbnail || '', updatedAt: Date.now() }\r
            : item\r
        )\r
      }\r
      persistStore()\r
      dialogVisible.value = false\r
      activeId.value = id\r
      setStatus(\`已更新书签「\${name}」\`, 'ok')\r
      return\r
    }\r
    const item = {\r
      id: \`custom-\${Date.now()}\`,\r
      name,\r
      preset: false,\r
      thumbnail: thumbnail || '',\r
      camera,\r
      createdAt: Date.now(),\r
    }\r
    customBookmarks.value = [...customBookmarks.value, item]\r
    persistStore()\r
    dialogVisible.value = false\r
    activeId.value = item.id\r
    setStatus(\`已保存书签「\${name}」\`, 'ok')\r
  } catch (err) {\r
    console.error('[cameraBookmark] save', err)\r
    setStatus(\`保存失败：\${err?.message || err}\`, 'error')\r
  } finally {\r
    capturing.value = false\r
  }\r
}\r
\r
function removeBookmark(id) {\r
  stopPlay()\r
  const isPreset = PRESET_BOOKMARKS.some((item) => item.id === id)\r
  if (isPreset) {\r
    if (!hiddenPresetIds.value.includes(id)) {\r
      hiddenPresetIds.value = [...hiddenPresetIds.value, id]\r
    }\r
    if (presetOverrides.value[id]) {\r
      const next = { ...presetOverrides.value }\r
      delete next[id]\r
      presetOverrides.value = next\r
    }\r
  } else {\r
    customBookmarks.value = customBookmarks.value.filter((item) => item.id !== id)\r
  }\r
  persistStore()\r
  if (activeId.value === id) activeId.value = ''\r
  setStatus('已删除书签')\r
}\r
\r
onMounted(async () => {\r
  try {\r
    const ready = await waitForMapView()\r
    view = markRaw(ready.view)\r
    mapReady.value = true\r
    loadCustom()\r
    setStatus('地图就绪。可切换排布、新增书签或播放漫游')\r
  } catch (err) {\r
    console.error('[cameraBookmark]', err)\r
    setStatus(err?.message || '地图未就绪', 'error')\r
  }\r
})\r
\r
onBeforeUnmount(() => {\r
  stopPlay()\r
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
.toolbar {\r
  display: flex;\r
  align-items: center;\r
  justify-content: space-between;\r
  gap: 10px;\r
  margin-bottom: 10px;\r
}\r
\r
.layout-switch {\r
  display: inline-flex;\r
  padding: 3px;\r
  border-radius: 999px;\r
  border: 1px solid var(--border-color, #d0d7de);\r
  background: color-mix(in srgb, var(--bg-panel, #fff) 88%, transparent);\r
}\r
\r
.layout-btn {\r
  min-width: 52px;\r
  height: 28px;\r
  padding: 0 12px;\r
  border: none;\r
  border-radius: 999px;\r
  background: transparent;\r
  color: var(--color-text-secondary, #656d76);\r
  font-size: 12px;\r
  font-weight: 600;\r
  cursor: pointer;\r
\r
  &.active {\r
    color: #fff;\r
    background: var(--color-accent-strong, #409eff);\r
  }\r
\r
  &:disabled {\r
    opacity: 0.45;\r
    cursor: not-allowed;\r
  }\r
}\r
\r
.add-btn {\r
  display: inline-flex;\r
  align-items: center;\r
  justify-content: center;\r
  width: 34px;\r
  height: 34px;\r
  border-radius: 10px;\r
  border: 1px solid var(--border-color, #d0d7de);\r
  background: var(--color-accent-strong, #409eff);\r
  color: #fff;\r
  cursor: pointer;\r
\r
  &:disabled {\r
    opacity: 0.45;\r
    cursor: not-allowed;\r
  }\r
}\r
\r
.bookmark-board {\r
  display: flex;\r
  flex-direction: column;\r
  gap: 6px;\r
  max-height: min(28vh, 200px);\r
  overflow: auto;\r
  margin-bottom: 10px;\r
  text-align: left;\r
\r
  &.is-grid {\r
    display: grid;\r
    grid-template-columns: repeat(2, minmax(0, 1fr));\r
    gap: 8px;\r
    max-height: min(32vh, 240px);\r
  }\r
}\r
\r
.bookmark-card {\r
  display: flex;\r
  align-items: stretch;\r
  gap: 0;\r
  padding: 0;\r
  border: 1px solid var(--border-color, #d0d7de);\r
  border-radius: 10px;\r
  background: color-mix(in srgb, var(--bg-panel, #fff) 92%, transparent);\r
  overflow: hidden;\r
  color: inherit;\r
\r
  &.active {\r
    border-color: var(--color-accent-strong, #409eff);\r
    box-shadow: 0 0 0 1px color-mix(in srgb, var(--color-accent) 40%, transparent);\r
  }\r
\r
  .is-grid & {\r
    flex-direction: column;\r
  }\r
}\r
\r
.bookmark-card__main {\r
  flex: 1;\r
  display: flex;\r
  align-items: center;\r
  gap: 8px;\r
  min-width: 0;\r
  padding: 4px 8px 4px 10px;\r
  border: none;\r
  background: transparent;\r
  cursor: pointer;\r
  text-align: left;\r
  color: inherit;\r
\r
  &:disabled {\r
    opacity: 0.55;\r
    cursor: not-allowed;\r
  }\r
\r
  .is-grid & {\r
    flex-direction: column;\r
    align-items: stretch;\r
    gap: 0;\r
    padding: 0;\r
  }\r
}\r
\r
.bookmark-card__thumb {\r
  flex: 0 0 56px;\r
  width: 56px;\r
  height: 40px;\r
  border-radius: 6px;\r
  overflow: hidden;\r
  background: #1f2937;\r
\r
  .is-grid & {\r
    order: -1;\r
    flex: none;\r
    width: 100%;\r
    height: auto;\r
    border-radius: 0;\r
    aspect-ratio: 16 / 10;\r
  }\r
\r
  img {\r
    width: 100%;\r
    height: 100%;\r
    object-fit: cover;\r
    display: block;\r
  }\r
}\r
\r
.bookmark-card__placeholder {\r
  display: flex;\r
  align-items: center;\r
  justify-content: center;\r
  width: 100%;\r
  height: 100%;\r
  font-size: 14px;\r
  font-weight: 700;\r
  color: rgba(255, 255, 255, 0.85);\r
  background: linear-gradient(135deg, #64748b, #334155);\r
\r
  .is-grid & {\r
    font-size: 20px;\r
  }\r
}\r
\r
.bookmark-card__actions {\r
  display: flex;\r
  flex-direction: column;\r
  flex: 0 0 30px;\r
  width: 30px;\r
  border-left: 1px solid var(--border-color, #d0d7de);\r
\r
  .is-grid & {\r
    flex-direction: row;\r
    flex: none;\r
    width: auto;\r
    border-left: none;\r
    border-top: 1px solid var(--border-color, #d0d7de);\r
  }\r
}\r
\r
.bookmark-card__edit,\r
.bookmark-card__del {\r
  display: inline-flex;\r
  align-items: center;\r
  justify-content: center;\r
  flex: 1;\r
  width: 100%;\r
  min-height: 24px;\r
  border: none;\r
  background: transparent;\r
  cursor: pointer;\r
\r
  &:disabled {\r
    opacity: 0.4;\r
    cursor: not-allowed;\r
  }\r
\r
  .is-grid & {\r
    flex: 1;\r
    height: 32px;\r
  }\r
}\r
\r
.bookmark-card__edit {\r
  color: var(--color-accent-strong, #409eff);\r
  border-bottom: 1px solid var(--border-color, #d0d7de);\r
\r
  &:hover:not(:disabled) {\r
    background: color-mix(in srgb, var(--color-accent-strong, #409eff) 12%, transparent);\r
  }\r
\r
  .is-grid & {\r
    border-bottom: none;\r
    border-right: 1px solid var(--border-color, #d0d7de);\r
  }\r
}\r
\r
.bookmark-card__del {\r
  color: #cf222e;\r
\r
  &:hover:not(:disabled) {\r
    background: color-mix(in srgb, #cf222e 12%, transparent);\r
  }\r
}\r
\r
.bookmark-card__body {\r
  flex: 1;\r
  display: flex;\r
  flex-direction: column;\r
  justify-content: center;\r
  gap: 2px;\r
  min-width: 0;\r
\r
  strong {\r
    font-size: 12px;\r
    color: var(--color-text, #303133);\r
    overflow: hidden;\r
    text-overflow: ellipsis;\r
    white-space: nowrap;\r
  }\r
\r
  span {\r
    font-size: 10px;\r
    color: var(--color-text-secondary, #656d76);\r
    overflow: hidden;\r
    text-overflow: ellipsis;\r
    white-space: nowrap;\r
  }\r
\r
  .is-grid & {\r
    padding: 8px;\r
  }\r
}\r
\r
.empty {\r
  grid-column: 1 / -1;\r
  margin: 0;\r
  padding: 28px 8px;\r
  font-size: 12px;\r
  color: var(--color-text-secondary, #656d76);\r
  text-align: center;\r
}\r
\r
.player {\r
  display: flex;\r
  align-items: center;\r
  justify-content: center;\r
  gap: 10px;\r
  margin-bottom: 10px;\r
}\r
\r
.player-btn {\r
  display: inline-flex;\r
  align-items: center;\r
  justify-content: center;\r
  width: 36px;\r
  height: 34px;\r
  padding: 0;\r
  border-radius: 999px;\r
  border: 1px solid var(--border-color, #d0d7de);\r
  background: transparent;\r
  color: var(--color-text, #303133);\r
  cursor: pointer;\r
\r
  &:disabled {\r
    opacity: 0.4;\r
    cursor: not-allowed;\r
  }\r
}\r
\r
.player-btn--main {\r
  width: 44px;\r
  color: #fff;\r
  background: var(--color-accent-strong, #409eff);\r
  border-color: var(--color-accent-strong, #409eff);\r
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
.dialog-field {\r
  display: flex;\r
  flex-direction: column;\r
  gap: 8px;\r
  margin-bottom: 12px;\r
  font-size: 12px;\r
  font-weight: 600;\r
  color: var(--color-text-secondary, #656d76);\r
}\r
\r
.dialog-preview {\r
  overflow: hidden;\r
  border-radius: 10px;\r
  border: 1px solid var(--border-color, #d0d7de);\r
  background: #111827;\r
  aspect-ratio: 16 / 10;\r
\r
  img {\r
    width: 100%;\r
    height: 100%;\r
    object-fit: cover;\r
    display: block;\r
  }\r
}\r
\r
.dialog-preview__empty {\r
  display: flex;\r
  align-items: center;\r
  justify-content: center;\r
  height: 100%;\r
  min-height: 140px;\r
  color: rgba(255, 255, 255, 0.7);\r
  font-size: 13px;\r
}\r
\r
.refresh-btn {\r
  width: 100%;\r
  height: 32px;\r
  margin-top: 10px;\r
  border-radius: 8px;\r
  border: 1px dashed var(--border-color, #d0d7de);\r
  background: transparent;\r
  color: var(--color-text-secondary, #656d76);\r
  font-size: 12px;\r
  cursor: pointer;\r
\r
  &:hover:not(:disabled) {\r
    color: var(--color-accent-strong, #409eff);\r
    border-color: var(--color-accent-strong, #409eff);\r
  }\r
\r
  &:disabled {\r
    opacity: 0.45;\r
    cursor: not-allowed;\r
  }\r
}\r
\r
.theme-btn {\r
  min-width: 88px;\r
  height: 34px;\r
  margin-left: 8px;\r
  padding: 0 16px;\r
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
\r
<style lang="scss">\r
.bookmark-dialog {\r
  z-index: 5100 !important;\r
}\r
\r
.bookmark-dialog .el-dialog__footer {\r
  display: flex;\r
  justify-content: flex-end;\r
}\r
</style>\r
`,Cr={class:"toolbar"},Nr={class:"layout-switch",role:"group","aria-label":"排布方式"},Rr=["disabled"],Vr=["disabled"],$r=["disabled"],Er=["disabled","onClick"],Dr={class:"bookmark-card__body"},Mr={class:"bookmark-card__thumb"},jr=["src"],Lr={key:1,class:"bookmark-card__placeholder"},Kr={class:"bookmark-card__actions"},Ur=["disabled","onClick"],Fr=["disabled","onClick"],Hr={key:0,class:"empty"},Gr={class:"player"},Yr=["disabled"],Wr=["title","disabled"],Jr=["disabled"],qr={class:"dialog-field"},Qr={class:"dialog-preview"},Zr=["src"],Xr={key:1,class:"dialog-preview__empty"},rn=["disabled"],nn=["disabled"],en=["disabled"],er="arcvue-camera-bookmarks-v2",tn=2500,an=320,on=.72,ln=Object.assign({name:"cameraBookmark"},{__name:"index",setup(sn){const D=[{id:"preset-home",name:"默认机位",preset:!0,thumbnail:"",camera:{position:{longitude:113.257,latitude:35.173,z:931},heading:356.073,tilt:51.614}},{id:"preset-overview",name:"高空鸟瞰",preset:!0,thumbnail:"",camera:{position:{longitude:113.257,latitude:35.16,z:4200},heading:20,tilt:35}},{id:"preset-street",name:"街道近景",preset:!0,thumbnail:"",camera:{position:{longitude:113.255,latitude:35.175,z:280},heading:90,tilt:68}}];let c=null,R=null;const v=l(!1),z=l(!1),s=l(!1),y=l(!1),A=l("list"),x=l(""),d=l([]),g=l([]),p=l({}),M=l(""),Y=l("info"),S=l(!1),I=l(""),T=l(""),B=l(null),_=l(""),b=E(()=>[...D.filter(r=>!g.value.includes(r.id)).map(r=>{const n=p.value[r.id];return n?{...r,...n,preset:!0,id:r.id}:r}),...d.value]),V=E(()=>{if(!b.value.length)return-1;const r=b.value.findIndex(n=>n.id===x.value);return r>=0?r:0}),tr=E(()=>v.value&&b.value.length>1&&V.value>0),ar=E(()=>v.value&&b.value.length>1&&V.value>=0&&V.value<b.value.length-1);function i(r,n="info"){M.value=r,Y.value=n}function j(r,n=0){const e=Number(r);return Number.isFinite(e)?e.toFixed(n):"—"}function or(r){var e,m,o;const n=((e=r.camera)==null?void 0:e.position)||{};return`H${j((m=r.camera)==null?void 0:m.heading)}° T${j((o=r.camera)==null?void 0:o.tilt)}° Z${j(n.z)}m`}function L(r){return Array.isArray(r)?r.filter(n=>{var e;return(n==null?void 0:n.id)&&(n==null?void 0:n.name)&&((e=n==null?void 0:n.camera)==null?void 0:e.position)}).map(n=>({...n,thumbnail:n.thumbnail||"",preset:!1})):[]}function ir(r){var e;if(!r||typeof r!="object"||Array.isArray(r))return{};const n={};for(const[m,o]of Object.entries(r))!o||typeof o!="object"||!o.name||!((e=o.camera)!=null&&e.position)||(n[m]={name:String(o.name).slice(0,32),camera:o.camera,thumbnail:o.thumbnail||""});return n}function lr(){try{const r=localStorage.getItem(er);if(!r){const e=localStorage.getItem("arcvue-camera-bookmarks");if(e){d.value=L(JSON.parse(e)),g.value=[],p.value={},C();return}d.value=[],g.value=[],p.value={};return}const n=JSON.parse(r);if(Array.isArray(n)){d.value=L(n),g.value=[],p.value={},C();return}d.value=L(n==null?void 0:n.custom),g.value=Array.isArray(n==null?void 0:n.hiddenPresetIds)?n.hiddenPresetIds.filter(e=>typeof e=="string"):[],p.value=ir(n==null?void 0:n.presetOverrides)}catch{d.value=[],g.value=[],p.value={}}}function C(){try{localStorage.setItem(er,JSON.stringify({custom:d.value,hiddenPresetIds:g.value,presetOverrides:p.value}))}catch(r){console.error("[cameraBookmark] persist",r),i("本地存储失败（截图可能过大，请减少书签数量）","error")}}function K(){const r=c==null?void 0:c.camera;return r!=null&&r.position?{position:{longitude:r.position.longitude,latitude:r.position.latitude,z:r.position.z},heading:r.heading,tilt:r.tilt}:null}async function U(){if(!(c!=null&&c.takeScreenshot))return"";const r=await c.takeScreenshot({width:an,format:"jpg",quality:on});return(r==null?void 0:r.dataUrl)||""}function W(){R&&(clearTimeout(R),R=null)}function P(){y.value=!1,W()}function sr(){return V.value}async function F(r,{fromPlay:n=!1}={}){if(!(!c||!(r!=null&&r.camera))){n||P(),z.value=!0,x.value=r.id,i(`正在飞往「${r.name}」…`);try{await c.goTo({position:[r.camera.position.longitude,r.camera.position.latitude,r.camera.position.z],heading:r.camera.heading,tilt:r.camera.tilt},{duration:1100}).catch(e=>{if((e==null?void 0:e.name)!=="AbortError")throw e}),i(`已到达「${r.name}」`,"ok")}catch(e){console.error("[cameraBookmark] goTo",e),i(`飞行失败：${(e==null?void 0:e.message)||e}`,"error"),P()}finally{z.value=!1}}}async function H(r,{wrap:n=!1}={}){const e=b.value;if(!e.length)return;let o=sr()+r;if(n)o=(o+e.length)%e.length;else if(o<0||o>=e.length)return;await F(e[o],{fromPlay:y.value})}function dr(){H(-1,{wrap:!1})}function ur(){H(1,{wrap:!1})}function J(){W(),y.value&&(R=setTimeout(async()=>{y.value&&(await H(1,{wrap:!0}),y.value&&J())},tn))}async function cr(){if(y.value){P(),i("已暂停播放");return}if(b.value.length<2){i("至少需要 2 个书签才能播放","error");return}y.value=!0,i("开始自动播放书签…","ok"),x.value||await F(b.value[0],{fromPlay:!0}),J()}async function mr(){if(c){P(),I.value="",T.value=`书签 ${d.value.length+1}`,B.value=K(),_.value="",S.value=!0,s.value=!0;try{_.value=await U()}catch(r){console.error("[cameraBookmark] thumb",r),i("截图预览失败，仍可保存视角","error")}finally{s.value=!1}}}function pr(r){r&&(P(),I.value=r.id,T.value=r.name||"",B.value=r.camera?{...r.camera,position:{...r.camera.position}}:null,_.value=r.thumbnail||"",S.value=!0)}async function fr(){if(c){s.value=!0;try{const r=K();if(!r){i("无法读取当前相机","error");return}B.value=r,_.value=await U(),i("已用当前视角更新预览","ok")}catch(r){console.error("[cameraBookmark] refresh",r),i("刷新预览失败","error")}finally{s.value=!1}}}function vr(){I.value="",T.value="",B.value=null,_.value="",s.value=!1}async function q(){const r=T.value.trim();if(!r){i("请填写视角名称","error");return}let n=B.value||K();if(!n){i("无法读取当前相机","error");return}s.value=!0;try{let e=_.value;e||(e=await U());const m=I.value;if(m){D.some(t=>t.id===m)?p.value={...p.value,[m]:{name:r,camera:n,thumbnail:e||""}}:d.value=d.value.map(t=>t.id===m?{...t,name:r,camera:n,thumbnail:e||"",updatedAt:Date.now()}:t),C(),S.value=!1,x.value=m,i(`已更新书签「${r}」`,"ok");return}const o={id:`custom-${Date.now()}`,name:r,preset:!1,thumbnail:e||"",camera:n,createdAt:Date.now()};d.value=[...d.value,o],C(),S.value=!1,x.value=o.id,i(`已保存书签「${r}」`,"ok")}catch(e){console.error("[cameraBookmark] save",e),i(`保存失败：${(e==null?void 0:e.message)||e}`,"error")}finally{s.value=!1}}function br(r){if(P(),D.some(e=>e.id===r)){if(g.value.includes(r)||(g.value=[...g.value,r]),p.value[r]){const e={...p.value};delete e[r],p.value=e}}else d.value=d.value.filter(e=>e.id!==r);C(),x.value===r&&(x.value=""),i("已删除书签")}return hr(async()=>{try{const r=await zr();c=yr(r.view),v.value=!0,lr(),i("地图就绪。可切换排布、新增书签或播放漫游")}catch(r){console.error("[cameraBookmark]",r),i((r==null?void 0:r.message)||"地图未就绪","error")}}),kr(()=>{P(),c=null}),(r,n)=>{const e=$("el-icon"),m=$("WidgetShell"),o=$("el-input"),Q=$("el-dialog");return f(),h(X,null,[u(m,{title:"场景书签",position:"left-top","max-width":440,source:w(Ar)},{default:k(()=>[n[5]||(n[5]=a("p",{class:"hint"}," 保存当前视角与场景截图到本地，支持列表/图片排布、手动翻页与自动播放。数据存于浏览器 localStorage，暂无后台接口。 ",-1)),a("div",Cr,[a("div",Nr,[a("button",{type:"button",class:N(["layout-btn",{active:A.value==="list"}]),title:"列表排布",disabled:!v.value,onClick:n[0]||(n[0]=t=>A.value="list")}," 列表 ",10,Rr),a("button",{type:"button",class:N(["layout-btn",{active:A.value==="grid"}]),title:"图片排布",disabled:!v.value,onClick:n[1]||(n[1]=t=>A.value="grid")}," 图片 ",10,Vr)]),a("button",{type:"button",class:"add-btn",title:"新增书签",disabled:!v.value||s.value,onClick:mr},[u(e,{size:18},{default:k(()=>[u(w(xr))]),_:1})],8,$r)]),a("div",{class:N(["bookmark-board",`is-${A.value}`])},[(f(!0),h(X,null,_r(b.value,t=>(f(),h("div",{key:t.id,class:N(["bookmark-card",{active:x.value===t.id,"is-preset":t.preset}])},[a("button",{type:"button",class:"bookmark-card__main",disabled:!v.value||z.value,onClick:Z=>F(t)},[a("div",Dr,[a("strong",null,O(t.name),1),a("span",null,O(or(t)),1)]),a("div",Mr,[t.thumbnail?(f(),h("img",{key:0,src:t.thumbnail,alt:""},null,8,jr)):(f(),h("div",Lr,O(t.name.slice(0,1)),1))])],8,Er),a("div",Kr,[a("button",{type:"button",class:"bookmark-card__edit",title:"编辑书签",disabled:!v.value||s.value,onClick:rr(Z=>pr(t),["stop"])},[u(e,{size:14},{default:k(()=>[u(w(wr))]),_:1})],8,Ur),a("button",{type:"button",class:"bookmark-card__del",title:"删除书签",disabled:!v.value,onClick:rr(Z=>br(t.id),["stop"])},[u(e,{size:14},{default:k(()=>[u(w(Sr))]),_:1})],8,Fr)])],2))),128)),b.value.length?G("",!0):(f(),h("p",Hr,"暂无书签，点击右上角 + 添加"))],2),a("div",Gr,[a("button",{type:"button",class:"player-btn",title:"上一条",disabled:!tr.value||z.value,onClick:dr},[u(e,{size:16},{default:k(()=>[u(w(Tr))]),_:1})],8,Yr),a("button",{type:"button",class:"player-btn player-btn--main",title:y.value?"暂停":"播放",disabled:!v.value||b.value.length<2,onClick:cr},[u(e,{size:18},{default:k(()=>[y.value?(f(),nr(w(Pr),{key:0})):(f(),nr(w(Ir),{key:1}))]),_:1})],8,Wr),a("button",{type:"button",class:"player-btn",title:"下一条",disabled:!ar.value||z.value,onClick:ur},[u(e,{size:16},{default:k(()=>[u(w(Br))]),_:1})],8,Jr)]),M.value?(f(),h("p",{key:0,class:N(["status",Y.value])},O(M.value),3)):G("",!0)]),_:1},8,["source"]),u(Q,{modelValue:S.value,"onUpdate:modelValue":n[4]||(n[4]=t=>S.value=t),title:I.value?"编辑场景书签":"保存场景书签",width:"420px","append-to-body":"","close-on-click-modal":!1,class:"bookmark-dialog",onClosed:vr},{footer:k(()=>[a("button",{type:"button",class:"theme-btn theme-btn--ghost",disabled:s.value,onClick:n[3]||(n[3]=t=>S.value=!1)}," 取消 ",8,nn),a("button",{type:"button",class:"theme-btn theme-btn--primary",disabled:!T.value||!B.value||s.value,onClick:q},O(s.value?"处理中…":"保存"),9,en)]),default:k(()=>[a("label",qr,[n[6]||(n[6]=a("span",null,"视角名称",-1)),u(o,{modelValue:T.value,"onUpdate:modelValue":n[2]||(n[2]=t=>T.value=t),modelModifiers:{trim:!0},maxlength:"32",clearable:"",placeholder:"例如：入口鸟瞰",onKeyup:Or(q,["enter"])},null,8,["modelValue"])]),a("div",Qr,[_.value?(f(),h("img",{key:0,src:_.value,alt:"视角预览"},null,8,Zr)):(f(),h("div",Xr,O(s.value?"正在截取场景…":"暂无预览"),1))]),I.value?(f(),h("button",{key:0,type:"button",class:"refresh-btn",disabled:!v.value||s.value,onClick:fr}," 用当前视角与截图更新 ",8,rn)):G("",!0)]),_:1},8,["modelValue","title"])],64)}}}),cn=gr(ln,[["__scopeId","data-v-8a59070b"]]);export{cn as default};
