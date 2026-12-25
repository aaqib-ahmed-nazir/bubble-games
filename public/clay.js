// A small modelling kit shared by the party stage and the phone's dressing
// room. Every model is built from a few soft shapes, then fused into one mesh.
const Clay = (() => {
  function kit() {
    const G = THREE,
      bin = [],
      paints = new Map(),
      geos = new Map();
    const keep = (r) => (bin.push(r), r);
    const make = {
      ball: () => new G.SphereGeometry(0.5, 22, 16),
      cube: () => new G.BoxGeometry(),
      soft: () => softBox(1, 1, 1, 0.16),
      tube: () => new G.CylinderGeometry(0.5, 0.5, 1, 24),
      disc: () => new G.CylinderGeometry(0.5, 0.5, 1, 72),
      cone: () => new G.ConeGeometry(0.5, 1, 20),
      plane: () => new G.PlaneGeometry(),
      ring: () => new G.TorusGeometry(0.42, 0.08, 10, 28),
      dome: () => new G.SphereGeometry(0.5, 22, 10, 0, Math.PI * 2, 0, Math.PI / 2),
      cup: () => new G.CylinderGeometry(0.5, 0.38, 1, 24),
      star: () => starShape(5, 0.5, 0.23),
      heart: heartShape,
    };
    function geo(kind) {
      if (typeof kind !== "string") return kind;
      if (!geos.has(kind)) geos.set(kind, keep(make[kind]()));
      return geos.get(kind);
    }
    function softBox(w, h, d, r) {
      const n = 5,
        g = new G.BoxGeometry(w, h, d, n, n, n),
        p = g.attributes.position,
        c = new G.Vector3(),
        v = new G.Vector3();
      const inner = [w / 2 - r, h / 2 - r, d / 2 - r];
      const norm = g.attributes.normal;
      for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i);
        // Push the grid lines to the rounded edge before projecting them.
        const q = [v.x, v.y, v.z].map((a, k) => {
          const full = [w, h, d][k] / 2,
            s = a / full;
          return Math.sign(s) * Math.min(1, Math.abs(s) ** 0.45) * full;
        });
        c.set(
          Math.max(-inner[0], Math.min(inner[0], q[0])),
          Math.max(-inner[1], Math.min(inner[1], q[1])),
          Math.max(-inner[2], Math.min(inner[2], q[2])),
        );
        v.set(q[0], q[1], q[2]).sub(c);
        if (v.lengthSq() < 1e-9) v.fromBufferAttribute(norm, i);
        v.normalize();
        norm.setXYZ(i, v.x, v.y, v.z);
        v.multiplyScalar(r).add(c);
        p.setXYZ(i, v.x, v.y, v.z);
      }
      return g;
    }
    // Rounded boxes keep an even corner at any size.
    function rounded(w, h, d, r = 0.12) {
      const id = [w, h, d, r].map((n) => n.toFixed(2)).join();
      if (!geos.has(id))
        geos.set(id, keep(softBox(w, h, d, Math.min(r, w / 2.01, h / 2.01, d / 2.01))));
      return geos.get(id);
    }
    function outline(points, depth = 0.22) {
      const s = new G.Shape();
      points.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
      s.closePath();
      const g = new G.ExtrudeGeometry(s, {
        depth,
        bevelEnabled: true,
        bevelSize: 0.05,
        bevelThickness: 0.05,
        bevelSegments: 3,
      });
      g.translate(0, 0, -depth / 2);
      return g;
    }
    function starShape(n, a, b) {
      return outline(
        Array.from({ length: n * 2 }, (_, i) => {
          const r = i % 2 ? b : a,
            t = Math.PI / 2 + (i * Math.PI) / n;
          return [r * Math.cos(t), r * Math.sin(t)];
        }),
      );
    }
    function heartShape() {
      return outline(
        Array.from({ length: 36 }, (_, i) => {
          const t = (i / 36) * Math.PI * 2;
          return [
            (16 * Math.sin(t) ** 3) / 34,
            (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 34,
          ];
        }),
      );
    }
    function mat(color, opts = {}) {
      if (typeof color !== "string") return color;
      const id = color + JSON.stringify(opts);
      if (!paints.has(id)) {
        const { flat, glow, alpha, metal, rough, double } = opts;
        const base = { color };
        if (alpha != null) Object.assign(base, { transparent: true, opacity: alpha, depthWrite: false });
        if (double) base.side = G.DoubleSide;
        const m = flat
          ? new G.MeshBasicMaterial(base)
          : new G.MeshStandardMaterial({
              ...base,
              roughness: rough ?? 0.72,
              metalness: metal ?? 0,
              ...(glow ? { emissive: color, emissiveIntensity: glow } : {}),
            });
        m.userData.plain = !flat && !glow && alpha == null && !metal && !double && rough == null;
        paints.set(id, keep(m));
      }
      return paints.get(id);
    }
    function group(parent, x = 0, y = 0, z = 0) {
      const g = new G.Group();
      g.position.set(x, y, z);
      parent?.add(g);
      return g;
    }
    function shape(parent, kind, color, x = 0, y = 0, z = 0, w = 1, h = w, d = w, rx = 0, ry = 0, rz = 0) {
      const mesh = new G.Mesh(geo(kind), mat(color));
      mesh.position.set(x, y, z);
      mesh.scale.set(w, h, d);
      mesh.rotation.set(rx, ry, rz);
      const cast = !(mesh.material.transparent || mesh.material.isMeshBasicMaterial);
      mesh.castShadow = cast;
      mesh.receiveShadow = cast;
      parent.add(mesh);
      return mesh;
    }
    const slab = (parent, color, x, y, z, w, h, d, r = 0.12, rx = 0, ry = 0, rz = 0) =>
      shape(parent, rounded(w, h, d, r), color, x, y, z, 1, 1, 1, rx, ry, rz);
    let vertexPaint, roughPaint;
    // Combine plain-coloured parts into one vertex-coloured mesh. Shiny,
    // see-through and picture materials stay as their own meshes.
    function fuse(parent, matte = false) {
      parent.updateWorldMatrix(true, true);
      const inverse = parent.matrixWorld.clone().invert();
      const list = [],
        rest = [];
      parent.traverse((m) => {
        if (!m.isMesh) return;
        m.userData.local = new G.Matrix4().multiplyMatrices(inverse, m.matrixWorld);
        (m.material.userData.plain && !m.isInstancedMesh ? list : rest).push(m);
      });
      let count = 0,
        faces = 0;
      for (const m of list) {
        count += m.geometry.attributes.position.count;
        faces += m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count;
      }
      parent.clear();
      for (const m of rest) {
        m.userData.local.decompose(m.position, m.quaternion, m.scale);
        parent.add(m);
      }
      if (!count) return parent;
      const pos = new Float32Array(count * 3),
        nor = new Float32Array(count * 3),
        col = new Float32Array(count * 3),
        idx = new Uint32Array(faces);
      let v = 0,
        f = 0;
      const a = new G.Vector3(),
        n = new G.Matrix3();
      for (const m of list) {
        const P = m.geometry.attributes.position,
          N = m.geometry.attributes.normal,
          M = m.userData.local,
          c = m.material.color;
        n.getNormalMatrix(M);
        const flip = M.determinant() < 0;
        for (let i = 0; i < P.count; i++) {
          a.fromBufferAttribute(P, i).applyMatrix4(M).toArray(pos, (v + i) * 3);
          a.fromBufferAttribute(N, i).applyMatrix3(n).normalize().toArray(nor, (v + i) * 3);
          col.set([c.r, c.g, c.b], (v + i) * 3);
        }
        const I = m.geometry.index;
        const total = I ? I.count : P.count;
        for (let i = 0; i < total; i += 3) {
          const tri = [0, 1, 2].map((k) => (I ? I.getX(i + k) : i + k) + v);
          if (flip) tri.reverse();
          idx.set(tri, f);
          f += 3;
        }
        v += P.count;
      }
      const g = keep(new G.BufferGeometry());
      g.setAttribute("position", new G.BufferAttribute(pos, 3));
      g.setAttribute("normal", new G.BufferAttribute(nor, 3));
      g.setAttribute("color", new G.BufferAttribute(col, 3));
      g.setIndex(new G.BufferAttribute(idx, 1));
      vertexPaint ??= keep(new G.MeshStandardMaterial({ vertexColors: true, roughness: 0.72 }));
      roughPaint ??= keep(new G.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }));
      const mesh = new G.Mesh(g, matte ? roughPaint : vertexPaint);
      mesh.castShadow = mesh.receiveShadow = true;
      parent.add(mesh);
      return parent;
    }
    function picture(canvas, opts = {}) {
      const t = keep(new G.CanvasTexture(canvas));
      t.colorSpace = G.SRGBColorSpace;
      t.anisotropy = 4;
      const Material = opts.lit ? G.MeshStandardMaterial : G.MeshBasicMaterial;
      return keep(
        new Material({
          map: t,
          transparent: opts.alpha !== false,
          ...(opts.double ? { side: G.DoubleSide } : {}),
          ...(opts.lit ? { roughness: 0.85 } : {}),
        }),
      );
    }
    function sketch(w, h, draw) {
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      draw(c.getContext("2d"), w, h);
      return c;
    }
    const board = (text, bg, fg, w = 512, h = 128) =>
      picture(
        sketch(w, h, (g) => {
          g.fillStyle = bg;
          g.beginPath();
          g.roundRect(0, 0, w, h, h * 0.18);
          g.fill();
          g.strokeStyle = "#fff";
          g.lineWidth = h * 0.07;
          g.beginPath();
          g.roundRect(h * 0.06, h * 0.06, w - h * 0.12, h - h * 0.12, h * 0.14);
          g.stroke();
          g.font = h * 0.66 + "px Title";
          g.textAlign = "center";
          g.textBaseline = "middle";
          g.fillStyle = fg;
          g.fillText(text, w / 2, h * 0.54, w * 0.88);
        }),
      );
    const dispose = () => {
      for (const r of bin) r.dispose();
      bin.length = 0;
      paints.clear();
      geos.clear();
      vertexPaint = roughPaint = null;
    };
    return { keep, geo, mat, group, shape, slab, rounded, fuse, picture, sketch, board, dispose };
  }
  return { kit };
})();
