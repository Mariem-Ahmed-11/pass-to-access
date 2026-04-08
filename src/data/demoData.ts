/**
 * demoData.ts
 *
 * This file previously contained all fake/hardcoded demo data.
 * It has been cleaned up so the app is ready for real dynamic data.
 *
 * What was removed:
 *  - demoProjects      (6 hardcoded Arabic projects)
 *  - adminDemoProjects (8 hardcoded projects)
 *  - myProjects        (3 fake student registrations)
 *  - notifications     (5 fake notifications)
 *  - registrants       (10 fake students with files/grades)
 *  - statisticsData    (hardcoded totals and chart data)
 *
 * What is kept:
 *  - formFieldsOptions  — Static configuration for the form field builder.
 *                         This is NOT fake data; it defines available field types.
 *
 * TODO: Replace localStorage-based hooks with Supabase queries (React Query).
 */

import { FormField, UploadedFile, Registrant } from '@/types';

export type { UploadedFile, Registrant };

// ─── Form Field Definitions ─────────────────────────────────────────────────
// These are static configuration items (not fake data).
// They define which fields an admin can add to a registration form.

export const formFieldsOptions: FormField[] = [
  // معلومات أساسية
  { id: 'fullName',     label: 'الاسم الكامل',             category: 'basic',      type: 'text'     },
  { id: 'email',        label: 'البريد الإلكتروني',        category: 'basic',      type: 'email'    },
  { id: 'phone',        label: 'رقم التليفون',             category: 'basic',      type: 'tel'      },
  { id: 'nationalId',   label: 'الرقم القومي',             category: 'basic',      type: 'text'     },
  { id: 'birthDate',    label: 'تاريخ الميلاد',            category: 'basic',      type: 'date'     },
  { id: 'gender',       label: 'النوع',                    category: 'basic',      type: 'select'   },

  // معلومات تعليمية
  { id: 'school',       label: 'المدرسة/الجامعة',          category: 'education',  type: 'text'     },
  { id: 'grade',        label: 'الصف الدراسي/السنة',       category: 'education',  type: 'text'     },
  { id: 'major',        label: 'التخصص',                   category: 'education',  type: 'text'     },
  { id: 'gpa',          label: 'المعدل التراكمي (GPA)',    category: 'education',  type: 'number'   },

  // معلومات إضافية
  { id: 'address',      label: 'العنوان الكامل',           category: 'additional', type: 'text'     },
  { id: 'city',         label: 'المحافظة/المدينة',         category: 'additional', type: 'text'     },
  { id: 'interests',    label: 'الاهتمامات',               category: 'additional', type: 'textarea' },
  { id: 'skills',       label: 'المهارات',                 category: 'additional', type: 'textarea' },
  { id: 'experience',   label: 'الخبرات السابقة',          category: 'additional', type: 'textarea' },

  // روابط وحسابات
  { id: 'github',       label: 'رابط GitHub',             category: 'links',      type: 'url'      },
  { id: 'linkedin',     label: 'رابط LinkedIn',           category: 'links',      type: 'url'      },
  { id: 'portfolio',    label: 'رابط Portfolio',          category: 'links',      type: 'url'      },
  { id: 'twitter',      label: 'حساب Twitter/X',          category: 'links',      type: 'text'     },

  // ملفات مرفقة
  { id: 'photo',              label: 'صورة شخصية',                  category: 'files', type: 'file' },
  { id: 'cv',                 label: 'السيرة الذاتية (PDF)',        category: 'files', type: 'file' },
  { id: 'motivationLetter',   label: 'خطاب التحفيز',               category: 'files', type: 'file' },
  { id: 'certificates',       label: 'شهادات (متعددة)',             category: 'files', type: 'file' },
  { id: 'workSamples',        label: 'نماذج أعمال سابقة',          category: 'files', type: 'file' },

  // أسئلة مخصصة
  { id: 'customText1',    label: 'سؤال نصي قصير 1',     category: 'custom', type: 'text'     },
  { id: 'customText2',    label: 'سؤال نصي قصير 2',     category: 'custom', type: 'text'     },
  { id: 'customTextarea', label: 'سؤال نصي طويل',        category: 'custom', type: 'textarea' },
  { id: 'customSelect',   label: 'سؤال اختيار متعدد',   category: 'custom', type: 'select'   },
];

// ─── Placeholder Exports ───────────────────────────────────────────────────
// These are exported as empty values to prevent import errors while the UI
// is being transitioned to use dynamic hooks and real data.

export const demoProjects: any[] = [];
export const adminDemoProjects: any[] = [];
export const notifications: any[] = [];
export const registrants: any[] = [];

export const statisticsData = {
  totalProjects: 0,
  totalRegistrations: 0,
  openProjects: 0,
  uploadedFiles: 0,
  weeklyRegistrations: [],
  monthlyRegistrations: [],
  projectsRanking: [],
  statusDistribution: [],
};