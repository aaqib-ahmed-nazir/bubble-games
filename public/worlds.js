// Track scenery is built once. Camera-dependent fog and lighting are set separately
// for every viewport, so two karts can be above and under the water at once.
let environment;
function createEnvironment(rand, sun, skyLight) {
  const sky = makeSky(rand);
  const air = new T.Color(worlds[course][1]);
  const deep = new T.Color("#063863");
  const aquatic = new T.Color("#65efff");
  const white = new T.Color("#fff9e2");
  const animations = [];
  const time = { value: 0 };
  const layer = group(scene);
  const world = {
    time,
    layer,
    rand,
    animations,
    frame(t) {
      time.value = t;
      for (const animate of animations) animate(t);
    },
    view() {
      sky.position.copy(camera.position);
      if (course !== REEF) return;
      const depth = clamp((SEA_LEVEL - camera.position.y + 8) / 44, 0, 1);
      scene.fog.color.copy(air).lerp(deep, depth);
      scene.fog.density = 0.00122 + 0.00068 * depth;
      sun.color.copy(white).lerp(aquatic, depth * 0.56);
      skyLight.color.setHex(0xfffaff).lerp(aquatic, depth * 0.3);
      sky.material.uniforms.depth.value = depth;
    },
  };
  if (course === REEF) makeReef(world);
  if (spaceTrack()) makeSystem(world);
  if (course === DEN) makeDen(world);
  landmarks(world);
  return world;
}
function glow(hex) {
  const id = "lit" + hex;
  return (paints[id] ??= basic(hex));
}
function makeSky(rand) {
  const sky = new T.Color(worlds[course][0]);
  const high = new T.Color(
    [
      "#0a73e5",
      "#295dd2",
      "#dd60ad",
      "#110337",
      "#7b3aad",
      "#241358",
      "#076edb",
      "#050623",
      "#f67b60",
    ][course],
  );
  const haze = new T.Color(worlds[course][1]);
  const mat = keep(
    new T.ShaderMaterial({
      uniforms: {
        sky: { value: sky },
        high: { value: high },
        haze: { value: haze },
        depth: { value: 0 },
        space: { value: Number(spaceTrack()) },
      },
      side: T.BackSide,
      depthWrite: false,
      vertexShader: `varying vec3 direction;
      void main(){direction=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec3 direction;
      uniform vec3 high,sky,haze;uniform float depth,space;
      float hash(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yxz+33.33);return fract((a.x+a.y)*a.z);}
      float noise(vec2 p){vec2 b=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(b),hash(b+vec2(1,0)),f.x),mix(hash(b+vec2(0,1)),hash(b+1.),f.x),f.y);}
      void main(){
        vec3 d=normalize(direction);
        float h=max(0.,d.y);
        vec3 color=mix(haze,sky,smoothstep(-.1,.42,h));
        color=mix(color,high,smoothstep(.08,.8,h));
        if(space>.5){
          vec2 p=(d.xz+vec2(.25,.64)*d.y)*4.;
          float dust=noise(p)+noise(p*2.3)*.52+noise(p*6.)*.21;
          float band=exp(-abs(d.y-.24*d.x+.24*d.z-.2+.18*sin(p.x))*5.);
          color=sky+mix(vec3(.003,.022,.175),vec3(.32,.008,.23),noise(p*.78))*dust*dust*band*.5;
          color+=vec3(.035,.048,.113)*exp(-abs(d.y)*5.);
        }else{
          float sun=max(dot(d,normalize(vec3(-1.,.36,-.53))),0.);
          color+=vec3(1.,.84,.48)*(.82*pow(sun,38.)+.5*pow(sun,350.));
          color+=vec3(2.)*smoothstep(.9969,.9973,sun);
        }
        color=mix(color,mix(vec3(.002,.05,.12),vec3(.017,.54,.69),h),depth);
        gl_FragColor=vec4(color,1.);
        #include <colorspace_fragment>
      }`,
    }),
  );
  const dome = new T.Mesh(keep(new T.SphereGeometry(2260, 32, 20)), mat);
  dome.renderOrder = -10;
  dome.frustumCulled = false;
  scene.add(dome);
  return dome;
}
function pointField(
  world,
  coords,
  color,
  size,
  map,
  opacity = 1,
  transparentFog = true,
) {
  const geometry = keep(new T.BufferGeometry());
  geometry.setAttribute("position", new T.Float32BufferAttribute(coords, 3));
  const mat = keep(
    new T.PointsMaterial({
      color,
      size,
      transparent: true,
      opacity,
      map,
      depthWrite: false,
      blending: T.AdditiveBlending,
      fog: transparentFog,
    }),
  );
  const field = new T.Points(geometry, mat);
  world.layer.add(field);
  return field;
}
function glowTexture(bubble = false) {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d"),
    grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  const stops = bubble
    ? [
        [0, "#cffaff00"],
        [0.65, "#aff4ff13"],
        [0.83, "#93eaff88"],
        [0.9, "#eaffff"],
        [1, "#dffaff00"],
      ]
    : [
        [0, "white"],
        [0.1, "#ffffffee"],
        [0.29, "#ffffff62"],
        [0.7, "#ffffff12"],
        [1, "#ffffff00"],
      ];
  for (const [at, color] of stops) grad.addColorStop(at, color);
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  if (bubble) {
    g.fillStyle = "#fff";
    g.beginPath();
    g.ellipse(20, 16, 7, 3, -0.6, 0, TAU);
    g.fill();
  }
  return texture(c);
}
function makeSea(world) {
  const water = keep(
    new T.ShaderMaterial({
      uniforms: { time: world.time },
      vertexShader: `varying vec3 wp;
      void main(){wp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`,
      fragmentShader: `varying vec3 wp;uniform float time;
      void main(){
        vec2 p=wp.xz*.021;
        float w=sin(p.x*.91+sin(p.y+time*.83)+time*.7)+cos(p.y*2.1+sin(p.x*.46-time*.66)*2.);
        float fleck=pow(clamp((sin(p.x*2.4+p.y+w)+cos(p.y*4.6-w*2.))*.51,0.,1.),8.);
        bool below=cameraPosition.y<219.;
        float dist=length(cameraPosition-wp);
        vec3 tint=below?mix(vec3(.003,.117,.32),vec3(.049,.6,.83),.6+.23*w):mix(vec3(.002,.34,.57),vec3(.0,.79,.76),.4+.26*w);
        tint+=fleck*.53;
        tint=mix(tint,below?vec3(.002,.12,.235):vec3(.51,.95,.94),smoothstep(360.,1840.,dist));
        float opacity=smoothstep(34.,130.,dist)*(below?.92:.89);
        if(!below){
          float approach=1.-smoothstep(100.,610.,dist);
          float nearSea=1.-smoothstep(100.,180.,cameraPosition.y-219.);
          opacity*=1.-.86*approach*nearSea;
        }
        gl_FragColor=vec4(tint,opacity);
        #include <colorspace_fragment>
      }`,
      transparent: true,
      side: T.DoubleSide,
      depthWrite: false,
    }),
  );
  const plane = shape(
    world.layer,
    "plane",
    water,
    720,
    SEA_LEVEL,
    405,
    5600,
    5600,
    1,
    -Math.PI / 2,
  );
  plane.renderOrder = -2;
  // Bubbles rise at different speeds from coral beds and air vents.
  const particles = glowTexture(true);
  for (let i = 0; i < 3; i++) {
    const coords = [];
    for (let j = 0; j < 295; j++) {
      const p = at(
        (0.14 + world.rand() * 0.67) * lengthOfLap,
        (world.rand() - 0.5) * 580,
      );
      coords.push(p.x, world.rand() * 202, p.y);
    }
    const field = pointField(
      world,
      coords,
      "#9cffff",
      4 + i * 3,
      particles,
      0.42,
    );
    const original = coords;
    world.animations.push((t) => {
      const pos = field.geometry.attributes.position;
      for (let j = 1; j < pos.array.length; j += 3) {
        pos.array[j] = (original[j] + (t + 5) * (10 + 3 * i)) % 204;
        pos.array[j - 1] = original[j - 1] + Math.sin(j + t * 0.8) * 4;
      }
      pos.needsUpdate = true;
    });
  }
  // Diagonal light columns thin out toward the seabed.
  const rays = keep(
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      blending: T.AdditiveBlending,
      uniforms: { time: world.time },
      vertexShader: `varying vec2 st;varying float d;
      void main(){st=uv;vec4 v=modelViewMatrix*instanceMatrix*vec4(position,1.);d=-v.z;gl_Position=projectionMatrix*v;}`,
      fragmentShader: `varying vec2 st;varying float d;uniform float time;
      void main(){
        float strength=pow(sin(st.x*3.14159),1.8)*st.y*(.45+.22*sin(time+st.x*7.)+.2*sin(19.*st.x-time*.45));
        gl_FragColor=vec4(.36,.93,1.,strength*.29*smoothstep(0.,40.,d)*(1.-smoothstep(300.,680.,d)));
      }`,
    }),
  );
  for (let i = 0; i < 52; i++) {
    const p = at(
      (0.15 + world.rand() * 0.6) * lengthOfLap,
      (world.rand() - 0.5) * 590,
    );
    shape(
      decor,
      "plane",
      rays,
      p.x,
      101,
      p.y,
      28 + world.rand() * 85,
      246,
      1,
      0,
      world.rand() * TAU,
      -0.38,
    );
  }
}
// Create one mesh per school. Vertex colors provide the eye, belly and fins.
function shoal(world, dist, side, palette) {
  const { rand } = world,
    vertices = [],
    colors = [];
  const triangle = (c, ...points) => {
    const tint = new T.Color(c);
    for (const xyz of points) {
      vertices.push(...xyz);
      colors.push(tint.r, tint.g, tint.b);
    }
  };
  for (let i = 0; i < 27; i++) {
    const x = rand() * 164 - 82,
      y = rand() * 37 - 18,
      z = rand() * 70 - 35,
      k = 0.55 + rand() * 0.65;
    const v = (a, b, c) => [x + a * k, y + b * k, z + c * k];
    const nose = v(10, 0, 0),
      tail = v(-7, 0, 0),
      top = v(1, 4.4, 0),
      bottom = v(2, -4, 0);
    for (const s of [-1, 1]) {
      const shoulder = v(1, 0, s * 2.2);
      triangle(palette[0], top, nose, shoulder, top, shoulder, tail);
      triangle(palette[1], shoulder, nose, bottom, tail, shoulder, bottom);
      triangle(
        palette[2],
        tail,
        v(-12, 4.5, 0),
        v(-12, -4.5, 0),
        shoulder,
        v(-3, -2, s * 4),
        v(-2, 1, s * 2),
      );
      triangle(
        "#071739",
        v(5, 2, s * 1.55),
        v(6.4, 0.1, s * 1.5),
        v(3.7, 0.1, s * 1.75),
      );
    }
  }
  const geom = keep(new T.BufferGeometry());
  geom.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  geom.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  const fish = new T.Mesh(
    geom,
    keep(new T.MeshBasicMaterial({ side: T.DoubleSide, vertexColors: true })),
  );
  world.layer.add(fish);
  const point = at(dist, side * 90);
  world.animations.push((t) => {
    const a = t * 0.41 + dist;
    fish.position.set(
      point.x + Math.cos(a) * 124,
      170 + Math.sin(a * 1.8) * 18,
      point.y + Math.sin(a) * 124,
    );
    fish.rotation.set(0, -a - Math.PI / 2, 0.08 * Math.sin(2 * t + dist));
  });
}
function reefRay(world, d, size, sign) {
  // A flexible fin loft, with travelling waves along both wings.
  const ray = group(world.layer);
  const rows = 9,
    cols = 40;
  const base = [],
    idx = [],
    paints = [];
  for (let j = 0; j <= rows; j++)
    for (let i = 0; i <= cols; i++) {
      const u = (2 * i) / cols - 1,
        w = Math.abs(u),
        v = j / rows;
      const x = u * 103,
        z = (v - 0.48) * (99 - 88 * w) + 32 * w * w;
      base.push(x, 9 * Math.cos((v - 0.4) * Math.PI) * (1 - w), z);
      const dot = (i * 13 + j * 7) % 11 === 0;
      const tint = new T.Color(
        w > 0.94 || j === 0
          ? "#59fff3"
          : dot
            ? "#c3f9ff"
            : j % 3 === 0
              ? "#2188bd"
              : "#1268aa",
      );
      paints.push(tint.r, tint.g, tint.b);
      const a = i + (cols + 1) * j;
      if (j < rows && i < cols)
        idx.push(a, a + 1, a + cols + 1, a + 1, a + cols + 2, a + cols + 1);
    }
  const wing = keep(new T.BufferGeometry());
  wing.setIndex(idx);
  wing.setAttribute("position", new T.Float32BufferAttribute(base, 3));
  wing.setAttribute("color", new T.Float32BufferAttribute(paints, 3));
  const fins = new T.Mesh(
    wing,
    keep(new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide })),
  );
  ray.add(fins);
  shape(ray, "ball", "#26759b", 0, -1, 0, 53, 21, 86);
  shape(ray, "ball", "#affbff", 0, -6, -3, 48, 13, 82);
  shape(ray, "cone", "#3be8eb", 0, 0, 78, 6, 109, 6, Math.PI / 2);
  for (const s of [-1, 1]) {
    shape(ray, "ball", "#47b9d6", s * 20, -2, -39, 11, 9, 32, 0, -s * 0.22);
    shape(ray, "ball", "#081a3b", s * 17, -3, -36, 7, 7, 7);
    shape(ray, "ball", glow("#a4ffff"), s * 18, -4, -39, 2, 2, 2);
  }
  ray.scale.setScalar(size);
  const pt = at(d);
  world.animations.push((t) => {
    const cycle = t * 0.22 * sign + d;
    ray.position.set(
      pt.x + 139 * Math.sin(cycle),
      181 + 8 * Math.cos(cycle * 1.9),
      pt.y + 139 * Math.cos(cycle),
    );
    ray.rotation.set(
      0,
      -cycle - (sign * Math.PI) / 2,
      0.08 * Math.sin(cycle * 4),
    );
    const pos = wing.attributes.position;
    for (let i = 0; i < base.length; i += 3) {
      const span = Math.abs(base[i]) / 103;
      pos.array[i + 1] =
        base[i + 1] +
        span *
          span *
          23 *
          Math.sin(t * 2.4 + d - 2 * span - 0.016 * base[i + 2]);
    }
    pos.needsUpdate = true;
  });
}

// Branching sea fans are shared as one low-poly mesh instead of hundreds of
// repeated cylinders. The wider branch tips catch sunlight near the surface.
function fanGeometry() {
  const vertices = [],
    tints = [];
  function branch(x, y, z, length, radius, angle, depth) {
    const nx = x + length * Math.sin(angle),
      ny = y + length * Math.cos(angle);
    const nz = z + Math.sin(angle * 3.5 + depth) * length * 0.26;
    const bottom = new T.Color(depth === 3 ? "#78174e" : "#dd325b"),
      top = new T.Color(depth > 0 ? "#ff5970" : "#ffc991");
    for (let i = 0; i < 5; i++) {
      const v = (a, end) => {
        const r = radius * (end ? (depth > 0 ? 0.75 : 1.25) : 1),
          theta = (a * TAU) / 5;
        vertices.push(
          (end ? nx : x) + Math.cos(theta) * r * Math.cos(angle),
          (end ? ny : y) - Math.cos(theta) * r * Math.sin(angle),
          (end ? nz : z) + Math.sin(theta) * r,
        );
        const c = end ? top : bottom;
        tints.push(c.r, c.g, c.b);
      };
      v(i, false);
      v(i + 1, false);
      v(i, true);
      v(i, true);
      v(i + 1, false);
      v(i + 1, true);
    }
    if (depth) {
      branch(nx, ny, nz, length * 0.77, radius * 0.7, angle - 0.5, depth - 1);
      branch(nx, ny, nz, length * 0.91, radius * 0.7, angle + 0.42, depth - 1);
      if (depth === 2)
        branch(
          nx,
          ny,
          nz,
          length * 1.14,
          radius * 0.62,
          angle * 0.56,
          depth - 1,
        );
    }
  }
  branch(0, 0, 0, 13, 2.1, 0.05, 3);
  branch(1, 0, 0, 10, 1.87, 1.39, 3);
  branch(0, 0, 2, 9, 1.86, -1.22, 3);
  const g = keep(new T.BufferGeometry());
  g.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  g.setAttribute("color", new T.Float32BufferAttribute(tints, 3));
  return g;
}
function coral(parent, rand, scale = 1) {
  const bed = group(parent);
  bed.scale.setScalar(scale);
  geometries.pebble ??= keep(new T.IcosahedronGeometry(0.5, 0));
  geometries.fan ??= fanGeometry();
  paints.fan ??= keep(
    new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }),
  );
  shape(bed, "pebble", "#146889", 0, 1, 0, 39, 18, 34);
  const roll = rand();
  if (roll < 0.32) {
    shape(
      bed,
      "fan",
      paints.fan,
      0,
      4,
      0,
      0.82,
      1,
      0.85,
      0,
      rand() * 0.85 - 0.4,
    );
  } else if (roll < 0.61) {
    shape(bed, "pebble", "#5e3688", 0, 15, 0, 19, 37, 19);
    for (let i = 0; i < 4; i++) {
      const x = i % 2 ? 4 : -4;
      shape(bed, "pebble", glow("#f79fff"), x, 10 + i * 7, 0, 30 - i, 3.5, 22);
      shape(bed, "pebble", "#ad3feb", x, 12 + i * 7, 0, 26 - i, 6, 19);
    }
  } else {
    const tube = roll < 0.75 ? "#ffa11e" : "#38cbc5";
    for (const side of [-1, 0, 1]) {
      const h = 15 + 12 * rand();
      shape(
        bed,
        "tube",
        tube,
        side * 8,
        5 + h / 2,
        0,
        8,
        h,
        8,
        0,
        0,
        -side * 0.18,
      );
      shape(
        bed,
        "tube",
        glow("#fdf5a3"),
        side * 10,
        5 + h,
        0,
        8.7,
        3,
        8.7,
        0,
        0,
        -side * 0.18,
      );
      shape(
        bed,
        "tube",
        "#a1437a",
        side * 10,
        6.6 + h,
        0,
        5.7,
        0.4,
        5.7,
        0,
        0,
        -side * 0.18,
      );
    }
  }
  for (let j = 0; j < 3; j++)
    shape(
      bed,
      "pebble",
      j % 2 ? "#0d9569" : "#0ecd9f",
      9 - 6 * j,
      13,
      j * 4,
      6,
      25 + rand() * 22,
      6,
      0.24 * j,
      0.7 * j,
      -0.45 * j + 0.45,
    );
}
function jellyfish(world, d, side) {
  const jelly = group(world.layer),
    pos = at(d, side * 145);
  geometries.bell ??= keep(new T.SphereGeometry(0.5, 16, 8, 0, TAU, 0, 1.7));
  const size = 0.7 + world.rand() * 0.78;
  shape(jelly, "bell", glow("#c778fa"), 0, 0, 0, 32, 29, 32);
  shape(jelly, "tube", glow("#fbd3ff"), 0, -1, 0, 32, 2.3, 32);
  shape(jelly, "ball", "#fe7abd", 0, 0, 0, 21, 16, 21);
  for (let i = 0; i < 7; i++) {
    const a = (i * TAU) / 7;
    shape(
      jelly,
      "cone",
      glow(i % 2 ? "#de7bf5" : "#ffb8e4"),
      Math.sin(a) * 9,
      -14,
      Math.cos(a) * 9,
      2,
      21 + world.rand() * 16,
      2,
      Math.PI + Math.cos(a) * 0.31,
      0,
      0.13 * Math.sin(a),
    );
  }
  batch(jelly);
  world.animations.push((t) => {
    const wave = Math.sin(d + t * 2.2);
    jelly.position.set(
      pos.x + Math.cos(t * 0.63 + d) * 21,
      156 + Math.sin(d + t * 0.77) * 15,
      pos.y,
    );
    jelly.scale.set(size * (1 - wave * 0.073), size * (1 + wave * 0.15), size);
    jelly.rotation.z = wave * 0.15;
  });
}
function mooring(parent, rand) {
  shape(parent, "tube", "#7e4b32", 0, 7, 0, 10, 35, 10);
  shape(parent, "tube", "#ffd89b", 0, 21, 0, 11, 3, 11);
  for (let j = 0; j < 3; j++)
    shape(parent, "tube", "#f9d6a9", 0, 9 + j * 2, 0, 12, 1.3, 12);
  const red = rand() > 0.5;
  shape(parent, "tube", "#eee4d5", 0, 37, 0, 1.8, 38, 1.8);
  shape(
    parent,
    "cone",
    red ? "#ff534c" : "#ffcd1d",
    9,
    51,
    0,
    11,
    19,
    2,
    0,
    0,
    -Math.PI / 2,
  );
}
function makeReef(world) {
  const { rand } = world;
  makeSea(world);
  for (let j = 0; j < 12; j++)
    jellyfish(world, (0.202 + j * 0.041) * lengthOfLap, j % 2 ? -1 : 1);
  const squid = ["#ff9947", "#fff9cf", "#ee4868"];
  for (let j = 0; j < 11; j++)
    shoal(
      world,
      lengthOfLap * (0.218 + j * 0.043),
      j % 2 ? 1 : -1,
      j % 3 ? squid : ["#57efff", "#e3fffc", "#637aff"],
    );
  for (let i = 0; i < 4; i++)
    reefRay(
      world,
      lengthOfLap * (0.26 + i * 0.123),
      [0.85, 1.18, 0.69, 1.06][i],
      i % 2 ? 1 : -1,
    );
  for (let i = 0; i < 118; i++) {
    const d = (0.13 + rand() * 0.68) * lengthOfLap,
      p = at(d, (rand() > 0.5 ? 1 : -1) * (178 + rand() * 355));
    const bed = group(decor);
    // Keep the taller reef clusters clear of both sides of switchbacks.
    if (
      road.some(
        (q, j) => j % 21 === 0 && Math.hypot(q.x - p.x, q.y - p.y) < 225,
      )
    )
      continue;
    bed.position.set(p.x, 0, p.y);
    const s = rand() * 2 + 1.6;
    if (i % 3 === 0) coral(bed, rand, s);
    else {
      shape(bed, "ball", "#106287", 0, 6, 0, 36 * s, 51 * s, 34 * s);
      shape(bed, "ball", "#148c99", 0, 17 * s, 0, 32 * s, 18 * s, 26 * s);
    }
  }
  // Striped harbour lighthouses and a flotilla at the surface.
  for (let i = 0; i < 13; i++) {
    const d = (0.83 + i * 0.026) * lengthOfLap;
    const p = at(d, (i % 2 ? -1 : 1) * (255 + 145 * rand()));
    const boat = group(decor);
    boat.position.set(p.x, SEA_LEVEL - 5, p.y);
    boat.rotation.y = rand() * TAU;
    if (i % 5 === 0) {
      shape(boat, "ball", "#ffdc84", 0, -8, 0, 216, 42, 178);
      shape(boat, "ball", "#58cd69", 0, 3, 0, 187, 34, 144);
      for (let j = 0; j < 6; j++)
        shape(
          boat,
          "tube",
          j % 2 ? "#fa4b46" : "#fff2cd",
          0,
          32 + j * 34,
          0,
          84 - 5 * j,
          35,
          84 - 5 * j,
        );
      shape(boat, "tube", "#264263", 0, 226, 0, 78, 11, 78);
      shape(boat, "tube", glow("#fffeb3"), 0, 248, 0, 51, 37, 51);
      shape(boat, "cone", "#ff3b37", 0, 282, 0, 91, 44, 91);
    } else {
      shape(boat, "ball", "#eee5cd", 0, 9, 0, 118, 28, 42);
      shape(boat, "ball", "#de4259", 0, 5, 0, 120, 22, 43);
      shape(boat, "tube", "#915433", 0, 67, 0, 4, 99, 4);
      shape(
        boat,
        "cone",
        i % 2 ? "#ffd63f" : "#f64557",
        24,
        68,
        0,
        48,
        84,
        8,
        0,
        0,
        0.32,
      );
      shape(boat, "cone", "#fff9e5", -15, 57, 0, 42, 68, 5, 0, 0, -0.22);
    }
  }
  // Diving bell arches mark the shoreline.
  for (const f of [0.12, 0.79]) {
    for (let j = 0; j < 3; j++)
      trackArch(
        (f + j * 0.009) * lengthOfLap,
        "#18416c",
        "#54f5eb",
        j === 0 ? (f < 0.5 ? "DIVE!" : "SURFACE!") : "",
      );
  }
}
function trackArch(d, color, trim, word = "") {
  const gate = group(decor);
  place(gate, d, 0, -4);
  const fork = branchAt(d);
  if (fork)
    gate.scale.set(
      1 + (fork[3] * forkSize(d)) / 98,
      1 + (fork[4] * forkSize(d)) / 95,
      1,
    );
  const arch = (geometries.arch ??= keep(
    new T.TorusGeometry(109, 6, 7, 52, Math.PI),
  ));
  const clip = (geometries.clip ??= keep(
    new T.TorusGeometry(104, 2.4, 5, 52, Math.PI),
  ));
  shape(gate, "arch", color, 0, 0, 0, 1, 1, 1);
  shape(gate, "clip", glow(trim), 0, 0, 4, 1, 1, 1);
  if (word)
    shape(gate, "cube", sign(word, "#103461", "#fff8ce"), 0, 96, 6, 81, 19, 3);
}
function makePlanet(world, index, x, y, z, r, scheme, tilt) {
  // Painted gas bands and storm eyes on the actual rotating globe.
  const planet = group(world.layer);
  planet.position.set(x, y, z);
  planet.rotation.z = tilt;
  const textureMat = paintedMaterial((g) => {
    for (let j = 0; j < 256; j++) {
      const shade =
        0.45 +
        0.29 * Math.sin(j * 0.28) +
        0.13 * Math.sin(j * 0.77) +
        0.08 * Math.cos(j * 2.41);
      g.globalAlpha = 1;
      g.fillStyle = scheme[0];
      g.fillRect(0, j, 256, 1);
      g.globalAlpha = shade;
      g.fillStyle = scheme[1];
      g.fillRect(0, j, 256, 1);
    }
    for (let i = 0; i < 11; i++) {
      g.globalAlpha = 0.26;
      g.fillStyle = i % 2 ? scheme[0] : "#fffddb";
      g.beginPath();
      g.ellipse(
        24 + world.rand() * 208,
        50 + world.rand() * 145,
        5 + world.rand() * 16,
        world.rand() * 8,
        0,
        0,
        TAU,
      );
      g.fill();
    }
  }, true);
  textureMat.fog = false;
  textureMat.emissive = new T.Color(scheme[1]);
  textureMat.emissiveIntensity = 0.13;
  const globe = shape(planet, "ball", textureMat, 0, 0, 0, 2 * r, 2 * r, 2 * r);
  if (index % 2 === 0) {
    for (let j = 0; j < 4; j++) {
      const radius = r * (1.37 + 0.18 * j);
      const belt = keep(
        new T.RingGeometry(radius, radius + r * (j === 1 ? 0.15 : 0.066), 76),
      );
      const paint = keep(
        new T.MeshBasicMaterial({
          color: j % 2 ? scheme[1] : "#fff0b5",
          side: T.DoubleSide,
          transparent: true,
          opacity: j === 1 ? 0.8 : 0.52,
          fog: false,
        }),
      );
      const ring = new T.Mesh(belt, paint);
      ring.rotation.x = 1.33;
      planet.add(ring);
    }
  }
  world.animations.push((t) => (globe.rotation.y = t * 0.055 + index * 4));
}
function makeSystem(world) {
  const { rand } = world;
  const stars = glowTexture();
  for (let j = 0; j < 3; j++) {
    const coords = [];
    for (let i = 0; i < 660; i++) {
      const a = rand() * TAU;
      coords.push(
        720 + 1740 * Math.cos(a),
        rand() * 2250 - 900,
        405 + 1420 * Math.sin(a),
      );
    }
    const sky = pointField(
      world,
      coords,
      ["#c5fffd", "#ffcf7c", "#fbabfc"][j],
      14 + 9 * j,
      stars,
      0.995,
      false,
    );
    world.animations.push(
      (t) => (sky.material.opacity = 0.83 + 0.16 * Math.cos(t * 1.26 + j * 2)),
    );
  }
  if (course === 3) return;
  const combinations = [
    ["#ec4c78", "#ffd67d"],
    ["#4548e2", "#83edff"],
    ["#6b1eac", "#ffa1f7"],
    ["#419cdd", "#64f5cd"],
  ];
  for (let i = 0; i < 7; i++) {
    const a = (i * TAU) / 7 + 0.065;
    makePlanet(
      world,
      i,
      720 - 1580 * Math.cos(a),
      370 + 141 * Math.sin(2 * a),
      405 + 1210 * Math.sin(a),
      [222, 150, 253, 213, 163, 135, 211][i],
      combinations[i % 4],
      i % 2 ? 0.42 : -0.31,
    );
  }
  // Moon rocks, not repeated pylons, break up the edges of the void.
  geometries.rock = keep(new T.DodecahedronGeometry(0.5, 0));
  for (let i = 0; i < 460; i++) {
    const a = rand() * TAU,
      b = rand() * TAU,
      s = 1 + rand() ** 4 * 76;
    const x = 720 + Math.cos(a) * (1390 + Math.sin(b) * 150),
      z = 405 + Math.sin(a) * (1040 + Math.cos(b) * 180);
    if (
      road.some(
        (p, j) => j % 18 === 0 && Math.hypot(p.x - x, p.y - z) < 186 + s / 2,
      )
    )
      continue;
    shape(
      decor,
      "rock",
      i % 5 ? "#5b5993" : "#ac7cac",
      x,
      130 + 122 * Math.sin(3 * a) + rand() * 160,
      z,
      s,
      s * 0.8,
      s * 1.21,
      a,
      b,
      a + b,
    );
  }
  for (let i = 0; i < 3; i++) {
    const start = activeRoute.jumps[i][0] * lengthOfLap;
    for (let j = 0; j < 5; j++) {
      trackArch(
        start + j * 61,
        "#312063",
        j % 2 ? "#ff69c2" : "#64fffb",
        j === 0 ? "LOW GRAVITY" : "",
      );
    }
  }
  for (let i = 0; i < 5; i++) {
    const ship = group(world.layer);
    shape(ship, "tube", "#e6f0ff", 0, 0, 0, 22, 61, 22, Math.PI / 2);
    shape(ship, "cone", "#ef4867", 0, 0, -43, 22, 27, 22, -Math.PI / 2);
    shape(ship, "ball", "#1b3a79", 0, 8, -6, 17, 13, 24);
    for (const side of [-1, 1])
      shape(
        ship,
        "cube",
        "#fc4f65",
        side * 16,
        0,
        19,
        28,
        5,
        17,
        0,
        -side * 0.5,
      );
    shape(ship, "cone", glow("#ffdb65"), 0, 0, 43, 14, 34, 14, Math.PI / 2);
    shape(ship, "cone", glow("#ff6444"), 0, 0, 39, 17, 26, 17, Math.PI / 2);
    world.animations.push((t) => {
      const a = t * 0.21 + (TAU * i) / 5;
      ship.position.set(
        720 + 1110 * Math.sin(a),
        462 + 77 * Math.sin(a * 2 + i),
        405 + 677 * Math.cos(a),
      );
      ship.rotation.set(
        0.12 * Math.cos(a),
        -Math.atan2(Math.cos(a) * 1110, Math.sin(a) * 677),
        0.45,
      );
    });
  }
}

function makeDen(world) {
  const { rand } = world;
  const wallPaint = paintedMaterial((g) => {
    g.fillStyle = "#ffe3bc";
    g.fillRect(0, 0, 256, 256);
    for (let j = 0; j < 6; j++) {
      g.fillStyle = "#ffcf9b";
      g.fillRect(j * 43, 0, 22, 256);
      for (let i = 0; i < 5; i++) {
        g.save();
        g.translate(21 + j * 43, (i + 0.4) * 51 + (j % 2) * 20);
        g.rotate(((i % 2) - 0.5) * 0.7);
        g.fillStyle = "#ffbe8b";
        for (const [x, y, w] of [
          [0, 3, 6],
          [-8, -2, 2.4],
          [-3, -6, 2.3],
          [3, -6, 2.3],
          [8, -2, 2.4],
        ]) {
          g.beginPath();
          g.ellipse(x, y, w * 1.1, w, 0, 0, TAU);
          g.fill();
        }
        g.restore();
      }
    }
  });
  const carpet = paintedMaterial((g) => {
    g.fillStyle = "#d55259";
    g.fillRect(0, 0, 256, 256);
    for (let j = 0; j < 16; j++) {
      g.fillStyle = "#fe8973";
      g.fillRect(0, 16 * j, 256, 7);
      g.fillRect(16 * j, 0, 7, 256);
    }
  });
  const wood = "#ad583d",
    cream = "#fff3cb",
    pink = "#ff6776",
    blue = "#31b4bb";
  const fabrics = [pink, blue, "#ffc536", "#816dd5"];
  shape(world.layer, "plane", carpet, 720, 1, 405, 3300, 1930, 1, -Math.PI / 2);
  // A room at kitten scale, with alternating tall windows and shelves of books.
  for (let j = 0; j < 4; j++) {
    const wall = group(decor),
      a = (j * Math.PI) / 2,
      offset = j % 2 ? 1410 : 910,
      span = j % 2 ? 1840 : 2840;
    wall.rotation.y = a;
    wall.position.set(
      720 - Math.sin(a) * offset,
      0,
      405 - Math.cos(a) * offset,
    );
    const count = j % 2 ? 3 : 5;
    for (let i = 0; i < count; i++) {
      const bay = group(wall);
      bay.position.x = span * ((i + 0.5) / count - 0.5);
      shape(bay, "cube", wallPaint, 0, 314, -22, span / count + 2, 723, 34);
      shape(bay, "cube", wood, 0, 42, 13, span / count + 2, 76, 30);
      shape(bay, "cube", cream, 0, 83, 19, span / count + 2, 17, 44);
      if (i % 2 === 0) {
        shape(bay, "cube", cream, 0, 316, 14, 356, 389, 32);
        shape(bay, "cube", glow("#6edaff"), 0, 316, 34, 325, 353, 8);
        for (const side of [-1, 1]) {
          shape(
            bay,
            "ball",
            glow("#f6fdff"),
            side * 63,
            368 + side * 45,
            42,
            116,
            53,
            5,
          );
          shape(bay, "cube", blue, side * 166, 334, 51, 55, 368, 24);
          shape(bay, "cube", "#1d7d99", side * 147, 334, 61, 13, 368, 13);
          shape(bay, "cube", cream, side * 169, 306, 68, 63, 23, 16);
        }
        shape(bay, "cube", cream, 0, 306, 51, 320, 13, 13);
        shape(bay, "cube", cream, 0, 314, 51, 15, 370, 13);
        shape(bay, "cube", wood, 0, 121, 33, 418, 21, 122);
      } else {
        shape(bay, "cube", "#863c3a", 0, 180, 22, 450, 352, 60);
        for (let k = 0; k < 3; k++) {
          shape(bay, "cube", "#d38550", 0, k * 118 + 8, 70, 457, 17, 103);
          for (let book = 0; book < 11; book++) {
            const tall = 55 + rand() * 45,
              x = book * 38 - 188;
            shape(
              bay,
              "cube",
              fabrics[(i + k + book) % 4],
              x,
              17 + k * 118 + tall / 2,
              80,
              34,
              tall,
              80,
            );
            shape(bay, "cube", cream, x, 35 + k * 118, 121, 31, 6, 3);
          }
        }
        shape(bay, "cube", wood, 0, 362, 63, 466, 23, 140);
        shape(bay, "plane", paints.badge, 0, 460, 92, 196, 196, 1);
      }
    }
  }
  const tree = group(decor);
  tree.position.set(720, 8, 577);
  shape(tree, "tube", pink, 0, 16, 0, 310, 32, 310);
  for (const s of [-1, 1]) {
    shape(tree, "tube", paints.sisal, s * 66, 166, 0, 46, 284, 46);
    shape(tree, "tube", blue, s * 87, s * 64 + 209, 0, 152, 26, 146);
    shape(tree, "ball", paints.yarn, s * 86, s * 64 + 255, 0, 69, 69, 69);
  }
  shape(tree, "cube", "#ec9859", 0, 361, 0, 222, 113, 150);
  shape(tree, "cube", pink, 0, 428, 0, 258, 26, 177);
  for (let side of [-1, 1])
    shape(tree, "ball", "#54293a", 0, 354, side * 75, 97, 101, 4);
  for (const [f] of activeRoute.jumps) {
    const d = f * lengthOfLap - 108;
    const arch = group(decor);
    place(arch, d, 0);
    const fork = branchAt(d);
    if (fork) arch.scale.set(1 + forkSize(d) * 0.56, 1 + forkSize(d) * 0.54, 1);
    for (const s of [-1, 1]) {
      shape(arch, "cube", "#c7773e", s * 112, 60, 0, 24, 155, 81);
      shape(arch, "cube", "#ffdb98", s * 112, 33, 0, 25, 19, 84);
      shape(arch, "cone", pink, 72 * s, 149, 0, 55, 62, 44, 0, 0, -s * 0.3);
    }
    shape(arch, "cube", "#e8974a", 0, 121, 0, 249, 28, 83);
    shape(
      arch,
      "cube",
      sign("POUNCE!", "#b92754", "#fff1b6"),
      0,
      120,
      43,
      116,
      24,
      3,
    );
  }
}
function courseDetail(plant, rand, d, side) {
  if (course === REEF) {
    if (plant.position.y > SEA_LEVEL - 11) mooring(plant, rand);
    else coral(plant, rand, 0.76 + rand() * 0.72);
  } else if (course === ORBIT) {
    shape(plant, "cube", "#443c85", 0, 11, 0, 5, 26, 5);
    shape(
      plant,
      "cube",
      glow(side < 0 ? "#36e9ff" : "#fa62ec"),
      0,
      17,
      0,
      6,
      14,
      6,
    );
    if (rand() > 0.84) {
      shape(plant, "cube", glow("#ffee96"), 0, 30, 0, 9, 9, 9, 0.7, 0.4, 0.76);
    }
  } else {
    const n = Math.floor(d / 60) % 4;
    if (n === 0) {
      shape(plant, "ball", paints.yarn, 0, 19, 0, 36, 36, 36);
    } else if (n === 1) {
      shape(plant, "cube", "#e39851", 0, 18, 0, 36, 34, 36);
      shape(plant, "cube", "#ffdc9e", 0, 18, 0, 8, 35, 37);
      shape(plant, "plane", paints.badge, 0, 19, 18.8, 24, 24, 1);
    } else {
      const height = 21 + rand() * 24;
      shape(
        plant,
        "tube",
        n === 3 ? "#975f3b" : paints.sisal,
        0,
        height / 2,
        0,
        14,
        height,
        14,
      );
      shape(
        plant,
        "tube",
        n === 3 ? "#32bab9" : "#ff5079",
        0,
        height,
        0,
        36,
        8,
        36,
      );
      shape(plant, "ball", "#fff5c2", 0, height + 4, 0, 32, 5, 32);
    }
  }
}
function makeHoop(o, parent) {
  if (!geometries.hoop) {
    geometries.hoop = keep(new T.TorusGeometry(31, 2.4, 6, 40));
    geometries.halo = keep(new T.TorusGeometry(34, 1, 5, 36));
  }
  const g = group(parent);
  g.position.y = 28;
  const tint = ["#39efff", "#ff66bf", "#ffdb34"][o.ring];
  shape(g, "hoop", glow(tint), 0, 0, 0, 1, 1, 1);
  shape(g, "halo", glow("#fffcd3"), 0, 0, 0, 1, 1, 1);
  for (let j = 0; j <= o.ring; j++) {
    const a = 0.34 * (j - o.ring / 2);
    shape(
      g,
      "cube",
      glow("#fffbd1"),
      32 * Math.sin(a),
      32 * Math.cos(a),
      0,
      6,
      6,
      6,
      0,
      0,
      0.79 - a,
    );
  }
}
