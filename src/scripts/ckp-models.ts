// Параметрические иллюстрации для карточек ЦКП. Единицы произвольные.
type Vec = [number, number, number];
type Surface = (u: number, v: number) => Vec;
const tau = 2 * Math.PI;
const { sin, cos } = Math;
const steel = 0, copper = 1, graphite = 2, ball = 3, fanBlade = 4, spinner = 5;

function tangent(a: Vec, b: Vec): Vec {
  return [a[0]-b[0], a[1]-b[1], a[2]-b[2]];
}

class Mesh {
  data: number[] = [];
  indices: number[] = [];

  // Параметрическая сетка с гладкими нормалями и координатами материала.
  patch(material: number, nu: number, nv: number, point: Surface) {
    const offset = this.data.length / 9;
    const h = 0.0001;
    for (let j = 0; j <= nv; j++) {
      for (let i = 0; i <= nu; i++) {
        const u = i/nu, v = j/nv;
        const [x,y,z] = tangent(point(u+h,v), point(u-h,v));
        const [a,b,c] = tangent(point(u,v+h), point(u,v-h));
        const normal = [y*c-z*b, z*a-x*c, x*b-y*a];
        const length = Math.hypot(...normal) || 1;
        this.data.push(...point(u,v), ...normal.map(n => n/length), u,v,material);
        if (i < nu && j < nv) {
          const k = offset + j*(nu+1) + i, l = k+nu+1;
          this.indices.push(k,k+1,l, l,k+1,l+1);
        }
      }
    }
  }
}

function fan(mesh: Mesh) {
  // Кок, кольца ступицы и крепёж.
  mesh.patch(spinner, 96, 24, (u,v) => {
    const r = .237 * v;
    return [r*cos(tau*u), r*sin(tau*u), .39-.24*v*v];
  });
  const profile = [
    [.237,.15,steel], [.24,.145,copper], [.24,.12,graphite],
    [.274,.12,steel], [.28,.11,graphite], [.28,.095,copper],
    [.29,.09,graphite], [.295,.08,graphite], [.295,-.14,steel], [.001,-.14],
  ];
  for (let i=0; i<profile.length-1; i++) {
    const [r,z,material] = profile[i], [r2,z2] = profile[i+1];
    mesh.patch(material, 96, 1, (u,v) => {
      const radius = r + (r2-r)*v;
      return [radius*cos(tau*u), radius*sin(tau*u), z+(z2-z)*v];
    });
  }
  for (let k=0; k<20; k++) {
    const phase = tau*k/20;
    mesh.patch(steel, 10, 4, (u,v) => {
      const r = .011*sin(v*1.57);
      return [.257*cos(phase)+r*cos(tau*u), .257*sin(phase)+r*sin(tau*u), .12+.009*cos(v*1.57)];
    });
    // Стреловидное перо с изменяющимся по радиусу углом установки.
    const blade = (u: number, v: number, side: number): Vec => {
      const r = .282+.69*v-.035*u*u;
      const sweep = phase + .67*v*v - .32*v;
      const angle = sweep + (u-.5)*(.245+.098*v);
      const z = (.5-u)*(.165+.055*v) + .05*sin(Math.PI*u) +
        .045*v*v + side*(.004+.012*sin(Math.PI*u));
      return [r*cos(angle),r*sin(angle),z];
    };
    for (const side of [-1,1]) mesh.patch(fanBlade, 12, 26, (u,v) => blade(u,v,side));
    for (const edge of [0,1]) mesh.patch(steel, 1, 26, (u,v) => blade(edge,v,2*u-1));
    mesh.patch(steel, 12, 1, (u,v) => blade(u,1,2*v-1));
  }
}

function bearing(mesh: Mesh) {
  // Профили колец из исходной иллюстрации ckp-bearing.webp.
  function ring(y: number, outer: number, inner: number, half: number, material: number, bevel = .018) {
    const top = y + half, bottom = y - half;
    const profile = [
      [inner+bevel,top], [outer-bevel,top], [outer,top-bevel],
      [outer,bottom+bevel], [outer-bevel,bottom], [inner+bevel,bottom],
      [inner,bottom+bevel], [inner,top-bevel], [inner+bevel,top],
    ];
    for (let i=0; i<profile.length-1; i++) {
      const [r,h] = profile[i], [r2,h2] = profile[i+1];
      mesh.patch(material, 112, 1, (u,v) => {
        const radius = r+(r2-r)*v;
        return [radius*cos(tau*u), h+(h2-h)*v, radius*sin(tau*u)];
      });
    }
  }
  ring(-.79,1,.44,.118,graphite,.034);
  ring(-.654,1,.44,.018,copper,.008);
  ring(-.577,1,.44,.057,steel);
  ring(-.509,.94,.84,.011,graphite,.004);
  ring(-.509,.565,.46,.011,graphite,.004);
  ring(-.291,.96,.485,.025,copper,.012);
  for (let i=0; i<14; i++) {
    const phase = tau*i/14;
    mesh.patch(ball, 28, 16, (u,v) => {
      const r = .146*sin(Math.PI*v);
      return [.716*cos(phase)+r*cos(tau*u), .004+.146*cos(Math.PI*v), .716*sin(phase)+r*sin(tau*u)];
    });
  }
  ring(.293,.94,.485,.023,graphite,.014);
  ring(.536,1,.44,.095,steel,.026);
  ring(.69,1,.44,.058,graphite);
  ring(.76,.988,.915,.012,steel,.007);
  ring(.76,.897,.536,.012,graphite,.006);
  ring(.76,.525,.45,.012,steel,.006);
  ring(.995,.78,.49,.031,copper,.015);
}

export function buildModel(isFan: boolean) {
  const mesh = new Mesh();
  if (isFan) fan(mesh);
  else bearing(mesh);
  return mesh;
}
