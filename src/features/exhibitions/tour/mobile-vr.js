import { label } from "./language";
import * as T from "three";
import { tr } from "./gallery";

const $ = (id) => document.getElementById(id);
const clamp = T.MathUtils.clamp,
  rad = T.MathUtils.degToRad;
const dwellMs = 1500;

// One eye-sized buffer, reused sequentially. The lens pass and reticle use
// the same optical center, including when adaptive resolution changes.
function stereoPass(renderer, correction, battery) {
  const stereo = new T.StereoCamera();
  const target = new T.WebGLRenderTarget(1, 1, { depthBuffer: true });
  const screen = new T.Scene(),
    flat = new T.OrthographicCamera(-1, 1, 1, -1, 0, 2);
  const uniforms = {
    eye: { value: target.texture },
    lens: { value: correction },
    aspect: { value: 1 },
    progress: { value: 0 },
    hot: { value: false },
  };
  const quad = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      uniforms,
      depthTest: false,
      depthWrite: false,
      vertexShader: `
   varying vec2 coord;
   void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}
  `,
      fragmentShader: `
   uniform sampler2D eye;
   uniform float lens,aspect,progress;
   uniform bool hot;
   varying vec2 coord;
   void main(){
    vec2 p=coord*2.-1.;
    vec2 d=p*vec2(aspect,1.);
    float r=length(d);
    vec2 uv=.5+.5*p*(1.+lens*dot(d,d));
    float edge=max(abs(uv.x-.5),abs(uv.y-.5));
    vec3 col=texture2D(eye,uv).rgb*(1.-smoothstep(.476,.5,edge));
    float aa=max(.0015,fwidth(r));
    float radius=hot ? .035 : .022;
    float angle=fract(atan(d.x,d.y)/6.2831853+1.);
    float arc=1.-smoothstep(.005,.005+aa,abs(r-radius));
    col=mix(col,vec3(.008),.65*(1.-smoothstep(.009,.009+aa,abs(r-radius))));
    col=mix(col,angle<progress?vec3(.62,.96,.12):vec3(.95,.99,.83),arc);
    col=mix(col,vec3(.95,1.,.83),1.-smoothstep(.006,.006+aa,r));
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
   }
  `,
    }),
  );
  quad.frustumCulled = false;
  screen.add(quad);
  let scale = 1,
    last = 0,
    elapsed = 0,
    samples = 0;
  const pixelRatio = renderer.getPixelRatio();
  const width = Math.max(1, Math.floor(innerWidth / 2)),
    height = innerHeight;
  uniforms.aspect.value = width / height;
  function size() {
    const density =
      Math.min(battery ? 1 : 1.65, devicePixelRatio, (battery ? 640 : 980) / Math.max(width, height)) * scale;
    target.setSize(Math.round(width * density), Math.round(height * density));
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio, battery ? 1 : 1.65));
  renderer.setSize(width * 2, height, false);
  size();
  return {
    draw(scene, camera, time, hot, fraction) {
      if (last && time > last && time - last < 250) {
        elapsed += time - last;
        samples++;
        if (samples >= 60) {
          const ms = elapsed / samples;
          const next = clamp(scale + (ms > 24 ? -0.12 : ms < 18 ? 0.06 : 0), 0.64, 1);
          if (next !== scale) {
            scale = next;
            size();
          }
          elapsed = 0;
          samples = 0;
        }
      }
      last = time;
      uniforms.progress.value = fraction;
      uniforms.hot.value = hot;
      stereo.update(camera);
      for (const eye of [stereo.cameraL, stereo.cameraR]) {
        renderer.setRenderTarget(target);
        renderer.render(scene, eye);
        renderer.setRenderTarget(null);
        renderer.setViewport(eye === stereo.cameraL ? 0 : width, 0, width, height);
        // The quad fills one viewport. Avoid clearing the other eye.
        renderer.autoClear = false;
        renderer.render(screen, flat);
        renderer.autoClear = true;
      }
      renderer.setViewport(0, 0, width * 2, height);
    },
    dispose() {
      renderer.setRenderTarget(null);
      renderer.autoClear = true;
      target.dispose();
      quad.geometry.dispose();
      quad.material.dispose();
      renderer.setPixelRatio(pixelRatio);
      renderer.setSize(innerWidth, innerHeight, false);
    },
  };
}

// Convert the phone's intrinsic Z-X-Y angles to a landscape camera pose.
function phonePose() {
  const raw = new T.Quaternion(),
    origin = new T.Quaternion(),
    out = new T.Quaternion();
  const fix = new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), -Math.PI / 2);
  const euler = new T.Euler(),
    roll = new T.Quaternion(),
    z = new T.Vector3(0, 0, 1);
  let calibrated = false,
    angle;
  return {
    update(event) {
      const { alpha, beta, gamma } = event;
      if (![alpha, beta, gamma].every(Number.isFinite)) return false;
      const current = screen.orientation?.angle ?? window.orientation ?? 90;
      if (current !== angle) {
        angle = current;
        calibrated = false;
      }
      raw
        .setFromEuler(euler.set(rad(beta), rad(alpha), -rad(gamma), "YXZ"))
        .multiply(fix)
        .multiply(roll.setFromAxisAngle(z, -rad(current)));
      if (!calibrated) {
        origin.copy(raw).invert();
        calibrated = true;
      }
      out.copy(origin).multiply(raw);
      return true;
    },
    recenter() {
      origin.copy(raw).invert();
      out.identity();
    },
    out,
  };
}

// The same physical sign is rendered into both eyes. Gaze hit regions are
// obtained from its UVs, so they remain aligned at every render resolution.
function createSign(rig) {
  const surface = document.createElement("canvas");
  surface.width = 1536;
  surface.height = 408;
  const ctx = surface.getContext("2d");
  const map = new T.CanvasTexture(surface);
  map.colorSpace = T.SRGBColorSpace;
  const sign = new T.Mesh(
    new T.PlaneGeometry(2.42, 0.65),
    new T.MeshBasicMaterial({
      map,
      transparent: true,
      depthWrite: false,
      depthTest: false,
      toneMapped: false,
      fog: false,
    }),
  );
  sign.renderOrder = 25;
  rig.add(sign);
  let boxes = [];
  function pill(x, y, w, h, color, line) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, Math.min(35, h / 2));
    ctx.fillStyle = color;
    ctx.fill();
    if (line) {
      ctx.strokeStyle = line;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }
  function text(s, x, y, width, size, color = "#fcf8e7", bold = false) {
    ctx.fillStyle = color;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = (bold ? "600 " : "") + size + "px system-ui, sans-serif";
    ctx.fillText(s, x, y, width);
  }
  function row(y, h, items) {
    const gap = 18,
      unit = (1472 - gap * (items.length - 1)) / items.reduce((n, item) => n + (item[2] || 1), 0);
    let x = 32;
    for (const [key, label, weight = 1, accent = false] of items) {
      const w = unit * weight;
      if (key) {
        boxes.push({ key, x, y, w, h });
        pill(x, y, w, h, accent ? "#d4e58f" : "#37412f", "#879378");
      }
      text(
        label,
        x + w / 2,
        y + h / 2,
        w - 26,
        label === "★" || label === "☆" ? 72 : 51,
        accent ? "#1c2514" : key ? "#f7fae8" : "#d2dfad",
        true,
      );
      x += w + gap;
    }
  }
  return {
    sign,
    draw({ rowIndex, count, work, stats, open, rating, videoState, pending, message }) {
      boxes = [];
      ctx.clearRect(0, 0, 1536, 408);
      sign.position.set(0, work ? -1.2 : -1.13, -2);
      sign.rotation.x = Math.atan2(sign.position.y, 2);
      if (!work) {
        pill(2, 84, 1532, 310, "#111a10f5", "#a3b487");
        text(message || label("Look at a work to step closer"), 768, 150, 1450, 49);
        row(212, 139, [
          [rowIndex ? "prev" : null, label("‹  Prev")],
          [null, rowIndex + 1 + " / " + count, 0.68],
          [rowIndex + 1 < count ? "next" : null, label("Next  ›"), 1, rowIndex + 1 < count],
          ["center", label("Center")],
          ["exit", label("Exit VR")],
        ]);
      } else {
        pill(2, 2, 1532, 404, "#10190ff7", "#a3b487");
        if (pending) {
          text(pending.prompt, 768, 110, 1460, 60, "#fffbe9", true);
          row(211, 145, [
            ["cancel", label("Cancel")],
            [null, "", 0.36],
            ["confirm", label("Confirm"), 1, true],
          ]);
        } else {
          text(work.title, 430, 55, 792, 58, "#fffbe9", true);
          text(work.artist, 430, 119, 790, 47, "#daeb9f");
          text("★ " + stats.score + "  ·  " + stats.label, 1180, 60, 608, 43, "#f6d597");
          text(message || label("Look to select"), 1180, 120, 620, 37, "#e0e9d9");
          const stars = Array.from({ length: 5 }, (_, i) => [
            "star" + (i + 1),
            i < rating ? "★" : "☆",
            1,
            i < rating,
          ]);
          row(171, 100, [
            ["like", (stats.liked ? "♥ " : "♡ ") + stats.likes, 1.5, !!stats.liked],
            ...(open ? stars : [[null, label("Voting closed"), 5]]),
          ]);
          row(289, 95, [
            ["back", label("‹  Gallery")],
            ...(work.video ? [["video", videoState]] : []),
            ["center", label("Center")],
            ["exit", label("Exit VR")],
          ]);
        }
      }
      map.needsUpdate = true;
    },
    hit(uv) {
      const x = uv.x * 1536,
        y = (1 - uv.y) * 408;
      return boxes.find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h)?.key;
    },
    dispose() {
      rig.remove(sign);
      sign.geometry.dispose();
      sign.material.dispose();
      map.dispose();
    },
  };
}

export function createMobileViewer(app) {
  const { camera, rig, renderer, canvas, scene, film } = app;
  const dialog = $("how"),
    setup = $("phoneSetup"),
    start = $("startPhone"),
    notice = $("phoneNotice");
  const detector = new T.Raycaster(),
    center = new T.Vector2(),
    dragAngles = new T.Euler(0, 0, 0, "YXZ");
  let active = false,
    preview = false,
    pose,
    pass,
    sign,
    room,
    work = null,
    pending = null;
  let pointer,
    hold = "",
    since = 0,
    armed = true,
    armAt = 0,
    attempt = 0,
    previousKey = "";
  const lastSelection = new T.Vector3();
  let resizeTimer,
    sensorTimer,
    openedFullscreen = false,
    previousFocus,
    wake,
    session = 0;
  let message = "",
    messageTimer,
    currentlyOpen;
  const say = (s) => {
    $("vrStatus").textContent = s;
  };
  const note = (s) => {
    notice.hidden = !s;
    notice.textContent = s;
  };
  function cancelRequest() {
    ++attempt;
    clearTimeout(sensorTimer);
    start.disabled = false;
    start.textContent = label("Start mobile VR");
    if (!active) window.removeEventListener("deviceorientation", sense);
  }
  function choose() {
    cancelRequest();
    setup.hidden = true;
    $("vrChoices").hidden = false;
    $("vrTitle").textContent = label("Choose your viewer");
    $("reason").hidden = true;
    if (!dialog.open) dialog.showModal();
    $("phoneMode").focus();
  }
  function options(reason = "") {
    cancelRequest();
    setup.hidden = false;
    $("vrChoices").hidden = true;
    $("vrTitle").textContent = label("Mobile VR glasses");
    if (!dialog.open) dialog.showModal();
    note(reason);
    dialog.scrollTop = 0;
  }
  const landscape = () => innerWidth > innerHeight;
  function denied(s) {
    cancelRequest();
    note(s + " You can still preview with drag.");
  }
  async function request() {
    if (!landscape()) {
      note(label("Rotate your phone to landscape first."));
      return;
    }
    if (!isSecureContext || !window.DeviceOrientationEvent) {
      denied("Motion tracking requires a compatible phone and a secure connection.");
      return;
    }
    cancelRequest();
    note("");
    const id = attempt;
    start.disabled = true;
    start.textContent = label("Checking motion…");
    try {
      if (typeof DeviceOrientationEvent.requestPermission === "function") {
        const access = await DeviceOrientationEvent.requestPermission();
        if (id !== attempt) return;
        if (access !== "granted") {
          denied("Motion access was denied.");
          return;
        }
      }
      if (id !== attempt || !dialog.open) return;
      pose = phonePose();
      window.addEventListener("deviceorientation", sense);
      sensorTimer = setTimeout(
        () => denied("No usable motion data. Check your browser’s motion permissions."),
        3500,
      );
    } catch {
      if (id === attempt) denied("Could not start motion tracking.");
    }
  }
  function sense(event) {
    if (!pose.update(event) || active) return;
    if (!landscape()) {
      denied("Turn your phone sideways.");
      return;
    }
    begin(false);
  }
  function clearAim(delay = 0) {
    hold = previousKey = "";
    armed = true;
    since = 0;
    armAt = performance.now() + delay;
  }
  function refresh() {
    if (!active || !sign || !room) return;
    currentlyOpen = work && app.isOpen(work.w);
    if (!currentlyOpen && pending?.kind === "rating") pending = null;
    sign.draw({
      rowIndex: room.row,
      count: room.rows.length,
      work: work?.w,
      stats: work && app.totals(work.w),
      rating: work && app.read(work.w, "rating"),
      open: currentlyOpen,
      pending,
      videoState: film.paused ? label("▶  Play") : label("Ⅱ  Pause"),
      message: message || (work?.w.video ? $("videoStatus").textContent : ""),
    });
  }
  function flash(s) {
    message = s;
    say(s);
    clearTimeout(messageTimer);
    refresh();
    messageTimer = setTimeout(() => {
      message = "";
      refresh();
    }, 2200);
  }
  function reposition() {
    const { row, mounted, spacing } = room;
    room.nearby(row);
    // Reuse the gallery's floor markers as forward and backward steps.
    room.markers.forEach((marker, i) => {
      const arrow = room.arrows[i],
        step = marker.userData.row - row;
      arrow.visible = marker.visible = !work && Math.abs(step) === 1;
      if (!marker.visible) return;
      const x = step * (row > 0 && row < room.rows.length - 1 ? 0.55 : 0);
      marker.position.set(x, 0.019, 2.22 - row * spacing);
      arrow.position.set(x, 0.023, marker.position.z);
      arrow.rotation.z = step === 1 ? 0 : Math.PI;
    });
    for (const a of mounted) {
      const dist = -a.group.position.z / spacing - row;
      a.group.visible = work ? work === a : dist >= 0 && dist <= 1;
      a.cap.visible = !work && dist === 0;
      a.scrim.visible = a === work;
      if (a.group.userData.badge) a.group.userData.badge.visible = !work && dist === 0;
    }
    if (work) rig.position.set(work.group.position.x, work.artY, work.group.position.z + 2.34);
    else rig.position.set(0, 1.57, 3.38 - row * spacing);
    refresh();
  }
  function recenter() {
    if (preview) dragAngles.set(0, 0, 0);
    else pose.recenter();
    clearAim(700);
    flash("View centered");
  }
  async function act(key) {
    if (key === "exit") {
      exit();
      return;
    }
    if (key === "center") {
      recenter();
      return;
    }
    message = "";
    clearTimeout(messageTimer);
    if (key === "prev" || key === "next") {
      room.row = clamp(room.row + (key === "prev" ? -1 : 1), 0, room.rows.length - 1);
      reposition();
      say("Row " + (room.row + 1));
      return;
    }
    if (key.startsWith("art") || key === "back") {
      work = key === "back" ? null : room.stands[Number(key.slice(3))];
      app.focus(work);
      reposition();
      say(work?.w.title || "Gallery");
      return;
    }
    if (!work) return;
    if (key === "video" || key === "screen") {
      app.toggleFilm();
      return;
    }
    if (key === "like") {
      const liked = !!app.read(work.w, "like");
      pending = { kind: "like", prompt: liked ? label("Remove your like?") : label("Like this work?") };
    } else if (key.startsWith("star") && app.isOpen(work.w)) {
      const n = Number(key.slice(4)),
        value = n === app.read(work.w, "rating") ? 0 : n;
      pending = {
        kind: "rating",
        value,
        prompt: value
          ? tr("Rate this work " + value + " out of 5?", "تقييم العمل " + value + " من 5؟")
          : label("Clear your rating?"),
      };
    } else if (key === "cancel") {
      pending = null;
      say("Cancelled");
    } else if (key === "confirm" && pending) {
      const action = pending;
      pending = null;
      const selected = work;
      refresh();
      const ok = await (action.kind === "like" ? app.like() : app.rate(action.value));
      if (active && work === selected)
        flash(ok ? tr("Saved", "تم الحفظ") : tr("Could not save", "تعذر الحفظ"));
      return;
    }
    if (pending) say(pending.prompt);
    refresh();
  }
  function pointed() {
    detector.setFromCamera(center, camera);
    const hit = detector.intersectObject(sign.sign, false)[0];
    if (hit) return sign.hit(hit.uv) || "";
    if (pending) return "";
    // Watching a playing video must never pause it. Pause is a separate control.
    if (work)
      return work.w.video && film.paused && detector.intersectObject(work.art, false).length ? "screen" : "";
    for (const marker of room.markers) {
      if (marker.visible && detector.intersectObject(marker, false).length)
        return marker.userData.row > room.row ? "next" : "prev";
    }
    const start = room.rows[room.row],
      end = room.rows[room.row + 1] ?? room.stands.length;
    for (let i = start; i < end; i++) {
      const a = room.stands[i];
      if (detector.intersectObject(a.art, false).length || detector.intersectObject(a.cap, false).length)
        return "art" + i;
    }
    return "";
  }
  function render(time) {
    if (document.hidden || !pass) return;
    if (work && currentlyOpen !== app.isOpen(work.w)) refresh();
    if (preview) camera.quaternion.setFromEuler(dragAngles);
    else camera.quaternion.copy(pose.out);
    rig.updateMatrixWorld(true);
    const key = pointed();
    // A button can appear under the previous selection. Require a deliberate
    // head movement before starting another dwell, even on a new control.
    if (!armed && key !== previousKey && detector.ray.direction.dot(lastSelection) < Math.cos(rad(3)))
      armed = true;
    const target = time >= armAt && armed ? key : "";
    if (target !== hold) {
      hold = target;
      since = time;
    }
    const fraction = hold ? (time - since) / dwellMs : 0;
    if (fraction >= 1) {
      const action = hold;
      clearAim(320);
      armed = false;
      previousKey = action;
      lastSelection.copy(detector.ray.direction);
      act(action);
      if (!active) return;
      rig.updateMatrixWorld(true);
    }
    pass.draw(scene, camera, time, !!hold, hold ? fraction : 0);
  }
  function resize() {
    pass?.dispose();
    pass = stereoPass(renderer, Number($("lenses").value), app.battery);
    camera.aspect = Math.floor(innerWidth / 2) / innerHeight;
    camera.fov = 75;
    camera.focus = 3;
    camera.updateProjectionMatrix();
  }
  function changed() {
    if (!active) return;
    clearAim(450);
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (!active) return;
      if (!landscape()) {
        exit();
        options("Rotate to landscape to restart mobile VR.");
        return;
      }
      resize();
    }, 180);
  }
  async function keepAwake() {
    if (app.battery || !active || document.hidden || !navigator.wakeLock) return;
    const current = session;
    try {
      const token = await navigator.wakeLock.request("screen");
      if (session !== current || !active) await token.release();
      else wake = token;
    } catch {} // Screen wake lock is optional.
  }
  function begin(simulate) {
    if (active) return;
    if (!landscape()) {
      note("Rotate to landscape to see both eyes side by side.");
      return;
    }
    clearTimeout(sensorTimer);
    if (simulate) cancelRequest();
    preview = simulate;
    active = true;
    session++;
    dialog.close();
    dragAngles.set(0, 0, 0);
    message = "";
    pending = null;
    previousFocus = camera.focus;
    try {
      room = app.enter();
      resize();
      sign = createSign(rig);
      reposition();
      $("stopPhone").hidden = false;
      clearAim(preview ? 900 : 2200);
      flash(preview ? label("Drag to look  ·  Hold still to select") : label("Look down for controls"));
      keepAwake();
    } catch (err) {
      console.error(err);
      exit();
      options("Split screen could not start on this device.");
    }
  }
  function exit() {
    if (!active) return;
    active = false;
    ++session;
    cancelRequest();
    clearTimeout(resizeTimer);
    clearTimeout(messageTimer);
    if (wake) {
      wake.release().catch(() => {});
      wake = null;
    }
    sign?.dispose();
    pass?.dispose();
    sign = pass = null;
    pointer = null;
    camera.focus = previousFocus;
    $("stopPhone").hidden = true;
    app.leave(work?.i ?? room?.rows[room.row] ?? 0);
    work = room = pending = null;
    leaveFullscreen();
    say("Standard tour");
  }
  function leaveFullscreen() {
    if (openedFullscreen && document.fullscreenElement) document.exitFullscreen().catch(() => {});
    openedFullscreen = false;
  }
  function expand() {
    if (document.fullscreenEnabled && !document.fullscreenElement) {
      document.documentElement
        .requestFullscreen()
        .then(() => {
          openedFullscreen = true;
          if (!active && !dialog.open) leaveFullscreen();
        })
        .catch(() => {});
    }
  }
  $("phoneMode").onclick = () => options();
  $("chooseAgain").onclick = choose;
  start.onclick = () => {
    if (
      landscape() &&
      isSecureContext &&
      window.DeviceOrientationEvent &&
      typeof DeviceOrientationEvent.requestPermission !== "function"
    )
      expand();
    request();
  };
  $("trySplit").onclick = () => begin(true);
  $("stopPhone").onclick = exit;
  dialog.addEventListener("close", () => {
    if (!active) {
      cancelRequest();
      leaveFullscreen();
    }
  });
  window.addEventListener("resize", changed);
  document.addEventListener("visibilitychange", () => {
    if (!active) return;
    pending = null;
    clearAim(1400);
    refresh();
    if (!document.hidden) keepAwake();
  });
  canvas.addEventListener("pointerdown", (e) => {
    if (!active) return;
    if (!preview) {
      if ($("videoStatus").textContent.includes("Tap to retry") && work?.w.video) app.toggleFilm();
      else recenter();
      return;
    }
    canvas.setPointerCapture(e.pointerId);
    pointer = { id: e.pointerId, x: e.clientX, y: e.clientY };
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!active || pointer?.id !== e.pointerId) return;
    dragAngles.y += ((e.clientX - pointer.x) * 1.4) / innerHeight;
    dragAngles.x = clamp(dragAngles.x + ((e.clientY - pointer.y) * 1.4) / innerHeight, -1.4, 1.4);
    pointer.x = e.clientX;
    pointer.y = e.clientY;
  });
  canvas.addEventListener("lostpointercapture", () => {
    pointer = null;
  });
  return {
    get active() {
      return active;
    },
    choose,
    exit,
    refresh,
    render,
  };
}
