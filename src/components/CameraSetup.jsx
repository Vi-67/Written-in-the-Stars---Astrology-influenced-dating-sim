import { useEffect, useRef, useState } from 'react';
import { FaceLandmarker, FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';

// Componente inicial de deteção. Mostra o vídeo e os estados de preparação.
// Para a mecânica final, interpreta os landmarks e converte-os em ações do jogo.
export default function CameraSetup({ enabled = true }) {
  const videoRef = useRef(null);
  const handRef = useRef(null);
  const faceRef = useRef(null);
  const rafRef = useRef(null);
  const streamRef = useRef(null);
  const [status, setStatus] = useState('A aguardar autorização da câmara');
  const [handDetected, setHandDetected] = useState(false);
  const [faceDetected, setFaceDetected] = useState(false);

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;

    async function start() {
      try {
        setStatus('A pedir permissão à câmara…');
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        if (cancelled) { stream.getTracks().forEach(track => track.stop()); return; }
        streamRef.current = stream;
        videoRef.current.srcObject = stream;
        await videoRef.current.play();

        setStatus('A carregar deteção de mãos e rosto…');
        const vision = await FilesetResolver.forVisionTasks(
          'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm'
        );
        handRef.current = await HandLandmarker.createFromOptions(vision, {
          baseOptions: { modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task' },
          runningMode: 'VIDEO', numHands: 1
        });
        faceRef.current = await FaceLandmarker.createFromOptions(vision, {
          baseOptions: { modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task' },
          runningMode: 'VIDEO', numFaces: 1
        });

        setStatus('Câmara pronta');
        const detect = () => {
          if (cancelled || !videoRef.current || videoRef.current.readyState < 2) return;
          const now = performance.now();
          const hands = handRef.current?.detectForVideo(videoRef.current, now);
          const faces = faceRef.current?.detectForVideo(videoRef.current, now);
          setHandDetected(Boolean(hands?.landmarks?.length));
          setFaceDetected(Boolean(faces?.faceLandmarks?.length));
          rafRef.current = requestAnimationFrame(detect);
        };
        detect();
      } catch (error) {
        setStatus(error.name === 'NotAllowedError' ? 'Permissão da câmara negada' : 'Não foi possível iniciar a câmara');
      }
    }

    start();
    return () => {
      cancelled = true;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      streamRef.current?.getTracks().forEach(track => track.stop());
      handRef.current?.close();
      faceRef.current?.close();
    };
  }, [enabled]);

  if (!enabled) return <p className="muted">Modo de câmara desligado.</p>;

  return (
    <section className="camera-panel">
      <video ref={videoRef} className="camera-video" playsInline muted />
      <div className="camera-status">
        <strong>{status}</strong>
        <span>Mão: {handDetected ? 'detetada' : 'não detetada'}</span>
        <span>Rosto: {faceDetected ? 'detetado' : 'não detetado'}</span>
      </div>
    </section>
  );
}
