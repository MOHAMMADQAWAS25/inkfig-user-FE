const labels = {
  "VIRTUAL TOUR": "جولة افتراضية",
  EXHIBITION: "المعرض",
  "Enter VR": "دخول الواقع الافتراضي",
  "Virtual reality": "الواقع الافتراضي",
  "Back to exhibition": "العودة إلى المعرض",
  "Back to gallery": "العودة إلى الجولة",
  "Back to exhibitions": "العودة إلى المعارض",
  Fullscreen: "ملء الشاشة",
  "Battery saver": "توفير الطاقة",
  "Previous room": "القاعة السابقة",
  "Next room": "القاعة التالية",
  "Scroll to walk": "مرّر للتنقل",
  "Swipe to walk": "اسحب للتنقل",
  "Drag to look": "اسحب للاستكشاف",
  "Previous row": "الصف السابق",
  "Next row": "الصف التالي",
  "Guided tour": "جولة تلقائية",
  "Start guided tour": "بدء الجولة",
  "Pause guided tour": "إيقاف الجولة",
  "Pause tour": "إيقاف الجولة",
  "Face forward": "النظر للأمام",
  "Opening the gallery…": "جارٍ فتح المعرض…",
  Close: "إغلاق",
  "Choose your viewer": "اختر طريقة العرض",
  "Mobile VR glasses": "نظارات الواقع الافتراضي للهاتف",
  "Split screen · Look to select": "شاشة مقسومة · انظر للاختيار",
  "VR headset": "نظارة واقع افتراضي",
  "WebXR · Point and press the trigger": "WebXR · وجّه المؤشر واضغط الزر",
  "Continue in 3D": "متابعة الجولة ثلاثية الأبعاد",
  "Turn your phone sideways, hold it upright and allow motion access. Place it in your viewer and face forward.":
    "أدر هاتفك للوضع الأفقي واسمح بالوصول إلى مستشعرات الحركة. ضعه في النظارة وانظر إلى الأمام.",
  "Lens correction": "تصحيح العدسات",
  Off: "إيقاف",
  Light: "خفيف",
  Strong: "قوي",
  "Start mobile VR": "بدء الواقع الافتراضي",
  "Preview with drag": "معاينة بالسحب",
  Back: "رجوع",
  "Switch to the exhibition?": "الانتقال إلى المعرض؟",
  "This device is having trouble rendering the tour smoothly. You can browse the same works in the regular gallery.":
    "الجولة بطيئة على هذا الجهاز. يمكنك مشاهدة الأعمال نفسها في المعرض العادي.",
  "Open exhibition": "فتح المعرض",
  "Use battery saver": "تفعيل توفير الطاقة",
  "Keep touring": "متابعة الجولة",
  "Sign in to continue": "سجّل الدخول للمتابعة",
  "Sign in to like or rate this work.": "سجّل الدخول للإعجاب بالعمل أو تقييمه.",
  "Sign in": "تسجيل الدخول",
  Cancel: "إلغاء",
  Clear: "مسح",
  "Previous artwork": "العمل السابق",
  "Next artwork": "العمل التالي",
  "Rate this work": "قيّم العمل",
  "Your rating": "تقييمك",
  "Voting closed": "التصويت مغلق",
  "Like artwork": "إعجاب",
  "Unlike artwork": "إلغاء الإعجاب",
  "Play video": "تشغيل الفيديو",
  "Pause video": "إيقاف الفيديو",
  Mute: "كتم الصوت",
  Unmute: "تشغيل الصوت",
  "Exit mobile VR": "الخروج من الواقع الافتراضي",
  "Exit VR": "خروج",
  Center: "توسيط",
  "‹  Prev": "السابق",
  "Next  ›": "التالي",
  "‹  Gallery": "رجوع",
  Confirm: "تأكيد",
  "Look to select": "انظر للاختيار",
  "Look at a work to step closer": "انظر للعمل للاقتراب",
  "Look down for controls": "انظر للأسفل للتحكم",
  "Drag to look  ·  Hold still to select": "اسحب ثم ثبّت المؤشر للاختيار",
  "Like this work?": "إعجاب بالعمل؟",
  "Remove your like?": "إلغاء الإعجاب؟",
  "Clear your rating?": "مسح التقييم؟",
  "▶  Play": "تشغيل",
  "Ⅱ  Pause": "إيقاف",
  "Rotate your phone to landscape first.": "أدر الهاتف للوضع الأفقي أولًا.",
  "Checking motion…": "جارٍ التحقق من الحركة…",
  "No WebXR headset detected. Open this tour in a compatible headset browser, or choose Mobile VR glasses to use a phone.":
    "لم يتم اكتشاف نظارة متوافقة. افتح الجولة في متصفح النظارة أو اختر نظارات الهاتف.",
};
export function localize() {
  document.documentElement.lang = "ar";
  document
    .querySelectorAll("dialog,#feedback,#collection,#identity,#loading")
    .forEach((node) => (node.dir = "rtl"));
  document.querySelector("#phoneSetup p:nth-child(2)").textContent =
    "ثبّت النقطة لمدة ثانية ونصف للاختيار. انظر بعيدًا للإلغاء أو للأسفل للتحكم. المس الشاشة لإعادة التوسيط.";
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode,
      key = node.nodeValue.trim();
    if (Object.hasOwn(labels, key)) node.nodeValue = node.nodeValue.replace(key, labels[key]);
  }
  for (const node of document.querySelectorAll("[title],[aria-label]")) {
    for (const attr of ["title", "aria-label"]) {
      const key = node.getAttribute(attr);
      if (Object.hasOwn(labels, key)) node.setAttribute(attr, labels[key]);
    }
  }
}
export function label(key) {
  return document.documentElement.lang === "ar" && Object.hasOwn(labels, key) ? labels[key] : key;
}
