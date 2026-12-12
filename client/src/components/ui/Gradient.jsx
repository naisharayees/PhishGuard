import { ShaderGradientCanvas, ShaderGradient } from "@shadergradient/react";

export default function Gradient() {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  return (
    <ShaderGradientCanvas
      style={{ position: "absolute", inset: 0 }}
      pixelDensity={1}
      fov={45}
      pointerEvents="none"
    >
      <ShaderGradient
        control="props"
        type="waterPlane"
        animate={still ? "off" : "on"}
        uSpeed={0.08}
        uStrength={2.2}
        uDensity={1.3}
        color1="#0d2b4b"
        color2="#1d5468"
        color3="#10141f"
        lightType="3d"
        brightness={0.85}
        grain="off"
        cAzimuthAngle={180}
        cPolarAngle={80}
        cDistance={3.4}
        cameraZoom={1}
        positionX={0}
        positionY={0}
        positionZ={0}
        rotationX={45}
        rotationY={0}
        rotationZ={0}
      />
    </ShaderGradientCanvas>
  );
}
