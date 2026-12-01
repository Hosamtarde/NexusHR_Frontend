import type { Role } from '@/types/auth'

export interface MockDepartment {
  department_id: number
  department_name: string
  manager_id: number
}

export interface MockPerson {
  user_id: number
  first_name: string
  last_name: string
  email: string
  role: Role
  department_id: number
  reports_to: number | null
  position: string
  hire_date: string
  employment_type: 'full_time' | 'part_time' | 'contract'
  basic_salary: number
  status: boolean
  profile_image: string | null
  today: 'present' | 'absent' | 'late' | 'on_leave' | null
}

export const mockDepartments: MockDepartment[] = [
  { department_id: 1, department_name: 'الموارد البشرية', manager_id: 1 },
  { department_id: 2, department_name: 'تقنية المعلومات', manager_id: 2 },
  { department_id: 3, department_name: 'الشؤون المالية', manager_id: 3 },
  { department_id: 4, department_name: 'المبيعات', manager_id: 4 },
  { department_id: 5, department_name: 'خدمة العملاء', manager_id: 13 },
  { department_id: 6, department_name: 'العمليات', manager_id: 15 },
]

type Seed = [
  id: number,
  first: string,
  last: string,
  email: string,
  role: Role,
  department: number,
  reportsTo: number | null,
  position: string,
  hire: string,
  type: MockPerson['employment_type'],
  salary: number,
  today: MockPerson['today'],
  active?: boolean,
]

const seeds: Seed[] = [
  [1, 'سارة', 'الخطيب', 'admin@hrms.com', 'hr_admin', 1, null, 'مديرة الموارد البشرية', '2019-03-10', 'full_time', 9200, 'present'],
  [2, 'أحمد', 'أبو اسنينة', 'manager@hrms.com', 'manager', 2, 1, 'مدير تقنية المعلومات', '2020-01-15', 'full_time', 8800, 'present'],
  [3, 'ليلى', 'الجعبري', 'layla.j@nexushr.ps', 'manager', 3, 1, 'مديرة الشؤون المالية', '2019-09-01', 'full_time', 8600, 'late'],
  [4, 'محمد', 'التميمي', 'mohammad.t@nexushr.ps', 'manager', 4, 1, 'مدير المبيعات', '2021-02-07', 'full_time', 8100, 'present'],
  [5, 'يوسف', 'القواسمة', 'employee@hrms.com', 'employee', 2, 2, 'مطوّر واجهات', '2023-06-18', 'full_time', 5400, null],
  [6, 'رنا', 'الشرباتي', 'rana.s@nexushr.ps', 'employee', 2, 2, 'مهندسة برمجيات', '2022-04-03', 'full_time', 6100, 'present'],
  [7, 'خالد', 'النتشة', 'khaled.n@nexushr.ps', 'employee', 2, 2, 'مسؤول أنظمة', '2021-11-21', 'full_time', 5800, 'on_leave'],
  [8, 'دينا', 'الزغير', 'dina.z@nexushr.ps', 'employee', 3, 3, 'محاسبة', '2022-08-14', 'full_time', 4900, 'present'],
  [9, 'عمر', 'الرجبي', 'omar.r@nexushr.ps', 'employee', 3, 3, 'محلل مالي', '2023-01-09', 'full_time', 5200, 'absent'],
  [10, 'هبة', 'أبو منشار', 'heba.m@nexushr.ps', 'employee', 4, 4, 'مندوبة مبيعات', '2023-10-02', 'full_time', 4300, 'present'],
  [11, 'سامي', 'الدويك', 'sami.d@nexushr.ps', 'employee', 4, 4, 'مندوب مبيعات', '2024-03-17', 'full_time', 4100, 'late'],
  [12, 'نور', 'الحموري', 'nour.h@nexushr.ps', 'employee', 5, 13, 'موظفة خدمة عملاء', '2024-05-05', 'full_time', 3800, 'present'],
  [13, 'طارق', 'سدر', 'tareq.s@nexushr.ps', 'manager', 5, 1, 'مدير خدمة العملاء', '2020-07-12', 'full_time', 7400, 'present'],
  [14, 'آية', 'المحتسب', 'aya.m@nexushr.ps', 'employee', 5, 13, 'موظفة خدمة عملاء', '2025-02-23', 'full_time', 3700, null],
  [15, 'إياد', 'العويوي', 'iyad.a@nexushr.ps', 'manager', 6, 1, 'مدير العمليات', '2019-12-01', 'full_time', 7900, 'present'],
  [16, 'مها', 'الجنيدي', 'maha.j@nexushr.ps', 'employee', 6, 15, 'منسقة عمليات', '2022-09-11', 'full_time', 4600, 'present'],
  [17, 'باسل', 'غيث', 'basel.g@nexushr.ps', 'employee', 6, 15, 'مشرف مستودع', '2021-06-27', 'full_time', 4400, 'late'],
  [18, 'فرح', 'الحرباوي', 'farah.h@nexushr.ps', 'hr_admin', 1, 1, 'أخصائية توظيف', '2022-02-13', 'full_time', 5600, 'present'],
  [19, 'زياد', 'البطش', 'ziad.b@nexushr.ps', 'employee', 2, 2, 'مختبر جودة', '2025-07-01', 'contract', 4200, 'present'],
  [20, 'ريم', 'أبو تركي', 'reem.t@nexushr.ps', 'employee', 1, 1, 'مسؤولة رواتب', '2021-04-19', 'full_time', 5300, 'present'],
  [21, 'مراد', 'القيسي', 'murad.q@nexushr.ps', 'employee', 4, 4, 'مندوب مبيعات', '2025-09-14', 'part_time', 2600, null],
  [22, 'لينا', 'الهشلمون', 'lina.h@nexushr.ps', 'employee', 5, 13, 'موظفة خدمة عملاء', '2024-12-08', 'part_time', 2400, 'present'],
  [23, 'وسام', 'الأطرش', 'wesam.a@nexushr.ps', 'employee', 3, 3, 'أمين صندوق', '2020-10-25', 'full_time', 4700, 'present'],
  [24, 'جنى', 'الشويكي', 'jana.s@nexushr.ps', 'employee', 2, 2, 'مصممة واجهات', '2023-03-12', 'full_time', 5000, null, false],
]

export const mockPeople: MockPerson[] = seeds.map(
  ([user_id, first_name, last_name, email, role, department_id, reports_to, position, hire_date, employment_type, basic_salary, today, status = true]) => ({
    user_id,
    first_name,
    last_name,
    email,
    role,
    department_id,
    reports_to,
    position,
    hire_date,
    employment_type,
    basic_salary,
    status,
    profile_image: null,
    today,
  }),
)

export const findPerson = (userId: number) => mockPeople.find((person) => person.user_id === userId)

export const findDepartment = (departmentId: number) => mockDepartments.find((department) => department.department_id === departmentId)

export const directReportsOf = (userId: number) => mockPeople.filter((person) => person.reports_to === userId && person.status)
