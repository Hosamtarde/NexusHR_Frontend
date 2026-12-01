import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..')
const dry = process.argv.includes('--dry')
const repo = 'https://github.com/Hosamtarde/nexushr_frontend'

if (process.platform === 'win32') spawnSync('chcp', ['65001'], { shell: true, stdio: 'ignore' })

const say = (line = '') => console.log(line)
const stop = (line) => {
  console.error(`✖ ${line}`)
  process.exit(1)
}
const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim()
const today = () => {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

const branch = git('rev-parse', '--abbrev-ref', 'HEAD')
if (branch === 'main') stop('إنت على main. ship بيرفع برانش الميزة بس، و main ما بنرفع عليه من هون. اعمل git switch للبرانش تبعك أو npm run next.')
if (branch === 'HEAD') stop('إنت مش على أي برانش (detached HEAD). اعمل git switch للبرانش تبعك.')

const pending = git('status', '--porcelain')
if (pending) {
  say(git('status', '--short'))
  stop('في تعديلات غير محفوظة. اعملها كوميت (أو رجّعها) قبل الرفع.')
}

for (const task of ['lint', 'build']) {
  const result = spawnSync('npm', ['run', task], { cwd: root, shell: true, encoding: 'utf8' })
  if (result.status !== 0) {
    say(result.stdout)
    console.error(result.stderr)
    stop(`${task} فشل. صلّح الأخطاء فوق، اعمل كوميت، وشغّل npm run ship من جديد.`)
  }
  say(`✔ ${task} نجح`)
}

const rebase = spawnSync('git', ['pull', '--rebase', 'origin', 'main'], { cwd: root, encoding: 'utf8' })
if (rebase.status !== 0) {
  const conflicted = existsSync(join(root, '.git', 'rebase-merge')) || existsSync(join(root, '.git', 'rebase-apply'))
  say(rebase.stdout)
  console.error(rebase.stderr)
  if (conflicted) {
    const files = git('diff', '--name-only', '--diff-filter=U')
    stop(
      [
        'في تعارض مع main وأنا ما بحلّه لحالي. الملفات:',
        files || '(شوف git status)',
        '',
        'الحل:',
        '1) افتح كل ملف فوق، ودوّر على <<<<<<< و >>>>>>>، وخلّي النسخة الصح (أو اسأل دردشة كلود).',
        '2) git add <الملف> لكل ملف صلّحته.',
        '3) git rebase --continue',
        '4) شغّل npm run ship من جديد.',
        'لو بدك ترجع زي ما كنت: git rebase --abort',
      ].join('\n'),
    )
  }
  stop('git pull --rebase origin main فشل. شوف الرسالة فوق.')
}

if (dry) {
  say(`✔ --dry: ما رفعت ${branch}`)
} else {
  const push = spawnSync('git', ['push', '-u', 'origin', branch], { cwd: root, encoding: 'utf8' })
  if (push.status !== 0) {
    console.error(push.stderr)
    stop(`ما قدرت أرفع ${branch}. شوف الرسالة فوق.`)
  }
  say(`✔ رفعت ${branch}`)
}
say(`افتح هالرابط: ${repo}/compare/main...${branch}?expand=1`)
say('الخطوات: 1) Create pull request  2) استنى check أخضر  3) Merge pull request  4) git switch main ثم git pull')

const progress = readFileSync(join(root, 'PROGRESS.md'), 'utf8')
const lines = progress.split(/\r?\n/)
const row = lines.find((line) => line.startsWith('|') && line.split('|').map((cell) => cell.trim())[2] === branch)
const cells = row ? row.split('|').map((cell) => cell.trim()) : []
const block = lines.find((line) => line.startsWith('## الوضع الآن')) ?? ''
const fixes = []
if (!row) fixes.push(`- ما لقيت صف ${branch} بجدول PROGRESS.md.`)
else {
  if (cells[4] !== '✅') fixes.push(`- غيّر حالة صف ${branch} لـ ✅ (هلأ: ${cells[4] || 'فاضية'}).`)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(cells[5] ?? '')) fixes.push(`- حط التاريخ ${today()} بعمود التاريخ بصف ${branch}.`)
}
if (!block.includes(today())) fixes.push(`- حدّث كتلة "الوضع الآن": التاريخ ${today()}، وحط ${branch} بسطر ✅ خلص، وشيله من سطر 🔄.`)
else {
  const done = lines.find((line) => line.startsWith('- ✅')) ?? ''
  if (!done.includes(branch.split('/')[1])) fixes.push(`- بكتلة "الوضع الآن" ضيف ${branch} لسطر ✅ خلص.`)
}
if (fixes.length) {
  say('⚠ PROGRESS.md لسا ما اتحدّث')
  say(fixes.join('\n'))
  say('عدّلهم بكوميت docs(<الميزة>): ... وشغّل npm run ship مرة ثانية قبل الـ Merge.')
}
