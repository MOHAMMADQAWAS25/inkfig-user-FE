import { useState } from "react";
import texture from "../../assets/gallery-home-texture.webp";

export function GalleryBackground() {
  const [ready, setReady] = useState(false);

  return <div className="gallery-background" aria-hidden="true">
    <div className="gallery-background-viewport">
      <img src={texture} alt="" fetchPriority="high" decoding="async" data-ready={ready}
        onLoad={({ currentTarget: image }) => {
          void image.decode().then(() => setReady(true), () => undefined);
        }} />
    </div>
  </div>;
}
