import { defineBi } from '@/i18n'

export const dictionary = defineBi({
  'login.welcome': ['مرحبًا بعودتك', 'Welcome back'],
  'login.success': ['تم تسجيل الدخول. جارٍ فتح لوحة التحكم…', 'Signed in. Opening your dashboard…'],
  'login.caps': ['زر Caps Lock مفعّل.', 'Caps Lock is on.'],
  'login.errEmail': ['أدخل بريدًا إلكترونيًا صحيحًا.', 'Enter a valid email address.'],
  'login.errPassword': ['أدخل كلمة المرور.', 'Enter your password.'],
  'login.invalidTitle': ['البريد أو كلمة المرور غير صحيحة', 'Incorrect email or password'],
  'login.invalidMsg': ['تحقق من البيانات وحاول مرة أخرى.', 'Check your details and try again.'],
  'login.throttledTitle': ['محاولات كثيرة', 'Too many attempts'],
  'login.throttledMsg': [
    'أوقفنا الدخول مؤقتًا لحماية حسابك. حاول مرة أخرى بعد دقيقة.',
    'We paused sign-in to protect your account. Try again in a minute.',
  ],
  'login.careersLink': ['اطّلع على الوظائف المتاحة وقدّم طلبك', 'See open positions and apply'],
  'login.footerCopy': ['© {year} NexusHR. جميع الحقوق محفوظة.', '© {year} NexusHR. All rights reserved.'],
  'login.showPassword': ['إظهار كلمة المرور', 'Show password'],
  'login.hidePassword': ['إخفاء كلمة المرور', 'Hide password'],
})
