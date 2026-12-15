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
  </div>;
}
