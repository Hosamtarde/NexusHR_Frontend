import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync, statSync, unlinkSync, writeFileSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
import { createInterface } from 'node:readline/promises'

const root = resolve(import.meta.dirname, '..')
const dry = process.argv.includes('--dry')
const limit = 40_000
const executor = 'بهاء'
const textExt = /\.(ts|tsx|mjs|js|css|json|md)$/

if (process.platform === 'win32') spawnSync('chcp 65001', { shell: true, stdio: 'ignore' })

const say = (line = '') => console.log(line)
const stop = (line) => {
  console.error(`✖ ${line}`)
  process.exit(1)
}
const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim()
const read = (path) => readFileSync(join(root, path), 'utf8').replace(/^﻿/, '')
const today = () => {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}
const langOf = (path) => (path.match(/\.(\w+)$/)?.[1] ?? '').replace('mjs', 'js')
const fence = (path, body) => `### ${path}\n\`\`\`\`${langOf(path)}\n${body.replace(/\s+$/, '')}\n\`\`\`\`\n`

function walk(dir) {
  const full = join(root, dir)
  if (!existsSync(full)) return []
  return readdirSync(full).flatMap((name) => {
    const path = `${dir}/${name}`
    return statSync(join(root, path)).isDirectory() ? walk(path) : [path]
  })
}

function tree(dir, depth = 0) {
  const full = join(root, dir)
  return readdirSync(full)
    .map((name) => {
      const isDir = statSync(join(full, name)).isDirectory()
      const line = `${'  '.repeat(depth)}${name}${isDir ? '/' : ''}`
      return isDir ? [line, tree(`${dir}/${name}`, depth + 1)].filter(Boolean).join('\n') : line
    })
    .join('\n')
}

const splitRow = (line) => line.split('|').slice(1, -1).map((cell) => cell.trim())

function progressRows(text) {
  return text
    .split(/\r?\n/)
    .map((line, index) => ({ line, index, cells: splitRow(line) }))
    .filter(({ line, cells }) => line.startsWith('|') && cells.length >= 6 && /^\d+\.\d+$/.test(cells[0]))
}

if (git('status', '--porcelain')) {
  say(git('status', '--short'))
  stop('في تعديلات غير محفوظة. احفظها بكوميت أو رجّعها، وبعدين شغّل npm run next من جديد.')
}

const current = git('rev-parse', '--abbrev-ref', 'HEAD')
let branch
let mode

if (current === 'main') {
  mode = 'start'
  try {
    git('pull', '--ff-only')
  } catch (error) {
    stop(`ما قدرت أسحب main:\n${error.stderr ?? error.message}`)
  }
  say('✔ سحبت آخر main')
  const progress = read('PROGRESS.md')
  const row = progressRows(progress).find(({ cells }) => cells[2] === executor && cells[3] === '⬜')
  if (!row) {
    say(`ما في برانش جاهزة ل${executor}، كلّم حسام`)
    process.exit(0)
  }
  branch = row.cells[1]
  if (!dry) {
    git('switch', '-c', branch)
    const eol = progress.includes('\r\n') ? '\r\n' : '\n'
    const lines = progress.split(/\r?\n/)
    const parts = lines[row.index].split('|')
    parts[4] = ' 🔄 '
    lines[row.index] = parts.join('|')
    for (let i = 0; i < lines.length; i++) {
      if (lines[i].startsWith('## الوضع الآن')) lines[i] = `## الوضع الآن (آخر تحديث: ${today()})`
      if (lines[i].startsWith(`- 🔄 ${executor}:`)) lines[i] = `- 🔄 ${executor}: ${branch}`
    }
    writeFileSync(join(root, 'PROGRESS.md'), lines.join(eol), 'utf8')
    git('add', 'PROGRESS.md')
    git('commit', '-q', '-m', `docs(progress): start ${branch}`)
  }
  say(`✔ البرانش: ${branch} ${dry ? '(--dry: ما فتحتها ولا علّمتها)' : '(فتحتها وعلّمتها 🔄)'}`)
} else if (/^(feat|chore)\//.test(current)) {
  mode = 'continue'
  branch = current
  say(`✔ كمّل على ${branch}`)
} else {
  stop(`إنت على ${current}. npm run next بيشتغل بس على main أو على برانش feat/* أو chore/*.`)
}

const feature = branch.split('/')[1]

const steps = [
  { name: 'types', test: (files) => files.some((f) => f.endsWith('/types.ts')) },
  { name: 'api + hooks', test: (files) => files.some((f) => /\/(api|hooks)\.ts$/.test(f)) },
  { name: 'mocks', test: (files) => files.some((f) => f.endsWith('/mocks.ts')) },
  { name: 'i18n', test: (files) => files.some((f) => f.endsWith('/i18n.ts')) },
  { name: 'الصفحة الرئيسية', test: (files) => files.some((f) => f.includes('/pages/')) },
  { name: 'مكوّنات الميزة', test: (files) => files.some((f) => f.includes('/components/')) },
  { name: 'صفحات وإجراءات إضافية', test: (files) => new Set(files.filter((f) => f.includes('/pages/'))).size >= 2 },
  { name: 'تسجيل الميزة بـ index.ts', test: (files) => files.some((f) => f === `src/features/${feature}/index.ts`) },
  { name: 'docs لـ PROGRESS.md', test: (_files, subjects) => subjects.some((s) => s.startsWith('docs(') && !s.startsWith('docs(progress): start')) },
]

let history = ''
if (mode === 'continue') {
  const log = git('log', 'main..HEAD', '--format=%s')
  const subjects = log ? log.split('\n') : []
  const files = git('log', 'main..HEAD', '--name-only', '--format=').split('\n').filter(Boolean)
  const checklist = steps.map((step) => `- ${step.test(files, subjects) ? '✔' : '✗'} ${step.name}`).join('\n')
  history = [
    '## الكوميتات اللي انعملت على البرانش',
    '```',
    git('log', 'main..HEAD', '--oneline') || '(ولا كوميت لسا)',
    '```',
    '## الملفات اللي تغيّرت (git diff --stat)',
    '```',
    git('diff', '--stat', 'main...HEAD') || '(ولا شي)',
    '```',
    '## git status',
    '```',
    git('status', '--short') || '(نظيف)',
    '```',
    '## مقارنة بترتيب الكوميتات المعتمد (✗ يعني ناقص أو مش واضح)',
    checklist,
  ].join('\n')
}

const plan = read('PLAN.md')
const planRow = plan.split(/\r?\n/).find((line) => line.startsWith('|') && line.includes(`\`${branch}\``)) ?? '(ما لقيت صف البرانش بـ PLAN.md)'
const planHeader = (() => {
  const lines = plan.split(/\r?\n/)
  const at = lines.findIndex((line) => line === planRow)
  let i = at
  while (i > 0 && lines[i - 1].startsWith('|')) i--
  return at > 0 ? lines.slice(i, i + 2).join('\n') : ''
})()

const endpointCell = splitRow(planRow).at(-1) ?? ''
const segments = [...new Set([...endpointCell.matchAll(/\/([a-z][a-z-]*)/g)].map((match) => match[1]))]
const apiMap = read('reference/API_MAP.md')
const apiSections = apiMap
  .split(/\r?\n(?=## )/)
  .filter((section) => section.startsWith('## ') && segments.some((seg) => new RegExp(`(GET|POST|PUT|PATCH|DELETE) /${seg}(/|\\s|\\b)`).test(section)))

const progressText = read('PROGRESS.md')
const noteBlocks = []
for (const line of progressText.split(/\r?\n/)) {
  if (/^- \d{4}-\d{2}-\d{2} — /.test(line)) noteBlocks.push([line])
  else if (/^\s+- /.test(line) && noteBlocks.length) noteBlocks.at(-1).push(line)
  else if (!line.trim() && noteBlocks.length) noteBlocks.push([])
}
const notes = noteBlocks.map((block) => block.join('\n')).filter((block) => block.includes(branch) || block.includes(`\`${feature}\``) || block.includes(`/${feature}\``))

const featureFiles = ['src/app/feature.ts', ...walk(`src/features/${feature}`)].filter((path) => textExt.test(path))

const aliases = {
  'auth-login': ['auth'],
  account: ['settings'],
  admin: ['settings', 'system'],
  'org-chart': ['employees'],
  departments: ['employees'],
  landing: ['auth'],
  'nexa-bot': ['messages'],
  'smart-assign': ['tasks'],
}
const protoDir = 'reference/ui-prototype/src/features'
const protoNames = readdirSync(join(root, protoDir))
const matches = aliases[feature] ?? protoNames.filter((name) => name === feature || feature.split('-').includes(name) || name.startsWith(feature) || feature.startsWith(name))
const protoFiles = matches.flatMap((name) => walk(`${protoDir}/${name}`)).filter((path) => textExt.test(path))

const claude = read('CLAUDE.md')

const progressLines = progressText.split(/\r?\n/)
const blockStart = progressLines.findIndex((line) => line.startsWith('## الوضع الآن'))
const blockEnd = progressLines.findIndex((line, index) => index > blockStart && !line.trim())
const statusBlock = blockStart >= 0 ? progressLines.slice(blockStart, blockEnd > 0 ? blockEnd : undefined).join('\n') : '(ما لقيت كتلة "الوضع الآن")'
const tableStart = progressLines.findIndex((line) => line.startsWith('| # |'))
let tableEnd = tableStart
while (tableEnd >= 0 && tableEnd + 1 < progressLines.length && progressLines[tableEnd + 1].startsWith('|')) tableEnd++
const progressTable = tableStart >= 0 ? progressLines.slice(tableStart, tableEnd + 1).join('\n') : '(ما لقيت الجدول)'
const nextRow = progressRows(progressText).find(({ cells }) => cells[2] === executor && cells[3] === '⬜' && cells[1] !== branch)
const nextBranch = nextRow ? `${nextRow.cells[0]} ${nextRow.cells[1]}` : 'ما في (حط —)'
const tracking = ['# حالة المتابعة الحالية', '', statusBlock, '', progressTable].join('\n')

const intro = [
  '# المهمة',
  `البرانش: \`${branch}\`${mode === 'start' ? ' (لسا مفتوحة، فيها بس كوميت بداية PROGRESS)' : ''}.`,
  'اقرأ كل شي تحت، قلي خطتك بسطرين بعدد الكوميتات، وانتظر موافقتي قبل أي كود.',
  mode === 'continue' ? 'هاي الكوميتات اللي انعملت، كمّل من الناقص.' : '',
  '',
  '## طريقة الشغل: دليل خطوة بخطوة',
  'أنا ما عندي أدوات، بشتغل بـ PowerShell و VS Code يدوياً. أعطيني خطوة وحدة بالمرة، وانتظر مني "تم" قبل الخطوة التالية.',
  `أ) أول خطوة بالدردشة: خليني أشغّل \`git branch --show-current\`. إذا الناتج مش \`${branch}\`، أعطيني \`git switch ${branch}\`.`,
  'ب) لكل كوميت، بهالترتيب:',
  '   1. أمر PowerShell ينشئ الملف الفاضي، مثل: `New-Item -ItemType File -Force -Path src/features/<الميزة>/types.ts` (مسار كامل من جذر المشروع).',
  '   2. كتلة كود وحدة فيها محتوى الملف كامل. أنا بنسخها وبلصقها بالملف بـ VS Code وبحفظ. بدون اختصار ولا \'...\'.',
  '   3. `npm run lint` ثم `npm run build`. إذا فشل، بلصقلك الخطأ وإنت بتعطيني التصليح (الملف كامل).',
  '   4. `git add` للملفات المعنية بس، ثم `git commit -m "..."` بإنجليزي conventional.',
  '   5. سطر: "اكتب تم للانتقال للكوميت التالي".',
  'ج) أي تعديل على ملف موجود: أعطيني الملف كامل مش جزء، وأنا بستبدل محتواه كله.',
  '',
  `كوميت التقدّم إجباري. كل خطة لازم تنتهي بكوميت docs(progress): finish ${branch} (آخر كوميت)، وما بنعتبر البرانش جاهزة بدونه. أي خطة بتقترحها بدونه ارفضها بنفسك وأضفه. محتواه: (أ) صف البرانش بالجدول يصير ✅ مع تاريخ اليوم YYYY-MM-DD، (ب) كتلة 'الوضع الآن': انقل البرانش لسطر ✅ خلص، وسطر بهاء يصير 'جاهز يبدأ <البرانش التالية>'، وحدّث 'آخر تحديث'، (ج) ملاحظات للثاني إذا في. أعطيني ياه بنفس طريقة الخطوات: افتح PROGRESS.md، الصق الأسطر الجديدة الجاهزة كاملة مكان القديمة، احفظ، ثم git add PROGRESS.md و git commit، و"اكتب تم".`,
  `(البرانش التالية لبهاء حسب الجدول: ${nextBranch}. الجدول والكتلة الحالية تحت بقسم "حالة المتابعة الحالية".)`,
  '',
  '# القواعد المهمة (من CLAUDE.md)',
  '- برانش الميزة 8 إلى 9 كوميتات مرتبة: types، api + hooks، mocks، i18n، الصفحة الرئيسية، مكوّنات الميزة، صفحات وإجراءات إضافية، تسجيل الميزة بـ index.ts، docs لـ PROGRESS.md. البرانش الصغيرة 5 إلى 6.',
  '- كل كوميت لحاله لازم يعدّي `npm run lint` و`npm run build`.',
  `- ممنوع تلمس أي ملف برّا \`src/features/${feature}\` (الملفات المشتركة app وcomponents وlib وi18n وtypes ممنوعة).`,
  '- الباك ما بنلمسه، والأنواع من reference/API_MAP.md.',
  `- كل النصوص بـ \`src/features/${feature}/i18n.ts\`، عربي وإنجليزي.`,
  '- إذا الملفات اللي تحت ما كفّت، اطلب مني الملف اللي بدك ياه بالاسم.',
].filter((line, index, list) => line !== '' || list[index - 1] !== '').join('\n')

const sections = [
  intro,
  tracking,
  ...(history ? [history] : []),
  `# CLAUDE.md كامل\n\n${claude}`,
  ['# صف البرانش من PLAN.md', planHeader, planRow].filter(Boolean).join('\n'),
  apiSections.length
    ? `# الـ endpoints من reference/API_MAP.md\n\n${apiSections.join('\n\n')}`
    : '# الـ endpoints\nما في endpoints للباك بصف البرانش (أو Mock فقط).',
  notes.length ? `# ملاحظات PROGRESS.md عن البرانش\n\n${notes.join('\n')}` : '# ملاحظات PROGRESS.md\nما في ملاحظات بتذكر البرانش.',
  `# ملفات الميزة الحالية\n\n${featureFiles.map((path) => fence(path, read(path))).join('\n')}`,
  ...(protoFiles.length
    ? [`# تصميم الـ prototype (${matches.map((name) => `${protoDir}/${name}`).join('، ')})`, ...protoFiles.map((path) => fence(path, read(path)))]
    : [`# تصميم الـ prototype\nما لقيت مجلد مطابق. هاي شجرة ${protoDir}، اطلب مني الملف اللي بدك ياه:\n\n\`\`\`\n${tree(protoDir)}\n\`\`\``]),
  'تذكير: ما في رفع بدون كوميت docs(progress).',
]

function pack(blocks) {
  const room = limit - 200
  const chunks = []
  let currentChunk = ''
  const pushPiece = (piece) => {
    if (currentChunk && currentChunk.length + piece.length + 2 > room) {
      chunks.push(currentChunk)
      currentChunk = ''
    }
    currentChunk += (currentChunk ? '\n\n' : '') + piece
  }
  for (const block of blocks) {
    if (block.length <= room) {
      pushPiece(block)
      continue
    }
    let piece = ''
    for (const line of block.split('\n')) {
      if (piece.length + line.length + 1 > room) {
        pushPiece(piece)
        piece = ''
      }
      piece += (piece ? '\n' : '') + line
    }
    if (piece) pushPiece(piece)
  }
  if (currentChunk) chunks.push(currentChunk)
  return chunks
}

const chunks = pack(sections)
for (const name of readdirSync(root).filter((name) => name.startsWith('.next-prompt'))) unlinkSync(join(root, name))
const files = chunks.map((chunk, index) => {
  const name = chunks.length === 1 ? '.next-prompt.md' : `.next-prompt.part${index + 1}.md`
  const header =
    chunks.length === 1
      ? ''
      : index < chunks.length - 1
        ? `(الجزء ${index + 1} من ${chunks.length}. لا ترد لحد ما يوصلك الجزء الأخير.)\n\n`
        : `(الجزء ${index + 1} من ${chunks.length}، الأخير. هلأ رد حسب المهمة بأول جزء: خطتك بسطرين، وبعد موافقتي دليل خطوة بخطوة (خطوة بالمرة وبتستنى "تم")، وآخر كوميت docs(progress): finish ${branch} إجباري.)\n\n`
  writeFileSync(join(root, name), header + chunk + '\n', 'utf8')
  return name
})

const copy = (name) => {
  const result = spawnSync('powershell', ['-NoProfile', '-Command', `Get-Content -Raw -Encoding UTF8 '${join(root, name)}' | Set-Clipboard`], { stdio: 'ignore' })
  if (result.status !== 0) stop(`ما قدرت أنسخ ${name} للحافظة. افتح الملف وانسخه بإيدك.`)
}

say(`✔ كتبت الرسالة: ${files.join('، ')} (${chunks.reduce((sum, chunk) => sum + chunk.length, 0).toLocaleString('en-US')} حرف)`)
if (dry) {
  say('✔ --dry: ما نسخت شي للحافظة')
} else {
  copy(files[0])
  if (files.length > 1) {
    const rl = createInterface({ input: process.stdin, output: process.stdout })
    say(`✔ الجزء 1 من ${files.length} انسخ. الصقه بالدردشة.`)
    for (let i = 1; i < files.length; i++) {
      await rl.question('اضغط Enter لنسخ الجزء التالي')
      copy(files[i])
      say(`✔ الجزء ${i + 1} من ${files.length} انسخ. الصقه بالدردشة.`)
    }
    rl.close()
  }
  say('✔ الرسالة انسخت')
}
say(`الخطوة الجاية: افتح دردشة كلود والصق بـ Ctrl+V${files.length > 1 ? ' (جزء جزء)' : ''}`)
say(`(الملفات بالمجلد: ${files.map((name) => relative(process.cwd(), join(root, name)) || name).join('، ')})`)
