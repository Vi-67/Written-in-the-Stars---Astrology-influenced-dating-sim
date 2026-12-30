import CameraSetup from "./CameraSetup";

export default function CameraWidget({ onHandMove, onConfirm }) {
  return (
    <aside className="vn-camera-widget">
      <CameraSetup onHandMove={onHandMove} onConfirm={onConfirm} />
    </aside>
  );
}
