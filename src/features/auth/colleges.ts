// Persist the same code in both languages.
const colleges = [
  { value: "islamic-studies", en: "Islamic studies", ar: "كلية الشريعة" },
  { value: "science-technology", en: "Science & Technology", ar: "كلية العلوم والتكنولوجيا" },
  { value: "agriculture", en: "Agriculture", ar: "كلية الهندسة الزراعة" },
  { value: "finance-management", en: "Finance & Management", ar: "كلية التمويل والادارة" },
  { value: "nursing", en: "Nursing", ar: "كلية التمريض" },
  { value: "humanities-education", en: "Humanities and Educational Science", ar: "كلية العلوم الإنسانية والتربوية" },
  { value: "pharmacy", en: "Pharmacy", ar: "كلية الصيدلة" },
  { value: "law-political-science", en: "Law & Political Science", ar: "كلية الحقوق والعلوم السياسية" },
  { value: "information-technology", en: "Information Technology", ar: "كلية تكنولوجيا المعلومات" },
  { value: "graduate-studies", en: "Graduate Studies", ar: "كلية الدراسات العليا والبحث العلمي" },
  { value: "medicine", en: "Medicine", ar: "كلية الطب البشري" },
  { value: "professions-applied-sciences", en: "Professions and Applied Sciences", ar: "برامج الدبلوم المتوسط" },
  { value: "applied-health-sciences", en: "Applied Health Sciences", ar: "كلية العلوم الصحية التطبيقية" },
] as const;

export function collegeOptions(language: "en" | "ar") {
  return colleges.map(college => ({ value: college.value, label: college[language] }));
}
