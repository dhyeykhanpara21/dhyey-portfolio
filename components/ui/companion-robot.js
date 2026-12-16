/**
 * CompanionRobot — 3D Interactive Robot Component (/components/ui/companion-robot.js)
 * Ported from companion-robot.tsx to vanilla JS + Three.js (/scripts/three-robot-vendor.js).
 * Portfolio-themed ceramic-white & obsidian palette with ice-blue (#7dd3fc) LEDs & screen.
 */
(function () {
  "use strict";

  var DEFAULT_COLORS = {
    shell: "#e8eef7",
    metal: "#1f2430",
    rubber: "#0d0f14",
    glass: "#040609",
    led: "#7dd3fc",
    screen: "#05070c",
  };

  var DEG = Math.PI / 180;
  var MAX_PIXEL_RATIO = 1.75;
  var FOV = 30;
  var CAM_Z = 10.5;
  var CAM_Y = -0.35;
  var VIEW = { w: 3, h: 3.8 };
  var OPEN_DROP = 0.5;
  var TURN_EASE = 5;

  var HEAD = { w: 1.8, h: 0.9, d: 0.45 };
  var NECK_TOP = 1.62;
  var BODY_Y = 0.95;
  var WHEEL = { r: 0.42, x: 0.62 };
  var ROBOT_HEIGHT = NECK_TOP + HEAD.h;

  var WAVE = { length: 2.6, ramp: 0.45, lift: 1.7, swing: 0.4, speed: 8 };
  var REACH = { length: 2.2, ramp: 0.5, forward: 0.55, bend: 0.5 };

  var GLASS_BEND = 0.025;
  var GLASS_FRONT = 0.086;

  var MARK = {
    size: 36,
    radius: 9,
    eye: { w: 5, h: 13, r: 2.5, xs: [11, 20], y: 9 },
    bar: { w: 2.6, h: 2, xs: [13, 16.7, 20.4], y: 26 },
  };

  var SCREEN_LOOP = 6.5;
  var SCREEN_TIMELINE = {
    outline: [0, 0.9],
    fill: [0.6, 1.1],
    eyes: [1, 1.5],
    bar: [1.4, 1.8],
    word: [1.8, 3],
    tag: [2.9, 3.3],
    blink: [4.2, 4.45],
    out: [6, 6.5],
  };

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function clamp01(t) {
    return Math.min(1, Math.max(0, t));
  }

  function smooth(t) {
    return t * t * (3 - 2 * t);
  }

  function easeOut(t) {
    return 1 - Math.pow(1 - clamp01(t), 3);
  }

  function span(t, a, b) {
    return easeOut((t - a) / (b - a));
  }

  function envelope(t, ramp, length) {
    return smooth(clamp01(Math.min(t / ramp, (length - t) / ramp)));
  }

  function glassFrontAt(x) {
    return GLASS_FRONT - x * x * GLASS_BEND;
  }

  function onGlass(x) {
    return glassFrontAt(x) + 0.003;
  }

  function roundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.arcTo(x + w, y, x + w, y + r, r);
    ctx.lineTo(x + w, y + h - r);
    ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
    ctx.lineTo(x + r, y + h);
    ctx.arcTo(x, y + h, x, y + h - r, r);
    ctx.lineTo(x, y + r);
    ctx.arcTo(x, y, x + r, y, r);
    ctx.closePath();
  }

  function createLogoScreen(T, opts) {
    var W = 1024;
    var H = 436;
    var canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    var ctx = canvas.getContext("2d");
    var texture = new T.CanvasTexture(canvas);
    texture.colorSpace = T.SRGBColorSpace;
    texture.anisotropy = 4;

    var WORD_MAX = 470;
    var title = opts.screenTitle || "PAL";
    var tagline = opts.screenTagline || "ASSISTANT";
    var color = opts.ledColor || DEFAULT_COLORS.led;
    var background = opts.screenColor || DEFAULT_COLORS.screen;

    var hex = /^#[0-9a-f]{6}$/i.test(color) ? color : "#7dd3fc";
    var rgb = [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)].join(",");
    var glow = ["rgba(" + rgb + ",0.22)", "rgba(" + rgb + ",0)"];

    var wordSize = 120;
    var wordWidth = 0;

    function measure() {
      if (!ctx) return;
      ctx.font = "800 120px -apple-system, BlinkMacSystemFont, 'Segoe UI', Inter, sans-serif";
      var w = ctx.measureText(title).width || 1;
      wordSize = Math.min(120, (120 * WORD_MAX) / w);
      ctx.font = "800 " + wordSize + "px -apple-system, BlinkMacSystemFont, 'Segoe UI', Inter, sans-serif";
      wordWidth = title ? ctx.measureText(title).width : 0;
    }

    measure();

    function drawMark(left, top, size, outline, fill, eyes, bar, blink) {
      if (!ctx) return;
      var k = size / MARK.size;
      var r = MARK.radius * k;
      var perimeter = 4 * size - 8 * r + 2 * Math.PI * r;

      roundedRect(ctx, left, top, size, size, r);
      ctx.fillStyle = "rgba(186, 230, 253, " + 0.05 * fill + ")";
      ctx.fill();
      ctx.lineWidth = 2.6 * k;
      ctx.strokeStyle = color;
      ctx.setLineDash([perimeter * outline, perimeter]);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = color;
      var eyeH = MARK.eye.h * k * eyes * blink;
      for (var i = 0; i < MARK.eye.xs.length; i++) {
        if (eyeH < 0.5) continue;
        roundedRect(
          ctx,
          left + MARK.eye.xs[i] * k,
          top + (MARK.eye.y + MARK.eye.h / 2) * k - eyeH / 2,
          MARK.eye.w * k,
          eyeH,
          Math.min(MARK.eye.r * k, eyeH / 2)
        );
        ctx.fill();
      }

      var base = ctx.globalAlpha;
      for (var b = 0; b < MARK.bar.xs.length; b++) {
        ctx.globalAlpha = base * Math.min(1, Math.max(0, bar * 3 - b));
        ctx.fillRect(left + MARK.bar.xs[b] * k, top + MARK.bar.y * k, MARK.bar.w * k, MARK.bar.h * k);
      }
      ctx.globalAlpha = base;
    }

    function draw(time) {
      if (!ctx) return;
      var t = time % SCREEN_LOOP;
      var fade = 1 - span(t, SCREEN_TIMELINE.out[0], SCREEN_TIMELINE.out[1]);

      ctx.globalAlpha = 1;
      ctx.fillStyle = background;
      ctx.fillRect(0, 0, W, H);

      var gradient = ctx.createRadialGradient(W / 2, H / 2, 10, W / 2, H / 2, 420);
      gradient.addColorStop(0, glow[0]);
      gradient.addColorStop(1, glow[1]);
      ctx.globalAlpha = fade;
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, W, H);

      var markSize = 220;
      var gap = wordWidth ? 56 : 0;
      var markLeft = (W - (markSize + gap + wordWidth)) / 2;

      var blinkT = (t - SCREEN_TIMELINE.blink[0]) / (SCREEN_TIMELINE.blink[1] - SCREEN_TIMELINE.blink[0]);
      var blink = blinkT > 0 && blinkT < 1 ? Math.max(0.08, Math.abs(blinkT - 0.5) * 2) : 1;

      drawMark(
        markLeft,
        H / 2 - markSize / 2,
        markSize,
        span(t, SCREEN_TIMELINE.outline[0], SCREEN_TIMELINE.outline[1]),
        span(t, SCREEN_TIMELINE.fill[0], SCREEN_TIMELINE.fill[1]),
        span(t, SCREEN_TIMELINE.eyes[0], SCREEN_TIMELINE.eyes[1]),
        span(t, SCREEN_TIMELINE.bar[0], SCREEN_TIMELINE.bar[1]),
        blink
      );

      if (wordWidth) {
        var left = markLeft + markSize + gap;
        var baseline = H / 2 + wordSize * 0.18;
        var reveal = span(t, SCREEN_TIMELINE.word[0], SCREEN_TIMELINE.word[1]);
        var edge = left + wordWidth * reveal;

        ctx.save();
        ctx.beginPath();
        ctx.rect(left - 4, 0, edge - left + 4, H);
        ctx.clip();
        ctx.font = "800 " + wordSize + "px -apple-system, BlinkMacSystemFont, 'Segoe UI', Inter, sans-serif";
        ctx.textBaseline = "alphabetic";
        ctx.fillStyle = color;
        ctx.fillText(title, left, baseline);
        ctx.restore();

        if (reveal > 0 && reveal < 1) {
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(edge - 2, baseline - wordSize * 0.8, 4, wordSize * 0.9);
        }

        if (tagline) {
          ctx.globalAlpha = fade * span(t, SCREEN_TIMELINE.tag[0], SCREEN_TIMELINE.tag[1]);
          ctx.font = "600 28px ui-monospace, SFMono-Regular, Menlo, monospace";
          ctx.textBaseline = "top";
          ctx.fillStyle = "#e0f2fe";
          ctx.fillText(tagline, left + 4, baseline + 26);
        }
      }

      ctx.globalAlpha = 0.08;
      ctx.fillStyle = "#000000";
      for (var y = 0; y < H; y += 4) ctx.fillRect(0, y, W, 2);
      ctx.globalAlpha = 1;

      texture.needsUpdate = true;
    }

    return {
      texture: texture,
      draw: draw,
      dispose: function () {
        texture.dispose();
      },
    };
  }

  function torsoGeometry(T) {
    var s = new T.Shape();
    var bottom = 0.43;
    var top = 0.36;
    var h = 0.43;
    var r = 0.14;

    s.moveTo(-bottom + r, -h);
    s.lineTo(bottom - r, -h);
    s.quadraticCurveTo(bottom, -h, bottom - 0.01, -h + r);
    s.lineTo(top + 0.01, h - r);
    s.quadraticCurveTo(top, h, top - r, h);
    s.lineTo(-top + r, h);
    s.quadraticCurveTo(-top, h, -top - 0.01, h - r);
    s.lineTo(-bottom + 0.01, -h + r);
    s.quadraticCurveTo(-bottom, -h, -bottom + r, -h);

    var g = new T.ExtrudeGeometry(s, {
      depth: 0.5,
      bevelEnabled: true,
      bevelThickness: 0.1,
      bevelSize: 0.08,
      bevelSegments: 8,
      curveSegments: 16,
    });
    g.center();
    return g;
  }

  function glassGeometry(T) {
    var w = 0.73;
    var h = 0.33;
    var r = 0.13;
    var s = new T.Shape();

    s.moveTo(-w + r, -h);
    s.lineTo(w - r, -h);
    s.quadraticCurveTo(w, -h, w, -h + r);
    s.lineTo(w, h - r);
    s.quadraticCurveTo(w, h, w - r, h);
    s.lineTo(-w + r, h);
    s.quadraticCurveTo(-w, h, -w, h - r);
    s.lineTo(-w, -h + r);
    s.quadraticCurveTo(-w, -h, -w + r, -h);

    var dense = new T.Shape(s.getSpacedPoints(180));
    var g = new T.ExtrudeGeometry(dense, {
      depth: 0.012,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.008,
      bevelSegments: 3,
      curveSegments: 16,
    });
    g.center();

    var pos = g.attributes.position;
    for (var i = 0; i < pos.count; i++) {
      var x = pos.getX(i);
      pos.setZ(i, pos.getZ(i) - x * x * GLASS_BEND);
    }
    g.computeBoundingBox();
    g.translate(0, 0, -(g.boundingBox ? g.boundingBox.max.z : 0));
    g.computeVertexNormals();
    return g;
  }

  function makeStudioEnv(T, renderer, ledColor) {
    var pmrem = new T.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();
    var envScene = new T.Scene();
    envScene.background = new T.Color("#07090f");

    function addPanel(w, h, colorHex, intensity, pos, rot) {
      var mat = new T.MeshBasicMaterial({ color: new T.Color(colorHex).multiplyScalar(intensity) });
      var mesh = new T.Mesh(new T.PlaneGeometry(w, h), mat);
      mesh.position.set(pos[0], pos[1], pos[2]);
      if (rot) mesh.rotation.set(rot[0] || 0, rot[1] || 0, rot[2] || 0);
      envScene.add(mesh);
    }

    addPanel(12, 4, "#ffffff", 2.4, [0, 6, 3], [Math.PI / 2, 0, 0]);
    addPanel(4, 10, "#e2e8f0", 1.7, [-6, 1, 2], [0, Math.PI / 2, 0]);
    addPanel(4, 10, "#cbd5e1", 1.3, [6, 1, 2], [0, -Math.PI / 2, 0]);
    addPanel(10, 3, "#f8fafc", 2.0, [0, 2, -6], [0, 0, 0]);
    addPanel(2, 2, ledColor, 1.4, [3, -1, 4], [0, -Math.PI / 4, 0]);

    var rt = pmrem.fromScene(envScene, 0.04);
    pmrem.dispose();
    return rt.texture;
  }

  function createArm(T, side, mat) {
    var group = new T.Group();
    group.position.set(side * 0.5, 1.3, 0.02);

    var housing = new T.Mesh(new T.CylinderGeometry(0.1, 0.1, 0.09, 32), mat.metal);
    housing.rotation.z = Math.PI / 2;
    group.add(housing);

    var cap = new T.Mesh(new T.CylinderGeometry(0.075, 0.075, 0.02, 32), mat.shell);
    cap.position.set(side * 0.05, 0, 0);
    cap.rotation.z = Math.PI / 2;
    group.add(cap);

    var shoulder = new T.Group();
    group.add(shoulder);

    var offset = new T.Group();
    offset.position.set(side * 0.02, 0, 0);
    shoulder.add(offset);

    var upper = new T.Mesh(new T.RoundedBoxGeometry(0.13, 0.3, 0.15, 4, 0.05), mat.shell);
    upper.position.set(0, -0.19, 0);
    offset.add(upper);

    var elbow = new T.Group();
    elbow.position.set(0, -0.36, 0);
    elbow.rotation.x = -0.95;
    offset.add(elbow);

    var elbowJoint = new T.Mesh(new T.CylinderGeometry(0.062, 0.062, 0.15, 24), mat.metal);
    elbowJoint.rotation.z = Math.PI / 2;
    elbow.add(elbowJoint);

    var forearm = new T.Mesh(new T.RoundedBoxGeometry(0.12, 0.26, 0.14, 4, 0.045), mat.shell);
    forearm.position.set(0, -0.16, 0);
    elbow.add(forearm);

    var wrist = new T.Mesh(new T.CylinderGeometry(0.045, 0.05, 0.05, 20), mat.metal);
    wrist.position.set(0, -0.31, 0);
    elbow.add(wrist);

    var hand = new T.Group();
    hand.position.set(0, -0.34, 0);
    elbow.add(hand);

    var fingers = [];
    for (var k = 0; k < 3; k++) {
      var holder = new T.Group();
      holder.rotation.y = (k * Math.PI * 2) / 3;
      var fingerPivot = new T.Group();
      fingerPivot.position.set(0, 0, 0.022);
      fingerPivot.rotation.x = 0.35;
      var fingerMesh = new T.Mesh(new T.BoxGeometry(0.026, 0.09, 0.028), mat.metal);
      fingerMesh.position.set(0, -0.045, 0.012);
      fingerPivot.add(fingerMesh);
      holder.add(fingerPivot);
      hand.add(holder);
      fingers.push(fingerPivot);
    }

    return { group: group, shoulder: shoulder, elbow: elbow, fingers: fingers };
  }

  function createWheel(T, side, mat) {
    var outer = new T.Group();
    outer.position.set(side * WHEEL.x, WHEEL.r, 0);

    var spin = new T.Group();
    outer.add(spin);

    var torus = new T.Mesh(new T.TorusGeometry(0.33, 0.09, 20, 64), mat.rubber);
    torus.rotation.y = Math.PI / 2;
    spin.add(torus);

    var core = new T.Mesh(new T.CylinderGeometry(0.3, 0.3, 0.16, 48), mat.rubber);
    core.rotation.z = Math.PI / 2;
    spin.add(core);

    var shellCover = new T.Mesh(new T.CylinderGeometry(0.27, 0.27, 0.05, 48), mat.shell);
    shellCover.position.set(side * 0.08, 0, 0);
    shellCover.rotation.z = Math.PI / 2;
    spin.add(shellCover);

    for (var k = 0; k < 3; k++) {
      var spoke = new T.Mesh(new T.BoxGeometry(0.006, 0.36, 0.03), mat.metal);
      spoke.position.set(side * 0.108, 0, 0);
      spoke.rotation.x = (k * Math.PI) / 3;
      spin.add(spoke);
    }

    var ledRing = new T.Mesh(new T.TorusGeometry(0.3, 0.012, 10, 64), mat.led);
    ledRing.position.set(side * 0.1, 0, 0);
    ledRing.rotation.y = Math.PI / 2;
    outer.add(ledRing);

    var hub = new T.Mesh(new T.CylinderGeometry(0.07, 0.07, 0.03, 24), mat.metal);
    hub.position.set(side * 0.115, 0, 0);
    hub.rotation.z = Math.PI / 2;
    outer.add(hub);

    return { outer: outer, spin: spin };
  }

  function createSensor(T, side, mat) {
    var pod = new T.Group();
    pod.position.set(side * (HEAD.w / 2), 0, -0.055);

    var housing = new T.Mesh(new T.CylinderGeometry(0.19, 0.19, 0.07, 48), mat.shell);
    housing.position.set(side * 0.035, 0, 0);
    housing.rotation.z = Math.PI / 2;
    pod.add(housing);

    var bezel = new T.Mesh(new T.TorusGeometry(0.19, 0.03, 16, 64), mat.metal);
    bezel.position.set(side * 0.07, 0, 0);
    bezel.rotation.y = Math.PI / 2;
    pod.add(bezel);

    var ring = new T.Mesh(new T.TorusGeometry(0.13, 0.01, 10, 48), mat.led);
    ring.position.set(side * 0.072, 0, 0);
    ring.rotation.y = Math.PI / 2;
    pod.add(ring);

    var lens = new T.Mesh(new T.CylinderGeometry(0.065, 0.065, 0.02, 32), mat.glass);
    lens.position.set(side * 0.075, 0, 0);
    lens.rotation.z = Math.PI / 2;
    pod.add(lens);

    var glint = new T.Mesh(new T.SphereGeometry(0.012, 10, 10), mat.lensGlint);
    glint.position.set(side * 0.088, 0.018, 0.018);
    pod.add(glint);

    return pod;
  }

  function mount(container, options) {
    var T = window.THREE_ROBOT;
    var opts = Object.assign(
      {
        shellColor: DEFAULT_COLORS.shell,
        metalColor: DEFAULT_COLORS.metal,
        rubberColor: DEFAULT_COLORS.rubber,
        glassColor: DEFAULT_COLORS.glass,
        ledColor: DEFAULT_COLORS.led,
        screenColor: DEFAULT_COLORS.screen,
        screenTitle: "PAL",
        screenTagline: "ASSISTANT",
        turn: -20,
        headFollow: 20,
        waveEvery: 7.5,
        blinkEvery: 4.8,
        pulseSeconds: 2.4,
        breathing: 0.6,
        ledGlow: 100,
        openSpeed: 0.35,
        waveSpeed: 100,
        label: "Open Pal Assistant",
        tagLabel: "Pal Assistant",
        onToggle: null,
      },
      options || {}
    );

    var el = document.createElement("div");
    el.setAttribute("data-slot", "companion-robot");
    el.setAttribute("data-state", "closed");
    el.setAttribute("role", "button");
    el.setAttribute("tabindex", "0");
    el.setAttribute("aria-label", opts.label);
    el.className = "companion-robot";

    var stage = document.createElement("div");
    stage.className = "companion-robot__stage";
    stage.setAttribute("aria-hidden", "true");
    el.appendChild(stage);

    if (opts.tagLabel) {
      var tag = document.createElement("span");
      tag.className = "pal-robot-tag";
      tag.innerHTML = '<span class="pal-robot-tag-dot" aria-hidden="true"></span><span>' + opts.tagLabel + "</span>";
      el.appendChild(tag);
    }

    container.appendChild(el);

    var state = {
      hovered: false,
      pinned: false,
      pointerX: 0,
      pointerY: 0,
    };

    function setOpen(nextOpen) {
      state.pinned = !!nextOpen;
      el.setAttribute("data-state", state.pinned ? "open" : "closed");
      el.setAttribute("aria-pressed", String(state.pinned));
    }

    var renderer = null;
    try {
      if (!T) throw new Error("THREE_ROBOT missing");
      renderer = new T.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "high-performance" });
    } catch (e) {
      renderer = null;
    }

    if (!renderer) {
      el.setAttribute("data-webgl", "fallback");
      stage.innerHTML =
        '<div class="companion-robot__fallback">' +
        '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' +
        '<rect x="3.5" y="5.5" width="17" height="13" rx="5.5"/><path d="M9 14.5V9.2h2.9a2.1 2.1 0 0 1 0 4.2H9"/>' +
        '<circle cx="15.7" cy="11.8" r="1.15" fill="currentColor" stroke="none"/><path d="M12 5.5V3"/>' +
        "</svg></div>";
      el.addEventListener("click", function () {
        setOpen(!state.pinned);
        if (typeof opts.onToggle === "function") opts.onToggle(state.pinned);
      });
      return { el: el, setOpen: setOpen, destroy: function () {} };
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO));
    stage.appendChild(renderer.domElement);

    var scene = new T.Scene();
    scene.environment = makeStudioEnv(T, renderer, opts.ledColor);

    var camera = new T.PerspectiveCamera(FOV, 4 / 5, 0.1, 40);
    camera.position.set(0, CAM_Y, CAM_Z);
    camera.lookAt(0, 0.2, 0);

    scene.add(new T.AmbientLight("#ffffff", 0.35));
    var keyLight = new T.DirectionalLight("#ffffff", 1.15);
    keyLight.position.set(3, 5, 6);
    scene.add(keyLight);
    var rimLight = new T.DirectionalLight("#dbeafe", 1.65);
    rimLight.position.set(-2, 3, -6);
    scene.add(rimLight);

    var mat = {
      shell: new T.MeshPhysicalMaterial({ color: opts.shellColor, roughness: 0.25, metalness: 0.05, clearcoat: 0.6, clearcoatRoughness: 0.2 }),
      matte: new T.MeshPhysicalMaterial({ color: opts.shellColor, roughness: 0.42, metalness: 0.05, sheen: 0.3 }),
      metal: new T.MeshStandardMaterial({ color: opts.metalColor, roughness: 0.32, metalness: 0.9 }),
      rubber: new T.MeshStandardMaterial({ color: opts.rubberColor, roughness: 0.9, metalness: 0 }),
      glass: new T.MeshPhysicalMaterial({ color: opts.glassColor, roughness: 0.08, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 0.35 }),
      seam: new T.MeshStandardMaterial({ color: "#151820", roughness: 0.6 }),
      lensGlint: new T.MeshBasicMaterial({ color: "#ffffff" }),
      led: new T.MeshStandardMaterial({ color: "#000000", emissive: new T.Color(opts.ledColor), emissiveIntensity: 1, toneMapped: false }),
      eye: new T.MeshStandardMaterial({ color: "#000000", emissive: new T.Color(opts.ledColor), emissiveIntensity: 1, toneMapped: false }),
    };

    var rig = new T.Group();
    scene.add(rig);
    var root = new T.Group();
    rig.add(root);

    var wheelL = createWheel(T, -1, mat);
    var wheelR = createWheel(T, 1, mat);
    root.add(wheelL.outer);
    root.add(wheelR.outer);
    var axle = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, WHEEL.x * 2, 16), mat.metal);
    axle.position.set(0, WHEEL.r, 0);
    axle.rotation.z = Math.PI / 2;
    root.add(axle);

    var body = new T.Group();
    body.position.set(0, BODY_Y, 0);
    root.add(body);
    var torsoGeo = torsoGeometry(T);
    body.add(new T.Mesh(torsoGeo, mat.matte));

    var seamFront = new T.Mesh(new T.BoxGeometry(0.82, 0.006, 0.004), mat.seam);
    seamFront.position.set(0, -0.1, 0.351);
    body.add(seamFront);
    var seamBack = new T.Mesh(new T.BoxGeometry(0.82, 0.006, 0.004), mat.seam);
    seamBack.position.set(0, -0.1, -0.351);
    body.add(seamBack);
    [-1, 1].forEach(function (side) {
      var seamSide = new T.Mesh(new T.BoxGeometry(0.004, 0.006, 0.56), mat.seam);
      seamSide.position.set(side * 0.486, -0.1, 0);
      body.add(seamSide);
    });

    var chestLed = new T.Mesh(new T.BoxGeometry(0.24, 0.03, 0.012), mat.led);
    chestLed.position.set(0, 0.22, 0.352);
    body.add(chestLed);
    var chestLight = new T.PointLight(opts.ledColor, 0.65, 1.3, 2);
    chestLight.position.set(0, 0.22, 0.5);
    body.add(chestLight);

    var leftArm = createArm(T, -1, mat);
    var rightArm = createArm(T, 1, mat);
    root.add(leftArm.group);
    root.add(rightArm.group);

    var neckGroup = new T.Group();
    neckGroup.position.set(0, BODY_Y + 0.51, 0);
    root.add(neckGroup);
    var neckBase = new T.Mesh(new T.CylinderGeometry(0.16, 0.17, 0.05, 40), mat.metal);
    neckBase.position.set(0, 0.02, 0);
    neckGroup.add(neckBase);
    var neckCol = new T.Mesh(new T.CylinderGeometry(0.1, 0.1, 0.14, 32), mat.metal);
    neckCol.position.set(0, 0.1, 0);
    neckGroup.add(neckCol);
    var neckRing = new T.Mesh(new T.TorusGeometry(0.104, 0.008, 8, 40), mat.seam);
    neckRing.position.set(0, 0.1, 0);
    neckRing.rotation.x = Math.PI / 2;
    neckGroup.add(neckRing);

    [
      [[-0.09, 0, -0.12], [-0.2, 0.06, -0.2], [-0.13, 0.15, -0.14]],
      [[0.09, 0, -0.12], [0.2, 0.06, -0.2], [0.13, 0.15, -0.14]],
    ].forEach(function (pts) {
      var curve = new T.CatmullRomCurve3(pts.map(function (p) { return new T.Vector3(p[0], p[1], p[2]); }));
      neckGroup.add(new T.Mesh(new T.TubeGeometry(curve, 24, 0.012, 8, false), mat.rubber));
    });

    var head = new T.Group();
    head.position.set(0, NECK_TOP, 0);
    root.add(head);

    var headCenter = new T.Group();
    headCenter.position.set(0, HEAD.h / 2, 0);
    head.add(headCenter);

    var headShell = new T.Mesh(new T.RoundedBoxGeometry(HEAD.w, HEAD.h, 0.34, 6, 0.16), mat.shell);
    headShell.position.set(0, 0, -0.055);
    headCenter.add(headShell);

    var innerBezel = new T.Mesh(new T.BoxGeometry(1.56, 0.7, 0.01), mat.metal);
    innerBezel.position.set(0, 0, 0.114);
    headCenter.add(innerBezel);

    var logoScreen = createLogoScreen(T, opts);
    var innerScreenMesh = new T.Mesh(
      new T.PlaneGeometry(1.5, 0.64),
      new T.MeshBasicMaterial({ map: logoScreen.texture, toneMapped: false })
    );
    innerScreenMesh.position.set(0, 0, 0.12);
    headCenter.add(innerScreenMesh);

    var screenLight = new T.PointLight(opts.ledColor, 0, 1.8, 2);
    screenLight.position.set(0, 0, 0.45);
    headCenter.add(screenLight);

    headCenter.add(createSensor(T, -1, mat));
    headCenter.add(createSensor(T, 1, mat));

    var faceplate = new T.Group();
    faceplate.position.set(0, 0.4, 0.115);
    headCenter.add(faceplate);

    var faceplateInner = new T.Group();
    faceplateInner.position.set(0, -0.4, 0.07);
    faceplate.add(faceplateInner);

    faceplateInner.add(new T.Mesh(new T.RoundedBoxGeometry(1.7, 0.8, 0.14, 4, 0.06), mat.shell));
    var glassGeo = glassGeometry(T);
    var glassMesh = new T.Mesh(glassGeo, mat.glass);
    glassMesh.position.set(0, 0, GLASS_FRONT);
    faceplateInner.add(glassMesh);

    var eyes = new T.Group();
    faceplateInner.add(eyes);
    var eyeMeshes = [];
    [-0.2, 0.2].forEach(function (x) {
      var eye = new T.Mesh(new T.CapsuleGeometry(0.038, 0.15, 6, 16), mat.eye);
      eye.position.set(x, 0.04, onGlass(x));
      eye.scale.set(1, 1, 0.15);
      eyes.add(eye);
      eyeMeshes.push(eye);
    });
    [-0.06, 0, 0.06].forEach(function (x) {
      var bar = new T.Mesh(new T.BoxGeometry(0.04, 0.012, 0.004), x === 0 ? mat.eye : mat.led);
      bar.position.set(x, -0.19, onGlass(x));
      eyes.add(bar);
    });

    function resize() {
      var w = el.clientWidth || 120;
      var h = el.clientHeight || 150;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }

    resize();
    var ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(resize) : null;
    if (ro) ro.observe(el);

    function onMove(event) {
      var rect = el.getBoundingClientRect();
      state.pointerX = Math.max(-1, Math.min(1, (event.clientX - rect.left - rect.width / 2) / (window.innerWidth / 2)));
      state.pointerY = -Math.max(-1, Math.min(1, (event.clientY - rect.top - rect.height / 2) / (window.innerHeight / 2)));
    }
    function onRest() {
      state.pointerX = 0;
      state.pointerY = 0;
    }

    el.addEventListener("pointerenter", function (e) {
      if (e.pointerType !== "touch") state.hovered = true;
    });
    el.addEventListener("pointerleave", function () {
      state.hovered = false;
    });
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onRest);
    window.addEventListener("blur", onRest);

    el.addEventListener("click", function () {
      setOpen(!state.pinned);
      if (typeof opts.onToggle === "function") opts.onToggle(state.pinned);
    });
    el.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        setOpen(!state.pinned);
        if (typeof opts.onToggle === "function") opts.onToggle(state.pinned);
      }
    });

    var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var animate = !reduceMotion;
    var idle = 0;
    var openVal = 0;
    var yawVal = null;
    var gaze = { x: 0, y: 0 };
    var screenClock = -1;
    var screenDrawn = false;
    var lastTime = performance.now();
    var rafId = 0;

    function poseArm(arm, t, side, c, w, r, balance) {
      var sway = animate
        ? side > 0
          ? Math.sin(t * 0.9) * 0.09
          : Math.sin(t * 0.73 + 1.9) * 0.11 + Math.sin(t * 1.7) * 0.025
        : 0;
      arm.shoulder.rotation.x = sway - c * 0.55 - r * REACH.forward - balance * 0.2;
      arm.shoulder.rotation.z = side * (0.08 + w * WAVE.lift + balance * 0.18);
      arm.elbow.rotation.x = lerp(-0.95 - c * 0.35 - r * REACH.bend, -0.25, w);
      arm.elbow.rotation.z = side * w * Math.sin(t * WAVE.speed * (opts.waveSpeed / 100)) * WAVE.swing;
      var grip = lerp(0.35, 0.85, Math.max(w, r, c * 0.6)) + (animate ? Math.sin(t * (side > 0 ? 1.3 : 1.05) + side) * 0.06 : 0);
      for (var i = 0; i < arm.fingers.length; i++) arm.fingers[i].rotation.x = grip;
    }

    function frame(now) {
      rafId = requestAnimationFrame(frame);
      if (document.hidden) {
        lastTime = now;
        return;
      }

      var rawDelta = (now - lastTime) / 1000;
      lastTime = now;
      var delta = Math.min(rawDelta, 1 / 20);
      if (animate) idle += delta;

      var t = idle;
      var restYaw = opts.turn * DEG;
      var openTarget = state.hovered || state.pinned ? 1 : 0;

      openVal = !animate
        ? openTarget
        : openVal + (openTarget - openVal) * (1 - Math.exp(-delta / Math.max(0.05, opts.openSpeed)));

      var c = openVal;
      var targetYaw = restYaw * (1 - c);
      yawVal = yawVal === null || !animate ? targetYaw : lerp(yawVal, targetYaw, 1 - Math.exp(-delta * TURN_EASE));
      root.rotation.y = yawVal;

      var vw = el.clientWidth || 120;
      var vh = el.clientHeight || 150;
      var visH = 2 * CAM_Z * Math.tan((FOV / 2) * DEG);
      var visW = (visH * vw) / vh;
      var scale = Math.min(visW / VIEW.w, visH / VIEW.h);
      rig.scale.setScalar(scale);
      rig.position.y = (-ROBOT_HEIGHT / 2 - c * OPEN_DROP) * scale;

      gaze.x = lerp(gaze.x, animate ? state.pointerX : 0, 0.06);
      gaze.y = lerp(gaze.y, animate ? state.pointerY : 0, 0.06);
      var follow = opts.headFollow * DEG;
      head.rotation.y = gaze.x * follow + Math.sin(t * 0.45) * 0.06;
      head.rotation.x = -gaze.y * follow * 0.4 + Math.sin(t * 0.7) * 0.015;

      body.scale.y = 1 + Math.sin(t * 1.6) * (opts.breathing / 100);

      faceplate.rotation.x = -c * 0.35;
      faceplate.position.y = 0.4 + c * 0.78;
      faceplate.position.z = 0.115 + c * 0.16;

      var closed = 1 - clamp01(c * 3);
      var since = opts.waveEvery > 0 && animate && t > 0.6 ? (t - 0.6) % opts.waveEvery : -1;
      var wave = (since >= 0 && since < WAVE.length ? envelope(since, WAVE.ramp, WAVE.length) : 0) * closed;
      var reachAt = opts.waveEvery > 0 && animate ? (t - 0.6 - opts.waveEvery / 2) % opts.waveEvery : -1;
      var reach = (reachAt >= 0 && reachAt < REACH.length ? envelope(reachAt, REACH.ramp, REACH.length) : 0) * closed;

      poseArm(leftArm, t, -1, c, 0, reach, wave);
      poseArm(rightArm, t, 1, c, wave, 0, 0);

      if (c < 0.1) {
        screenClock = -1;
        screenDrawn = false;
      } else if (c > 0.35 && screenClock < 0) {
        screenClock = 0;
      }

      if (screenClock >= 0) {
        if (animate) {
          screenClock += delta;
          logoScreen.draw(screenClock);
        } else if (!screenDrawn) {
          logoScreen.draw(3.9);
          screenDrawn = true;
        }
      }

      wheelL.spin.rotation.x = (yawVal - restYaw) * 1.5;
      wheelR.spin.rotation.x = (yawVal - restYaw) * 1.5;

      var b = animate && opts.blinkEvery > 0 ? t % opts.blinkEvery : 1;
      eyes.scale.y = b < 0.16 ? Math.max(0.12, Math.abs(b - 0.08) / 0.08) : 1;

      var pulse = animate ? 0.5 + 0.5 * Math.sin((t / Math.max(0.1, opts.pulseSeconds)) * Math.PI * 2) : 1;
      var glow = Math.max(0, opts.ledGlow) / 100;
      mat.led.emissiveIntensity = (0.55 + pulse * 0.45) * glow;
      mat.eye.emissiveIntensity = (0.85 + pulse * 0.15) * glow;
      screenLight.intensity = c * (2.5 + pulse) * glow;

      renderer.render(scene, camera);
    }

    rafId = requestAnimationFrame(frame);

    return {
      el: el,
      setOpen: setOpen,
      destroy: function () {
        cancelAnimationFrame(rafId);
        if (ro) ro.disconnect();
        window.removeEventListener("pointermove", onMove);
        document.documentElement.removeEventListener("pointerleave", onRest);
        window.removeEventListener("blur", onRest);
        logoScreen.dispose();
        torsoGeo.dispose();
        glassGeo.dispose();
        renderer.dispose();
      },
    };
  }

  window.CompanionRobot = {
    mount: mount,
    DEFAULT_COLORS: DEFAULT_COLORS,
  };
})();
