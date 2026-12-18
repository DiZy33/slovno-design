import { createPreviewServer } from '../scripts/serve.mjs'
import { mkdir } from 'node:fs/promises'
import { after, before, test } from 'node:test'
import assert from 'node:assert/strict'
import { chromium } from 'playwright'

const server = createPreviewServer('/slovno-design/')

let browser
let url
before(async () => {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  url = 'http://127.0.0.1:' + server.address().port + '/slovno-design/'
  browser = await chromium.launch({ channel: 'chrome', headless: true })
})
after(async () => {
  await browser?.close()
  await new Promise(resolve => server.close(resolve))
})

test('compare one scenario and preserve selections while switching theme and design', async () => {
  const page = await browser.newPage({ viewport: { width: 1440, height: 980 } })
  await page.goto(url)
  await page.getByRole('heading', { name: 'Русский язык', exact: true }).waitFor()
  if (process.env.CAPTURE_PREVIEW === '1') {
    await mkdir('evidence', { recursive: true })
    await page.getByLabel('Анимация', { exact: true }).uncheck()
    await page.evaluate(() => document.fonts.ready)
    await page.screenshot({ path: 'evidence/journal.png', fullPage: true, animations: 'disabled' })
    await page.getByRole('button', { name: 'Поля', exact: true }).click()
    await page.evaluate(() => document.fonts.ready)
    await page.screenshot({ path: 'evidence/fields.png', fullPage: true, animations: 'disabled' })
    await page.getByRole('button', { name: 'Журнал', exact: true }).click()
    await page.getByLabel('Анимация', { exact: true }).check()
  }
  await page.getByLabel('Ширина макета').selectOption('320')
  assert.equal(await page.locator('.device').evaluate(node => node.getBoundingClientRect().width), 320)
  await page.getByLabel('Крупный текст').check()
  assert.equal(await page.locator('.device').evaluate(node => node.hasAttribute('data-large')), true)
  await page.getByRole('button', { name: 'Тренировка', exact: true }).click()
  assert.match(await page.locator('#scenario-note').textContent(), /нажимать на буквы/)
  await page.getByRole('button', { name: 'Буква «а», позиция 2' }).click()
  await page.getByText('Попробуй запомнить', { exact: true }).waitFor()
  await page.getByRole('button', { name: 'Поля', exact: true }).click()
  await page.getByRole('button', { name: 'Тёмная', exact: true }).click()
  await page.getByText('Попробуй запомнить', { exact: true }).waitFor()
  assert.equal(await page.locator('.device').getAttribute('data-style'), 'fields')
  assert.equal(await page.locator('.device').getAttribute('data-theme'), 'dark')
  await page.close()
})

test('open every screen for both tasks at 320px with reduced motion', async () => {
  const page = await browser.newPage({ viewport: { width: 320, height: 740 }, reducedMotion: 'reduce' })
  for (const task of [4, 9]) {
    for (const screen of ['home', 'task', 'cards', 'training', 'handoff', 'exam', 'review', 'revision', 'progress', 'reference']) {
      await page.goto(url + '#fields/dark/' + task + '/' + screen)
      await page.locator('#screen h1').waitFor()
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, task + '/' + screen)
      assert.equal(await page.locator('.device').getAttribute('data-motion'), 'off')
    }
  }
  await page.getByRole('button', { name: 'Карточки', exact: true }).first().click()
  await page.getByRole('button', { name: 'Показать ответ' }).click()
  await page.getByRole('button', { name: 'Знаю' }).click()
  await page.getByRole('heading', { name: 'К экзамену' }).waitFor()
  await page.getByRole('button', { name: 'Начать экзамен' }).click()
  assert.equal(await page.getByRole('button', { name: 'Проверить ответ' }).isDisabled(), true)
  await page.getByRole('checkbox').first().check()
  await page.getByRole('button', { name: 'Проверить ответ' }).click()
  await page.getByRole('heading', { name: 'Разбор задания' }).waitFor()
  await page.close()
})
