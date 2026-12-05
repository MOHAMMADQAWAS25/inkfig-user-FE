import { useRef, useState, type PointerEvent } from "react";

type Point = { x: number; y: number };
const initial = { x: 0, y: 0, scale: 1 };
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
const midpoint = (a: Point, b: Point) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });

export function useArtworkImagePan() {
  const image = useRef<HTMLImageElement>(null);
  const points = useRef(new Map<number, Point>());
  const current = useRef(initial);
  const dragged = useRef(false);
  const [view, setView] = useState(initial);

  function start(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "touch" || points.current.size >= 2) return;
    if (points.current.size === 0) dragged.current = false;
    else dragged.current = true;
    points.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    (event.target as Element).setPointerCapture?.(event.pointerId);
  }

  function move(event: PointerEvent<HTMLDivElement>) {
    const previousPoint = points.current.get(event.pointerId);
    const artwork = image.current;
    if (!previousPoint || !artwork) return;
    const nextPoint = { x: event.clientX, y: event.clientY };
    if (distance(previousPoint, nextPoint) > 2) dragged.current = true;
    const other = [...points.current].find(([id]) => id !== event.pointerId)?.[1];
    points.current.set(event.pointerId, nextPoint);
    const previous = current.current;
    const scale = other ? Math.max(1, Math.min(5,
      previous.scale * distance(nextPoint, other) / Math.max(1, distance(previousPoint, other)),
    )) : previous.scale;
    if (scale === 1 && previous.scale === 1) return;

    const from = other ? midpoint(previousPoint, other) : previousPoint;
    const to = other ? midpoint(nextPoint, other) : nextPoint;
    const frame = event.currentTarget.getBoundingClientRect();
    const center = { x: frame.left + frame.width / 2, y: frame.top + frame.height / 2 };
    const ratio = scale / previous.scale;
    const maxX = Math.max(0, (artwork.offsetWidth * scale - frame.width) / 2);
    const maxY = Math.max(0, (artwork.offsetHeight * scale - frame.height) / 2);
    const next = scale === 1 ? initial : {
      scale,
      x: Math.min(maxX, Math.max(-maxX, to.x - center.x - (from.x - center.x - previous.x) * ratio)),
      y: Math.min(maxY, Math.max(-maxY, to.y - center.y - (from.y - center.y - previous.y) * ratio)),
    };
    current.current = next;
    setView(next);
  }

  function end(event: PointerEvent<HTMLDivElement>) {
    points.current.delete(event.pointerId);
  }

  return { image, dragged, view, start, move, end };
}
