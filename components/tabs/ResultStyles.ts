import styled from "styled-components/native";

export const Container = styled.View`
  flex: 1;
  background-color: #0c1012;
  align-items: center;
  justify-content: center;
  padding: 18px;
  gap: 14px;
`;

export const Title = styled.Text`
  color: #ffffff;
  font-size: 22px;
  text-align: center;
  font-weight: 700;
`;

export const Subtitle = styled.Text`
  color: #cfcfcf;
  font-size: 14px;
  text-align: center;
`;

export const PrimaryBtn = styled.Pressable`
  width: 100%;
  max-width: 420px;
  height: 48px;
  border-radius: 12px;
  background-color: #ffffff;
  align-items: center;
  justify-content: center;
`;

export const PrimaryBtnText = styled.Text`
  color: #111111;
  font-size: 16px;
  font-weight: 700;
`;

type ResultBadgeProps = { $status: "ok" | "error" };
type MatchPillProps = { $variant: "good" | "warn" };

export const ResultBadge = styled.View<ResultBadgeProps>`
  width: 96px;
  height: 96px;
  border-radius: 48px;
  align-items: center;
  justify-content: center;
  margin-bottom: 6px;
  background-color: ${({ $status }: ResultBadgeProps) =>
    $status === "ok" ? "#16a34a" : "#dc2626"};
`;

export const ResultGreeting = styled.Text`
  color: #cfcfcf;
  font-size: 15px;
  font-weight: 600;
  text-align: center;
  margin-top: 6px;
`;

export const ResultName = styled.Text`
  color: #ffffff;
  font-weight: 900;
`;

export const MatchPill = styled.View<MatchPillProps>`
  margin-top: 12px;
  padding: 10px 14px;
  border-radius: 999px;
  border-width: 1px;
  align-self: center;
  background-color: ${({ $variant }: MatchPillProps) =>
    $variant === "good" ? "rgba(22, 163, 74, 0.18)" : "rgba(234, 179, 8, 0.18)"};
  border-color: ${({ $variant }: MatchPillProps) =>
    $variant === "good" ? "rgba(22, 163, 74, 0.6)" : "rgba(234, 179, 8, 0.6)"};
`;

export const MatchPillText = styled.Text`
  color: #ffffff;
  font-size: 14px;
  font-weight: 700;
`;

export const MatchPillStrong = styled.Text`
  color: #ffffff;
  font-weight: 900;
`;
