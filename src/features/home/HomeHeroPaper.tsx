import { useId } from "react";

export function HomeHeroPaper() {
  const grainId = useId();
  const tileId = useId();

  return <div className="home-hero-paper" aria-hidden="true">
    <svg className="home-hero-grain" width="100%" height="100%" focusable="false">
      <defs>
        <filter id={grainId} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency=".86" numOctaves="2" seed="7"/>
        </filter>
        <pattern id={tileId} width="96" height="96" patternUnits="userSpaceOnUse">
          <rect width="96" height="96" filter={`url(#${grainId})`}/>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${tileId})`}/>
    </svg>
    <svg className="home-hero-ink" viewBox="0 0 390 430" fill="none" focusable="false">
      <path className="home-hero-leaf" d="M211 374c25-43 44-91 49-148m-1 27c-53-6-105-21-140-70 30 2 49-5 62-18-29-22-42-54-43-84 21 13 50 15 66 8 1-31 16-57 34-78 4 31 20 55 37 69 19-16 46-21 74-15-11 34-27 51-49 65 17 15 47 19 78 11-20 46-67 80-119 112Zm-6-17c9-50 6-96-12-148m14 138c-30-26-57-53-70-85m75 71c32-32 53-64 59-99"/>
      <path className="home-hero-stroke" d="M31 411c64-10 102-44 167-44 46 0 84 12 157-8"/>
    </svg>
  </div>;
}
