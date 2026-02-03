import { CameraType, CameraView, useCameraPermissions } from "expo-camera";
import React, { useEffect, useRef, useState } from "react";
import { Alert, Vibration } from "react-native";

import * as S from "../../../components/tabs/CameraStyles";

export type PunchType = "in" | "out";

type PunchResponse =
  | {
      ok: true;
      action?: PunchType;
      punch_type?: PunchType;
      type?: PunchType;
      server_time?: string;
      punched_at?: string;
      created_at?: string;
      message?: string;
      employee_name?: string;
      face_match_percent?: number;
    }
  | {
      ok: false;
      error?: string;
      message?: string;
      face_match_percent?: number;
      retry_after_seconds?: number;
      wait_seconds?: number;
      last_punch_type?: PunchType;
      last_punched_at?: string;
      last_punch_at?: string;
    };

type CameraProps = {
  employeeCode: string;
  employeeName: string;
  supabaseFunctionUrl: string;
  supabaseAnonKey: string;
  internalSecret: string;
  onBack: () => void;
  onResult: (payload: {
    action: PunchType | null;
    resultTitle: string;
    resultSubtitle: string;
    matchPercent: number | null;
  }) => void;
};

function mapErrorToMessage(
  code?: string,
  payload?: Partial<Extract<PunchResponse, { ok: false }>>,
) {
  switch (code) {
    case "EMPLOYEE_NOT_FOUND":
      return "CÃ³digo invÃ¡lido";
    case "EMPLOYEE_INACTIVE":
      return "Colaborador inativo";
    case "FACE_NOT_MATCH":
      return "Rosto nÃ£o conferiu, tente novamente";
    case "FACE_MATCH_BELOW_THRESHOLD":
      return `SemelhanÃ§a insuficiente (${payload?.face_match_percent ?? 0}%). Tente novamente.`;
    case "UNAUTHORIZED":
      return "App nÃ£o autorizado (secret incorreto)";
    case "PUNCH_TOO_SOON": {
      const secs = payload?.wait_seconds ?? payload?.retry_after_seconds;
      if (typeof secs === "number" && secs > 0) {
        return `Aguarde ${secs}s para registrar novamente.`;
      }
      return "Aguarde um momento para registrar novamente.";
    }
    default:
      if (code?.startsWith("SERVER_MISCONFIG_")) {
        return "Erro interno (contate suporte)";
      }
      return "NÃ£o foi possÃ­vel registrar agora. Tente novamente.";
  }
}

function formatHoraPtBR(dateLike?: string) {
  const d = dateLike ? new Date(dateLike) : new Date();
  return d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
}

export default function CameraStep({
  employeeCode,
  employeeName,
  supabaseFunctionUrl,
  supabaseAnonKey,
  internalSecret,
  onBack,
  onResult,
}: CameraProps) {
  const [loadingPunch, setLoadingPunch] = useState(false);
  const [capturedUri, setCapturedUri] = useState<string | null>(null);

  const cameraRef = useRef<CameraView>(null);
  const [permission, requestPermission] = useCameraPermissions();

  useEffect(() => {
    if (!permission?.granted) {
      requestPermission();
    }
  }, [permission?.granted, requestPermission]);

  async function takeSelfieAndRegister() {
    try {
      if (!permission?.granted) {
        Alert.alert(
          "PermissÃ£o necessÃ¡ria",
          "Autorize o acesso Ã  cÃ¢mera para tirar a selfie.",
        );
        return;
      }

      if (!supabaseAnonKey) {
        Alert.alert(
          "ConfiguraÃ§Ã£o faltando",
          "Defina EXPO_PUBLIC_SUPABASE_ANON_KEY no seu .env.",
        );
        return;
      }

      if (!internalSecret) {
        Alert.alert(
          "ConfiguraÃ§Ã£o faltando",
          "Defina EXPO_PUBLIC_EDGE_SECRET no seu .env para autorizar o app.",
        );
        return;
      }

      const code = employeeCode.trim();
      if (!code) {
        Alert.alert("AtenÃ§Ã£o", "CÃ³digo vazio. Volte e digite novamente.");
        onBack();
        return;
      }

      if (loadingPunch) return;
      setLoadingPunch(true);

      const photo = await cameraRef.current?.takePictureAsync({
        base64: true,
        quality: 0.7,
        exif: false,
        skipProcessing: true,
      });

      const uri = photo?.uri as string | undefined;
      const base64 = photo?.base64 as string | undefined;

      if (!uri || !base64) {
        setLoadingPunch(false);
        setCapturedUri(null);
        Alert.alert(
          "Erro",
          "NÃ£o consegui capturar a imagem. Tente novamente.",
        );
        return;
      }

      setCapturedUri(uri);

      const res = await fetch(supabaseFunctionUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${supabaseAnonKey}`,
          "x-internal-secret": internalSecret,
        },
        body: JSON.stringify({
          employee_code: code,
          image_base64: base64,
        }),
      });

      const data = (await res.json()) as PunchResponse;

      setLoadingPunch(false);

      if (data.ok) {
        const raw: any = data;

        const action: PunchType | undefined =
          raw.punch_type ??
          raw.type ??
          raw.action ??
          raw.punch?.type ??
          raw.record?.punch_type ??
          raw.data?.punch_type;

        const faceMatchPercent =
          typeof raw.face_match_percent === "number"
            ? raw.face_match_percent
            : null;

        const hora = raw.server_time
          ? formatHoraPtBR(raw.server_time)
          : raw.punched_at
            ? formatHoraPtBR(raw.punched_at)
            : raw.created_at
              ? formatHoraPtBR(raw.created_at)
              : formatHoraPtBR();

        const tipoLabel =
          action === "out" ? "SaÃ­da" : action === "in" ? "Entrada" : "Ponto";

        const resultTitle =
          tipoLabel === "Entrada" ? "Entrada registrada" : "SaÃ­da registrada";
        const resultSubtitle = `${tipoLabel} â€¢ ${hora}`;

        Vibration.vibrate(80);

        onResult({
          action: action ?? null,
          resultTitle,
          resultSubtitle,
          matchPercent: faceMatchPercent,
        });
      } else {
        setCapturedUri(null);

        const raw: any = data;
        const friendly = mapErrorToMessage(raw.error, raw);
        Alert.alert("NÃ£o deu certo", friendly);
      }
    } catch (err) {
      setLoadingPunch(false);
      setCapturedUri(null);
      Alert.alert(
        "Erro",
        "Falha de conexÃ£o ou erro inesperado. Tente novamente.",
      );
    }
  }

  return (
    <S.Container>
      <S.EmployeeBox>
        <S.EmployeeCode>{employeeCode.trim()}</S.EmployeeCode>
        {!!employeeName && <S.EmployeeName>{employeeName}</S.EmployeeName>}
      </S.EmployeeBox>

      {!permission?.granted ? (
        <S.Card>
          <S.BodyText>Precisamos de permissÃ£o para usar a cÃ¢mera.</S.BodyText>
          <S.PrimaryBtn onPress={requestPermission}>
            <S.PrimaryBtnText>Autorizar cÃ¢mera</S.PrimaryBtnText>
          </S.PrimaryBtn>
          <S.GhostBtn
            onPress={() => {
              setCapturedUri(null);
              setLoadingPunch(false);
              onBack();
            }}
          >
            <S.GhostBtnText>Voltar</S.GhostBtnText>
          </S.GhostBtn>
        </S.Card>
      ) : (
        <>
          <S.CameraWrap>
            {capturedUri ? (
              <S.CapturedImage source={{ uri: capturedUri }} />
            ) : (
              <S.CameraPreview ref={cameraRef} facing={"front" as CameraType} />
            )}

            <S.FaceOverlay>
              <S.FaceOval />
              <S.FaceHint>Centralize seu rosto</S.FaceHint>
            </S.FaceOverlay>
          </S.CameraWrap>

          <S.PrimaryBtn
            onPress={takeSelfieAndRegister}
            disabled={loadingPunch}
            $disabled={loadingPunch}
          >
            {loadingPunch ? (
              <S.PrimaryBtnTextDisabled>
                Marcando ponto...
              </S.PrimaryBtnTextDisabled>
            ) : (
              <S.PrimaryBtnText>Registrar ponto</S.PrimaryBtnText>
            )}
          </S.PrimaryBtn>

          <S.GhostBtn
            onPress={() => {
              setCapturedUri(null);
              setLoadingPunch(false);
              onBack();
            }}
            disabled={loadingPunch}
          >
            <S.GhostBtnText>Voltar</S.GhostBtnText>
          </S.GhostBtn>
        </>
      )}
    </S.Container>
  );
}
