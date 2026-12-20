import { useFrame } from "@react-three/fiber";
import { useMemo } from "react";
import { clock, get } from "@/store";
import { tide } from "@/physics/flowField";
export default function Water() {
  const uniforms = useMemo(
    () => ({
      time: { value: 0 },
      phase: { value: 0 },
      u: { value: 1 },
      rain: { value: 0 },
      f: { value: 0 },
    }),
    [],
  );
  useFrame(() => {
    const s = get();
    uniforms.time.value = clock.t;
    uniforms.u.value = tide(s.hour);
    uniforms.rain.value = s.rain / 80;
    uniforms.f.value = clock.f;
    if (!s.paused) uniforms.phase.value += uniforms.u.value * 0.008;
  });
  return (
    <mesh rotation-x={-Math.PI / 2}>
      <planeGeometry args={[86, 48]} />
      <shaderMaterial
        uniforms={uniforms}
        vertexShader={`varying vec2 p; void main(){p=position.xy*vec2(1.,-1.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`}
        fragmentShader={`varying vec2 p;uniform float time,u,rain,f,phase;
 float hash(vec2 q){return fract(52.982*fract(dot(q,vec2(.06711056,.00583715))));}
 float noise(vec2 q){vec2 a=floor(q),b=fract(q);b=b*b*(3.-2.*b);return mix(mix(hash(a),hash(a+vec2(1,0)),b.x),mix(hash(a+vec2(0,1)),hash(a+1.),b.x),b.y);}
 void main(){float x=p.x;float m=p.y+9.-4.*sin(.103*x+.4)-1.6*cos(.22*x);float c=p.y-12.-4.*sin(.17*x+.6)-1.6*cos(.32*x);bool side=abs(c)<4.;float d=side?2.35+.64*f-abs(c):10.8+1.65*cos(x*.15)+f*3.3-abs(m);float a=side?phase:time*.54;vec2 q=vec2(x-a,p.y-.35*sin(.36*x)+.13*noise(p*.8));float rip=noise(q*vec2(1.6,9.))*.65+noise(q*vec2(4.,22.))*.35;float shine=pow(rip,5.)*(side?abs(u):1.)+rain*hash(q*80.)*.18;vec3 col=mix(vec3(.085,.193,.23),vec3(.29,.427,.429),.18+.42*noise(p*.19)+.73*exp(-abs(d)*.48));col+=shine*.34+noise(q*vec2(.35,3.))*.044;col+=.36*exp(-abs(d+noise(p*3.)*.5-.3)*4.)*rip;gl_FragColor=vec4(col,1.);}`}
      />
    </mesh>
  );
}
