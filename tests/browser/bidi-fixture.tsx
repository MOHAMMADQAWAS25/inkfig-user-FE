import React from "react";
import { createRoot } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";
import { I18nProvider } from "../../src/i18n/I18nProvider";
import { OpenedArtworkDetails } from "../../src/features/works/OpenedArtworkDetails";
import { ThemedSelect } from "../../src/components/ThemedSelect";
import { WorkTypeLabel } from "../../src/features/works/WorkTypeLabel";
import type { Work } from "../../src/features/works/worksApi";
import "../../src/styles.css";

const language = new URLSearchParams(location.search).get("language") === "ar" ? "ar" : "en";
const arabic = "عمل InkFig";
const english = "English لوحة";
const description = `${arabic}\n${english}`;
const work: Work = {
  work_id: "fixture", owner_user_id: "artist", artist_name: "فنان InkFig", title: "عمل Digital Art 123",
  type_id: "type", type_name_en: "Digital Art", type_name_ar: "فن رقمي", description,
  links: [{ label: "موقعي Portfolio", url: "https://example.com/art?entry=123" }], image_url: "",
  mime_type: "image/jpeg", like_count: 0, liked_by_me: false, saved_by_me: false,
  created_at: "2026-01-01T00:00:00Z",
};
document.documentElement.dataset.theme = new URLSearchParams(location.search).get("theme") === "dark" ? "dark" : "light";

createRoot(document.getElementById("fixture")!).render(<MemoryRouter initialEntries={[`/${language}`]}><I18nProvider>
  <div style={{ maxWidth: 700, margin: "24px auto", padding: 20 }}>
    <header id="interface-header" style={{ display: "flex", justifyContent: "space-between", marginBottom: 20 }}>
      <strong>{language === "ar" ? "تفاصيل العمل" : "Artwork details"}</strong><button type="button">•••</button>
    </header>
    <OpenedArtworkDetails work={work} language={language} linkCreator={false} title={<h1 dir="auto" data-user-text="">{work.title}</h1>} />
    <p id="arabic-paragraph" dir="auto" data-user-text="">{arabic}</p>
    <p id="english-paragraph" dir="auto" data-user-text="">{english}</p>
    <p id="multiline-paragraph" dir="auto" data-user-text="" style={{ whiteSpace: "pre-wrap" }}>{description}</p>
    <textarea id="mixed-input" dir="auto" data-user-text="" defaultValue={description} style={{ width: "100%", minHeight: 100 }} />
    <input id="email-input" dir="ltr" type="email" defaultValue="artist@example.com" />
    <div id="category-field" style={{ marginBlock: 20 }}><WorkTypeLabel code="digital-art" label="Digital Art فن رقمي" /></div>
    <ThemedSelect label={language === "ar" ? "الفئة" : "Category"} value="mixed" onChange={() => undefined}
      options={[{ value: "mixed", label: "فن Digital Art" }, { value: "english", label: "Photography تصوير" }]} />
  </div>
</I18nProvider></MemoryRouter>);
