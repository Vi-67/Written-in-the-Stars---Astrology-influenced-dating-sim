import { useEffect, useRef, useState } from "react";
import {
  FaceLandmarker,
  FilesetResolver,
  HandLandmarker,
} from "@mediapipe/tasks-vision";

export default function CameraSetup({ enabled = true, onHandMove, onConfirm }) {
  const videoRef = useRef(null);
  const handRef = useRef(null);
  const faceRef = useRef(null);
  const rafRef = useRef(null);
  const streamRef = useRef(null);

  const callbacksRef = useRef({ onHandMove, onConfirm });

  const lastConfirmRef = useRef(0);
  const mouthWasOpenRef = useRef(false);

  // Valores utilizados para a deteção alternativa de um aceno afirmativo.
  const nodBaselineRef = useRef(null);
  const nodStartedRef = useRef(false);
  const nodCooldownRef = useRef(0);

  const [status, setStatus] = useState("A aguardar autorização da câmara");
  const [handDetected, setHandDetected] = useState(false);
  const [faceDetected, setFaceDetected] = useState(false);
  const [mouthStatus, setMouthStatus] = useState("A aguardar");

  useEffect(() => {
    callbacksRef.current = { onHandMove, onConfirm };
  }, [onHandMove, onConfirm]);

  useEffect(() => {
    if (!enabled) return;

    let cancelled = false;
    let lastHandVisible = false;
    let lastFaceVisible = false;
    let lastMouthVisible = false;

    async function start() {
      try {
        setStatus("A pedir permissão à câmara…");

        if (!navigator.mediaDevices?.getUserMedia) {
          throw new Error("Câmara não suportada neste navegador");
        }

        const stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: false,
        });

        if (cancelled) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }

        streamRef.current = stream;
        videoRef.current.srcObject = stream;

        await videoRef.current.play();

        setStatus("A carregar deteção de mãos e rosto…");

        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm",
        );

        if (cancelled) return;

        handRef.current = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath:
              "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task",
          },
          runningMode: "VIDEO",
          numHands: 1,
        });

        faceRef.current = await FaceLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath:
              "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task",
          },
          runningMode: "VIDEO",
          numFaces: 1,
          outputFaceBlendshapes: true,
        });

        if (cancelled) return;

        setStatus("Câmara pronta");

        function detect() {
          if (cancelled) return;

          const video = videoRef.current;

          if (!video || video.readyState < 2) {
            rafRef.current = requestAnimationFrame(detect);
            return;
          }

          const now = performance.now();

          // --------------------------------
          // 1. DETEÇÃO DA MÃO
          // --------------------------------

          const hands = handRef.current.detectForVideo(video, now);
          const hand = hands.landmarks?.[0];

          const handVisible = Boolean(hand);

          if (handVisible !== lastHandVisible) {
            lastHandVisible = handVisible;
            setHandDetected(handVisible);
          }

          if (hand) {
            // Ponta do dedo indicador.
            const indexFinger = hand[8];

            // Espelhamos o eixo horizontal para corresponder
            // à imagem habitual de uma webcam em modo selfie.
            callbacksRef.current.onHandMove?.({
              x: 1 - indexFinger.x,
              y: indexFinger.y,
            });
          } else {
            callbacksRef.current.onHandMove?.(null);
          }

          // --------------------------------
          // 2. DETEÇÃO DO ROSTO
          // --------------------------------

          const faces = faceRef.current.detectForVideo(video, now);
          const face = faces.faceLandmarks?.[0];

          const faceVisible = Boolean(face);

          if (faceVisible !== lastFaceVisible) {
            lastFaceVisible = faceVisible;
            setFaceDetected(faceVisible);
          }

          if (face) {
            const categories = faces.faceBlendshapes?.[0]?.categories;

            const jawOpen = categories?.find(
              (item) => item.categoryName === "jawOpen",
            )?.score;

            // --------------------------------
            // 3. CONFIRMAÇÃO COM A BOCA
            // --------------------------------

            if (typeof jawOpen === "number") {
              const mouthOpen = jawOpen > 0.45;

              if (mouthOpen !== lastMouthVisible) {
                lastMouthVisible = mouthOpen;
                setMouthStatus(mouthOpen ? "Boca aberta" : "Boca fechada");
              }

              if (
                mouthOpen &&
                !mouthWasOpenRef.current &&
                now - lastConfirmRef.current > 1200
              ) {
                callbacksRef.current.onConfirm?.("mouth");
                lastConfirmRef.current = now;
              }

              mouthWasOpenRef.current = mouthOpen;
            } else {
              // --------------------------------
              // 4. ALTERNATIVA: ACENO AFIRMATIVO
              // --------------------------------

              const nose = face[1];
              const eyeCenterY = (face[33].y + face[263].y) / 2;

              const relativeNoseY = nose.y - eyeCenterY;

              if (nodBaselineRef.current === null) {
                nodBaselineRef.current = relativeNoseY;
              }

              const difference = relativeNoseY - nodBaselineRef.current;

              if (difference > 0.035) {
                nodStartedRef.current = true;
              }

              if (
                nodStartedRef.current &&
                difference < 0.012 &&
                now - nodCooldownRef.current > 1500
              ) {
                callbacksRef.current.onConfirm?.("nod");

                nodStartedRef.current = false;
                nodCooldownRef.current = now;
              }

              // Ajuste gradual da posição neutra da cabeça.
              if (!nodStartedRef.current) {
                nodBaselineRef.current =
                  nodBaselineRef.current * 0.98 + relativeNoseY * 0.02;
              }

              setMouthStatus("Confirmação por movimento da cabeça");
            }
          } else {
            mouthWasOpenRef.current = false;
            lastMouthVisible = false;
            nodBaselineRef.current = null;
            nodStartedRef.current = false;
          }

          rafRef.current = requestAnimationFrame(detect);
        }

        detect();
      } catch (error) {
        console.error("Erro na câmara:", error);

        setStatus(
          error.name === "NotAllowedError"
            ? "Permissão da câmara negada"
            : "Não foi possível iniciar a câmara",
        );
      }
    }

    start();

    return () => {
      cancelled = true;

      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }

      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;

      handRef.current?.close();
      faceRef.current?.close();

      handRef.current = null;
      faceRef.current = null;
    };
  }, [enabled]);

  if (!enabled) {
    return <p className="muted">Modo de câmara desligado.</p>;
  }

  return (
    <section className="camera-panel">
      <video ref={videoRef} className="camera-video" playsInline muted />

      <div className="camera-status">
        <strong>{status}</strong>

        <span>Mão: {handDetected ? "detetada" : "não detetada"}</span>

        <span>Rosto: {faceDetected ? "detetado" : "não detetado"}</span>

        <span>Boca: {mouthStatus}</span>

        <small>Aponta com o dedo e abre a boca para confirmar.</small>
      </div>
    </section>
  );
}
