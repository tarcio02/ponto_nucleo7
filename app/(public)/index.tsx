import { Clock } from "lucide-react-native";
import React, { useMemo, useState } from "react";
import {
  Alert,
  ImageSourcePropType,
  Keyboard,
  Platform,
  TouchableWithoutFeedback,
} from "react-native";

import * as S from "../../components/tabs/TabsStyles";
import CameraStep, { type PunchType } from "../(tabs)/Camera";
import { ResultView } from "../(tabs)/Result";

const LOGO: ImageSourcePropType = require("../../assets/images/logo.png");

// ✅ Use seu endpoint real (ou coloque no .env como EXPO_PUBLIC_SUPABASE_FUNCTION_URL)
const SUPABASE_FUNCTION_URL =
  process.env.EXPO_PUBLIC_SUPABASE_FUNCTION_URL ??
  "https://tfbjdynvxrmcijutduxg.supabase.co/functions/v1/register-punch";

// ✅ Seu segredo no .env (EXPO_PUBLIC_EDGE_SECRET=...)
const INTERNAL_SECRET = process.env.EXPO_PUBLIC_EDGE_SECRET ?? "";

// ✅ Anon key no .env (EXPO_PUBLIC_SUPABASE_ANON_KEY=...)
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? "";

type Step = "code" | "camera" | "result";

function getPeriodoDoDia(): "dia" | "tarde" | "noite" {
  const horaAtual = new Date().getHours();
  if (horaAtual >= 5 && horaAtual < 12) return "dia";
  if (horaAtual >= 12 && horaAtual < 18) return "tarde";
  return "noite";
}

export default function HomeScreen() {
  const [step, setStep] = useState<Step>("code");
  const [employeeCode, setEmployeeCode] = useState("");
  const [employeeName, setEmployeeName] = useState<string>("");

  const [loadingContinue, setLoadingContinue] = useState(false);

  const [resultTitle, setResultTitle] = useState<string>("");
  const [resultSubtitle, setResultSubtitle] = useState<string>("");

  const [matchPercent, setMatchPercent] = useState<number | null>(null);

  // ✅ para saudação e ícone do resultado
  const [lastPunchType, setLastPunchType] = useState<PunchType | null>(null);
  const [lastWasSuccess, setLastWasSuccess] = useState<boolean>(true);

  const saudacao = useMemo(() => {
    const periodo = getPeriodoDoDia();
    const bomOuBoa = periodo === "dia" ? "Bom" : "Boa";
    return `${bomOuBoa} ${periodo}, seja bem-vindo(a)`;
  }, []);

  function resetToStart() {
    setEmployeeCode("");
    setEmployeeName("");
    setLoadingContinue(false);

    setResultTitle("");
    setResultSubtitle("");
    setMatchPercent(null);

    setLastPunchType(null);
    setLastWasSuccess(true);

    setStep("code");
  }

  async function handleContinue() {
    const code = employeeCode.trim();

    if (!code) {
      Alert.alert("Atenção", "Digite seu código de colaborador.");
      return;
    }

    if (!SUPABASE_ANON_KEY) {
      Alert.alert(
        "Configuração faltando",
        "Defina EXPO_PUBLIC_SUPABASE_ANON_KEY no seu .env.",
      );
      return;
    }

    if (!INTERNAL_SECRET) {
      Alert.alert(
        "Configuração faltando",
        "Defina EXPO_PUBLIC_EDGE_SECRET no seu .env para autorizar o app.",
      );
      return;
    }

    if (loadingContinue) return;
    setLoadingContinue(true);

    try {
      const res = await fetch(
        "https://tfbjdynvxrmcijutduxg.supabase.co/functions/v1/validate-employee-code",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
            "x-internal-secret": INTERNAL_SECRET,
          },
          body: JSON.stringify({ employee_code: code }),
        },
      );

      const data = await res.json();

      if (!data.ok) {
        const errorCode = String(data.error ?? "");
        switch (errorCode) {
          case "EMPLOYEE_CODE_REQUIRED":
            Alert.alert("Atenção", "Digite seu código de colaborador.");
            return;
          case "EMPLOYEE_NOT_FOUND":
            Alert.alert("Código inválido", "Colaborador não encontrado.");
            return;
          case "EMPLOYEE_INACTIVE":
            Alert.alert("Acesso bloqueado", "Colaborador inativo.");
            return;
          case "FACE_NOT_ENROLLED": {
            const status = String(data.face_status ?? "");
            const statusText =
              status === "pending"
                ? "Seu cadastro facial está pendente. Procure o RH."
                : status === "none"
                ? "Seu cadastro facial ainda não foi iniciado. Procure o RH."
                : "Seu cadastro facial não foi encontrado. Procure o RH.";
            Alert.alert("Cadastro facial", statusText);
            return;
          }
          case "UNAUTHORIZED":
            Alert.alert(
              "Acesso negado",
              "Não foi possível autorizar o app. Verifique a configuração.",
            );
            return;
          case "METHOD_NOT_ALLOWED":
            Alert.alert("Erro", "Método não permitido para esta requisição.");
            return;
          case "DB_READ_FAILED":
            Alert.alert("Erro", "Falha ao ler dados. Tente novamente.");
            return;
          case "UNEXPECTED":
          default:
            if (!res.ok && !errorCode) {
              Alert.alert(
                "Erro",
                "Não foi possível validar o código. Tente novamente.",
              );
              return;
            }
            Alert.alert("Erro", "Não foi possível validar o código.");
            return;
        }
      }

      setEmployeeName(String(data.full_name ?? ""));
      setStep("camera");
    } catch (err) {
      Alert.alert("Erro de conexão", "Verifique sua internet e tente novamente.");
    } finally {
      setLoadingContinue(false);
    }
  }

  // ---------- UI ----------
  if (step === "camera") {
    return (
      <CameraStep
        employeeCode={employeeCode}
        employeeName={employeeName}
        supabaseFunctionUrl={SUPABASE_FUNCTION_URL}
        supabaseAnonKey={SUPABASE_ANON_KEY}
        internalSecret={INTERNAL_SECRET}
        onBack={() => setStep("code")}
        onResult={({ action, resultTitle, resultSubtitle, matchPercent }) => {
          setMatchPercent(matchPercent);
          setLastPunchType(action);
          setLastWasSuccess(true);
          setResultTitle(resultTitle);
          setResultSubtitle(resultSubtitle);
          setStep("result");
        }}
      />
    );
  }

  if (step === "result") {
    return (
      <ResultView
        isOk={lastWasSuccess}
        action={lastPunchType ?? undefined}
        title={resultTitle}
        message={resultSubtitle}
        matchPercent={matchPercent}
        employeeName={employeeName}
        onFinish={resetToStart}
      />
    );
  }

  // step === "code"
  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
      <S.CodeContainer
        behavior={Platform.select({ ios: "padding", android: undefined })}
      >
        <S.Logo source={LOGO} resizeMode="contain" />

        <S.Title>{saudacao}</S.Title>
        <S.Subtitle>Insira abaixo seu código de colaborador</S.Subtitle>

        <S.Card>
          <S.Input
            placeholder="código do colaborador"
            placeholderTextColor="#777"
            value={employeeCode}
            onChangeText={setEmployeeCode}
            keyboardType="number-pad"
            autoCapitalize="none"
            autoCorrect={false}
            maxLength={12}
          />

          <S.PrimaryBtn
            onPress={handleContinue}
            disabled={loadingContinue}
            $disabled={loadingContinue}
            style={{ backgroundColor: "#ff6600" }}
          >
            {loadingContinue ? (
              <S.PrimaryBtnTextDisabled>Carregando...</S.PrimaryBtnTextDisabled>
            ) : (
              <S.PrimaryBtnRow>
              <Clock size={18} color="#ffffff" />
              <S.PrimaryBtnText style={{ color: "#ffffff" }}>
                Bater Ponto
              </S.PrimaryBtnText>
              </S.PrimaryBtnRow>
            )}
          </S.PrimaryBtn>
        </S.Card>
      </S.CodeContainer>
    </TouchableWithoutFeedback>
  );
}
