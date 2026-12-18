import { fixtures } from './fixtures.js'

const taskInfo = {
  4: { title: 'Ударения', art: 'А́', subtitle: 'Орфоэпические нормы', instruction: 'Поставь ударение',
    detail: 'Нажми на ударную гласную.', hint: 'Произнеси слово в этой форме. Какая гласная выделяется голосом?' },
  9: { title: 'Гласные в корне', art: 'О', subtitle: 'Правописание корней', instruction: 'Вставь букву',
    detail: 'Выбери пропущенную гласную.', hint: 'Прочитай слово целиком и вспомни правило для его корня.' },
}
const screens = {
  home: 'Главная', task: 'Задание', cards: 'Карточки', training: 'Тренировка',
  handoff: 'Перед экзаменом', exam: 'Экзамен', review: 'Разбор',
  revision: 'Повторение', progress: 'Прогресс', reference: 'Справочник',
}
const notes = {
  home: 'Сравни обложки заданий и читаемость навигации. Поменяй тему, чтобы проверить контраст.',
  task: 'Оцени, насколько легко отличить тренировку, карточки и справочник.',
  cards: 'Раскрой карточку и сравни, как выделен правильный ответ и где расположена самооценка.',
  training: 'Проверь, удобно ли нажимать на буквы. Посмотри, как выделяются подсказка и обратная связь.',
  handoff: 'Оцени переход от слов к экзамену и заметность основного действия.',
  exam: 'Проверь длинные строки задания № 9 на ширине 320 px. Отметь несколько вариантов.',
  review: 'Раскрой пояснения. Сравни, как обозначены верные и неверные варианты.',
  revision: 'Оцени иерархию заголовка, карточки задания и кнопки повтора.',
  progress: 'Сравни оформление самооценок, тренировки с подсказкой и экзаменационного результата.',
  reference: 'Проверь, читаются ли правило и пример в обеих темах.',
}
const styles = {
  journal: { label: 'Журнал', fonts: 'Playfair Display для заголовков, Manrope для текста и кнопок.',
    light: [['Бумага', '#FBF8F1'], ['Ультрамарин', '#203CFF'], ['Сиреневый', '#E9E0FF'], ['Чернила', '#171824']],
    dark: [['Чернила', '#181A2A'], ['Васильковый', '#A9B6FF'], ['Сиреневый', '#323451'], ['Бумага', '#F6F1F7']] },
  fields: { label: 'Поля', fonts: 'Manrope. Плотные заголовки и шрифт одного семейства по всему интерфейсу.',
    light: [['Мята', '#EFF8EF'], ['Лесной', '#123E32'], ['Лайм', '#D6F95A'], ['Чернила', '#102D23']],
    dark: [['Лесной', '#142720'], ['Мятный', '#B4E6C7'], ['Лайм', '#D6F95A'], ['Бумага', '#EFF8EF']] },
}
const defaultView = { style: 'journal', theme: 'light', task: '4', screen: 'home' }
const media = matchMedia('(prefers-reduced-motion: reduce)')
const screen = document.querySelector('#screen')
const device = document.querySelector('.device')
let view = readView()
let state = newPractice()
let motionEnabled = true
let animation

function newPractice() {
  return { revealed: false, choice: null, hint: false, rows: new Set(), submitted: false }
}
function readView() {
  const match = /^#(journal|fields)\/(light|dark)\/(4|9)\/([a-z]+)$/.exec(location.hash)
  if (!match || !Object.hasOwn(screens, match[4])) return { ...defaultView }
  const [, style, theme, task, screen] = match
  return { style, theme, task, screen }
}
function updateView(changes, { replace = false, focus = false } = {}) {
  const previous = view
  view = { ...view, ...changes }
  if (previous.task !== view.task) state = newPractice()
  const url = `#${view.style}/${view.theme}/${view.task}/${view.screen}`
  if (url !== location.hash) history[replace ? 'replaceState' : 'pushState'](null, '', url)
  render(previous.screen !== view.screen || previous.task !== view.task ? 'screen' : 'swap', focus)
}
function button(label, action, { value = '', className = '', attributes = '' } = {}) {
  return `<button type="button" class="${className}" data-action="${action}" data-value="${value}" ${attributes}>${label}</button>`
}
function go(label, target, className = 'primary') {
  return button(label, 'go', { value: target, className })
}
function title(heading, text = '') {
  return `<h1>${heading}</h1>${text ? `<p class="lead">${text}</p>` : ''}`
}
function meta(label) {
  return `<p class="meta">${label}</p>`
}
function source(record) {
  return `<details class="source"><summary>Источник</summary><p><a href="${record.sourceUrl}">${record.source}</a><br>${record.locator} · проверено ${record.verifiedAt}</p></details>`
}
function progress(step = 10) {
  return `<div class="practice-progress"><span>Слово ${step} из 10</span><progress max="10" value="${step}">${step} / 10</progress></div>`
}
function marked(card) {
  if (view.task === '9') return card.restored
  return Array.from(card.correct.toLowerCase(), (letter, index) => index === card.correctVowelIndex
    ? `<mark>${letter}́</mark>` : letter).join('')
}
function sectionLink(label, detail, action, value, symbol) {
  return button(`<span class="row-symbol" aria-hidden="true">${symbol}</span><span><strong>${label}</strong><small>${detail}</small></span><span class="row-arrow" aria-hidden="true">↗</span>`,
    action, { value, className: 'section-link' })
}
function taskTile(task) {
  const item = taskInfo[task]
  return button(`<span class="tile-meta">Задание № ${task}</span><strong>${item.title}</strong><span class="tile-detail">${item.subtitle}</span><span class="tile-art" aria-hidden="true">${item.art}</span><span class="tile-arrow" aria-hidden="true">↗</span>`,
    'open-task', { value: task, className: `task-tile tile-${task}`, attributes: `aria-label="${item.title}, задание № ${task}"` })
}
function homeScreen() {
  return `<div class="home-intro">${meta('ЕГЭ 2027')}${title('Русский язык', 'Выбери задание')}</div><div class="task-tiles">${taskTile(4)}${taskTile(9)}</div>
    ${sectionLink('Справочник', 'Правила по заданиям 4 и 9', 'go', 'reference', '¶')}`
}
function taskScreen(info) {
  return `${meta(`Задание № ${view.task}`)}${title(info.title, info.subtitle)}
    <div class="topic-stamp" aria-hidden="true">${info.art}</div>
    <div class="rows">${sectionLink('Карточки', 'Вспомни ответ и оцени себя', 'start', 'cards', '▤')}
    ${sectionLink('Тренировка', 'Ответь и сразу получи разбор', 'start', 'training', '⌁')}
    ${sectionLink('Справочник', 'Открой правило и пример', 'go', 'reference', '¶')}</div>
    <p class="quiet">10 слов и отдельное задание в формате ЕГЭ</p>`
}
function cardsScreen(card) {
  return `${progress()}${title('Карточка', state.revealed ? 'Оцени, насколько уверенно ты вспомнил ответ.' : 'Вспомни правильный вариант.')}
    <div class="word-card" data-change><div class="study-word">${state.revealed ? marked(card) : (card.gapped ?? card.correct.toLowerCase())}</div>
    ${state.revealed ? `<p>${card.explanation}</p>` : ''}</div>
    ${state.revealed ? `<div class="actions">${go('Ещё учу', 'handoff', 'secondary')}${go('Знаю', 'handoff')}</div>`
      : button('Показать ответ', 'reveal', { className: 'primary full' })}
    ${source(card)}`
}
function trainingChoices(card) {
  const choice = (letter, value, description) => {
    const active = state.choice === String(value)
    return button(letter, 'answer', { value, className: `letter ${active ? 'chosen' : ''}`,
      attributes: `aria-label="${description}" aria-pressed="${active}" ${state.choice === null ? '' : 'aria-disabled="true"'}` })
  }
  if (view.task === '9') return `<p class="study-word">${card.gapped}</p><div class="letters" role="group" aria-label="Варианты ответа">
    ${card.choices.map(letter => choice(letter, letter, `Буква «${letter}»`)).join('')}</div>`
  const form = card.correct.toLowerCase()
  return `<div class="stress" role="group" aria-label="${form}">${Array.from(form, (letter, index) =>
    /^[аеёиоуыэюя]$/u.test(letter) ? choice(letter, index, `Буква «${letter}», позиция ${index + 1}`)
      : `<span aria-hidden="true">${letter}</span>`).join('')}</div>`
}
function trainScreen(info, card) {
  const correct = state.choice === String(card.correctVowelIndex ?? card.letter)
  const feedback = `<div data-change tabindex="-1" class="feedback ${correct ? 'positive' : 'correction'}" role="status">
    <strong>${correct ? 'Верно!' : 'Попробуй запомнить'}</strong>
    <p class="answer-word">${marked(card)}</p><p>${card.explanation}</p>
    ${correct && state.hint ? '<p>Ответ с подсказкой.</p>' : ''}</div>`
  return `${progress()}${title(info.instruction, info.detail)}<div class="word-card">${trainingChoices(card)}</div>
    ${state.choice !== null ? `${feedback}${go('Далее →', 'handoff', 'primary full')}`
      : `${button(state.hint ? 'Скрыть подсказку' : 'Подсказка', 'hint', { className: 'secondary full',
        attributes: `aria-expanded="${state.hint}" aria-controls="hint-panel"` })}
        <p id="hint-panel" class="hint" data-change ${state.hint ? '' : 'hidden'}>${info.hint}</p>`}
    ${source(card)}`
}
function examLine(option) {
  return option.shown ?? option.words.map(word => word.context).join(', ')
}
function examScreen(exam) {
  return `${meta(`Задание № ${view.task}`)}${title('Экзамен', exam.prompt)}
    <div class="exam-options" role="group" aria-label="Варианты ответа">${exam.options.map(option => `<label class="exam-row">
      <input type="checkbox" name="row" value="${option.id}" ${state.rows.has(option.id) ? 'checked' : ''}>
      <span class="row-number">${option.id}</span><span>${examLine(option)}</span></label>`).join('')}</div>
    ${button('Проверить ответ', 'submit', { className: 'primary full', attributes: state.rows.size ? '' : 'disabled' })}
    ${source(exam)}`
}
function reviewScreen(exam) {
  const selected = state.submitted ? state.rows : new Set([1, 2])
  const correctIds = exam.correctOptionIds
  const correct = selected.size === correctIds.length && correctIds.every(id => selected.has(id))
  return `${title('Разбор задания')}<div class="feedback ${correct ? 'positive' : 'correction'}" data-change>
    <strong>${correct ? 'Всё верно' : 'Есть расхождения'}</strong><p>Твой ответ — ${[...selected].sort().join(', ')}<br>Верный ответ — ${correctIds.join(', ')}</p></div>
    <div class="review-rows">${exam.options.map(option => `<details class="review-row"><summary>
      <span class="status-mark ${correctIds.includes(option.id) ? 'is-correct' : ''}" aria-label="${correctIds.includes(option.id) ? 'Верный вариант' : 'Неверный вариант'}">${correctIds.includes(option.id) ? '✓' : '×'}</span>
      <span>${option.id}. ${examLine(option)}</span></summary><p>${option.explanation}</p>
      ${option.words ? `<ul>${option.words.map(word => `<li><strong>${word.context.replace(word.gapped, word.restored)}</strong> — ${word.explanation}</li>`).join('')}</ul>` : ''}</details>`).join('')}</div>
    ${sectionLink('Попробовать ещё раз', 'Открыть этот пример заново', 'start', 'exam', '↻')}
    ${source(exam)}`
}
function progressScreen() {
  return `${title('Прогресс', 'Пример заполненного экрана')}
    <div class="stat-block"><span>Тренировка</span><strong>7 <small>из 10</small></strong><progress max="10" value="7">7 / 10</progress>
    <p>Самостоятельные верные ответы</p></div>
    <div class="stat-list"><p>Карточки <strong>6 из 10 · знаю</strong></p><p>С подсказкой <strong>2 ответа</strong></p><p>Экзамен <strong>1 из 2 · верно</strong></p></div>
    ${sectionLink('Разбор экзамена', 'Задание № ' + view.task, 'go', 'review', '↗')}`
}
function referenceScreen(info, card) {
  return `${title('Справочник')}<div class="reference-note">${meta(`Задание № ${view.task}`)}<h2>${info.title}</h2><p>${view.task === '4' ? info.hint : card.explanation}</p>
    <p class="answer-word">${marked(card)}</p></div>
    ${sectionLink('Открыть задание', info.title, 'go', 'task', '↗')}${source(card)}`
}
function renderScreen() {
  const info = taskInfo[view.task]
  const { card, exam } = fixtures[view.task]
  switch (view.screen) {
    case 'home': return homeScreen()
    case 'task': return taskScreen(info)
    case 'cards': return cardsScreen(card)
    case 'training': return trainScreen(info, card)
    case 'handoff': return `${title('К экзамену', 'Слова закончились. Теперь — один вопрос в формате ЕГЭ.')}
      <div class="handoff-art" aria-hidden="true">→</div>${go('Начать экзамен', 'exam', 'primary full')}`
    case 'exam': return examScreen(exam)
    case 'review': return reviewScreen(exam)
    case 'revision': return `${title('Повторение', 'Вернись к словам, которые ещё учишь.')}
      <div class="reference-note">${meta(`Задание № ${view.task}`)}<h2>${info.title}</h2><p>Одна карточка в примере.</p></div>
      ${button('Повторить слова', 'start', { value: 'cards', className: 'primary full' })}`
    case 'progress': return progressScreen()
    case 'reference': return referenceScreen(info, card)
  }
}
function renderChrome() {
  const { style, theme, task, screen: current } = view
  device.dataset.style = style
  device.dataset.theme = theme
  device.dataset.motion = motionEnabled && !media.matches ? 'on' : 'off'
  document.querySelector('#preview-label').textContent = styles[style].label
  document.querySelector('#scenario-title').textContent = screens[current]
  document.querySelector('#scenario-note').textContent = notes[current]
  document.querySelector('#swatches').innerHTML = styles[style][theme].map(([label, color]) =>
    `<li><span style="background:${color}"></span><span>${label}<small>${color}</small></span></li>`).join('')
  document.querySelector('#type-sample').dataset.style = style
  document.querySelector('#type-caption').textContent = styles[style].fonts
  document.querySelectorAll('[data-setting]').forEach(control => {
    control.setAttribute('aria-pressed', String(view[control.dataset.setting] === control.dataset.value))
  })
  document.querySelectorAll('#scenarios button').forEach(control => {
    if (control.dataset.value === current) control.setAttribute('aria-current', 'true')
    else control.removeAttribute('aria-current')
  })
  const tabs = { home: ['Главная', '⌂'], revision: ['Повторение', '↻'], progress: ['Прогресс', '▥'] }
  const mainTab = Object.hasOwn(tabs, current)
  const back = { task: 'home', cards: 'task', training: 'task', handoff: 'task', exam: 'task', review: 'progress', reference: 'task' }
  document.querySelector('#app-header').innerHTML = mainTab
    ? `<div class="app-brand"><span aria-hidden="true"></span>Словно</div><span class="app-index">ЕГЭ / 2027</span>`
    : `${button('←', 'go', { value: back[current], className: 'back', attributes: 'aria-label="Назад"' })}
      <strong>${screens[current]}</strong><span class="app-index">№ ${task}</span>`
  document.querySelector('#app-footer').innerHTML = mainTab ? `<nav class="tabs" aria-label="Основное меню">
    ${Object.entries(tabs).map(([key, [label, icon]]) => button(`<span aria-hidden="true">${icon}</span>${label}`, 'go', {
      value: key, attributes: key === current ? 'aria-current="page"' : '',
    })).join('')}</nav>` : ''
}
function render(kind, focus = false) {
  animation?.kill()
  renderChrome()
  screen.innerHTML = renderScreen()
  if (kind === 'screen' || kind === 'initial') screen.scrollTop = 0
  if (focus) (screen.querySelector('[data-change][tabindex]') || screen).focus({ preventScroll: true })
  if (device.dataset.motion !== 'on' || !window.gsap) return
  const target = kind === 'detail' ? screen.querySelector('[data-change]:not([hidden])') : screen
  if (!target) return
  animation = window.gsap.timeline().fromTo(target,
    { opacity: 0.6, y: kind === 'swap' ? 0 : 9 },
    { opacity: 1, y: 0, duration: kind === 'initial' ? 0.36 : 0.24, ease: 'power2.out', clearProps: 'opacity,transform' })
}

document.querySelector('#scenarios').innerHTML = Object.entries(screens)
  .map(([key, label]) => go(label, key, 'scenario')).join('')
document.addEventListener('click', event => {
  const control = event.target.closest('button')
  if (!control) return
  const { action, value, setting } = control.dataset
  if (setting) { updateView({ [setting]: value }, { replace: true }); return }
  const focus = screen.contains(control) || control.closest('#app-header, #app-footer') !== null
  switch (action) {
    case 'go': updateView({ screen: value }, { focus }); break
    case 'open-task': updateView({ screen: 'task', task: value }, { focus }); break
    case 'start': state = newPractice(); updateView({ screen: value }, { focus }); break
    case 'reveal': state.revealed = true; render('detail'); screen.querySelector('.actions button')?.focus(); break
    case 'hint': {
      state.hint = !state.hint
      const panel = document.querySelector('#hint-panel')
      panel.hidden = !state.hint
      control.textContent = state.hint ? 'Скрыть подсказку' : 'Подсказка'
      control.setAttribute('aria-expanded', String(state.hint))
      break
    }
    case 'answer':
      if (state.choice !== null) break
      state.choice = value
      render('detail', true)
      break
    case 'submit':
      if (!state.rows.size) break
      state.submitted = true
      updateView({ screen: 'review' }, { focus })
      break
    case 'reset':
      state = newPractice()
      motionEnabled = true
      document.querySelector('#large').checked = false
      document.querySelector('#width').value = 'auto'
      device.removeAttribute('data-large')
      device.style.removeProperty('--preview-width')
      updateView(defaultView, { replace: true })
      refreshMotion()
      break
  }
})
document.addEventListener('change', event => {
  const input = event.target
  if (input.matches('[name="row"]')) {
    if (input.checked) state.rows.add(Number(input.value))
    else state.rows.delete(Number(input.value))
    screen.querySelector('[data-action="submit"]').disabled = !state.rows.size
  }
  if (input.id === 'width') {
    if (input.value === 'auto') device.style.removeProperty('--preview-width')
    else device.style.setProperty('--preview-width', input.value + 'px')
  }
  if (input.id === 'large') device.toggleAttribute('data-large', input.checked)
  if (input.id === 'motion') {
    motionEnabled = input.checked
    refreshMotion()
  }
})
function refreshMotion() {
  const toggle = document.querySelector('#motion')
  toggle.checked = motionEnabled && !media.matches
  toggle.disabled = media.matches
  renderChrome()
  if (device.dataset.motion === 'off') {
    animation?.progress(1)
    animation?.kill()
  }
}
media.addEventListener('change', refreshMotion)
window.addEventListener('popstate', () => {
  const next = readView()
  if (view.task !== next.task) state = newPractice()
  view = next
  render('screen')
})
document.querySelector('.skip')?.addEventListener('click', event => { event.preventDefault(); screen.focus() })
render('initial')
refreshMotion()
