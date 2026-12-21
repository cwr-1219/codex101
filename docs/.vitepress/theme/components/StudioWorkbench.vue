<script setup lang="ts">
import { onMounted, onUnmounted, ref, computed } from 'vue'

type Scene = {
  id: string
  chip: string
  cmd: string
  step1: string
  step2: string
  done: string
  siteTitle: string
  siteMetric: string
  siteUrl: string
  diffOld: string
  diffNew: string
}

const scenes: Scene[] = [
  {
    id: 'ppt',
    chip: '职场复盘 PPT',
    cmd: '做一份 Q3 增长复盘 HTML PPT',
    step1: '› 读取周报草稿与关键指标…',
    step2: '› 排版 16:9 演示与 PDF 样式…',
    done: '✓ 38s 已交付 index.html',
    siteTitle: 'Q3 增长复盘',
    siteMetric: '+182%',
    siteUrl: 'q3-report.html',
    diffOld: '− 手动调排版加班 4 小时',
    diffNew: '+ 一句话直出可导 PDF 演示稿',
  },
  {
    id: 'landing',
    chip: '副业接单官网',
    cmd: '做摄影师服务报价预约落地页',
    step1: '› 规划 3 档透明套餐卡片…',
    step2: '› 适配 375px 手机竖屏弹窗…',
    done: '✓ 42s 已交付可上线官网',
    siteTitle: '林屿视觉套餐',
    siteMetric: '¥1,899',
    siteUrl: 'studio-site.pages.dev',
    diffOld: '− 外包定制落地页 ¥3,000',
    diffNew: '+ 15 分钟零代码免费上线',
  },
  {
    id: 'tool',
    chip: '轻创业小工具',
    cmd: '做自由职业项目智能报价器',
    step1: '› 编写工时×加急实时算式…',
    step2: '› 加入一键复制微信报价单…',
    done: '✓ 35s 已交付在线计算器',
    siteTitle: '智能报价器',
    siteMetric: '¥3,200',
    siteUrl: 'quote-tool.html',
    diffOld: '− 凭感觉乱报价总是吃亏',
    diffNew: '+ 自动拆定金并生成报价单',
  },
]

const stageRef = ref<HTMLElement>()
const replayKey = ref(0)
const activeIndex = ref(0)
const typedLen = ref(0)
const isPaused = ref(false)
const reducedMotion = ref(false)

const current = computed(() => scenes[activeIndex.value])
const typedCmd = computed(() =>
  reducedMotion.value ? current.value.cmd : current.value.cmd.slice(0, typedLen.value),
)

let typeTimer: ReturnType<typeof setInterval> | undefined
let cycleTimer: ReturnType<typeof setTimeout> | undefined
let rafId = 0

function onPointerMove(e: PointerEvent) {
  if (e.pointerType !== 'mouse' || reducedMotion.value || !stageRef.value) return
  cancelAnimationFrame(rafId)
  const rect = stageRef.value.getBoundingClientRect()
  const nx = (e.clientX - rect.left) / rect.width - 0.5
  const ny = (e.clientY - rect.top) / rect.height - 0.5
  rafId = requestAnimationFrame(() => {
    stageRef.value?.style.setProperty('--mx', `${(nx * 18).toFixed(2)}px`)
    stageRef.value?.style.setProperty('--my', `${(ny * 14).toFixed(2)}px`)
  })
}

function onPointerLeave() {
  isPaused.value = false
  cancelAnimationFrame(rafId)
  stageRef.value?.style.setProperty('--mx', '0px')
  stageRef.value?.style.setProperty('--my', '0px')
}

function clearTimers() {
  if (typeTimer) clearInterval(typeTimer)
  if (cycleTimer) clearTimeout(cycleTimer)
}

function playScene(idx: number) {
  clearTimers()
  activeIndex.value = idx
  const text = scenes[idx].cmd
  if (reducedMotion.value) {
    typedLen.value = text.length
    return
  }
  typedLen.value = 0
  typeTimer = setInterval(() => {
    if (typedLen.value < text.length) {
      typedLen.value += 1
    } else {
      if (typeTimer) clearInterval(typeTimer)
      cycleTimer = setTimeout(() => {
        if (!isPaused.value) playScene((activeIndex.value + 1) % scenes.length)
      }, 3600)
    }
  }, 55)
}

function selectScene(idx: number) {
  isPaused.value = true
  playScene(idx)
}

function replayAssembly() {
  if (reducedMotion.value) return
  replayKey.value += 1
  playScene(activeIndex.value)
}

onMounted(() => {
  reducedMotion.value = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  playScene(0)
})

onUnmounted(() => {
  clearTimers()
  cancelAnimationFrame(rafId)
})
</script>

<template>
  <div
    ref="stageRef"
    class="hs-root"
    @pointermove="onPointerMove"
    @mouseenter="isPaused = true"
    @mouseleave="onPointerLeave"
  >
    <!-- 顶部场景快切胶囊 + 重播动效按钮 -->
    <div class="hs-top-controls">
      <div class="hs-pills" role="tablist" aria-label="演示场景切换">
        <button
          v-for="(s, idx) in scenes"
          :key="s.id"
          type="button"
          role="tab"
          :aria-selected="activeIndex === idx"
          class="hs-pill"
          :class="{ active: activeIndex === idx }"
          @click="selectScene(idx)"
        >
          {{ s.chip }}
        </button>
      </div>
      <button
        type="button"
        class="hs-replay-btn"
        title="重播工作台拼装动画"
        @click="replayAssembly"
      >
        <span aria-hidden="true">↻</span> 重播动效
      </button>
    </div>

    <!-- 八方飞入聚合 + 下滑视差散开舞台（继承父级 --hero-progress） -->
    <div
      :key="replayKey"
      class="hs-stage"
      role="img"
      aria-label="Codex101 工作台：中文指令终端、任务清单、成品预览与效率对比卡片汇聚成真实工作流"
    >
      <!-- 中心旋转虚线轨道盘 -->
      <div class="hs-orbit-disc" aria-hidden="true">
        <span class="hs-orbit-label">CODEX101 · ZERO CODE</span>
      </div>

      <!-- 闪烁八芒星装饰 -->
      <svg class="hs-spark" viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <path d="M18 2v32M2 18h32M6.7 6.7l22.6 22.6M29.3 6.7L6.7 29.3" stroke="#F6C177" stroke-width="2.2" stroke-linecap="round" />
      </svg>

      <!-- 1. 左上飞入：深炭中文指令终端 -->
      <div class="hs-piece hs-flight-terminal">
        <div class="hs-card hs-terminal">
          <div class="hs-bar">
            <span class="hs-dots"><i></i><i></i><i></i></span>
            <small>codex101 — 中文工作台</small>
          </div>
          <p class="hs-cmd"><b>&gt;</b> {{ typedCmd }}<span class="hs-cursor"></span></p>
          <p class="hs-log">{{ current.step1 }}</p>
          <p class="hs-log">{{ current.step2 }}</p>
          <p class="hs-done">{{ current.done }}</p>
        </div>
      </div>

      <!-- 2. 右上飞入：暖纸感 THE PLAN 任务清单卡 -->
      <div class="hs-piece hs-flight-plan">
        <div class="hs-card hs-plan">
          <small>THE PLAN</small>
          <strong>从想法到成品</strong>
          <span>✓ 建英文空目录</span>
          <span>✓ 发中文大白话</span>
          <span>✓ 双击验收交付</span>
          <em>READY TO SHIP ↗</em>
        </div>
      </div>

      <!-- 3. 右下飞入：迷你浏览器成品预览卡 -->
      <div class="hs-piece hs-flight-browser">
        <Transition name="hs-swap" mode="out-in">
          <div :key="current.id" class="hs-card hs-browser">
            <div class="hs-bar hs-bar-light">
              <span class="hs-dots"><i></i><i></i><i></i></span>
              <small>{{ current.siteUrl }}</small>
            </div>
            <div class="hs-browser-body">
              <span class="hs-browser-title">{{ current.siteTitle }}</span>
              <strong class="hs-browser-metric">{{ current.siteMetric }}</strong>
              <div class="hs-hills" aria-hidden="true"></div>
              <span class="hs-live-tag">LIVE ↗</span>
            </div>
          </div>
        </Transition>
      </div>

      <!-- 4. 左下飞入：错落堆叠作品书脊 -->
      <div class="hs-piece hs-flight-books" aria-hidden="true">
        <div class="hs-books">
          <span>PPT 演示稿</span>
          <span>接单落地页</span>
          <span>报价小工具</span>
        </div>
      </div>

      <!-- 5. 底部飞入：前后效率对比 Diff 卡 -->
      <div class="hs-piece hs-flight-diff">
        <Transition name="hs-swap" mode="out-in">
          <div :key="current.id" class="hs-card hs-diff">
            <div class="hs-bar">
              <span>效率对比</span>
              <small>ZERO CODE</small>
            </div>
            <p class="hs-diff-old">{{ current.diffOld }}</p>
            <p class="hs-diff-new">{{ current.diffNew }}</p>
          </div>
        </Transition>
      </div>

      <!-- 6. 正中央 C 位飞入：原创暖橙×象牙白 3D 感创意小工匠 -->
      <div class="hs-piece hs-flight-mascot" aria-hidden="true">
        <svg class="hs-mascot-svg" viewBox="0 0 260 270" fill="none">
          <defs>
            <linearGradient id="mBody" x1="50" y1="30" x2="210" y2="230" gradientUnits="userSpaceOnUse">
              <stop stop-color="#FFFDF8" />
              <stop offset="1" stop-color="#EDE4D4" />
            </linearGradient>
            <linearGradient id="mEar" x1="0" y1="0" x2="1" y2="1">
              <stop stop-color="#F2834B" />
              <stop offset="1" stop-color="#CF561F" />
            </linearGradient>
            <linearGradient id="mVisor" x1="72" y1="68" x2="188" y2="146" gradientUnits="userSpaceOnUse">
              <stop stop-color="#22252A" />
              <stop offset="1" stop-color="#111316" />
            </linearGradient>
            <linearGradient id="mLap" x1="90" y1="168" x2="228" y2="246" gradientUnits="userSpaceOnUse">
              <stop stop-color="#F7F3EA" />
              <stop offset="1" stop-color="#D9D0C1" />
            </linearGradient>
          </defs>
          <path d="M130 48V24" stroke="#E5DAC8" stroke-width="5.5" stroke-linecap="round" />
          <circle cx="130" cy="20" r="9.5" fill="url(#mEar)" stroke="#171513" stroke-width="3" />
          <rect x="42" y="84" width="22" height="52" rx="11" fill="url(#mEar)" stroke="#171513" stroke-width="3.5" />
          <rect x="196" y="84" width="22" height="52" rx="11" fill="url(#mEar)" stroke="#171513" stroke-width="3.5" />
          <rect x="58" y="48" width="144" height="114" rx="46" fill="url(#mBody)" stroke="#171513" stroke-width="4" />
          <rect x="74" y="68" width="112" height="72" rx="28" fill="url(#mVisor)" />
          <path d="M97 109C101 97 115 97 119 109" stroke="#8DE0CB" stroke-width="6.5" stroke-linecap="round" />
          <path d="M141 109C145 97 159 97 163 109" stroke="#8DE0CB" stroke-width="6.5" stroke-linecap="round" />
          <circle cx="92" cy="120" r="5" fill="#F2834B" fill-opacity="0.55" />
          <circle cx="168" cy="120" r="5" fill="#F2834B" fill-opacity="0.55" />
          <path d="M78 166C78 156 88 150 130 150C172 150 182 156 182 166L190 236C190 248 178 256 130 256C82 256 70 248 70 236L78 166Z" fill="url(#mBody)" stroke="#171513" stroke-width="4" />
          <circle cx="72" cy="202" r="15" fill="#FAF5EB" stroke="#171513" stroke-width="3.5" />
          <path d="M100 174L218 162C224 161 229 166 228 172L218 238C217 244 212 248 206 248H106C100 248 96 243 96 237L94 180C94 177 97 174 100 174Z" fill="url(#mLap)" stroke="#171513" stroke-width="4" />
          <path d="M146 196L134 206L146 216M176 196L188 206L176 216M166 192L156 220" stroke="#CF561F" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </div>
    </div>
  </div>
</template>

<style scoped>
.hs-root {
  --mx: 0px;
  --my: 0px;
  width: 100%;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.hs-top-controls {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: 8px;
  position: relative;
  z-index: 10;
}

.hs-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
}

.hs-pill {
  padding: 6px 13px;
  border-radius: 999px;
  border: 1px solid rgba(246, 242, 235, 0.2);
  background: rgba(255, 255, 255, 0.05);
  color: #c5bdb3;
  font-size: 12.5px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.22s var(--cs-ease-out);
}

.hs-pill:hover {
  color: #ffffff;
  border-color: rgba(246, 242, 235, 0.45);
}

.hs-pill.active {
  background: #f2834b;
  border-color: #f2834b;
  color: #171513;
  box-shadow: 0 8px 22px rgba(242, 131, 75, 0.38);
}

.hs-replay-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 6px 12px;
  border-radius: 999px;
  border: 1px solid rgba(141, 224, 203, 0.28);
  background: rgba(22, 54, 46, 0.48);
  color: #bfe8dd;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  transition: background-color 0.2s ease, color 0.2s ease, transform 0.2s ease;
}

.hs-replay-btn:hover {
  background: #f5d896;
  border-color: #f5d896;
  color: #171513;
  transform: translateY(-1px);
}

/* 聚合舞台容器 */
.hs-stage {
  position: relative;
  width: 100%;
  height: 468px;
  user-select: none;
}

/* 中心轨道圆环 */
.hs-orbit-disc {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 348px;
  height: 348px;
  margin-left: -174px;
  margin-top: -174px;
  border-radius: 50%;
  border: 1.5px dashed rgba(246, 242, 235, 0.22);
  background: radial-gradient(circle, rgba(207, 86, 31, 0.19) 0%, rgba(31, 84, 71, 0.13) 52%, transparent 74%);
  animation: hs-disc-in 0.9s var(--cs-ease-out) both, hs-spin 42s linear 0.9s infinite;
}

@keyframes hs-disc-in {
  from { transform: scale(0.7); opacity: 0; }
  to { transform: scale(1); opacity: 1; }
}

@keyframes hs-spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.hs-orbit-label {
  position: absolute;
  top: 12px;
  left: 50%;
  transform: translateX(-50%);
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.16em;
  color: rgba(246, 242, 235, 0.68);
  background: #171513;
  padding: 2px 10px;
  border-radius: 999px;
  white-space: nowrap;
}

.hs-spark {
  position: absolute;
  right: 12px;
  top: 4px;
  width: 28px;
  height: 28px;
  animation: hs-spark-in 0.7s var(--cs-ease-out) 0.3s both, hs-spark-pulse 4.5s ease-in-out 1s infinite;
}

@keyframes hs-spark-in {
  from { opacity: 0; transform: scale(0.3) rotate(-60deg); }
  to { opacity: 0.95; transform: scale(1) rotate(0deg); }
}

@keyframes hs-spark-pulse {
  0%, 100% { transform: scale(1) rotate(0deg); opacity: 0.85; }
  50% { transform: scale(1.16) rotate(22deg); opacity: 1; }
}

/* 通用飞入片段：叠加鼠标微距 + 滚动散开视差 */
.hs-piece {
  position: absolute;
  transition: transform 0.25s var(--cs-ease-out);
  will-change: transform;
}

.hs-card {
  border-radius: 14px;
  overflow: hidden;
  box-shadow: 0 22px 48px rgba(0, 0, 0, 0.46);
}

.hs-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 7px 11px;
  background: rgba(255, 255, 255, 0.06);
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  font-size: 11px;
  color: #a89f94;
}

.hs-bar-light {
  background: #ede7db;
  border-bottom-color: #dcd4c5;
  color: #575049;
}

.hs-dots {
  display: inline-flex;
  gap: 4px;
}
.hs-dots i {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
  opacity: 0.45;
  display: block;
}

/* 1. 左上飞入 + 下滑向左上飘散 */
.hs-flight-terminal {
  left: 0;
  top: 26px;
  width: 248px;
  z-index: 3;
  transform: translate(
      calc(var(--mx) * 0.5 - var(--hero-progress, 0) * 95px),
      calc(var(--my) * 0.5 - var(--hero-progress, 0) * 70px)
    )
    rotate(calc(-4.5deg - var(--hero-progress, 0) * 14deg));
}
.hs-flight-terminal > * {
  animation: hs-fly-tl 0.85s cubic-bezier(0.16, 1, 0.3, 1) 0.05s both;
}
@keyframes hs-fly-tl {
  from { opacity: 0; transform: translate(-110px, -70px) rotate(-14deg) scale(0.84); }
  to { opacity: 1; transform: translate(0, 0) rotate(0deg) scale(1); }
}

.hs-terminal {
  background: #142622;
  border: 1.5px solid rgba(141, 224, 203, 0.34);
  padding-bottom: 12px;
  font-family: var(--vp-font-family-mono);
}
.hs-terminal p {
  margin: 7px 12px 0;
  font-size: 11.5px;
  line-height: 1.45;
}
.hs-cmd { color: #f6f2eb; font-weight: 700; min-height: 18px; }
.hs-cmd b { color: #f2834b; }
.hs-log { color: #9fc7bc; }
.hs-done { color: #8de0cb; font-weight: 700; }
.hs-cursor {
  display: inline-block;
  width: 6px;
  height: 12px;
  background: #f2834b;
  vertical-align: -2px;
  margin-left: 3px;
  animation: hs-blink 0.9s step-end infinite;
}
@keyframes hs-blink { 50% { opacity: 0; } }

/* 2. 右上飞入 + 下滑向右上飘散 */
.hs-flight-plan {
  right: 14px;
  top: 16px;
  width: 196px;
  z-index: 4;
  transform: translate(
      calc(var(--mx) * 0.8 + var(--hero-progress, 0) * 88px),
      calc(var(--my) * 0.65 - var(--hero-progress, 0) * 100px)
    )
    rotate(calc(4.2deg + var(--hero-progress, 0) * 18deg));
}
.hs-flight-plan > * {
  animation: hs-fly-tr 0.85s cubic-bezier(0.16, 1, 0.3, 1) 0.14s both;
}
@keyframes hs-fly-tr {
  from { opacity: 0; transform: translate(110px, -75px) rotate(14deg) scale(0.84); }
  to { opacity: 1; transform: translate(0, 0) rotate(0deg) scale(1); }
}
.hs-plan {
  background: #f9f4ea;
  color: #1c1917;
  border: 2px solid #1c1917;
  padding: 13px 15px;
  display: flex;
  flex-direction: column;
  gap: 5px;
}
.hs-plan small { font-size: 10px; font-weight: 800; letter-spacing: 0.1em; color: #cf561f; }
.hs-plan strong { font-size: 15.5px; font-weight: 900; margin-bottom: 3px; }
.hs-plan span { font-size: 12px; font-weight: 600; color: #44403c; }
.hs-plan em { margin-top: 6px; font-style: normal; font-size: 10.5px; font-weight: 800; color: #1f5447; }

/* 3. 右下飞入 + 下滑向右飘散 */
.hs-flight-browser {
  right: 0;
  bottom: 70px;
  width: 214px;
  z-index: 3;
  transform: translate(
      calc(var(--mx) * 1.1 + var(--hero-progress, 0) * 115px),
      calc(var(--my) * 0.9 + var(--hero-progress, 0) * 20px)
    )
    rotate(calc(2.8deg + var(--hero-progress, 0) * 15deg));
}
.hs-flight-browser > * {
  animation: hs-fly-br 0.85s cubic-bezier(0.16, 1, 0.3, 1) 0.2s both;
}
@keyframes hs-fly-br {
  from { opacity: 0; transform: translate(120px, 65px) rotate(10deg) scale(0.85); }
  to { opacity: 1; transform: translate(0, 0) rotate(0deg) scale(1); }
}
.hs-browser {
  background: #fffdf9;
  color: #1c1917;
  border: 2px solid #1c1917;
}
.hs-browser-body {
  position: relative;
  padding: 12px 14px 36px;
  overflow: hidden;
}
.hs-browser-title { display: block; font-size: 12px; font-weight: 700; color: #57534e; }
.hs-browser-metric { display: block; font-size: 26px; font-weight: 900; color: #cf561f; line-height: 1.2; }
.hs-hills {
  position: absolute;
  left: -10%;
  right: -10%;
  bottom: -14px;
  height: 36px;
  background: radial-gradient(circle at 28% 100%, #1f5447 46%, transparent 47%),
    radial-gradient(circle at 75% 100%, #f2834b 44%, transparent 45%);
  opacity: 0.25;
}
.hs-live-tag {
  position: absolute;
  right: 10px;
  bottom: 9px;
  font-size: 10px;
  font-weight: 800;
  background: #171513;
  color: #f6f2eb;
  padding: 2px 8px;
  border-radius: 999px;
}

/* 4. 左下飞入 + 下滑向左飘散 */
.hs-flight-books {
  left: 6px;
  bottom: 96px;
  z-index: 4;
  transform: translate(
      calc(var(--mx) * -0.6 - var(--hero-progress, 0) * 110px),
      calc(var(--my) * 0.5 + var(--hero-progress, 0) * 15px)
    )
    rotate(calc(-3.5deg - var(--hero-progress, 0) * 20deg));
}
.hs-flight-books > * {
  animation: hs-fly-bl 0.85s cubic-bezier(0.16, 1, 0.3, 1) 0.24s both;
}
@keyframes hs-fly-bl {
  from { opacity: 0; transform: translate(-110px, 55px) rotate(-14deg); }
  to { opacity: 1; transform: translate(0, 0) rotate(0deg); }
}
.hs-books {
  display: flex;
  flex-direction: column;
  gap: 5px;
}
.hs-books span {
  display: inline-block;
  padding: 5px 14px;
  border-radius: 6px;
  font-size: 11.5px;
  font-weight: 850;
  border: 1.8px solid #171513;
  box-shadow: 0 8px 18px rgba(0, 0, 0, 0.28);
}
.hs-books span:nth-child(1) { background: #fde68a; color: #1c1917; transform: translateX(8px); }
.hs-books span:nth-child(2) { background: #f2834b; color: #1c1917; }
.hs-books span:nth-child(3) { background: #8de0cb; color: #16362e; transform: translateX(12px); }

/* 5. 底部飞入 + 下滑沉降 */
.hs-flight-diff {
  left: 38px;
  bottom: 4px;
  width: 256px;
  z-index: 6;
  transform: translate(
      calc(var(--mx) * 0.7 - var(--hero-progress, 0) * 55px),
      calc(var(--my) * -0.4 + var(--hero-progress, 0) * 90px)
    )
    rotate(calc(-1.5deg - var(--hero-progress, 0) * 12deg));
}
.hs-flight-diff > * {
  animation: hs-fly-bot 0.85s cubic-bezier(0.16, 1, 0.3, 1) 0.3s both;
}
@keyframes hs-fly-bot {
  from { opacity: 0; transform: translateY(84px) scale(0.88); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}
.hs-diff {
  background: #23201c;
  border: 1.5px solid rgba(246, 242, 235, 0.22);
  padding-bottom: 10px;
}
.hs-diff p { margin: 6px 12px 0; font-size: 11.5px; font-weight: 600; }
.hs-diff-old { color: #fca5a5; opacity: 0.9; }
.hs-diff-new { color: #8de0cb; font-weight: 750; }

/* 6. C 位居中飞入 + 下滑微缩沉降 */
.hs-flight-mascot {
  left: 50%;
  top: 52%;
  width: 224px;
  margin-left: -112px;
  margin-top: -120px;
  z-index: 5;
  transform: translate(
      calc(var(--mx) * 0.45),
      calc(var(--my) * 0.45 + var(--hero-progress, 0) * 78px)
    )
    scale(calc(1 - var(--hero-progress, 0) * 0.1));
}
.hs-mascot-svg {
  width: 100%;
  height: auto;
  filter: drop-shadow(0 24px 36px rgba(0, 0, 0, 0.52));
  animation: hs-mascot-in 0.85s cubic-bezier(0.16, 1, 0.3, 1) 0.12s both, hs-bob 4.8s ease-in-out 1s infinite;
}
@keyframes hs-mascot-in {
  from { opacity: 0; transform: translateY(64px) scale(0.72); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}
@keyframes hs-bob {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-7px); }
}

.hs-swap-enter-active,
.hs-swap-leave-active {
  transition: opacity 0.22s ease, transform 0.26s var(--cs-ease-out);
}
.hs-swap-enter-from { opacity: 0; transform: translateY(6px) scale(0.97); }
.hs-swap-leave-to { opacity: 0; transform: translateY(-5px); }

@media (max-width: 640px) {
  .hs-root { max-width: 100%; overflow: hidden; }
  .hs-top-controls { justify-content: flex-start; }
  .hs-stage { height: 390px; max-width: 100%; }
  .hs-orbit-disc { width: 280px; height: 280px; margin-left: -140px; margin-top: -140px; }
  .hs-flight-terminal { width: 190px; top: 10px; }
  .hs-flight-plan { width: 152px; right: 0; top: 8px; }
  .hs-flight-browser { width: 168px; bottom: 60px; }
  .hs-flight-books { display: none; }
  .hs-flight-diff { left: 0; width: 222px; bottom: 0; }
  .hs-flight-mascot { width: 162px; margin-left: -81px; margin-top: -84px; }
}

@media (prefers-reduced-motion: reduce) {
  .hs-piece, .hs-orbit-disc, .hs-spark, .hs-mascot-svg, .hs-cursor {
    animation: none !important;
    transition: opacity 0.2s ease !important;
  }
}
</style>
