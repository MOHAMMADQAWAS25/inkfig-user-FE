// Measure rendered frames, ignoring the first frame after an idle or hidden tab.
// Require two sustained slow intervals before offering a lighter experience.
export function createMonitor(offer: () => boolean) {
  let previous = 0,
    duration = 0,
    frames = 0,
    slow = 0,
    offered = false;
  return (now: number) => {
    if (offered) return false;
    const dt = now - previous;
    previous = now;
    if (dt <= 0 || dt > 650) {
      duration = frames = slow = 0;
      return false;
    }
    duration += dt;
    frames++;
    if (duration < 2200) return false;
    slow = (frames * 1000) / duration < 23 ? slow + 1 : 0;
    duration = frames = 0;
    if (slow >= 2) {
      slow = 0;
      offered = offer();
    }
    return offered;
  };
}
