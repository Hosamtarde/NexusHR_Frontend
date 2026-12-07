import { defineBi } from './define'

export const passwordDict = defineBi({
  'pw.show': ['إظهار كلمة المرور', 'Show password'],
  'pw.hide': ['إخفاء كلمة المرور', 'Hide password'],
  'pw.rule.length': ['8 أحرف على الأقل', 'At least 8 characters'],
  'pw.rule.case': ['حرف كبير وحرف صغير', 'An uppercase and a lowercase letter'],
  'pw.rule.digit': ['رقم واحد على الأقل', 'At least one number'],
  'pw.rule.symbol': ['رمز مثل ! أو @', 'A symbol such as ! or @'],
  'pw.met': ['، متحقق', ', met'],
  'pw.unmet': ['، غير متحقق', ', not met'],
  'pw.strength': ['قوة كلمة المرور: {level}', 'Password strength: {level}'],
  'pw.level.0': ['ضعيفة جدًا', 'Very weak'],
  'pw.level.1': ['ضعيفة', 'Weak'],
  'pw.level.2': ['متوسطة', 'Fair'],
  'pw.level.3': ['جيدة', 'Good'],
  'pw.level.4': ['قوية', 'Strong'],
})
