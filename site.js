'use strict'
const zh = new URLSearchParams(location.search).get('lang') === 'zh-Hans'
const $ = selector => document.querySelector(selector)
if (zh) {
  document.documentElement.lang = 'zh-Hans'
  document.querySelectorAll('[data-zh]').forEach(node => { node.textContent = node.dataset.zh })
  document.querySelectorAll('[data-label]').forEach(node => { node.setAttribute('aria-label', node.dataset.label) })
  document.querySelectorAll('a[href*=".html"]').forEach(link => {
    if (link.origin === location.origin && link.pathname.endsWith('.html')) link.search = '?lang=zh-Hans'
  })
  $('.locale').href = location.pathname.split('/').pop() || 'index.html'
  $('.locale').hreflang = 'en'
}
$('.locale').lang = $('.locale').hreflang

if ($('.stage')) {
  const images = document.querySelectorAll('.scenery img')
  const names = zh ? ['望潮乐园','白桦营地','避风港灯塔'] : ['Harborview Park','Birch Camp','Safe Harbor']
  let index = 0
  function show(step) {
    images[index].classList.remove('active')
    index = (index + step + images.length) % images.length
    images[index].classList.add('active')
    $('#caption').textContent = names[index]
    $('#counter').textContent = String(index+1).padStart(2,'0')
  }
  $('#prev').onclick = () => show(-1)
  $('#next').onclick = () => show(1)

  const captionsByScene = {
    street: ['A bicycle waits across the road. Smoke rises ahead.', '马路对面停着一辆自行车，前方升起浓烟。'],
    interior: ['The doors are shut. The kitchen light is still on.', '门窗都关好了，厨房的灯还亮着。'],
    diary: ['The journal points to an orange recorder by the south gate.', '手记里提到，乐园南门有一台橙色留言机。'],
    driver: ['A truck blocks part of the road. The infected are closing in.', '卡车挡住了半条路，感染者正朝你走来。'],
    memento: ['A cloth rabbit on the shelf brings back a neighbor’s story.', '架子上那只布兔子，让你想起一位邻居的故事。']
  }
  const renderShot = () => {
    const device = $('.devices [aria-pressed=true]').dataset.device
    const scene = $('.moments [aria-pressed=true]').dataset.shot
    const lang = zh ? 'zh-Hans' : 'en-US'
    const image = $('#shot')
    image.width = device === 'Phone' ? 2868 : 2752
    image.height = device === 'Phone' ? 1320 : 2064
    const caption = captionsByScene[scene][zh ? 1 : 0]
    $('#moment').textContent = caption
    image.alt = (device === 'Phone' ? 'iPhone · ' : 'iPad · ') + caption
    image.src = $('#full-shot').href = 'Screens/' + device + '-' + lang + '-' + scene + '.webp'
  }
  document.querySelectorAll('.moments button, .devices button').forEach(button => {
    button.onclick = () => {
      button.parentElement.querySelectorAll('button').forEach(sibling => sibling.setAttribute('aria-pressed', String(sibling === button)))
      renderShot()
    }
  })
  renderShot()

  const modal = $('dialog')
  const movie = $('video')
  const captions = $('#captions')
  $('#watch').onclick = e => {
    if (!modal.showModal || !movie.canPlayType('video/mp4')) return
    e.preventDefault()
    modal.showModal()
    movie.play().catch(() => { /* Native controls remain available. */ })
  }
  $('#close').onclick = () => modal.close()
  modal.onclose = () => movie.pause()
  modal.onclick = e => { if (e.target === modal) modal.close() }

  // Mirror the five SRT cues in memory so local file previews need no network request.
  if (window.VTTCue && movie.addTextTrack) {
    const track = movie.addTextTrack('subtitles', '简体中文', 'zh-Hans')
    const lines = [
      [0.2, 3.367, '「末班车」小女孩的留言\n你让我数到三十再睁眼。'],
      [3.667, 6.5, '我数到了六百。'],
      [6.933, 9.3, '跟着线索，去找那个孩子。'],
      [20.067, 23.767, '没找到她，你会走吗？'],
      [24.133, 27.867, '《雾港余昼》  第一人称单人生存\nWindows 开发版实录 · iOS 版尚未上线']
    ]
    lines.forEach(line => track.addCue(new VTTCue(...line)))
    const repaint = () => captions.setAttribute('aria-pressed', String(track.mode === 'showing'))
    movie.textTracks.addEventListener('change', repaint)
    track.mode = zh ? 'showing' : 'disabled'
    repaint()
    captions.onclick = () => {
      track.mode = track.mode === 'showing' ? 'disabled' : 'showing'
      repaint()
    }
  } else captions.hidden = true
}
