import { useCameraDetection } from "../hooks/useCameraDetection.js";

export default function CameraSetup({
  enabled = true,
  onHandMove,
  onConfirm,
}) {
  const {
    videoRef,
    status,
    handDetected,
    faceDetected,
    mouthStatus,
  } = useCameraDetection({
    enabled,
    onHandMove,
    onConfirm,
  });

  if (!enabled) {
    return <p className="muted">Modo de câmara desligado.</p>;
  }

  return (
    <section className="camera-panel">
      <video
        ref={videoRef}
        className="camera-video"
        playsInline
        muted
      />

      <div className="camera-status">
        <strong>{status}</strong>

        <span>
          Mão: {handDetected ? "detetada" : "não detetada"}
        </span>

        <span>
          Rosto: {faceDetected ? "detetado" : "não detetado"}
        </span>

        <span>Boca: {mouthStatus}</span>

        <small>
          Aponta com o dedo e abre a boca para confirmar.
        </small>
      </div>
    </section>
  );
}