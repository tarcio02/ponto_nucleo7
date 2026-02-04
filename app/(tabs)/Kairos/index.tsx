import { CameraType, CameraView, useCameraPermissions } from "expo-camera";
import { ScanFace, Trash2 } from "lucide-react-native";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { Alert } from "react-native";

import { supabase } from "@/lib/supabase";
import { setHasFace } from "../../../lib/faceStatus";
import * as S from "../../../components/tabs/CadastroStyles";
import * as C from "../../../components/tabs/CameraStyles";
import { SUPABASE_ANON_KEY } from "../../../env";
import { bootstrapSession } from "../../../lib/authSession";
import { getProfile, getUser } from "../../../lib/supabaseAuth";

const VALIDATE_FACE_URL =
  "https://tfbjdynvxrmcijutduxg.supabase.co/functions/v1/validate-image-kairos";
const EDGE_ENROLL_URL =
  process.env.EXPO_PUBLIC_KAIROS_ENROLL_URL ??
  "https://tfbjdynvxrmcijutduxg.supabase.co/functions/v1/kairos-enroll-worker";

export default function KairosScreen() {
  const [fullName, setFullName] = useState("");
  const [employeeCode, setEmployeeCode] = useState("");
  const [faceLastStatus, setFaceLastStatus] = useState<string | null>(null);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [capturedUri, setCapturedUri] = useState<string | null>(null);
  const [capturedBase64, setCapturedBase64] = useState<string | null>(null);
  const [capturedSize, setCapturedSize] = useState<{
    width: number;
    height: number;
  } | null>(null);
  const [loadingCapture, setLoadingCapture] = useState(false);
  const [loadingEnroll, setLoadingEnroll] = useState(false);
  const [validationStatus, setValidationStatus] = useState<
    | "idle"
    | "loading"
    | "no-face"
    | "off-center"
    | "far"
    | "close"
    | "ok"
    | "error"
  >("idle");
  const [validationMessage, setValidationMessage] = useState<string | null>(
    null,
  );

  const cameraRef = useRef<CameraView>(null);
  const [permission, requestPermission] = useCameraPermissions();

  useEffect(() => {
    void bootstrapSession();
  }, []);

  useEffect(() => {
    if (!permission?.granted) {
      requestPermission();
    }
  }, [permission?.granted, requestPermission]);

  useEffect(() => {
    const run = async () => {
      const { data: sessionData } = await supabase.auth.getSession();
      const session = sessionData?.session;
      if (!session) {
        const message = "Usuário não autenticado.";
        setProfileError(message);
        setLoadingProfile(false);
        Alert.alert("Erro", message);
        return;
      }

      try {
        setLoadingProfile(true);
        setProfileError(null);

        if (!SUPABASE_ANON_KEY) {
          throw new Error("Defina EXPO_PUBLIC_SUPABASE_ANON_KEY no seu .env.");
        }

        const user = await getUser(session.access_token);
        if (!user?.id) {
          throw new Error("Usuário não autenticado.");
        }

        const profile = await getProfile(user.id, session.access_token);
        if (!profile?.active) {
          throw new Error("Usuário inativo.");
        }

        setFullName(String(profile.full_name ?? ""));
        setEmployeeCode(String(profile.employee_code ?? ""));
        setFaceLastStatus(
          typeof profile.face_enrolled === "boolean"
            ? profile.face_enrolled
              ? "success"
              : "pending"
            : null,
        );
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Falha ao buscar perfil.";
        setProfileError(message);
        Alert.alert("Erro", message);
      } finally {
        setLoadingProfile(false);
      }
    };

    run();
  }, []);

  async function validateCapturedImage(
    base64: string,
    width?: number,
    height?: number,
  ) {
    try {
      const payloadBase64 = base64.startsWith("data:image")
        ? base64
        : `data:image/jpeg;base64,${base64}`;

      const res = await fetch(VALIDATE_FACE_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: SUPABASE_ANON_KEY,
        },
        body: JSON.stringify({
          image_base64: payloadBase64,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || data?.ok === false) {
        const detail =
          typeof data?.error === "string"
            ? data.error
            : typeof data?.details === "string"
              ? data.details
              : null;
        setValidationStatus("error");
        setValidationMessage(
          detail
            ? `Nao foi possivel validar a foto (${detail}).`
            : "Nao foi possivel validar a foto.",
        );
        return;
      }

      if (!data?.face_found) {
        setValidationStatus("no-face");
        setValidationMessage(
          "Rosto nao detectado. Melhore a iluminacao e tente novamente.",
        );
        return;
      }

      const face = data?.face ?? {};
      const boxWidth = Number(face.width);
      const boxHeight = Number(face.height);
      const topLeftX = Number(face.topLeftX);
      const topLeftY = Number(face.topLeftY);
      const quality = Number(face.quality);
      const imgWidth =
        typeof width === "number"
          ? width
          : typeof capturedSize?.width === "number"
            ? capturedSize.width
            : 0;
      const imgHeight =
        typeof height === "number"
          ? height
          : typeof capturedSize?.height === "number"
            ? capturedSize.height
            : 0;

      if (!imgWidth || !imgHeight || !boxWidth || !boxHeight) {
        setValidationStatus("error");
        setValidationMessage("Nao foi possivel validar a foto.");
        return;
      }

      if (Number.isFinite(quality) && quality > 0 && quality < 0.5) {
        setValidationStatus("error");
        setValidationMessage(
          "Qualidade baixa. Melhore a iluminacao e evite movimento.",
        );
        return;
      }

      const centerX = (topLeftX + boxWidth / 2) / imgWidth;
      const centerY = (topLeftY + boxHeight / 2) / imgHeight;
      const widthRatio = boxWidth / imgWidth;
      const heightRatio = boxHeight / imgHeight;

      if (widthRatio < 0.18 || heightRatio < 0.22) {
        setValidationStatus("far");
        setValidationMessage("Aproxime o rosto da camera.");
        return;
      }
      if (widthRatio > 0.6 || heightRatio > 0.7) {
        setValidationStatus("close");
        setValidationMessage("Afaste um pouco o rosto.");
        return;
      }
      if (
        centerX < 0.32 ||
        centerX > 0.68 ||
        centerY < 0.25 ||
        centerY > 0.72
      ) {
        setValidationStatus("off-center");
        setValidationMessage("Centralize o rosto no oval.");
        return;
      }

      setValidationStatus("ok");
      setValidationMessage("Foto ok para cadastrar.");
    } catch {
      setValidationStatus("error");
      setValidationMessage("Nao foi possivel validar a foto.");
    }
  }

  async function handleCapture() {
    try {
      if (!permission?.granted) {
        Alert.alert("Permissao necessaria", "Autorize o acesso a camera.");
        return;
      }

      if (loadingCapture) return;
      setLoadingCapture(true);

      const photo = await cameraRef.current?.takePictureAsync({
        base64: true,
        quality: 0.7,
        exif: false,
        skipProcessing: true,
      });

      const uri = photo?.uri as string | undefined;
      const base64 = photo?.base64 as string | undefined;
      if (!uri) {
        setLoadingCapture(false);
        setCapturedUri(null);
        setCapturedBase64(null);
        setCapturedSize(null);
        Alert.alert("Erro", "Nao consegui capturar a imagem.");
        return;
      }

      setCapturedUri(uri);
      setCapturedBase64(base64 ?? null);
      setCapturedSize(
        typeof photo?.width === "number" && typeof photo?.height === "number"
          ? { width: photo.width, height: photo.height }
          : null,
      );
      setValidationStatus("loading");
      setValidationMessage("Validando foto...");
      if (base64) {
        void validateCapturedImage(base64, photo?.width, photo?.height);
      } else {
        setValidationStatus("error");
        setValidationMessage("Nao foi possivel validar a foto.");
      }
      setLoadingCapture(false);
    } catch (err) {
      setLoadingCapture(false);
      Alert.alert("Erro", "Falha ao capturar a imagem.");
    }
  }

  async function handleSubmit() {
    if (loadingProfile) {
      Alert.alert("Atenção", "Aguarde carregar seu perfil para continuar.");
      return;
    }
    if (profileError) {
      Alert.alert("Atenção", "Não foi possível carregar seu perfil.");
      return;
    }
    if (!fullName.trim() || !employeeCode.trim()) {
      Alert.alert("Atenção", "Não foi possível carregar seu perfil.");
      return;
    }
    if (!capturedBase64) {
      Alert.alert("Atencao", "Capture uma foto para continuar.");
      return;
    }
    if (validationStatus !== "ok") {
      Alert.alert("Atencao", "Valide a foto antes de enviar.");
      return;
    }

    if (loadingEnroll) return;
    setLoadingEnroll(true);

    try {
      if (!EDGE_ENROLL_URL) {
        Alert.alert(
          "Configuracao faltando",
          "Defina EXPO_PUBLIC_KAIROS_ENROLL_URL no seu .env.",
        );
        return;
      }
      if (!SUPABASE_ANON_KEY) {
        Alert.alert(
          "Configuracao faltando",
          "Defina EXPO_PUBLIC_SUPABASE_ANON_KEY no seu .env.",
        );
        return;
      }

      // ✅ sempre pega a sessão atual do SDK (não use token “guardado”)
      let { data: sessionData, error: sessionErr } =
        await supabase.auth.getSession();

      // Se ainda não tiver sessão (ou deu erro), tenta refresh 1x
      if (sessionErr || !sessionData?.session?.access_token) {
        const refreshRes = await supabase.auth.refreshSession();
        sessionData = refreshRes.data ?? sessionData;
      }

      const accessToken = sessionData?.session?.access_token?.trim();
      if (!accessToken) {
        Alert.alert("Erro", "Sessão expirada. Faça login novamente.");
        return;
      }

      const payloadBase64 = capturedBase64.startsWith("data:image")
        ? capturedBase64.trim()
        : `data:image/jpeg;base64,${capturedBase64.trim()}`;

      const res = await fetch(EDGE_ENROLL_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          image_base64: payloadBase64,
          // opcional:
          // gallery_name: "foto_da_galera",
        }),
      });

      // ✅ lê como texto primeiro (evita crash em resposta não-JSON)
      const rawText = await res.text();
      let data: any = {};
      try {
        data = rawText ? JSON.parse(rawText) : {};
      } catch {
        data = {};
      }

      if (!res.ok || data?.ok === false) {
        // ✅ mensagem mais diagnóstica (401 geralmente é JWT/header)
        const detail =
          data?.details ??
          data?.reason ??
          data?.error ??
          data?.face_status ??
          (typeof data?.message === "string" ? data.message : null);

        const hint =
          res.status === 401
            ? " (401: verifique se Authorization Bearer está chegando e se a function exige JWT)"
            : "";

        throw new Error(
          detail
            ? `Falha ao enviar foto (${detail}).${hint}`
            : `Falha ao enviar foto (HTTP ${res.status}).${hint}`,
        );
      }

      Alert.alert("Kairos", "Cadastro enviado.");
      setCapturedUri(null);
      setCapturedBase64(null);
      setCapturedSize(null);
      setValidationStatus("idle");
      setValidationMessage(null);
      setHasFace(true);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Falha ao enviar foto.";
      Alert.alert("Erro", message);
    } finally {
      setLoadingEnroll(false);
    }
  }

  const faceFeedback = useMemo(() => {
    if (!permission?.granted) {
      return { status: "idle" as const, text: "Autorize a camera" };
    }
    if (validationStatus === "loading") {
      return { status: "detecting" as const, text: "Analisando..." };
    }
    if (validationStatus === "ok") {
      return { status: "ok" as const, text: "Foto validada" };
    }
    if (validationStatus === "no-face") {
      return { status: "no-face" as const, text: "Rosto nao detectado" };
    }
    if (validationStatus === "off-center") {
      return { status: "off-center" as const, text: "Centralize o rosto" };
    }
    if (validationStatus === "far") {
      return { status: "far" as const, text: "Aproxime o rosto" };
    }
    if (validationStatus === "close") {
      return { status: "close" as const, text: "Afaste o rosto" };
    }
    if (validationStatus === "error") {
      return { status: "no-face" as const, text: "Falha ao validar" };
    }
    return { status: "idle" as const, text: "Tire a foto para validar" };
  }, [permission?.granted, validationStatus]);

  const validationColor = useMemo(() => {
    if (validationStatus === "ok") return "#22c55e";
    if (validationStatus === "loading") return "#f59e0b";
    if (validationStatus === "no-face" || validationStatus === "error") {
      return "#ef4444";
    }
    if (
      validationStatus === "off-center" ||
      validationStatus === "far" ||
      validationStatus === "close"
    ) {
      return "#f97316";
    }
    return "#9ca3af";
  }, [validationStatus]);

  const faceStatus = useMemo(() => {
    if (!faceLastStatus) return null;
    if (faceLastStatus === "success") {
      return { label: "Cadastrado", status: "success" as const };
    }
    return { label: "Pendente", status: "pending" as const };
  }, [faceLastStatus]);

  function handleClearCapture() {
    setCapturedUri(null);
    setCapturedBase64(null);
    setCapturedSize(null);
    setValidationStatus("idle");
    setValidationMessage(null);
  }

  return (
    <S.Container>
      <S.Header>
        <S.TitleRow>
          <S.TitleIconWrap>
            <ScanFace size={16} color="#ff6600" />
          </S.TitleIconWrap>
          <S.Title>Cadastro de face</S.Title>
        </S.TitleRow>
        <S.Subtitle>Cadastre seu rosto.</S.Subtitle>
      </S.Header>

      <S.Card>
        <S.Label>Nome completo</S.Label>
        <S.Subtitle>
          {loadingProfile ? "Carregando..." : fullName || "Não informado"}
        </S.Subtitle>

        <S.Label>Codigo do colaborador</S.Label>
        <S.Subtitle>
          {loadingProfile ? "Carregando..." : employeeCode || "Não informado"}
        </S.Subtitle>

        {!!faceStatus && (
          <S.StatusStack>
            <S.Label>Status do cadastro facial</S.Label>
            <S.StatusBadge $status={faceStatus.status}>
              <S.StatusBadgeText>{faceStatus.label}</S.StatusBadgeText>
            </S.StatusBadge>
          </S.StatusStack>
        )}

        {!!profileError && (
          <>
            <S.Label>Erro ao carregar perfil</S.Label>
            <S.Subtitle>{profileError}</S.Subtitle>
          </>
        )}
      </S.Card>

      <S.Card>
        <S.CardHeader>
          <S.Label>Foto do usuario</S.Label>
          <S.DangerGhostBtn
            onPress={handleClearCapture}
            disabled={!capturedUri}
            $disabled={!capturedUri}
          >
            <Trash2 size={12} color="#fecaca" />
            <S.DangerGhostText>Apagar foto</S.DangerGhostText>
          </S.DangerGhostBtn>
        </S.CardHeader>
        <C.CameraWrap>
          {capturedUri ? (
            <C.CapturedImage
              source={{ uri: capturedUri }}
              style={{ transform: [{ scaleX: -1 }] }}
            />
          ) : (
            <C.CameraPreview
              ref={cameraRef}
              facing={"front" as CameraType}
              animateShutter={false}
              mirror={false}
            />
          )}
          <C.FaceOverlay>
            <C.FaceOval $status={faceFeedback.status} />
            <C.FaceHint $status={faceFeedback.status}>
              {faceFeedback.text}
            </C.FaceHint>
          </C.FaceOverlay>
        </C.CameraWrap>

        {!!validationMessage && (
          <S.Subtitle style={{ color: validationColor }}>
            {validationMessage}
          </S.Subtitle>
        )}

        {!permission?.granted ? (
          <C.PrimaryBtn onPress={requestPermission}>
            <C.PrimaryBtnText>Autorizar camera</C.PrimaryBtnText>
          </C.PrimaryBtn>
        ) : (
          <C.PrimaryBtn
            onPress={handleCapture}
            disabled={loadingCapture || loadingEnroll}
            $disabled={loadingCapture || loadingEnroll}
          >
            <C.PrimaryBtnText>
              {loadingCapture ? "Capturando..." : "Tirar foto"}
            </C.PrimaryBtnText>
          </C.PrimaryBtn>
        )}
      </S.Card>

      <S.PrimaryBtn
        onPress={handleSubmit}
        style={{ backgroundColor: "#ff6600" }}
        disabled={loadingEnroll || validationStatus !== "ok"}
      >
        <S.PrimaryBtnText style={{ color: "#ffffff" }}>
          {loadingEnroll ? "Enviando..." : "Cadastrar rosto no Kairos"}
        </S.PrimaryBtnText>
      </S.PrimaryBtn>
    </S.Container>
  );
}
