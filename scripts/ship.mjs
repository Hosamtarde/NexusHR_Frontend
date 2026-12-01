import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..')
const dry = process.argv.includes('--dry')
const repo = 'https://github.com/Hosamtarde/nexushr_frontend'

if (process.platform === 'win32') spawnSync('chcp 65001', { shell: true, stdio: 'ignore' })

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
const cellsOf = (line) => line.split('|').map((cell) => cell.trim())
const isRow = (line) => line.startsWith('|') && /^\d+\.\d+$/.test(cellsOf(line)[1] ?? '')

const branch = git('rev-parse', '--abbrev-ref', 'HEAD')
if (branch === 'main') stop('إنت على main. ship بيرفع برانش الميزة بس، و main ما بنرفع عليه من هون. اعمل git switch للبرانش تبعك أو npm run next.')
if (branch === 'HEAD') stop('إنت مش على أي برانش (detached HEAD). اعمل git switch للبرانش تبعك.')

const pending = git('status', '--porcelain')
if (pending) {
  say(git('status', '--short'))
  stop('في تعديلات غير محفوظة. اعملها كوميت (أو رجّعها) قبل الرفع.')
}

function progressProblems() {
  const feature = branch.split('/')[1] ?? branch
  const lines = readFileSync(join(root, 'PROGRESS.md'), 'utf8').split(/\r?\n/)
  const row = lines.find((line) => isRow(line) && cellsOf(line)[2] === branch)
  const cells = row ? cellsOf(row) : []
  const header = lines.find((line) => line.startsWith('## الوضع الآن')) ?? ''
  const headerDate = header.match(/\d{4}-\d{2}-\d{2}/)?.[0] ?? ''
  const done = lines.find((line) => line.startsWith('- ✅')) ?? ''
  const working = lines.filter((line) => line.startsWith('- 🔄') && !line.includes('جاهز يبدأ'))
  const problems = []
  if (!row) {
    problems.push(`- ما في صف لـ ${branch} بجدول PROGRESS.md.`)
    return problems
  }
  if (cells[4] !== '✅') problems.push(`- صف ${branch} بالجدول حالته ${cells[4] || 'فاضية'}، لازم تصير ✅.`)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(cells[5] ?? '')) problems.push(`- صف ${branch} بالجدول ما فيه تاريخ، لازم يصير ${today()}.`)
  if (!header) problems.push('- ما لقيت كتلة "الوضع الآن" بأول PROGRESS.md.')
  else if (!headerDate || headerDate < (cells[5] ?? '')) problems.push(`- "آخر تحديث" بكتلة "الوضع الآن" قديم (${headerDate || 'فاضي'})، لازم يصير ${today()}.`)
  if (!done.includes(feature)) problems.push(`- سطر "✅ خلص" بكتلة "الوضع الآن" ما فيه ${feature}.`)
  for (const line of working.filter((line) => line.includes(feature))) problems.push(`- سطر "${line}" لسا بيقول إنك شغّال على ${feature}. لازم يصير "جاهز يبدأ <البرانش التالية>" أو —.`)
  return problems
}

if (branch.startsWith('chore/')) {
  say('✔ برانش chore: ما بتحتاج كوميت docs(progress)')
} else {
  const problems = progressProblems()
  if (problems.length) {
    console.error('✖ ما برفع: كوميت docs(progress) ناقص أو ناقص فيه شي. كل برانش feat لازم تنتهي فيه.')
    console.error(problems.join('\n'))
    console.error(`الحل: اطلب من الدردشة كوميت docs(progress): finish ${branch} وشغّل ship من جديد.`)
    process.exit(1)
  }
  say('✔ PROGRESS.md محدّث')
}

for (const task of ['lint', 'build']) {
  const result = spawnSync(`npm run ${task}`, { cwd: root, shell: true, encoding: 'utf8' })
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
