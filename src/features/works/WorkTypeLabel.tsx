import {
  Blend, Box, Brush, Camera, CircleDot, Clapperboard, Droplet,
  Feather, Film, Grid3X3, Layers, LayoutTemplate, Monitor, PaintBucket,
  PenLine, Pencil, PencilLine, PencilRuler, PenTool, Play, Shapes, Square,
  Stamp, SwatchBook, Type, Video, WandSparkles,
  type LucideIcon,
} from "lucide-react";

const icons: Readonly<Record<string, LucideIcon>> = {
  "flat-art": Square,
  "digital-line-art": PenTool,
  "blend-art": Blend,
  "mesh-art": Grid3X3,
  typography: Type,
  "3d-modeling": Box,
  "character-model-sheet": LayoutTemplate,
  "brand-design": Stamp,
  "stippling-art": CircleDot,
  "hand-drawn-line-art": PenLine,
  "chinese-ink-drawing": Feather,
  "colored-pencil-drawing": PencilRuler,
  "watercolor-painting": Droplet,
  "charcoal-drawing": Pencil,
  "graphite-drawing": PencilLine,
  "acrylic-painting": PaintBucket,
  "gouache-painting": SwatchBook,
  "2d-animation-video": Clapperboard,
  "3d-animation-video": Box,
  "shooting-video": Video,
  "hybrid-video": Layers,
  "motion-graphics": Film,
  photography: Camera,
  "digital-art": Monitor,
  "hand-art": Brush,
  "ai-art": WandSparkles,
  video: Play,
  animation: Clapperboard,
};

export function WorkTypeIcon({ code, nameEn }: { code?: string; nameEn?: string | null }) {
  const key = nameEn?.normalize("NFKD").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || code;
  if (code === "other" || key === "other") return null;
  const Icon = key && Object.hasOwn(icons, key) ? icons[key] : Shapes;
  return <Icon className="work-type-icon" size="1em" color="currentColor" aria-hidden="true" focusable="false" />;
}

export function WorkTypeLabel({ label, code, nameEn }: {
  label?: string | null;
  code?: string;
  nameEn?: string | null;
}) {
  if (!label) return null;
  return <span className="work-type-label">
    <WorkTypeIcon code={code} nameEn={nameEn} />
    <span dir="auto">{label}</span>
  </span>;
}
