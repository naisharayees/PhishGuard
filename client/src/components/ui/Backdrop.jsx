import { lazy, Suspense } from "react";

const Gradient = lazy(() => import("./Gradient"));
const webgl = !!document.createElement("canvas").getContext("webgl2");

// The CSS colour on .shader is what shows while loading or without WebGL.
export default function Backdrop() {
  return (
    <div className="shader" aria-hidden="true">
      {webgl && (
        <Suspense fallback={null}>
          <Gradient />
        </Suspense>
      )}
    </div>
  );
}
