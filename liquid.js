// A rippling, tilted glass loop and suspended droplets. Geometry, lighting and
// refraction are procedural, so the scene can run offline without a model file.
(() => {
  const canvas = document.querySelector('#liquid');
  const gl = canvas.getContext('webgl', { alpha:true, antialias:true, powerPreference:'low-power' });
  if (!gl) {
    canvas.classList.add('still');
    return;
  }
  canvas.addEventListener('webglcontextlost', () => canvas.classList.add('still'));

  const vertex = `
    precision highp float;
    attribute vec2 uv;
    uniform float time;
    uniform vec2 tilt;
    uniform vec4 drop;
    uniform float ratio;
    varying vec3 normal;
    varying vec3 point;
    const float PI = 3.14159265359;

    mat2 rotate(float a) {
      return mat2(cos(a),sin(a),-sin(a),cos(a));
    }

    vec3 surface(vec2 coords) {
      float a = coords.x * PI * 2.;
      float b = coords.y * PI * 2.;
      float t = time * .65;
      vec3 p;
      if (drop.z > 0.) {
        float phi = coords.y * PI;
        p = vec3(cos(a)*sin(phi),sin(a)*sin(phi),cos(phi));
        p *= 1. + .07*sin(3.*p.x + t)*sin(p.y*2.5 - 1.6*t);
        p.y *= 1.23;
        p.xy = rotate(drop.w + t*.35) * p.xy;
        p *= drop.z;
        p.y += .022 * sin(t*1.6 + drop.w);
        p.x += .012 * cos(t + drop.w);
        p.xy += drop.xy + tilt*.033;
      } else {
        float flow = a*4. - t;
        float r = .84 + .042*sin(3.*a+t) + .031*cos(flow+1.4);
        float thick = .073 + .034*sin(flow+.2) + .019*cos(7.*a+1.35*t);
        thick += .010*sin(9.*a+2.*b-t) + .006*sin(3.*b + flow);
        p = vec3((r+thick*cos(b))*cos(a), (r+thick*cos(b))*sin(a), thick*sin(b));
        p.z += .047*cos(3.*a-t) + .023*sin(6.*a+1.6*t);
        p.yz = rotate(1.06 + .07*sin(t*.68) + tilt.y*.16) * p.yz;
        p.xz = rotate(tilt.x*.3 + .08*sin(t)) * p.xz;
        p.xy = rotate(.44 + .045*cos(t) + tilt.x*.07) * p.xy;
        p.xy += vec2(.045, -.074) + tilt*.02;
      }
      return p;
    }
    void main(){
      point = surface(uv);
      vec3 du = surface(uv + vec2(.00035,0.)) - surface(uv - vec2(.00035,0.));
      vec3 dv = surface(uv + vec2(0.,.00035)) - surface(uv - vec2(0.,.00035));
      normal = normalize(cross(du,dv));
      gl_Position = vec4(point.x,point.y*ratio,-point.z*.76,1.);
    }
  `;
  const fragment = `
    precision highp float;
    varying vec3 normal;
    varying vec3 point;
    uniform float light;
    float strip(float d, float width, float blur){
      return 1. - smoothstep(width, width + blur, abs(d));
    }
    vec3 studio(vec3 ray) {
      float band = ray.y + .22*ray.x + .08*sin(ray.z*6.);
      vec3 silver = vec3(.78,.85,.96);
      vec3 hot = vec3(1.,.19,.048);
      vec3 c = vec3(.038,.041,.047) + light*.11;
      c += silver * (.3+.3*ray.y)*smoothstep(.0,.6,ray.y);
      c += vec3(1.1)*strip(band-.55,.095,.055);
      c += silver*.88*strip(band+.66,.03,.09);
      c += vec3(.97,.975,1.)*strip(ray.x-.84-.08*ray.y,.033,.06);
      c += hot * (1.15-light*.68) * strip(ray.x+.56*ray.y+.63,.18,.14);
      c += hot * (1.08-light*.64) * strip(band+.28,.088,.09)*smoothstep(-.4,.5,ray.z);
      c += vec3(.98,.91,.8)*strip(ray.z+.57+.3*ray.x,.035,.045);
      return c;
    }
    void main(){
      vec3 eye = normalize(vec3(-.12*point.xy,1.));
      vec3 n = normalize(normal);
      if (dot(n,eye)<0.) n = -n;
      float f = pow(1.-max(0.,dot(eye,n)),3.);
      vec3 bounce = reflect(-eye,n);
      vec3 lens = refract(-eye,n,.67);
      vec3 inner = reflect(lens,normalize(n+.86*lens));
      vec3 glass = studio(bounce)*(.62+.38*f) + studio(inner)*(.29-.17*f);
      glass += vec3(.85,.92,1.) * (f*.72+.13*pow(1.-abs(n.y),8.));
      glass += vec3(.15,.036,.004) * smoothstep(.18,.75,point.y);
      gl_FragColor = vec4(glass,.975);
    }
  `;

  function compile(type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) {
      throw new Error(gl.getShaderInfoLog(shader));
    }
    return shader;
  }
  const program = gl.createProgram();
  gl.attachShader(program,compile(gl.VERTEX_SHADER,vertex));
  gl.attachShader(program,compile(gl.FRAGMENT_SHADER,fragment));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program,gl.LINK_STATUS)) return;
  gl.useProgram(program);
  gl.enable(gl.DEPTH_TEST);

  const attribute = gl.getAttribLocation(program,'uv');
  gl.enableVertexAttribArray(attribute);
  const uniforms = {};
  for (const name of ['time','tilt','drop','ratio','light']) {
    uniforms[name] = gl.getUniformLocation(program,name);
  }
  function buffer(type, data) {
    const result = gl.createBuffer();
    gl.bindBuffer(type,result);
    gl.bufferData(type,data,gl.STATIC_DRAW);
    return result;
  }
  function mesh(columns, rows) {
    const vertices = [];
    const indices = [];
    for(let x=0; x<=columns; x++) {
      for(let y=0; y<=rows; y++) {
        vertices.push(x/columns,y/rows);
        if(x===columns || y===rows) continue;
        const a = x*(rows+1)+y;
        const b = a+rows+1;
        indices.push(a,b,a+1,a+1,b,b+1);
      }
    }
    return {
      points:buffer(gl.ARRAY_BUFFER,new Float32Array(vertices)),
      faces:buffer(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices)),
      count:indices.length
    };
  }
  const ring = mesh(216,44);
  const bead = mesh(34,24);
  const drops = [
    [-.77,.06,.061,-.45],[-.685,.22,.024,1.8],[-.60,.48,.039,3.4],
    [.86,.03,.055,1.8],[.91,-.11,.022,-.4],[.79,-.36,.038,2.8]
  ];
  function draw(mesh, x=0, y=0, radius=0, angle=0) {
    gl.uniform4f(uniforms.drop,x,y,radius,angle);
    gl.bindBuffer(gl.ARRAY_BUFFER,mesh.points);
    gl.vertexAttribPointer(attribute,2,gl.FLOAT,false,0,0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,mesh.faces);
    gl.drawElements(gl.TRIANGLES,mesh.count,gl.UNSIGNED_SHORT,0);
  }

  let nextFrame = 0;
  let visible = true;
  let last = 0;
  let elapsed = 1.25;
  let targetX=0, targetY=0, horizontal=0, vertical=0;
  const enabled = () => document.documentElement.dataset.motion === 'on';
  function render(now) {
    const active = enabled() && visible && !document.hidden;
    nextFrame = active ? requestAnimationFrame(render) : 0;
    if (active && now-last < 1000/32) return;
    if (active) elapsed += Math.min(.055, (now-last)/1000);
    last = now;
    horizontal += (targetX-horizontal)*.1;
    vertical += (targetY-vertical)*.1;
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform1f(uniforms.time,elapsed);
    gl.uniform1f(uniforms.ratio,Math.min(1.18,canvas.width/canvas.height));
    gl.uniform1f(uniforms.light,document.documentElement.dataset.theme==='light' ? 1 : 0);
    gl.uniform2f(uniforms.tilt,horizontal,vertical);
    draw(ring);
    for (const droplet of drops) draw(bead,...droplet);
  }
  function refresh() {
    cancelAnimationFrame(nextFrame);
    last = 0;
    nextFrame = requestAnimationFrame(render);
  }
  new ResizeObserver(() => {
    const scale = Math.min(1.65,devicePixelRatio,1450/canvas.clientWidth);
    canvas.width = Math.max(1,Math.round(canvas.clientWidth*scale));
    canvas.height = Math.max(1,Math.round(canvas.clientHeight*scale));
    gl.viewport(0,0,canvas.width,canvas.height);
    refresh();
  }).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    refresh();
  }).observe(canvas);
  const hero = canvas.closest('.intro');
  hero.addEventListener('pointermove', event => {
    if (!enabled()) return;
    const bounds = hero.getBoundingClientRect();
    targetX = 2*(event.clientX-bounds.left)/bounds.width - 1;
    targetY = 2*(event.clientY-bounds.top)/bounds.height - 1;
  });
  hero.addEventListener('pointerleave', () => { targetX=0; targetY=0; });
  window.addEventListener('artchange',refresh);
  document.addEventListener('visibilitychange',refresh);
})();
