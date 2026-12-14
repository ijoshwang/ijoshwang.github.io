'use strict'
const el = id => document.getElementById(id)
const clock = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2,'0')

;(() => {
  const stage = el('stage'), video = el('video')
  const cover = el('cover'), controls = el('controls'), play = el('play')
  const label = el('cue').firstElementChild, track = el('english').track, cc = el('cc')
  const seek = el('seek'), volume = el('volume'), mute = el('mute'), expand = el('expand')
  const phone = matchMedia('(pointer:coarse)')
  const params = new URLSearchParams(location.search)
  let enabled = true, started = false, timer
  if (self !== top) document.body.classList.add('embed')

  // The track provides the clock. All cues share the same bottom anchor.
  function paint() {
    const text = enabled ? track.activeCues?.[0]?.text || '' : ''
    if (label.textContent !== text) label.textContent = text
  }
  function captionMode() {
    track.mode = enabled ? 'hidden' : 'disabled'
    cc.setAttribute('aria-pressed', String(enabled))
    paint()
  }
  track.addEventListener('cuechange', paint)
  el('english').addEventListener('load', paint)
  el('english').addEventListener('error', () => { cc.hidden = true })
  cc.addEventListener('click', () => { enabled = !enabled; captionMode() })

  const length = () => Number.isFinite(video.duration) ? video.duration : 60
  function update() {
    const t = video.currentTime
    seek.max = length()
    seek.value = t
    seek.style.setProperty('--p', t / length() * 100 + '%')
    seek.setAttribute('aria-valuetext',clock(t) + ' of ' + clock(length()))
    el('elapsed').textContent = clock(t)
    paint()
  }
  function wake() {
    clearTimeout(timer)
    stage.classList.remove('idle')
    if (video.error || video.paused || video.ended) return
    timer = setTimeout(() => {
      if (!video.paused && !controls.matches(':has(:focus-visible)') &&
          (phone.matches || !controls.matches(':hover'))) stage.classList.add('idle')
    }, 1800)
  }
  function notifyPlayback() {
    if (self !== top) parent.postMessage({ type: 'film-playback', playing: !video.paused && !video.ended && !video.error }, location.origin)
  }
  function playState() {
    play.setAttribute('aria-label',video.ended ? 'Replay' : video.paused ? 'Play' : 'Pause')
    el('playPath').setAttribute('d',video.paused ? 'M6 4v16l13-8Z' : 'M6 5h3v14H6ZM15 5h3v14h-3Z')
    update()
    wake()
    notifyPlayback()
  }
  function requestPlay() {
    if (video.ended) video.currentTime = 0
    video.play().catch(() => { playState() })
  }
  function begin(at,run) {
    if (!started) {
      started = true
      cover.hidden = true
      controls.hidden = false
      video.addEventListener('loadedmetadata', () => {
        if (at > 0) video.currentTime = Math.min(at, length())
        update()
      }, {once:true})
      video.preload = run ? 'auto' : 'metadata'
      video.src = 'film.mp4'
      captionMode()
    }
    if (run) requestPlay()
  }
  cover.addEventListener('click', e => {
    begin(0,true)
    if (!e.detail) play.focus({preventScroll:true})
  })
  function toggle() {
    if (video.error) return
    if (!started) begin(0,true)
    else if (video.paused) requestPlay()
    else video.pause()
  }
  play.addEventListener('click',toggle)
  video.addEventListener('click', () => {
    if (phone.matches && stage.classList.contains('idle')) wake()
    else toggle()
  })
  video.addEventListener('error', () => {
    for (const control of controls.children) control.hidden = control !== expand
    expand.style.marginInlineStart = 'auto'
    el('failure').hidden = false
    enabled = false
    captionMode()
    size()
    notifyPlayback()
  })
  for (const event of ['play','pause','ended']) video.addEventListener(event,playState)
  for (const event of ['timeupdate','seeking','seeked']) video.addEventListener(event,update)
  for (const event of ['pointermove','pointerleave','focusin','focusout','keydown']) stage.addEventListener(event,wake)
  controls.addEventListener('pointerdown',wake)
  seek.addEventListener('input', () => { video.currentTime = Number(seek.value); update(); wake() })

  function audioState() {
    const silent = video.muted || video.volume === 0
    mute.setAttribute('aria-label',silent ? 'Unmute' : 'Mute')
    el('waves').setAttribute('d',silent ? 'M16 9l6 6m-6 0l6-6' : 'M16 8q4 4 0 8m3-11q6 7 0 14')
    volume.value = silent ? 0 : video.volume
    volume.style.setProperty('--p',volume.value * 100 + '%')
  }
  mute.addEventListener('click', () => {
    if (video.volume === 0) { video.volume = 1; video.muted = false }
    else video.muted = !video.muted
  })
  volume.addEventListener('input', () => { video.muted = false; video.volume = Number(volume.value) })
  video.addEventListener('volumechange', audioState)
  audioState()

  expand.hidden = !document.fullscreenEnabled || !stage.requestFullscreen || !document.exitFullscreen
  function size() {
    const big = !!document.fullscreenElement
    if (video.error) controls.hidden = !big
    expand.setAttribute('aria-label', big ? 'Exit full screen' : 'Enter full screen')
    el('expandPath').setAttribute('d', big ? 'M4 10h6V4m4 0v6h6m0 4h-6v6m-4 0v-6H4' : 'M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6')
    wake()
  }
  async function fullscreen() {
    if (expand.hidden) return
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else if (!video.error) await stage.requestFullscreen()
    } catch {
      if (!document.fullscreenElement) expand.hidden = true
    }
  }
  document.addEventListener('fullscreenchange',size)
  expand.addEventListener('click',fullscreen)
  video.addEventListener('dblclick',fullscreen)
  document.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || e.defaultPrevented) return
    if (!e.repeat && e.code === 'Space' && !e.target.closest('button,a')) {
      e.preventDefault()
      toggle()
    }
    if (!started) return
    if (!e.repeat && e.code === 'KeyF') void fullscreen()
    if (video.error) return
    if (!e.repeat && e.code === 'KeyC') cc.click()
    if (!e.repeat && e.code === 'KeyM') mute.click()
    if (['ArrowLeft','ArrowRight'].includes(e.key) && e.target !== volume) {
      e.preventDefault()
      const dir = e.key === 'ArrowRight' ? 1 : -1
      const t = video.paused ? (Math.floor(video.currentTime*24+.0001)+dir+.5)/24 : video.currentTime+5*dir
      video.currentTime = Math.min(length(),Math.max(0,t))
      wake()
    }
  })
  window.addEventListener('pagehide', () => {
    if (self !== top) parent.postMessage({ type: 'film-playback', playing: false }, location.origin)
  })
  const at = Number(params.get('at'))
  if (at > 0 && at < 60) begin(at,false)
})()
