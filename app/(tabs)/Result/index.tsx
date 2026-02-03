import { router, useLocalSearchParams } from "expo-router";
import { CheckCircle2, XCircle } from "lucide-react-native";
import React, { useMemo } from "react";

import * as S from "../../../components/tabs/ResultStyles";

type ResultParams = {
  status?: string;
  action?: string;
  title?: string;
  message?: string;
  employee_name?: string;
  match_percent?: string;
};

export type ResultViewProps = {
  isOk?: boolean;
  status?: string;
  action?: string | null;
  title?: string;
  message?: string;
  employeeName?: string;
  matchPercent?: number | null;
  onFinish?: () => void;
};

export function ResultView({
  isOk,
  status,
  action,
  title,
  message,
  employeeName,
  matchPercent,
  onFinish,
}: ResultViewProps) {
  const resolvedIsOk = typeof isOk === "boolean" ? isOk : status === "ok" || status === "success";
  const punchType = action === "out" ? "out" : action === "in" ? "in" : null;

  const resolvedTitle = useMemo(() => {
    if (title) return title;
    if (resolvedIsOk)
      return punchType === "out" ? "Saida registrada" : "Entrada registrada";
    return "Nao foi possivel registrar";
  }, [title, resolvedIsOk, punchType]);

  const resolvedSubtitle = useMemo(() => {
    if (message) return message;
    if (resolvedIsOk) return "Ponto registrado com sucesso.";
    return "Tente novamente ou contate o suporte.";
  }, [message, resolvedIsOk]);

  const greeting = useMemo(() => {
    if (punchType === "in") return "Bom trabalho";
    if (punchType === "out") return "Ate mais";
    return "Tudo certo";
  }, [punchType]);

  const matchIsGood = (matchPercent ?? 0) >= 50;
  const handleFinish = onFinish ?? (() => router.replace("/(tabs)"));

  return (
    <S.Container>
      <S.ResultBadge $status={resolvedIsOk ? "ok" : "error"}>
        {resolvedIsOk ? (
          <CheckCircle2 size={56} color="#fff" />
        ) : (
          <XCircle size={56} color="#fff" />
        )}
      </S.ResultBadge>

      <S.Title>{resolvedTitle}</S.Title>

      {matchPercent !== null && matchPercent !== undefined && (
        <S.MatchPill $variant={matchIsGood ? "good" : "warn"}>
          <S.MatchPillText>
            Semelhanca facial:{" "}
            <S.MatchPillStrong>{matchPercent}%</S.MatchPillStrong>
          </S.MatchPillText>
        </S.MatchPill>
      )}

      <S.ResultGreeting>
        {greeting}, <S.ResultName>{employeeName || "colaborador(a)"}</S.ResultName>
      </S.ResultGreeting>

      <S.Subtitle>{resolvedSubtitle}</S.Subtitle>

      <S.PrimaryBtn onPress={handleFinish}>
        <S.PrimaryBtnText>Finalizar</S.PrimaryBtnText>
      </S.PrimaryBtn>
    </S.Container>
  );
}

export default function ResultScreen() {
  const { status, action, title, message, employee_name, match_percent } =
    useLocalSearchParams<ResultParams>();

  const matchPercent = useMemo(() => {
    const parsed = Number(match_percent);
    return Number.isFinite(parsed) ? parsed : null;
  }, [match_percent]);

  return (
    <ResultView
      status={status}
      action={action}
      title={title}
      message={message}
      employeeName={employee_name}
      matchPercent={matchPercent}
    />
  );
}
