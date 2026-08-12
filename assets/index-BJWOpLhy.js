import{_ as bn,o as hn,m as mn,a as gn,g as B,p as vn,w as J,u as yn,c as wn,s as kn,e as o,t as C,i as O,T as Mn,F as Sn,r as g,b as Pn,E as H,d as N,f as Q,j as v,v as D,n as V,K as _,G as Tn}from"./index-BkBnj0TF.js";import{w as An}from"./waitForMapView-tLU6yz8E.js";const _n=`<!--\r
 * @Author: luobr\r
 * @Date: 2026-08-12\r
 * @Description: 打印出图 — takeScreenshot + 可配置版式（指北针/比例尺等）+ 放大预览\r
-->\r
<template>\r
  <WidgetShell title="打印出图" position="left-top" :max-width="440" :source="source">\r
    <p class="hint">\r
      SceneView 不支持官方 <code>Print</code>。截取场景后按勾选项合成图名、指北针、比例尺等；预览可点击放大。\r
    </p>\r
\r
    <label class="field">\r
      <span>图名</span>\r
      <input v-model.trim="titleText" type="text" maxlength="40" :disabled="busy" />\r
    </label>\r
\r
    <label class="field">\r
      <span>副标题 / 备注</span>\r
      <input\r
        v-model.trim="subtitleText"\r
        type="text"\r
        maxlength="48"\r
        placeholder="可选"\r
        :disabled="busy"\r
      />\r
    </label>\r
\r
    <label class="field">\r
      <span>作者</span>\r
      <input v-model.trim="authorText" type="text" maxlength="24" :disabled="busy" />\r
    </label>\r
\r
    <div class="field">\r
      <span>纸张方向</span>\r
      <div class="seg" role="group" aria-label="纸张方向">\r
        <button\r
          type="button"\r
          class="seg-btn"\r
          :class="{ active: orientation === 'landscape' }"\r
          :disabled="busy"\r
          @click="orientation = 'landscape'"\r
        >\r
          A4 横向\r
        </button>\r
        <button\r
          type="button"\r
          class="seg-btn"\r
          :class="{ active: orientation === 'portrait' }"\r
          :disabled="busy"\r
          @click="orientation = 'portrait'"\r
        >\r
          A4 纵向\r
        </button>\r
      </div>\r
    </div>\r
\r
    <label class="field">\r
      <span>输出宽度：{{ outputWidth }} px</span>\r
      <input\r
        v-model.number="outputWidth"\r
        type="range"\r
        min="960"\r
        max="2400"\r
        step="80"\r
        :disabled="busy"\r
      />\r
    </label>\r
\r
    <div class="field">\r
      <span>版式要素（勾选后导出到图上）</span>\r
      <div class="checks">\r
        <label class="check">\r
          <input v-model="opts.titleBar" type="checkbox" :disabled="busy" />\r
          <span>图名栏</span>\r
        </label>\r
        <label class="check">\r
          <input v-model="opts.footer" type="checkbox" :disabled="busy" />\r
          <span>页脚（作者/日期）</span>\r
        </label>\r
        <label class="check">\r
          <input v-model="opts.northArrow" type="checkbox" :disabled="busy" />\r
          <span>指北针</span>\r
        </label>\r
        <label class="check">\r
          <input v-model="opts.scaleBar" type="checkbox" :disabled="busy" />\r
          <span>比例尺</span>\r
        </label>\r
        <label class="check">\r
          <input v-model="opts.centerCoord" type="checkbox" :disabled="busy" />\r
          <span>中心坐标</span>\r
        </label>\r
        <label class="check">\r
          <input v-model="opts.subtitle" type="checkbox" :disabled="busy" />\r
          <span>副标题</span>\r
        </label>\r
      </div>\r
    </div>\r
\r
    <div v-if="previewUrl" class="preview" @click="openLightbox">\r
      <img :src="previewUrl" alt="出图预览" />\r
      <span class="preview__hint">点击放大预览</span>\r
    </div>\r
\r
    <p v-if="statusText" class="status" :class="statusType">{{ statusText }}</p>\r
\r
    <template #footer>\r
      <div class="actions actions--stack">\r
        <div class="actions__row">\r
          <button\r
            type="button"\r
            class="theme-btn theme-btn--ghost"\r
            :disabled="busy || !previewUrl"\r
            @click="clearPreview"\r
          >\r
            清除预览\r
          </button>\r
          <button\r
            type="button"\r
            class="theme-btn theme-btn--primary"\r
            :disabled="!mapReady || busy"\r
            @click="composeLayout"\r
          >\r
            {{ busy ? '出图中…' : '生成出图' }}\r
          </button>\r
        </div>\r
        <div class="actions__row">\r
          <button\r
            type="button"\r
            class="theme-btn theme-btn--ghost"\r
            :disabled="busy || !previewUrl"\r
            @click="downloadPng"\r
          >\r
            下载 PNG\r
          </button>\r
          <button\r
            type="button"\r
            class="theme-btn theme-btn--primary"\r
            :disabled="busy || !previewUrl"\r
            @click="printAsPdf"\r
          >\r
            打印 / 另存 PDF\r
          </button>\r
        </div>\r
      </div>\r
    </template>\r
  </WidgetShell>\r
\r
  <Teleport to="body">\r
    <div\r
      v-if="lightboxOpen && previewUrl"\r
      class="lightbox"\r
      role="dialog"\r
      aria-modal="true"\r
      aria-label="出图放大预览"\r
      @click.self="closeLightbox"\r
    >\r
      <div class="lightbox__panel">\r
        <div class="lightbox__bar">\r
          <strong>{{ titleText || '出图预览' }}</strong>\r
          <div class="lightbox__actions">\r
            <button type="button" class="dock-btn" @click="downloadPng">下载</button>\r
            <button type="button" class="dock-btn danger" @click="closeLightbox">关闭</button>\r
          </div>\r
        </div>\r
        <div class="lightbox__body">\r
          <img :src="previewUrl" alt="出图放大预览" />\r
        </div>\r
      </div>\r
    </div>\r
  </Teleport>\r
</template>\r
\r
<script setup>\r
import { reactive, ref, onMounted, onBeforeUnmount, markRaw } from 'vue'\r
import { ElMessage } from 'element-plus'\r
import { waitForMapView } from '@/sdk/waitForMapView.js'\r
import source from './index.vue?raw'\r
\r
defineOptions({ name: 'printMap' })\r
\r
const A4_LANDSCAPE = 297 / 210\r
const A4_PORTRAIT = 210 / 297\r
\r
let view = null\r
\r
const mapReady = ref(false)\r
const busy = ref(false)\r
const titleText = ref('三维场景出图')\r
const subtitleText = ref('')\r
const authorText = ref('小叶罗')\r
const orientation = ref('landscape')\r
const outputWidth = ref(1600)\r
const previewUrl = ref('')\r
const lightboxOpen = ref(false)\r
const statusText = ref('')\r
const statusType = ref('info')\r
\r
const opts = reactive({\r
  titleBar: true,\r
  footer: true,\r
  northArrow: true,\r
  scaleBar: true,\r
  centerCoord: false,\r
  subtitle: true,\r
})\r
\r
function setStatus(text, type = 'info') {\r
  statusText.value = text\r
  statusType.value = type\r
}\r
\r
function clearPreview() {\r
  previewUrl.value = ''\r
  lightboxOpen.value = false\r
  setStatus('已清除预览')\r
}\r
\r
function openLightbox() {\r
  if (!previewUrl.value) return\r
  lightboxOpen.value = true\r
}\r
\r
function closeLightbox() {\r
  lightboxOpen.value = false\r
}\r
\r
function stamp() {\r
  return new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)\r
}\r
\r
function formatNow() {\r
  const d = new Date()\r
  const pad = (n) => String(n).padStart(2, '0')\r
  return \`\${d.getFullYear()}-\${pad(d.getMonth() + 1)}-\${pad(d.getDate())} \${pad(d.getHours())}:\${pad(d.getMinutes())}\`\r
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
function loadImage(dataUrl) {\r
  return new Promise((resolve, reject) => {\r
    const img = new Image()\r
    img.onload = () => resolve(img)\r
    img.onerror = () => reject(new Error('截图解码失败'))\r
    img.src = dataUrl\r
  })\r
}\r
\r
function getHeadingDeg() {\r
  const heading = Number(view?.camera?.heading)\r
  return Number.isFinite(heading) ? heading : 0\r
}\r
\r
function getCenterLonLat() {\r
  try {\r
    const c = view?.center\r
    if (!c) return null\r
    if (Number.isFinite(c.longitude) && Number.isFinite(c.latitude)) {\r
      return { lon: c.longitude, lat: c.latitude }\r
    }\r
    const j = c.clone?.().toJSON?.() || c\r
    if (Number.isFinite(j.x) && Math.abs(j.x) <= 180) {\r
      return { lon: j.x, lat: j.y }\r
    }\r
  } catch {\r
    /* ignore */\r
  }\r
  return null\r
}\r
\r
/** 估算图面底部比例尺目标长度对应的实地距离（米） */\r
function estimateGroundMetersForPixels(pixelLen, mapAreaWidthPx) {\r
  const scale = Number(view?.scale)\r
  if (Number.isFinite(scale) && scale > 0 && mapAreaWidthPx > 0) {\r
    // scale ≈ 实地距离 / 图上距离；屏幕约 96dpi → 1px ≈ 0.0002646 m\r
    const metersPerPixelOnPaper = (scale * 0.0254) / 96\r
    return metersPerPixelOnPaper * pixelLen\r
  }\r
  // 兜底：用 extent 宽度粗估\r
  try {\r
    const ext = view?.extent\r
    if (ext && Number.isFinite(ext.width) && mapAreaWidthPx > 0) {\r
      // WebMercator 宽度近似米；地理坐标则按纬度换算\r
      let widthM = ext.width\r
      if (ext.spatialReference?.wkid === 4326 || Math.abs(ext.xmin) <= 180) {\r
        const lat = (ext.ymin + ext.ymax) / 2\r
        widthM = ext.width * 111320 * Math.cos((lat * Math.PI) / 180)\r
      }\r
      return (widthM / mapAreaWidthPx) * pixelLen\r
    }\r
  } catch {\r
    /* ignore */\r
  }\r
  return 500\r
}\r
\r
function niceDistance(meters) {\r
  const candidates = [5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000, 50000]\r
  let best = candidates[0]\r
  let bestDiff = Infinity\r
  for (const c of candidates) {\r
    const d = Math.abs(c - meters)\r
    if (d < bestDiff) {\r
      best = c\r
      bestDiff = d\r
    }\r
  }\r
  return best\r
}\r
\r
function fillRoundRect(ctx, x, y, w, h, r) {\r
  const radius = Math.min(r, w / 2, h / 2)\r
  ctx.beginPath()\r
  ctx.moveTo(x + radius, y)\r
  ctx.arcTo(x + w, y, x + w, y + h, radius)\r
  ctx.arcTo(x + w, y + h, x, y + h, radius)\r
  ctx.arcTo(x, y + h, x, y, radius)\r
  ctx.arcTo(x, y, x + w, y, radius)\r
  ctx.closePath()\r
}\r
\r
/** 经典四向星形指北针（随相机 heading 旋转） */\r
function drawNorthArrow(ctx, cx, cy, size, headingDeg) {\r
  ctx.save()\r
  ctx.translate(cx, cy)\r
\r
  // 软阴影底座\r
  ctx.beginPath()\r
  ctx.arc(2, 3, size * 0.62, 0, Math.PI * 2)\r
  ctx.fillStyle = 'rgba(15, 23, 42, 0.18)'\r
  ctx.fill()\r
\r
  // 外环白底\r
  ctx.beginPath()\r
  ctx.arc(0, 0, size * 0.6, 0, Math.PI * 2)\r
  ctx.fillStyle = '#ffffff'\r
  ctx.fill()\r
  ctx.lineWidth = Math.max(2, size * 0.05)\r
  ctx.strokeStyle = '#1e3a5f'\r
  ctx.stroke()\r
\r
  // 内细环\r
  ctx.beginPath()\r
  ctx.arc(0, 0, size * 0.48, 0, Math.PI * 2)\r
  ctx.strokeStyle = '#94a3b8'\r
  ctx.lineWidth = Math.max(1, size * 0.02)\r
  ctx.stroke()\r
\r
  // 刻度（NSEW 小线）\r
  ctx.strokeStyle = '#64748b'\r
  ctx.lineWidth = Math.max(1, size * 0.025)\r
  for (let i = 0; i < 8; i += 1) {\r
    const a = (i * Math.PI) / 4\r
    const inner = i % 2 === 0 ? size * 0.4 : size * 0.44\r
    const outer = size * 0.52\r
    ctx.beginPath()\r
    ctx.moveTo(Math.sin(a) * inner, -Math.cos(a) * inner)\r
    ctx.lineTo(Math.sin(a) * outer, -Math.cos(a) * outer)\r
    ctx.stroke()\r
  }\r
\r
  // 星针随朝向旋转（相机 heading：北为 0）\r
  ctx.rotate((-headingDeg * Math.PI) / 180)\r
\r
  const tip = size * 0.42\r
  const mid = size * 0.08\r
  const wing = size * 0.16\r
\r
  // 南（浅灰）\r
  ctx.beginPath()\r
  ctx.moveTo(0, tip)\r
  ctx.lineTo(wing, mid)\r
  ctx.lineTo(0, -mid * 0.2)\r
  ctx.lineTo(-wing, mid)\r
  ctx.closePath()\r
  ctx.fillStyle = '#cbd5e1'\r
  ctx.fill()\r
  ctx.strokeStyle = '#64748b'\r
  ctx.lineWidth = 1\r
  ctx.stroke()\r
\r
  // 北（深红金边）\r
  ctx.beginPath()\r
  ctx.moveTo(0, -tip)\r
  ctx.lineTo(wing, -mid)\r
  ctx.lineTo(0, mid * 0.2)\r
  ctx.lineTo(-wing, -mid)\r
  ctx.closePath()\r
  const grad = ctx.createLinearGradient(0, -tip, 0, mid)\r
  grad.addColorStop(0, '#ef4444')\r
  grad.addColorStop(1, '#991b1b')\r
  ctx.fillStyle = grad\r
  ctx.fill()\r
  ctx.strokeStyle = '#7f1d1d'\r
  ctx.stroke()\r
\r
  // 中心点\r
  ctx.beginPath()\r
  ctx.arc(0, 0, size * 0.06, 0, Math.PI * 2)\r
  ctx.fillStyle = '#f8fafc'\r
  ctx.fill()\r
  ctx.strokeStyle = '#1e3a5f'\r
  ctx.lineWidth = Math.max(1, size * 0.03)\r
  ctx.stroke()\r
\r
  // N 字母固定在地理北（随针旋转，始终在北尖外侧）\r
  ctx.fillStyle = '#1e3a5f'\r
  ctx.font = \`700 \${Math.round(size * 0.26)}px "Georgia", "Times New Roman", "SimSun", serif\`\r
  ctx.textAlign = 'center'\r
  ctx.textBaseline = 'middle'\r
  ctx.fillText('N', 0, -size * 0.72)\r
\r
  ctx.restore()\r
}\r
\r
function drawScaleBar(ctx, x, y, mapAreaWidthPx) {\r
  const targetPx = Math.min(180, Math.max(100, mapAreaWidthPx * 0.2))\r
  const rawM = estimateGroundMetersForPixels(targetPx, mapAreaWidthPx)\r
  const niceM = niceDistance(rawM)\r
  const metersPerPx = rawM / targetPx\r
  const barPx = Math.max(48, niceM / metersPerPx)\r
  const h = 8\r
  const label =\r
    niceM >= 1000 ? \`\${(niceM / 1000).toFixed(niceM % 1000 === 0 ? 0 : 1)} km\` : \`\${niceM} m\`\r
\r
  ctx.save()\r
  ctx.font = '600 13px "Segoe UI", "Microsoft YaHei", sans-serif'\r
  const labelW = ctx.measureText(label).width\r
  const boxPadX = 12\r
  const boxPadY = 10\r
  const boxW = Math.max(barPx, labelW) + boxPadX * 2\r
  const boxH = h + 28 + boxPadY\r
\r
  // 卡片阴影\r
  ctx.fillStyle = 'rgba(15, 23, 42, 0.12)'\r
  fillRoundRect(ctx, x - boxPadX + 2, y - boxPadY + 3, boxW, boxH, 8)\r
  ctx.fill()\r
\r
  ctx.fillStyle = 'rgba(255,255,255,0.96)'\r
  fillRoundRect(ctx, x - boxPadX, y - boxPadY, boxW, boxH, 8)\r
  ctx.fill()\r
  ctx.strokeStyle = '#e2e8f0'\r
  ctx.lineWidth = 1\r
  ctx.stroke()\r
\r
  // 四段黑白比例尺\r
  const seg = barPx / 4\r
  for (let i = 0; i < 4; i += 1) {\r
    ctx.fillStyle = i % 2 === 0 ? '#1e293b' : '#ffffff'\r
    ctx.fillRect(x + i * seg, y, seg, h)\r
  }\r
  ctx.strokeStyle = '#1e293b'\r
  ctx.lineWidth = 1.25\r
  ctx.strokeRect(x, y, barPx, h)\r
\r
  // 端点刻度\r
  ctx.beginPath()\r
  ctx.moveTo(x, y - 3)\r
  ctx.lineTo(x, y + h + 3)\r
  ctx.moveTo(x + barPx, y - 3)\r
  ctx.lineTo(x + barPx, y + h + 3)\r
  ctx.stroke()\r
\r
  ctx.fillStyle = '#334155'\r
  ctx.textAlign = 'left'\r
  ctx.textBaseline = 'top'\r
  ctx.fillText(label, x, y + h + 6)\r
  ctx.restore()\r
}\r
\r
/**\r
 * 将场景截图绘制到可配置版式画布上\r
 */\r
async function paintLayout(screenshotDataUrl) {\r
  const ratio = orientation.value === 'portrait' ? A4_PORTRAIT : A4_LANDSCAPE\r
  const canvasW = Math.max(960, Number(outputWidth.value) || 1600)\r
  const canvasH = Math.round(canvasW / ratio)\r
  const headerH = opts.titleBar ? Math.round(canvasH * 0.11) : Math.round(canvasH * 0.025)\r
  const footerH = opts.footer ? Math.round(canvasH * 0.075) : Math.round(canvasH * 0.025)\r
  const pad = Math.round(canvasW * 0.028)\r
  const mapArea = {\r
    x: pad,\r
    y: headerH,\r
    w: canvasW - pad * 2,\r
    h: Math.max(120, canvasH - headerH - footerH - (opts.footer ? pad * 0.35 : pad)),\r
  }\r
\r
  const img = await loadImage(screenshotDataUrl)\r
  const canvas = document.createElement('canvas')\r
  canvas.width = canvasW\r
  canvas.height = canvasH\r
  const ctx = canvas.getContext('2d')\r
  if (!ctx) throw new Error('无法创建画布')\r
\r
  // 纸面底色（略暖白）\r
  ctx.fillStyle = '#f7f4ef'\r
  ctx.fillRect(0, 0, canvasW, canvasH)\r
\r
  // 外细框\r
  ctx.strokeStyle = '#d6d3d1'\r
  ctx.lineWidth = 1\r
  ctx.strokeRect(10, 10, canvasW - 20, canvasH - 20)\r
\r
  if (opts.titleBar) {\r
    const title = titleText.value || '三维场景出图'\r
    ctx.textAlign = 'center'\r
    ctx.textBaseline = 'middle'\r
    ctx.fillStyle = '#1c1917'\r
    ctx.font = \`700 \${Math.round(headerH * 0.36)}px "Georgia", "Songti SC", "SimSun", serif\`\r
    ctx.fillText(title, canvasW / 2, headerH * 0.42)\r
\r
    // 装饰双线\r
    const lineY = headerH * 0.68\r
    const lineW = Math.min(canvasW * 0.42, 420)\r
    ctx.strokeStyle = '#b45309'\r
    ctx.lineWidth = 2.5\r
    ctx.beginPath()\r
    ctx.moveTo(canvasW / 2 - lineW / 2, lineY)\r
    ctx.lineTo(canvasW / 2 + lineW / 2, lineY)\r
    ctx.stroke()\r
    ctx.strokeStyle = '#d6d3d1'\r
    ctx.lineWidth = 1\r
    ctx.beginPath()\r
    ctx.moveTo(canvasW / 2 - lineW / 2, lineY + 4)\r
    ctx.lineTo(canvasW / 2 + lineW / 2, lineY + 4)\r
    ctx.stroke()\r
\r
    if (opts.subtitle && subtitleText.value) {\r
      ctx.fillStyle = '#78716c'\r
      ctx.font = \`400 \${Math.round(headerH * 0.18)}px "Segoe UI", "Microsoft YaHei", sans-serif\`\r
      ctx.fillText(subtitleText.value, canvasW / 2, headerH * 0.86)\r
    }\r
  } else if (opts.subtitle && subtitleText.value) {\r
    ctx.fillStyle = '#57534e'\r
    ctx.font = \`500 \${Math.round(pad * 0.65)}px "Segoe UI", "Microsoft YaHei", sans-serif\`\r
    ctx.textAlign = 'left'\r
    ctx.textBaseline = 'top'\r
    ctx.fillText(subtitleText.value, pad, pad * 0.35)\r
  }\r
\r
  // 地图白底 + 双线边框\r
  ctx.fillStyle = '#ffffff'\r
  ctx.fillRect(mapArea.x - 3, mapArea.y - 3, mapArea.w + 6, mapArea.h + 6)\r
  ctx.strokeStyle = '#a8a29e'\r
  ctx.lineWidth = 1\r
  ctx.strokeRect(mapArea.x - 3, mapArea.y - 3, mapArea.w + 6, mapArea.h + 6)\r
  ctx.strokeStyle = '#44403c'\r
  ctx.lineWidth = 1.5\r
  ctx.strokeRect(mapArea.x, mapArea.y, mapArea.w, mapArea.h)\r
\r
  const cover = Math.max(mapArea.w / img.width, mapArea.h / img.height)\r
  const drawW = img.width * cover\r
  const drawH = img.height * cover\r
  const dx = mapArea.x + (mapArea.w - drawW) / 2\r
  const dy = mapArea.y + (mapArea.h - drawH) / 2\r
  ctx.save()\r
  ctx.beginPath()\r
  ctx.rect(mapArea.x, mapArea.y, mapArea.w, mapArea.h)\r
  ctx.clip()\r
  ctx.drawImage(img, dx, dy, drawW, drawH)\r
  ctx.restore()\r
\r
  if (opts.northArrow) {\r
    const size = Math.max(36, Math.min(mapArea.w, mapArea.h) * 0.095)\r
    drawNorthArrow(\r
      ctx,\r
      mapArea.x + mapArea.w - size * 0.85 - 18,\r
      mapArea.y + size * 0.95 + 16,\r
      size,\r
      getHeadingDeg()\r
    )\r
  }\r
\r
  if (opts.scaleBar) {\r
    drawScaleBar(ctx, mapArea.x + 20, mapArea.y + mapArea.h - 48, mapArea.w)\r
  }\r
\r
  if (opts.centerCoord) {\r
    const c = getCenterLonLat()\r
    const text = c\r
      ? \`中心 \${c.lon.toFixed(5)}°E  \${c.lat.toFixed(5)}°N\`\r
      : '中心 —'\r
    ctx.font = '600 12px "Segoe UI", "Microsoft YaHei", sans-serif'\r
    const tw = ctx.measureText(text).width\r
    const bx = mapArea.x + 14\r
    const by = mapArea.y + 14\r
    ctx.fillStyle = 'rgba(15, 23, 42, 0.12)'\r
    fillRoundRect(ctx, bx + 2, by + 2, tw + 18, 26, 6)\r
    ctx.fill()\r
    ctx.fillStyle = 'rgba(255,255,255,0.95)'\r
    fillRoundRect(ctx, bx, by, tw + 18, 26, 6)\r
    ctx.fill()\r
    ctx.strokeStyle = '#e7e5e4'\r
    ctx.lineWidth = 1\r
    ctx.stroke()\r
    ctx.fillStyle = '#44403c'\r
    ctx.textBaseline = 'middle'\r
    ctx.textAlign = 'left'\r
    ctx.fillText(text, bx + 9, by + 13)\r
  }\r
\r
  if (opts.footer) {\r
    const footerY = canvasH - footerH\r
    // 顶部分隔线\r
    ctx.strokeStyle = '#d6d3d1'\r
    ctx.lineWidth = 1\r
    ctx.beginPath()\r
    ctx.moveTo(pad, footerY + 8)\r
    ctx.lineTo(canvasW - pad, footerY + 8)\r
    ctx.stroke()\r
\r
    ctx.fillStyle = '#57534e'\r
    ctx.font = \`500 \${Math.round(footerH * 0.28)}px "Segoe UI", "Microsoft YaHei", sans-serif\`\r
    ctx.textBaseline = 'middle'\r
    const midY = footerY + footerH * 0.58\r
    ctx.textAlign = 'left'\r
    ctx.fillText(\`制图：\${authorText.value || '—'}\`, pad, midY)\r
\r
    const paper = orientation.value === 'portrait' ? 'A4 纵向' : 'A4 横向'\r
    ctx.textAlign = 'center'\r
    ctx.fillStyle = '#78716c'\r
    ctx.fillText(\`·  \${paper}  ·\`, canvasW / 2, midY)\r
\r
    ctx.textAlign = 'right'\r
    ctx.fillStyle = '#57534e'\r
    ctx.fillText(formatNow(), canvasW - pad, midY)\r
  }\r
\r
  return canvas.toDataURL('image/png')\r
}\r
\r
async function composeLayout() {\r
  if (!view) {\r
    ElMessage.warning('地图尚未就绪')\r
    return\r
  }\r
\r
  busy.value = true\r
  setStatus('正在截取场景并合成版式…')\r
  try {\r
    await view.when()\r
    const shotW = Math.min(2400, Math.max(800, Number(outputWidth.value) || 1600))\r
    const screenshot = await view.takeScreenshot({\r
      width: shotW,\r
      format: 'png',\r
      quality: 0.95,\r
    })\r
    if (!screenshot?.dataUrl) throw new Error('未获得截图数据')\r
    previewUrl.value = await paintLayout(screenshot.dataUrl)\r
    setStatus(\`出图完成（\${orientation.value === 'portrait' ? 'A4 纵向' : 'A4 横向'}）\`, 'ok')\r
  } catch (err) {\r
    console.error('[printMap]', err)\r
    setStatus(\`出图失败：\${err?.message || err}\`, 'error')\r
    ElMessage.error('出图失败')\r
  } finally {\r
    busy.value = false\r
  }\r
}\r
\r
function downloadPng() {\r
  if (!previewUrl.value) {\r
    ElMessage.warning('请先生成出图')\r
    return\r
  }\r
  downloadDataUrl(previewUrl.value, \`map-print-\${stamp()}.png\`)\r
  setStatus('已下载 PNG 出图', 'ok')\r
}\r
\r
function printAsPdf() {\r
  if (!previewUrl.value) {\r
    ElMessage.warning('请先生成出图')\r
    return\r
  }\r
  const title = titleText.value || '三维场景出图'\r
  const win = window.open('', '_blank')\r
  if (!win) {\r
    ElMessage.error('弹窗被拦截，请允许后重试')\r
    return\r
  }\r
  win.document.open()\r
  win.document.write(\`<!doctype html>\r
<html lang="zh-CN">\r
<head>\r
  <meta charset="utf-8" />\r
  <title>\${escapeHtml(title)}</title>\r
  <style>\r
    @page { margin: 10mm; size: \${orientation.value === 'portrait' ? 'A4 portrait' : 'A4 landscape'}; }\r
    html, body { margin: 0; padding: 0; background: #fff; }\r
    .wrap { text-align: center; }\r
    img { max-width: 100%; height: auto; }\r
    .tip { margin: 8px 0 12px; font: 12px/1.4 sans-serif; color: #64748b; }\r
  </style>\r
</head>\r
<body>\r
  <div class="wrap">\r
    <p class="tip">可在打印对话框中选择「另存为 PDF」</p>\r
    <img id="shot" src="\${previewUrl.value}" alt="\${escapeHtml(title)}" />\r
  </div>\r
  <script>\r
    const img = document.getElementById('shot');\r
    const go = () => { setTimeout(() => window.print(), 120); };\r
    if (img.complete) go(); else img.onload = go;\r
  <\\/script>\r
</body>\r
</html>\`)\r
  win.document.close()\r
  setStatus('已打开打印预览，可另存为 PDF', 'ok')\r
}\r
\r
function escapeHtml(text) {\r
  return String(text)\r
    .replace(/&/g, '&amp;')\r
    .replace(/</g, '&lt;')\r
    .replace(/>/g, '&gt;')\r
    .replace(/"/g, '&quot;')\r
}\r
\r
function onKeydown(e) {\r
  if (e.key === 'Escape' && lightboxOpen.value) closeLightbox()\r
}\r
\r
onMounted(async () => {\r
  window.addEventListener('keydown', onKeydown)\r
  try {\r
    const ready = await waitForMapView()\r
    view = markRaw(ready.view)\r
    mapReady.value = true\r
    setStatus('地图就绪：勾选版式要素后点击「生成出图」')\r
  } catch (err) {\r
    console.error('[printMap]', err)\r
    setStatus(err?.message || '地图未就绪', 'error')\r
  }\r
})\r
\r
onBeforeUnmount(() => {\r
  window.removeEventListener('keydown', onKeydown)\r
  previewUrl.value = ''\r
  lightboxOpen.value = false\r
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
\r
  code {\r
    font-size: 11px;\r
  }\r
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
  input[type='text'] {\r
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
\r
  input[type='range'] {\r
    width: 100%;\r
  }\r
}\r
\r
.checks {\r
  display: flex;\r
  flex-wrap: wrap;\r
  gap: 8px 12px;\r
}\r
\r
.check {\r
  display: inline-flex;\r
  align-items: center;\r
  gap: 6px;\r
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
.seg {\r
  display: flex;\r
  gap: 6px;\r
}\r
\r
.seg-btn {\r
  flex: 1;\r
  height: 30px;\r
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
.preview {\r
  position: relative;\r
  margin-bottom: 8px;\r
  border-radius: 8px;\r
  overflow: hidden;\r
  border: 1px solid var(--border-color, #d0d7de);\r
  max-height: 180px;\r
  background: #f8fafc;\r
  cursor: zoom-in;\r
\r
  img {\r
    display: block;\r
    width: 100%;\r
    height: auto;\r
    max-height: 180px;\r
    object-fit: contain;\r
  }\r
\r
  &:hover .preview__hint {\r
    opacity: 1;\r
  }\r
}\r
\r
.preview__hint {\r
  position: absolute;\r
  right: 8px;\r
  bottom: 8px;\r
  padding: 2px 8px;\r
  border-radius: 999px;\r
  background: rgba(15, 23, 42, 0.72);\r
  color: #fff;\r
  font-size: 11px;\r
  font-weight: 600;\r
  opacity: 0.85;\r
  pointer-events: none;\r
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
.actions--stack {\r
  display: flex;\r
  flex-direction: column;\r
  gap: 8px;\r
}\r
\r
.actions__row {\r
  display: flex;\r
  gap: 8px;\r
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
    opacity 0.2s ease;\r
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
.theme-btn--primary {\r
  color: #fff;\r
  background: var(--color-accent-strong, #409eff);\r
  border-color: var(--color-accent-strong, #409eff);\r
  box-shadow: 0 6px 16px color-mix(in srgb, var(--color-accent) 35%, transparent);\r
}\r
\r
.lightbox {\r
  position: fixed;\r
  inset: 0;\r
  z-index: 5000;\r
  display: flex;\r
  align-items: center;\r
  justify-content: center;\r
  padding: 24px;\r
  background: rgba(15, 23, 42, 0.55);\r
  backdrop-filter: blur(4px);\r
}\r
\r
.lightbox__panel {\r
  display: flex;\r
  flex-direction: column;\r
  width: min(1100px, 96vw);\r
  max-height: 92vh;\r
  border-radius: 12px;\r
  overflow: hidden;\r
  background: #fff;\r
  border: 1px solid var(--border-color, #d0d7de);\r
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.28);\r
}\r
\r
.lightbox__bar {\r
  display: flex;\r
  align-items: center;\r
  justify-content: space-between;\r
  gap: 12px;\r
  padding: 10px 14px;\r
  border-bottom: 1px solid var(--border-color, #d0d7de);\r
  background: #f8fafc;\r
\r
  strong {\r
    font-size: 14px;\r
    color: var(--color-text, #303133);\r
  }\r
}\r
\r
.lightbox__actions {\r
  display: flex;\r
  gap: 8px;\r
}\r
\r
.dock-btn {\r
  height: 30px;\r
  padding: 0 12px;\r
  border-radius: 999px;\r
  border: 1px solid var(--border-color, #d0d7de);\r
  background: transparent;\r
  color: var(--color-text, #303133);\r
  font-size: 12px;\r
  font-weight: 600;\r
  cursor: pointer;\r
\r
  &.danger {\r
    color: #cf222e;\r
    border-color: color-mix(in srgb, #cf222e 35%, var(--border-color, #d0d7de));\r
  }\r
}\r
\r
.lightbox__body {\r
  flex: 1;\r
  min-height: 0;\r
  overflow: auto;\r
  background: #e7e5e4;\r
  text-align: center;\r
  padding: 16px;\r
\r
  img {\r
    max-width: 100%;\r
    height: auto;\r
    border-radius: 2px;\r
    background: #f7f4ef;\r
    box-shadow: 0 8px 24px rgba(28, 25, 23, 0.18);\r
  }\r
}\r
</style>\r
`,Wn={class:"field"},Un=["disabled"],Hn={class:"field"},Nn=["disabled"],$n={class:"field"},Rn=["disabled"],In={class:"field"},Bn={class:"seg",role:"group","aria-label":"纸张方向"},Cn=["disabled"],Dn=["disabled"],Fn={class:"field"},Yn=["disabled"],En={class:"field"},Ln={class:"checks"},zn={class:"check"},On=["disabled"],Vn={class:"check"},jn=["disabled"],Gn={class:"check"},Kn=["disabled"],Xn={class:"check"},qn=["disabled"],Jn={class:"check"},Qn=["disabled"],Zn={class:"check"},nr=["disabled"],rr=["src"],tr={class:"actions actions--stack"},er={class:"actions__row"},ar=["disabled"],or=["disabled"],ir={class:"actions__row"},lr=["disabled"],sr=["disabled"],cr={class:"lightbox__panel"},dr={class:"lightbox__bar"},ur={class:"lightbox__body"},pr=["src"],fr=297/210,xr=210/297,br=Object.assign({name:"printMap"},{__name:"index",setup(hr){let p=null;const j=g(!1),d=g(!1),W=g("三维场景出图"),P=g(""),F=g("小叶罗"),k=g("landscape"),U=g(1600),h=g(""),T=g(!1),Y=g(""),G=g("info"),c=Tn({titleBar:!0,footer:!0,northArrow:!0,scaleBar:!0,centerCoord:!1,subtitle:!0});function M(n,r="info"){Y.value=n,G.value=r}function Z(){h.value="",T.value=!1,M("已清除预览")}function nn(){h.value&&(T.value=!0)}function E(){T.value=!1}function rn(){return new Date().toISOString().replace(/[:.]/g,"-").slice(0,19)}function tn(){const n=new Date,r=a=>String(a).padStart(2,"0");return`${n.getFullYear()}-${r(n.getMonth()+1)}-${r(n.getDate())} ${r(n.getHours())}:${r(n.getMinutes())}`}function en(n,r){const a=document.createElement("a");a.href=n,a.download=r,a.rel="noopener",document.body.appendChild(a),a.click(),a.remove()}function an(n){return new Promise((r,a)=>{const e=new Image;e.onload=()=>r(e),e.onerror=()=>a(new Error("截图解码失败")),e.src=n})}function on(){var r;const n=Number((r=p==null?void 0:p.camera)==null?void 0:r.heading);return Number.isFinite(n)?n:0}function ln(){var n,r,a;try{const e=p==null?void 0:p.center;if(!e)return null;if(Number.isFinite(e.longitude)&&Number.isFinite(e.latitude))return{lon:e.longitude,lat:e.latitude};const l=((a=(n=e.clone)==null?void 0:(r=n.call(e)).toJSON)==null?void 0:a.call(r))||e;if(Number.isFinite(l.x)&&Math.abs(l.x)<=180)return{lon:l.x,lat:l.y}}catch{}return null}function sn(n,r){var e;const a=Number(p==null?void 0:p.scale);if(Number.isFinite(a)&&a>0&&r>0)return a*.0254/96*n;try{const l=p==null?void 0:p.extent;if(l&&Number.isFinite(l.width)&&r>0){let u=l.width;if(((e=l.spatialReference)==null?void 0:e.wkid)===4326||Math.abs(l.xmin)<=180){const s=(l.ymin+l.ymax)/2;u=l.width*111320*Math.cos(s*Math.PI/180)}return u/r*n}}catch{}return 500}function cn(n){const r=[5,10,20,50,100,200,500,1e3,2e3,5e3,1e4,2e4,5e4];let a=r[0],e=1/0;for(const l of r){const u=Math.abs(l-n);u<e&&(a=l,e=u)}return a}function $(n,r,a,e,l,u){const s=Math.min(u,e/2,l/2);n.beginPath(),n.moveTo(r+s,a),n.arcTo(r+e,a,r+e,a+l,s),n.arcTo(r+e,a+l,r,a+l,s),n.arcTo(r,a+l,r,a,s),n.arcTo(r,a,r+e,a,s),n.closePath()}function dn(n,r,a,e,l){n.save(),n.translate(r,a),n.beginPath(),n.arc(2,3,e*.62,0,Math.PI*2),n.fillStyle="rgba(15, 23, 42, 0.18)",n.fill(),n.beginPath(),n.arc(0,0,e*.6,0,Math.PI*2),n.fillStyle="#ffffff",n.fill(),n.lineWidth=Math.max(2,e*.05),n.strokeStyle="#1e3a5f",n.stroke(),n.beginPath(),n.arc(0,0,e*.48,0,Math.PI*2),n.strokeStyle="#94a3b8",n.lineWidth=Math.max(1,e*.02),n.stroke(),n.strokeStyle="#64748b",n.lineWidth=Math.max(1,e*.025);for(let f=0;f<8;f+=1){const t=f*Math.PI/4,S=f%2===0?e*.4:e*.44,y=e*.52;n.beginPath(),n.moveTo(Math.sin(t)*S,-Math.cos(t)*S),n.lineTo(Math.sin(t)*y,-Math.cos(t)*y),n.stroke()}n.rotate(-l*Math.PI/180);const u=e*.42,s=e*.08,i=e*.16;n.beginPath(),n.moveTo(0,u),n.lineTo(i,s),n.lineTo(0,-s*.2),n.lineTo(-i,s),n.closePath(),n.fillStyle="#cbd5e1",n.fill(),n.strokeStyle="#64748b",n.lineWidth=1,n.stroke(),n.beginPath(),n.moveTo(0,-u),n.lineTo(i,-s),n.lineTo(0,s*.2),n.lineTo(-i,-s),n.closePath();const m=n.createLinearGradient(0,-u,0,s);m.addColorStop(0,"#ef4444"),m.addColorStop(1,"#991b1b"),n.fillStyle=m,n.fill(),n.strokeStyle="#7f1d1d",n.stroke(),n.beginPath(),n.arc(0,0,e*.06,0,Math.PI*2),n.fillStyle="#f8fafc",n.fill(),n.strokeStyle="#1e3a5f",n.lineWidth=Math.max(1,e*.03),n.stroke(),n.fillStyle="#1e3a5f",n.font=`700 ${Math.round(e*.26)}px "Georgia", "Times New Roman", "SimSun", serif`,n.textAlign="center",n.textBaseline="middle",n.fillText("N",0,-e*.72),n.restore()}function un(n,r,a,e){const l=Math.min(180,Math.max(100,e*.2)),u=sn(l,e),s=cn(u),i=u/l,m=Math.max(48,s/i),f=8,t=s>=1e3?`${(s/1e3).toFixed(s%1e3===0?0:1)} km`:`${s} m`;n.save(),n.font='600 13px "Segoe UI", "Microsoft YaHei", sans-serif';const S=n.measureText(t).width,y=12,A=10,R=Math.max(m,S)+y*2,I=f+28+A;n.fillStyle="rgba(15, 23, 42, 0.12)",$(n,r-y+2,a-A+3,R,I,8),n.fill(),n.fillStyle="rgba(255,255,255,0.96)",$(n,r-y,a-A,R,I,8),n.fill(),n.strokeStyle="#e2e8f0",n.lineWidth=1,n.stroke();const x=m/4;for(let b=0;b<4;b+=1)n.fillStyle=b%2===0?"#1e293b":"#ffffff",n.fillRect(r+b*x,a,x,f);n.strokeStyle="#1e293b",n.lineWidth=1.25,n.strokeRect(r,a,m,f),n.beginPath(),n.moveTo(r,a-3),n.lineTo(r,a+f+3),n.moveTo(r+m,a-3),n.lineTo(r+m,a+f+3),n.stroke(),n.fillStyle="#334155",n.textAlign="left",n.textBaseline="top",n.fillText(t,r,a+f+6),n.restore()}async function pn(n){const r=k.value==="portrait"?xr:fr,a=Math.max(960,Number(U.value)||1600),e=Math.round(a/r),l=c.titleBar?Math.round(e*.11):Math.round(e*.025),u=c.footer?Math.round(e*.075):Math.round(e*.025),s=Math.round(a*.028),i={x:s,y:l,w:a-s*2,h:Math.max(120,e-l-u-(c.footer?s*.35:s))},m=await an(n),f=document.createElement("canvas");f.width=a,f.height=e;const t=f.getContext("2d");if(!t)throw new Error("无法创建画布");if(t.fillStyle="#f7f4ef",t.fillRect(0,0,a,e),t.strokeStyle="#d6d3d1",t.lineWidth=1,t.strokeRect(10,10,a-20,e-20),c.titleBar){const x=W.value||"三维场景出图";t.textAlign="center",t.textBaseline="middle",t.fillStyle="#1c1917",t.font=`700 ${Math.round(l*.36)}px "Georgia", "Songti SC", "SimSun", serif`,t.fillText(x,a/2,l*.42);const b=l*.68,w=Math.min(a*.42,420);t.strokeStyle="#b45309",t.lineWidth=2.5,t.beginPath(),t.moveTo(a/2-w/2,b),t.lineTo(a/2+w/2,b),t.stroke(),t.strokeStyle="#d6d3d1",t.lineWidth=1,t.beginPath(),t.moveTo(a/2-w/2,b+4),t.lineTo(a/2+w/2,b+4),t.stroke(),c.subtitle&&P.value&&(t.fillStyle="#78716c",t.font=`400 ${Math.round(l*.18)}px "Segoe UI", "Microsoft YaHei", sans-serif`,t.fillText(P.value,a/2,l*.86))}else c.subtitle&&P.value&&(t.fillStyle="#57534e",t.font=`500 ${Math.round(s*.65)}px "Segoe UI", "Microsoft YaHei", sans-serif`,t.textAlign="left",t.textBaseline="top",t.fillText(P.value,s,s*.35));t.fillStyle="#ffffff",t.fillRect(i.x-3,i.y-3,i.w+6,i.h+6),t.strokeStyle="#a8a29e",t.lineWidth=1,t.strokeRect(i.x-3,i.y-3,i.w+6,i.h+6),t.strokeStyle="#44403c",t.lineWidth=1.5,t.strokeRect(i.x,i.y,i.w,i.h);const S=Math.max(i.w/m.width,i.h/m.height),y=m.width*S,A=m.height*S,R=i.x+(i.w-y)/2,I=i.y+(i.h-A)/2;if(t.save(),t.beginPath(),t.rect(i.x,i.y,i.w,i.h),t.clip(),t.drawImage(m,R,I,y,A),t.restore(),c.northArrow){const x=Math.max(36,Math.min(i.w,i.h)*.095);dn(t,i.x+i.w-x*.85-18,i.y+x*.95+16,x,on())}if(c.scaleBar&&un(t,i.x+20,i.y+i.h-48,i.w),c.centerCoord){const x=ln(),b=x?`中心 ${x.lon.toFixed(5)}°E  ${x.lat.toFixed(5)}°N`:"中心 —";t.font='600 12px "Segoe UI", "Microsoft YaHei", sans-serif';const w=t.measureText(b).width,L=i.x+14,z=i.y+14;t.fillStyle="rgba(15, 23, 42, 0.12)",$(t,L+2,z+2,w+18,26,6),t.fill(),t.fillStyle="rgba(255,255,255,0.95)",$(t,L,z,w+18,26,6),t.fill(),t.strokeStyle="#e7e5e4",t.lineWidth=1,t.stroke(),t.fillStyle="#44403c",t.textBaseline="middle",t.textAlign="left",t.fillText(b,L+9,z+13)}if(c.footer){const x=e-u;t.strokeStyle="#d6d3d1",t.lineWidth=1,t.beginPath(),t.moveTo(s,x+8),t.lineTo(a-s,x+8),t.stroke(),t.fillStyle="#57534e",t.font=`500 ${Math.round(u*.28)}px "Segoe UI", "Microsoft YaHei", sans-serif`,t.textBaseline="middle";const b=x+u*.58;t.textAlign="left",t.fillText(`制图：${F.value||"—"}`,s,b);const w=k.value==="portrait"?"A4 纵向":"A4 横向";t.textAlign="center",t.fillStyle="#78716c",t.fillText(`·  ${w}  ·`,a/2,b),t.textAlign="right",t.fillStyle="#57534e",t.fillText(tn(),a-s,b)}return f.toDataURL("image/png")}async function fn(){if(!p){H.warning("地图尚未就绪");return}d.value=!0,M("正在截取场景并合成版式…");try{await p.when();const n=Math.min(2400,Math.max(800,Number(U.value)||1600)),r=await p.takeScreenshot({width:n,format:"png",quality:.95});if(!(r!=null&&r.dataUrl))throw new Error("未获得截图数据");h.value=await pn(r.dataUrl),M(`出图完成（${k.value==="portrait"?"A4 纵向":"A4 横向"}）`,"ok")}catch(n){console.error("[printMap]",n),M(`出图失败：${(n==null?void 0:n.message)||n}`,"error"),H.error("出图失败")}finally{d.value=!1}}function K(){if(!h.value){H.warning("请先生成出图");return}en(h.value,`map-print-${rn()}.png`),M("已下载 PNG 出图","ok")}function xn(){if(!h.value){H.warning("请先生成出图");return}const n=W.value||"三维场景出图",r=window.open("","_blank");if(!r){H.error("弹窗被拦截，请允许后重试");return}r.document.open(),r.document.write(`<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8" />
  <title>${X(n)}</title>
  <style>
    @page { margin: 10mm; size: ${k.value==="portrait"?"A4 portrait":"A4 landscape"}; }
    html, body { margin: 0; padding: 0; background: #fff; }
    .wrap { text-align: center; }
    img { max-width: 100%; height: auto; }
    .tip { margin: 8px 0 12px; font: 12px/1.4 sans-serif; color: #64748b; }
  </style>
</head>
<body>
  <div class="wrap">
    <p class="tip">可在打印对话框中选择「另存为 PDF」</p>
    <img id="shot" src="${h.value}" alt="${X(n)}" />
  </div>
  <script>
    const img = document.getElementById('shot');
    const go = () => { setTimeout(() => window.print(), 120); };
    if (img.complete) go(); else img.onload = go;
  <\/script>
</body>
</html>`),r.document.close(),M("已打开打印预览，可另存为 PDF","ok")}function X(n){return String(n).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function q(n){n.key==="Escape"&&T.value&&E()}return hn(async()=>{window.addEventListener("keydown",q);try{const n=await An();p=mn(n.view),j.value=!0,M("地图就绪：勾选版式要素后点击「生成出图」")}catch(n){console.error("[printMap]",n),M((n==null?void 0:n.message)||"地图未就绪","error")}}),gn(()=>{window.removeEventListener("keydown",q),h.value="",T.value=!1,p=null}),(n,r)=>{const a=Pn("WidgetShell");return N(),B(Sn,null,[vn(a,{title:"打印出图",position:"left-top","max-width":440,source:yn(_n)},{footer:J(()=>[o("div",tr,[o("div",er,[o("button",{type:"button",class:"theme-btn theme-btn--ghost",disabled:d.value||!h.value,onClick:Z}," 清除预览 ",8,ar),o("button",{type:"button",class:"theme-btn theme-btn--primary",disabled:!j.value||d.value,onClick:fn},C(d.value?"出图中…":"生成出图"),9,or)]),o("div",ir,[o("button",{type:"button",class:"theme-btn theme-btn--ghost",disabled:d.value||!h.value,onClick:K}," 下载 PNG ",8,lr),o("button",{type:"button",class:"theme-btn theme-btn--primary",disabled:d.value||!h.value,onClick:xn}," 打印 / 另存 PDF ",8,sr)])])]),default:J(()=>[r[24]||(r[24]=o("p",{class:"hint"},[Q(" SceneView 不支持官方 "),o("code",null,"Print"),Q("。截取场景后按勾选项合成图名、指北针、比例尺等；预览可点击放大。 ")],-1)),o("label",Wn,[r[12]||(r[12]=o("span",null,"图名",-1)),v(o("input",{"onUpdate:modelValue":r[0]||(r[0]=e=>W.value=e),type:"text",maxlength:"40",disabled:d.value},null,8,Un),[[D,W.value,void 0,{trim:!0}]])]),o("label",Hn,[r[13]||(r[13]=o("span",null,"副标题 / 备注",-1)),v(o("input",{"onUpdate:modelValue":r[1]||(r[1]=e=>P.value=e),type:"text",maxlength:"48",placeholder:"可选",disabled:d.value},null,8,Nn),[[D,P.value,void 0,{trim:!0}]])]),o("label",$n,[r[14]||(r[14]=o("span",null,"作者",-1)),v(o("input",{"onUpdate:modelValue":r[2]||(r[2]=e=>F.value=e),type:"text",maxlength:"24",disabled:d.value},null,8,Rn),[[D,F.value,void 0,{trim:!0}]])]),o("div",In,[r[15]||(r[15]=o("span",null,"纸张方向",-1)),o("div",Bn,[o("button",{type:"button",class:V(["seg-btn",{active:k.value==="landscape"}]),disabled:d.value,onClick:r[3]||(r[3]=e=>k.value="landscape")}," A4 横向 ",10,Cn),o("button",{type:"button",class:V(["seg-btn",{active:k.value==="portrait"}]),disabled:d.value,onClick:r[4]||(r[4]=e=>k.value="portrait")}," A4 纵向 ",10,Dn)])]),o("label",Fn,[o("span",null,"输出宽度："+C(U.value)+" px",1),v(o("input",{"onUpdate:modelValue":r[5]||(r[5]=e=>U.value=e),type:"range",min:"960",max:"2400",step:"80",disabled:d.value},null,8,Yn),[[D,U.value,void 0,{number:!0}]])]),o("div",En,[r[22]||(r[22]=o("span",null,"版式要素（勾选后导出到图上）",-1)),o("div",Ln,[o("label",zn,[v(o("input",{"onUpdate:modelValue":r[6]||(r[6]=e=>c.titleBar=e),type:"checkbox",disabled:d.value},null,8,On),[[_,c.titleBar]]),r[16]||(r[16]=o("span",null,"图名栏",-1))]),o("label",Vn,[v(o("input",{"onUpdate:modelValue":r[7]||(r[7]=e=>c.footer=e),type:"checkbox",disabled:d.value},null,8,jn),[[_,c.footer]]),r[17]||(r[17]=o("span",null,"页脚（作者/日期）",-1))]),o("label",Gn,[v(o("input",{"onUpdate:modelValue":r[8]||(r[8]=e=>c.northArrow=e),type:"checkbox",disabled:d.value},null,8,Kn),[[_,c.northArrow]]),r[18]||(r[18]=o("span",null,"指北针",-1))]),o("label",Xn,[v(o("input",{"onUpdate:modelValue":r[9]||(r[9]=e=>c.scaleBar=e),type:"checkbox",disabled:d.value},null,8,qn),[[_,c.scaleBar]]),r[19]||(r[19]=o("span",null,"比例尺",-1))]),o("label",Jn,[v(o("input",{"onUpdate:modelValue":r[10]||(r[10]=e=>c.centerCoord=e),type:"checkbox",disabled:d.value},null,8,Qn),[[_,c.centerCoord]]),r[20]||(r[20]=o("span",null,"中心坐标",-1))]),o("label",Zn,[v(o("input",{"onUpdate:modelValue":r[11]||(r[11]=e=>c.subtitle=e),type:"checkbox",disabled:d.value},null,8,nr),[[_,c.subtitle]]),r[21]||(r[21]=o("span",null,"副标题",-1))])])]),h.value?(N(),B("div",{key:0,class:"preview",onClick:nn},[o("img",{src:h.value,alt:"出图预览"},null,8,rr),r[23]||(r[23]=o("span",{class:"preview__hint"},"点击放大预览",-1))])):O("",!0),Y.value?(N(),B("p",{key:1,class:V(["status",G.value])},C(Y.value),3)):O("",!0)]),_:1},8,["source"]),(N(),wn(Mn,{to:"body"},[T.value&&h.value?(N(),B("div",{key:0,class:"lightbox",role:"dialog","aria-modal":"true","aria-label":"出图放大预览",onClick:kn(E,["self"])},[o("div",cr,[o("div",dr,[o("strong",null,C(W.value||"出图预览"),1),o("div",{class:"lightbox__actions"},[o("button",{type:"button",class:"dock-btn",onClick:K},"下载"),o("button",{type:"button",class:"dock-btn danger",onClick:E},"关闭")])]),o("div",ur,[o("img",{src:h.value,alt:"出图放大预览"},null,8,pr)])])])):O("",!0)]))],64)}}}),vr=bn(br,[["__scopeId","data-v-fd9cdef9"]]);export{vr as default};
