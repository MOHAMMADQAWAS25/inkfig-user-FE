import { numberLocale } from "../../i18n/numberLocale";
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type RefObject } from "react";
import { Pause, Play, ScanLine, Scissors } from "lucide-react";
import { MAX_VIDEO_SECONDS, moveTrim, type TrimHandle, type TrimRange } from "./videoTrim";
import "./videoTrimEditor.css";

const FRAME_COUNT = 8;

function formatTrimTime(time: number) {
  const seconds = Math.floor(time);
  return [Math.floor(seconds / 60), seconds % 60]
    .map(part => String(part).padStart(2, "0")).join(":");
}

function normalizeDigits(value: string) {
  return value.replace(/[\u0660-\u0669\u06f0-\u06f9]/g, digit => String(digit.charCodeAt(0) % 16));
}

function TrimTimeInput({ time, onCommit }: { time: number; onCommit: (seconds: number) => number }) {
  const ref = useRef<HTMLInputElement>(null);
  const displayed = formatTrimTime(time);
  const draft = useRef(displayed);

  useEffect(() => {
    const input = ref.current;
    if (!input) return;

    function applyEdit(event: InputEvent) {
      if (!input || !event.cancelable) return;
      const { inputType } = event;
      const deleting = inputType.startsWith("delete");
      if (!deleting && !inputType.startsWith("insert")) return;
      const text = event.data ?? event.dataTransfer?.getData("text/plain");
      if (!deleting && text == null) return;
      event.preventDefault();
      const start = input.selectionStart ?? 0;
      const end = input.selectionEnd ?? start;
      const chars = draft.current.split("");
      const slots = chars.map((char, index) => char === ":" ? -1 : index).filter(index => index !== -1);
      const selected = slots.filter(index => index >= start && index < end);
      let caret = start;

      if (deleting) {
        const index = inputType.endsWith("Backward")
          ? [...slots].reverse().find(slot => slot < start)
          : slots.find(slot => slot >= start);
        const cleared = start !== end ? selected : index === undefined ? [] : [index];
        for (const slot of cleared) chars[slot] = "0";
        caret = cleared[0] ?? start;
      } else {
        const digits = normalizeDigits(text ?? "").replace(/\D/g, "");
        if (!digits) return;
        const targets = slots.filter(index => index >= start);
        for (const slot of selected) chars[slot] = "0";
        for (const [index, digit] of [...digits].entries()) {
          const slot = targets[index];
          if (slot === undefined) break;
          chars[slot] = digit;
          caret = slots.find(next => next > slot) ?? chars.length;
        }
      }

      input.value = draft.current = chars.join("");
      input.setSelectionRange(caret, caret);
    }

    function paste(event: ClipboardEvent) {
      const text = event.clipboardData?.getData("text/plain");
      if (!text) return;
      event.preventDefault();
      applyEdit(new InputEvent("beforeinput", { inputType: "insertFromPaste", data: text, cancelable: true }));
    }

    input.addEventListener("beforeinput", applyEdit);
    input.addEventListener("paste", paste);
    return () => {
      input.removeEventListener("beforeinput", applyEdit);
      input.removeEventListener("paste", paste);
    };
  }, []);

  return <input ref={ref} type="text" inputMode="numeric" dir="ltr" defaultValue={displayed}
    onChange={event => {
      const input = event.currentTarget;
      const value = normalizeDigits(input.value);
      const match = /^(\d+):(\d{2})$/.exec(value);
      if (match && match[1].length === displayed.indexOf(":")) {
        draft.current = value;
      } else if ((event.nativeEvent as InputEvent).inputType?.startsWith("delete")) {
        const position = input.selectionStart ?? 0;
        const removed = Math.max(0, draft.current.length - value.length);
        const zeroed = draft.current.slice(position, position + removed).replace(/\d/g, "0");
        draft.current = draft.current.slice(0, position) + zeroed + draft.current.slice(position + removed);
        input.value = draft.current;
        input.setSelectionRange(position, position);
      }
      if (input.value !== draft.current) input.value = draft.current;
    }}
    onKeyDown={event => {
      if (event.key === "Enter") {
        event.preventDefault();
        event.currentTarget.blur();
      }
    }}
    onBlur={event => {
      const [minutes, seconds] = draft.current.split(":").map(Number);
      const next = draft.current !== displayed && seconds < 60
        ? onCommit(minutes * 60 + seconds)
        : time;
      event.currentTarget.value = draft.current = formatTrimTime(next);
    }}/>;
}

function useFilmStrip(url: string | undefined) {
  const [frames, setFrames] = useState<string[]>([]);
  useEffect(() => {
    if(!url)return;
    const media = document.createElement("video");
    media.muted = true;
    media.preload = "auto";
    const canvas = document.createElement("canvas");
    canvas.width = 120;
    canvas.height = 68;
    const context = canvas.getContext("2d");
    let index = 0;
    const next = () => {
      if (index < FRAME_COUNT && Number.isFinite(media.duration) && media.duration > 0) {
        media.currentTime = (index + 0.5) / FRAME_COUNT * media.duration;
      }
    };
    media.onloadeddata = next;
    media.onseeked = () => {
      if (!context || !media.videoWidth || index >= FRAME_COUNT) return;
      const scale = Math.max(canvas.width / media.videoWidth, canvas.height / media.videoHeight);
      const width = media.videoWidth * scale, height = media.videoHeight * scale;
      context.drawImage(media, (canvas.width - width) / 2, (canvas.height - height) / 2, width, height);
      const frame = canvas.toDataURL("image/jpeg", 0.7);
      setFrames(current => [...current, frame]);
      index++;
      next();
    };
    media.src = url;
    return () => {
      media.onloadeddata = null;
      media.onseeked = null;
      media.removeAttribute("src");
      media.load();
    };
  }, [url]);
  return frames;
}

export function VideoTrimEditor({ frames, nativeFilmstripUrl, video, duration, range, coverTime, poster, language, disabled, onChange, onScrub, onCover }: {
  frames: string[];
  nativeFilmstripUrl?: string;
  video: RefObject<HTMLVideoElement | null>;
  duration: number;
  range: TrimRange;
  coverTime: number | null;
  poster: string;
  language: string;
  disabled: boolean;
  onChange: (range: TrimRange) => void;
  onScrub: (time: number) => void;
  onCover: (time: number) => void;
}) {
  const ar = language === "ar";
  const nativeFrames = useFilmStrip(nativeFilmstripUrl);
  const strip = nativeFilmstripUrl ? nativeFrames : frames;
  const track = useRef<HTMLDivElement>(null);
  const drag = useRef<{ handle: TrimHandle; x: number; width: number; range: TrimRange } | null>(null);
  const [position, setPosition] = useState(range.start);
  const [playing, setPlaying] = useState(false);
  const [previewError, setPreviewError] = useState(false);
  const seconds = range.end - range.start;
  const arabicDuration = new Intl.NumberFormat(numberLocale("ar"), { maximumFractionDigits: 1 });
  const lastCoverTime = Math.max(range.start, range.end - 0.1);
  const coverMaxMs = Math.floor((lastCoverTime - range.start) * 1000);
  const coverPositionMs = Math.max(0, Math.min(coverMaxMs, Math.round((position - range.start) * 1000)));
  const percent = (time: number) => 100 * time / duration;

  useEffect(() => {
    if (disabled) video.current?.pause();
  }, [disabled, video]);

  useEffect(() => {
    const media = video.current;
    if (!media) return;
    let frame = 0;
    const sync = () => {
      if (media.currentTime >= range.end) {
        media.pause();
        if (media.currentTime > range.end) media.currentTime = range.end;
      }
      setPosition(media.currentTime);
    };
    const tick = () => {
      sync();
      if (!media.paused) frame = requestAnimationFrame(tick);
    };
    const started = () => { setPlaying(true); cancelAnimationFrame(frame); frame = requestAnimationFrame(tick); };
    const stopped = () => { setPlaying(false); cancelAnimationFrame(frame); };
    media.addEventListener("playing", started);
    media.addEventListener("pause", stopped);
    media.addEventListener("ended", stopped);
    media.addEventListener("seeked", sync);
    media.addEventListener("timeupdate", sync);
    return () => {
      cancelAnimationFrame(frame);
      media.removeEventListener("playing", started);
      media.removeEventListener("pause", stopped);
      media.removeEventListener("ended", stopped);
      media.removeEventListener("seeked", sync);
      media.removeEventListener("timeupdate", sync);
      media.pause();
    };
  }, [video, range.start, range.end]);

  function change(next: TrimRange) {
    video.current?.pause();
    setPlaying(false);
    setPosition(Math.max(next.start, Math.min(position, Math.max(next.start,next.end-.1))));
    onChange(next);
  }

  function begin(event: PointerEvent<HTMLButtonElement>, handle: TrimHandle) {
    if (disabled || event.button !== 0) return;
    const width = track.current?.getBoundingClientRect().width;
    if (!width) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { handle, x: event.clientX, width, range };
  }

  function move(event: PointerEvent<HTMLButtonElement>) {
    const start = drag.current;
    if (!start) return;
    change(moveTrim(start.range, start.handle, (event.clientX - start.x) / start.width * duration, duration));
  }

  function handleProps(handle: TrimHandle, label: string) {
    return {
      type: "button" as const,
      "aria-label": label,
      onPointerDown: (event: PointerEvent<HTMLButtonElement>) => begin(event, handle),
      onPointerMove: move,
      onLostPointerCapture: () => { drag.current = null; },
      onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => {
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        event.preventDefault();
        change(moveTrim(range, handle, (event.key === "ArrowRight" ? 1 : -1) * (event.shiftKey ? 1 : 0.1), duration));
      },
    };
  }

  async function preview() {
    const media = video.current;
    if (!media) return;
    if (!media.paused) { media.pause(); return; }
    setPreviewError(false);
    media.muted = false;
    try {
      if(media.readyState>0)media.currentTime=range.start;
      else media.addEventListener("loadedmetadata",()=>{media.currentTime=range.start;},{once:true});
      await media.play();
    }
    catch { setPreviewError(true); }
  }

  return <fieldset className="video-trim" disabled={disabled}>
    <legend><Scissors size={16} aria-hidden="true"/>{ar ? "قص الفيديو" : "Trim video"}</legend>
    <div className="video-trim-heading">
      <p>{ar ? "اسحب التحديد على شريط الفيديو لاختيار المقطع." : "Slide the selection along the film strip to find your clip."}</p>
      <output data-at-limit={seconds >= MAX_VIDEO_SECONDS - 0.01} dir={ar ? "rtl" : "ltr"}>{ar ? `المدة المحددة: ${arabicDuration.format(seconds)} من ${arabicDuration.format(MAX_VIDEO_SECONDS)} ثانية` : `${seconds.toFixed(1)} s / ${MAX_VIDEO_SECONDS} s`}</output>
    </div>
    <div className="video-trim-track" ref={track} dir="ltr">
      <div className="video-trim-frames" aria-hidden="true">
        {Array.from({ length: FRAME_COUNT }, (_, index) => <span key={index}>{strip[index] && <img alt="" src={strip[index]} draggable={false}/>}</span>)}
        <i style={{ left: 0, width: `${percent(range.start)}%` }}/>
        <i style={{ right: 0, width: `${100 - percent(range.end)}%` }}/>
      </div>
      <div className="video-trim-window" style={{ left: `${percent(range.start)}%`, width: `${percent(seconds)}%` }}>
        <button {...handleProps("window", ar ? "تحريك المقطع" : "Move clip")} className="video-trim-move"><span aria-hidden="true">⋯</span></button>
        <button {...handleProps("start", ar ? "بداية المقطع" : "Trim start handle")} className="video-trim-handle video-trim-start"/>
        <button {...handleProps("end", ar ? "نهاية المقطع" : "Trim end handle")} className="video-trim-handle video-trim-end"/>
      </div>
      <span aria-hidden="true" className="video-trim-playhead" style={{ left: `${percent(Math.max(range.start, Math.min(position, range.end)))}%` }}/>
      {coverTime !== null && <span aria-hidden="true" className="video-trim-pin" style={{ left: `${percent(coverTime)}%` }}/>}
    </div>
    <div className="video-trim-times">
      <label>{ar ? "البداية" : "Start"}<TrimTimeInput key={range.start} time={range.start} onCommit={time => {
        const next = moveTrim(range, time >= range.end ? "window" : "start", time - range.start, duration);
        change(next);
        return next.start;
      }}/></label>
      <label>{ar ? "النهاية" : "End"}<TrimTimeInput key={range.end} time={range.end} onCommit={time => {
        const next = moveTrim(range, "end", time - range.end, duration);
        change(next);
        return next.end;
      }}/></label>
    </div>
    <label className="video-trim-scrubber">{ar ? "إطار الغلاف" : "Cover frame"}
      <input type="range" min={0} max={coverMaxMs} step={1} dir="ltr" value={coverPositionMs}
        aria-valuetext={`${(range.start + coverPositionMs / 1000).toFixed(2)} ${ar ? "ثانية" : "seconds"}`}
        onChange={event => {
          const time = range.start + Number(event.target.value) / 1000;
          setPosition(time);
          video.current?.pause();
          onScrub(time);
        }}/>
    </label>
    <div className="video-trim-actions">
      <button type="button" className="text-button" onClick={() => void preview()}>{playing ? <Pause size={16}/> : <Play size={16}/>}
        {playing ? (ar ? "إيقاف المعاينة" : "Pause preview") : (ar ? "معاينة المقطع" : "Preview clip")}</button>
      <button type="button" className="text-button" disabled={playing || position < range.start || position > lastCoverTime} onClick={()=>onCover(range.start + coverPositionMs / 1000)}><ScanLine size={16}/>{ar ? "استخدام كغلاف" : "Use as cover"}</button>
    </div>
    {previewError && <p role="status">{ar ? "تعذرت معاينة المقطع." : "The clip could not be previewed."}</p>}
    {poster && <figure className="video-trim-cover"><img src={poster} alt={ar ? "معاينة الغلاف" : "Cover preview"}/>
      <figcaption>{ar ? "غلاف بطاقة الفيديو" : "Video card cover"}</figcaption></figure>}
  </fieldset>;
}
