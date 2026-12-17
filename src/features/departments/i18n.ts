import { defineBi } from '@/i18n'

export const dictionary = defineBi({
  'em.dept.title': ['الأقسام', 'Departments'],
  'em.dept.add': ['إضافة قسم', 'Add department'],
  'em.dept.edit': ['تعديل القسم', 'Edit department'],
  'em.dept.name': ['اسم القسم', 'Department name'],
  'em.dept.members': ['الموظفون', 'Employees'],
  'em.dept.search': ['ابحث عن قسم', 'Search departments'],
  'em.dept.searchMembers': ['ابحث بالاسم أو المسمى', 'Search by name or title'],
  'em.dept.empty': ['لا توجد أقسام', 'No departments'],
  'em.dept.saved': ['حُفظ القسم.', 'Department saved.'],
  'em.dept.created': ['أُضيف القسم {name}.', 'Department {name} added.'],
  'em.dept.noMembers': ['لا يوجد موظفون في هذا القسم', 'No employees in this department'],
  'em.dept.headcount': ['{n} موظفًا', '{n} employees'],
  'em.dept.deleted': ['تم حذف القسم', 'Department deleted'],
  'em.dept.deleteTitle': ['حذف هذا القسم؟', 'Delete this department?'],
  'em.dept.deleteDesc': ['لا يمكن التراجع عن الحذف.', 'This cannot be undone.'],
  'em.dept.tooLong': ['الحد الأقصى {n} حرفًا.', 'At most {n} characters.'],
  'em.dept.hrOnly': ['قائمة الموظفين متاحة للموارد البشرية فقط.', 'The employee list is available to HR only.'],
  'em.form.noManager': ['بدون مدير', 'No manager'],
})