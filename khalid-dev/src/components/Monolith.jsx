import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { MathUtils, IcosahedronGeometry } from 'three';

function Crystal({ mobile }) {
  const group = useRef();
  const rim = useRef();
  const pulse = useRef(0);
  const mouse = useRef({ x: 0, y: 0 });
  const geo = useMemo(() => new IcosahedronGeometry(1, 0), []);

  useEffect(() => {
    if (mobile) return;
    const onMove = (e) => {
      mouse.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [mobile]);

  useFrame((state, dt) => {
    const g = group.current;
    const t = state.clock.elapsedTime;
    const max = 0.21;

    if (mobile) {
      g.rotation.y += dt * 0.3;
    } else {
      g.rotation.y = MathUtils.damp(g.rotation.y, mouse.current.x * max + Math.sin(t * 0.2) * 0.15, 3, dt);
      g.rotation.x = MathUtils.damp(g.rotation.x, mouse.current.y * max, 3, dt);
    }
    g.position.y = Math.sin((t * Math.PI * 2) / 8) * 0.1;

    pulse.current = Math.max(0, pulse.current - dt * 2.5);
    rim.current.intensity = 22 + pulse.current * 60;
  });

  return (
    <>
      <group ref={group} scale={mobile ? 0.85 : 1}>
        <mesh geometry={geo} scale={[0.8, 1.75, 0.8]} onPointerDown={() => (pulse.current = 1)}>
          <meshStandardMaterial
            color="#4a5060"
            emissive="#1c2029"
            emissiveIntensity={1}
            metalness={0.1}
            roughness={0.45}
            flatShading
          />
        </mesh>

        {/* Thin lime edge lines so the shape is always visible */}
        <lineSegments scale={[0.8, 1.75, 0.8]}>
          <edgesGeometry args={[geo]} />
          <lineBasicMaterial color="#C8FF3D" transparent opacity={0.4} />
        </lineSegments>
      </group>

      <hemisphereLight args={['#F2F0EA', '#12141A', 1.2]} />
      <directionalLight position={[3, 4, 5]} intensity={3} color="#F2F0EA" />
      <directionalLight position={[-4, 2, 3]} intensity={1.6} color="#9fb0d0" />
      <pointLight ref={rim} position={[-3, 1.5, -1.5]} color="#C8FF3D" intensity={22} distance={0} decay={2} />
    </>
  );
}

export default function Monolith({ mobile, reduced }) {
  const wrap = useRef(null);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    io.observe(wrap.current);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={wrap} className="monolith" aria-hidden="true">
      <Canvas
        frameloop={visible && !reduced ? 'always' : 'demand'}
        dpr={[1, mobile ? 1.5 : 2]}
        camera={{ position: [0, 0, 5.2], fov: 35 }}
        gl={{ antialias: !mobile, alpha: true, powerPreference: 'high-performance' }}
      >
        <Crystal mobile={mobile} />
      </Canvas>
    </div>
  );
}