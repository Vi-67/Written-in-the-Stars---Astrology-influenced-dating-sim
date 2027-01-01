import { useEffect, useRef, useState } from "react";
import {
  FaceLandmarker,
  FilesetResolver,
  HandLandmarker,
} from "@mediapipe/tasks-vision";

const HAND_MODEL =
  "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task";

const FACE_MODEL =
  "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task";

export function useCameraDetection({ enabled = true, onHandMove, onConfirm }) {
  const videoRef = useRef(null);
  const handRef = useRef(null);
  const faceRef = useRef(null);
  const rafRef = useRef(null);
  const streamRef = useRef(null);
  const callbacksRef = useRef({ onHandMove, onConfirm });

  const lastConfirmRef = useRef(0);
  const mouthWasOpenRef = useRef(false);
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
    if (!enabled) {
      setStatus("Modo de câmara desligado");
      setHandDetected(false);
      setFaceDetected(false);
      setMouthStatus("A aguardar");
      return;
    }

    let cancelled = false;
    let lastHandDetection = 0;
    let lastFaceDetection = 0;
    let lastVideoTime = -1;
    let lastHandVisible = false;
    let lastFaceVisible = false;
    let lastMouthVisible = false;
    let lastDisplayedMouthStatus = "";

    async function createHandModel(vision, delegate) {
      return HandLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: HAND_MODEL,
          delegate,
        },
        runningMode: "VIDEO",
        numHands: 1,
      });
    }

    async function createFaceModel(vision, delegate) {
      return FaceLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: FACE_MODEL,
          delegate,
        },
        runningMode: "VIDEO",
        numFaces: 1,
        outputFaceBlendshapes: true,
      });
    }

    async function createModelWithFallback(createModel, vision, name) {
      try {
        const model = await createModel(vision, "GPU");
        console.info(`${name}: GPU`);
        return model;
      } catch (gpuError) {
        console.warn(`${name}: GPU indisponível. A tentar CPU.`, gpuError);

        const model = await createModel(vision, "CPU");
        console.info(`${name}: CPU`);
        return model;
      }
    }

    async function start() {
      let stream = null;
      let handLandmarker = null;
      let faceLandmarker = null;

      try {
        setStatus("A pedir permissão à câmara…");

        if (!navigator.mediaDevices?.getUserMedia) {
          throw new Error("Câmara não suportada neste navegador");
        }

        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            width: { ideal: 640 },
            height: { ideal: 480 },
            frameRate: { ideal: 24, max: 30 },
          },
          audio: false,
        });

        if (cancelled) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }

        streamRef.current = stream;

        if (!videoRef.current) {
          throw new Error("Elemento de vídeo não encontrado");
        }

        videoRef.current.srcObject = stream;
        await videoRef.current.play();

        if (cancelled) return;

        setStatus("A carregar deteção de mãos e rosto…");

        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm",
        );

        if (cancelled) return;

        // Inicializar os dois modelos em simultâneo.
        const results = await Promise.allSettled([
          createModelWithFallback(createHandModel, vision, "Deteção de mãos"),
          createModelWithFallback(createFaceModel, vision, "Deteção do rosto"),
        ]);

        handLandmarker =
          results[0].status === "fulfilled" ? results[0].value : null;

        faceLandmarker =
          results[1].status === "fulfilled" ? results[1].value : null;

        // Se um dos modelos falhar, libertar o outro.
        if (results.some((result) => result.status === "rejected")) {
          handLandmarker?.close();
          faceLandmarker?.close();

          const failedModel = results.find(
            (result) => result.status === "rejected",
          );

          throw failedModel.reason;
        }

        if (cancelled) {
          handLandmarker.close();
          faceLandmarker.close();
          return;
        }

        handRef.current = handLandmarker;
        faceRef.current = faceLandmarker;

        setStatus("Câmara pronta");

        function updateMouthStatus(value) {
          if (value !== lastDisplayedMouthStatus) {
            lastDisplayedMouthStatus = value;
            setMouthStatus(value);
          }
        }

        function detect() {
          if (cancelled) return;

          const video = videoRef.current;

          if (
            !video ||
            video.readyState < 2 ||
            !handRef.current ||
            !faceRef.current
          ) {
            rafRef.current = requestAnimationFrame(detect);
            return;
          }

          const now = performance.now();

          // Não analisar o mesmo frame duas vezes.
          if (video.currentTime === lastVideoTime) {
            rafRef.current = requestAnimationFrame(detect);
            return;
          }

          lastVideoTime = video.currentTime;

          // MÃO: máximo de 20 deteções por segundo.
          if (now - lastHandDetection >= 50) {
            lastHandDetection = now;

            const hands = handRef.current.detectForVideo(video, now);
            const hand = hands.landmarks?.[0];
            const visible = Boolean(hand);

            if (visible !== lastHandVisible) {
              lastHandVisible = visible;
              setHandDetected(visible);
            }

            callbacksRef.current.onHandMove?.(
              hand
                ? {
                    x: 1 - hand[8].x,
                    y: hand[8].y,
                  }
                : null,
            );
          }

          // ROSTO: máximo de 10 deteções por segundo.
          if (now - lastFaceDetection >= 100) {
            lastFaceDetection = now;

            const faces = faceRef.current.detectForVideo(video, now);
            const face = faces.faceLandmarks?.[0];
            const visible = Boolean(face);

            if (visible !== lastFaceVisible) {
              lastFaceVisible = visible;
              setFaceDetected(visible);
            }

            if (face) {
              const categories = faces.faceBlendshapes?.[0]?.categories;
              const jawOpen = categories?.find(
                (item) => item.categoryName === "jawOpen",
              )?.score;

              if (typeof jawOpen === "number") {
                const mouthOpen = jawOpen > 0.45;

                if (mouthOpen !== lastMouthVisible) {
                  lastMouthVisible = mouthOpen;
                  updateMouthStatus(mouthOpen ? "Boca aberta" : "Boca fechada");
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
                // Alternativa: confirmação através de um aceno afirmativo.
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

                if (!nodStartedRef.current) {
                  nodBaselineRef.current =
                    nodBaselineRef.current * 0.98 + relativeNoseY * 0.02;
                }

                updateMouthStatus("Confirmação por movimento da cabeça");
              }
            } else {
              mouthWasOpenRef.current = false;
              lastMouthVisible = false;
              nodBaselineRef.current = null;
              nodStartedRef.current = false;
            }
          }

          rafRef.current = requestAnimationFrame(detect);
        }

        detect();
      } catch (error) {
        console.error("Erro na câmara:", error);

        if (cancelled) return;

        stream?.getTracks().forEach((track) => track.stop());

        if (streamRef.current === stream) {
          streamRef.current = null;
        }

        handLandmarker?.close();
        faceLandmarker?.close();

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
        rafRef.current = null;
      }

      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;

      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }

      handRef.current?.close();
      faceRef.current?.close();

      handRef.current = null;
      faceRef.current = null;
    };
  }, [enabled]);

  return {
    videoRef,
    status,
    handDetected,
    faceDetected,
    mouthStatus,
  };
}
