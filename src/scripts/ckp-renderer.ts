import { buildModel } from './ckp-models';

const vertex = `#version 300 es
layout(location=0) in vec3 position;
layout(location=1) in vec3 normal;
layout(location=2) in vec3 surface;
uniform bool fan;
uniform float angle;
out vec3 n, p, uv;

mat2 turn(float a) {
  return mat2(cos(a),sin(a),-sin(a),cos(a));
}

vec3 orient(vec3 v) {
  if (fan) {
    v.xy = turn(angle)*v.xy;
    v.xz = turn(.54)*v.xz;
    v.xy = turn(.36)*v.xy;
  } else {
    v.yz = turn(.4798)*v.yz;
    v.xy = turn(-.3826)*v.xy;
    v.xz = turn(angle)*v.xz;
  }
  return v;
}

void main() {
  n = orient(normal);
  p = orient(position);
  uv = surface;
  gl_Position = vec4(p.xy * (fan ? .987 : 2./2.89), -p.z*.5, 1.);
}`;

const fragment = `#version 300 es
precision highp float;
in vec3 n, p, uv;
uniform bool fan;
out vec4 color;

float band(float x, float width) {
  float t = x/width;
  return exp(-t*t);
}

// Неподвижные световые полосы дают движущиеся блики на полированном металле.
vec3 studio(vec3 r) {
  vec3 blue = vec3(.62,.77,1.);
  vec3 warm = vec3(1.,.68,.43);
  vec3 light = blue * (.024 + .36*band(r.y-.85,.31));
  light += 1.9 * band(r.y-.67+r.x*.22,.14);
  light += blue * 2.5 * band(r.x+.73-r.y*.18,.095);
  light += 1.75 * band(r.x-.48+r.y*.18,.12);
  light += warm * 1.65 * band(r.x-.91,.08);
  light += blue * .77 * band(r.z+.8-r.x*.35,.14);
  return light + .6 * band(r.y+.53+r.x*.26,.075);
}

void main() {
  vec3 normal = normalize(n);
  if (normal.z < 0.) normal = -normal;
  vec3 reflection = reflect(vec3(0.,0.,-1.), normal);
  vec3 light = studio(reflection);
  vec3 silver = vec3(.62,.7,.84), bronze = vec3(1.,.332,.105);
  vec3 tint = silver;
  float u = uv.x, v = uv.y;
  int id = int(uv.z+.5);
  float g = p.x+.22*p.y-.17*p.z;
  light *= .56+.44*band(g+.33,.63);
  light += .23 * band(g-.18,.22);

  if (!fan) {
    if (id == 1) tint = vec3(1.,.29,.083);
    if (id == 2) tint = vec3(.052,.065,.09);
    float strip = p.x*.82+p.y*.2-p.z*.15;
    light = studio(reflection) * (.25+.72*abs(normal.y));
    light += (.65*band(strip+.5,.32)+1.25*band(strip-.68,.17)+.13*band(strip-.2,.42))*abs(normal.y);
    if (id == 3) light *= .8;
    vec3 metal = mix(tint,vec3(1.),pow(1.-normal.z,4.));
    color = vec4(sqrt(1.-exp(-1.5*metal*light)),1.);
    return;
  }
  if (id <= 2) {
    float strip = g+.33*p.y;
    light = light*.37 + .018 + 1.2*band(strip+.44,.09) + .64*band(strip+.15,.055);
    light *= .64+.36*abs(normal.y);
  }
  if (id == 1) tint = bronze;
  if (id == 2) tint *= .14;
  if (id == 4) {
    light *= (.18+.82*smoothstep(.0,.55,v)) * (.23+.77*(1.-smoothstep(.24,1.,u)));
    if (u<.041) { tint = bronze; light += .22; }
    if (v>.986) light += .28;
  }
  if (id == 5) {
    light *= .46;
    float spiral = abs(fract(u-1.18*v)-.5)*v;
    tint = mix(bronze,silver*.12,smoothstep(.024,.03,spiral));
    if (spiral<.024) light += .68;
  }
  vec3 metal = mix(tint,vec3(.9),pow(1.-normal.z,4.));
  color = vec4(sqrt(1.-exp(-1.38*metal*light)),1.);
}`;

export function makeRenderer(canvas: HTMLCanvasElement, fan: boolean) {
  const gl = canvas.getContext('webgl2', { antialias:true, alpha:true });
  if (!gl) return;
  const program = gl.createProgram()!;
  for (const [kind, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(kind)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);
  gl.enable(gl.DEPTH_TEST);
  const { data, indices } = buildModel(fan);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
  for (let i=0; i<3; i++) {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 36, i*12);
  }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);
  gl.uniform1i(gl.getUniformLocation(program, 'fan'), Number(fan));
  const angle = gl.getUniformLocation(program, 'angle');
  const count = indices.length;
  return (radians: number) => {
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform1f(angle, radians);
    gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0);
  };
}
