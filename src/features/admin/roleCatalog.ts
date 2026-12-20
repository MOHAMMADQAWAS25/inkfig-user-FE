// English and Arabic captions for the server-owned permission catalog.
export const groups = [
  {
    "title": [
      "Profile & artwork",
      "الملف الشخصي والأعمال"
    ],
    "icon": "Image",
    "items": [
      [
        "profile.read_own",
        "View my profile and works",
        "عرض ملفي الشخصي وأعمالي"
      ],
      [
        "works.upload",
        "Publish public works",
        "نشر أعمال عامة"
      ],
      [
        "works.edit_own",
        "Edit my posts and pending submissions",
        "تعديل منشوراتي ومشاركاتي المعلّقة"
      ],
      [
        "works.delete_own",
        "Delete my public works",
        "حذف أعمالي العامة"
      ],
      [
        "works.like",
        "Like and unlike works",
        "تسجيل الإعجاب بالأعمال وإلغاؤه"
      ],
      [
        "works.save",
        "Save and unsave works",
        "حفظ الأعمال وإلغاء حفظها"
      ]
    ]
  },
  {
    "title": [
      "Exhibitions",
      "المعارض"
    ],
    "icon": "Trophy",
    "items": [
      [
        "exhibitions.participate",
        "Submit works to exhibitions",
        "المشاركة بأعمال في المعارض"
      ],
      [
        "exhibitions.rate",
        "Rate exhibition works",
        "تقييم أعمال المعارض"
      ],
      [
        "exhibitions.manage",
        "Review submissions, withdrawals and blocks",
        "مراجعة المشاركات والانسحابات والحظر"
      ],
      [
        "exhibitions.organize",
        "Create and edit exhibitions",
        "إنشاء المعارض وتعديلها"
      ],
      [
        "exhibitions.delete",
        "Delete exhibitions",
        "حذف المعارض"
      ],
      [
        "exhibitions.remove_work",
        "Remove approved exhibition works",
        "إزالة الأعمال المقبولة من المعارض"
      ],
      [
        "exhibition_works.edit",
        "Edit my approved exhibition works",
        "تعديل أعمالي المقبولة في المعارض"
      ],
      [
        "exhibition_works.edit_any",
        "Edit other artists’ exhibition works",
        "تعديل أعمال الآخرين في المعارض"
      ]
    ]
  },
  {
    "title": [
      "Reports & moderation",
      "البلاغات والإشراف"
    ],
    "icon": "Flag",
    "items": [
      [
        "reports.create",
        "Report accounts and works",
        "الإبلاغ عن الحسابات والأعمال"
      ],
      [
        "reports.manage",
        "Review and resolve reports",
        "مراجعة البلاغات واتخاذ القرارات"
      ],
      [
        "works.edit_any",
        "Edit other artists’ public works",
        "تعديل الأعمال العامة للآخرين"
      ],
      [
        "works.delete_any",
        "Delete any public work with a reason",
        "حذف أي عمل عام مع ذكر السبب"
      ]
    ]
  },
  {
    "title": [
      "User management",
      "إدارة المستخدمين"
    ],
    "icon": "Users",
    "items": [
      [
        "users.read",
        "View users and roles",
        "عرض المستخدمين والأدوار"
      ],
      [
        "users.profile.edit",
        "Edit user profiles",
        "تعديل الملفات الشخصية للمستخدمين"
      ],
      [
        "users.status.manage",
        "Activate or suspend accounts",
        "تفعيل الحسابات أو إيقافها"
      ],
      [
        "users.role.manage",
        "Assign roles to users",
        "تعيين أدوار المستخدمين"
      ],
      [
        "users.verify",
        "Verify accounts manually",
        "توثيق الحسابات يدوياً"
      ]
    ]
  },
  {
    "title": [
      "Artwork categories",
      "تصنيفات الأعمال الفنية"
    ],
    "icon": "Shapes",
    "items": [
      [
        "work_type_groups.manage",
        "Manage groups and category assignments",
        "إدارة المجموعات وتوزيع التصنيفات"
      ],
      [
        "work_types.create",
        "Create artwork categories",
        "إضافة تصنيفات الأعمال"
      ],
      [
        "work_types.edit",
        "Edit artwork categories",
        "تعديل تصنيفات الأعمال"
      ],
      [
        "work_types.delete",
        "Remove artwork categories",
        "إزالة تصنيفات الأعمال"
      ]
    ]
  },
  {
    "title": [
      "System access",
      "صلاحيات النظام"
    ],
    "icon": "ShieldCheck",
    "items": [
      [
        "suggestions.manage",
        "Manage shared search suggestions",
        "إدارة اقتراحات البحث المشتركة"
      ],
      [
        "system.manage",
        "All administrative permissions (bundle)",
        "جميع الصلاحيات الإدارية"
      ]
    ]
  }
] as const;
export type RoleRow = {code:string;name:string;grants:string[];members:number;read_only?:boolean;deletable?:boolean};

export function canDeleteRole(role: RoleRow) {
  return role.deletable === true && /^custom_[0-9a-f]{32}$/.test(role.code) && !isRoleReadOnly(role);
}

export function isRoleReadOnly(role: Pick<RoleRow, "code" | "read_only">) {
  return role.code === "viewer" || role.read_only === true;
}

export type Catalog = {permissions:string[];dependencies:Record<string,string[]>;roles:RoleRow[]};
export type Change = {id:number;role_name?:string|null;previous_role_name?:string|null;role_code:string;actor:string|null;target:string|null;previous_role:string|null;action:string;added:string[];removed:string[];affected_users:number;created_at:string};
export type HistoryPage = {items:Change[];next_cursor:number|null};

export function toggleGrant(current:string[],code:string,deps:Catalog["dependencies"]) {
  const selected=new Set(current);
  function enable(key:string) {
    if(selected.has(key))return;
    selected.add(key);
    for(const required of deps[key]??[])enable(required);
  }
  function disable(key:string) {
    if(!selected.delete(key))return;
    for(const other of selected)if(deps[other]?.includes(key))disable(other);
  }
  if(selected.has(code))disable(code);
  else enable(code);
  return [...selected];
}
