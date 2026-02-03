import styled from "styled-components/native";

import { CameraView } from "expo-camera";

type PrimaryBtnProps = {
  $disabled?: boolean;
};

type FaceStatus = "idle" | "detecting" | "no-face" | "off-center" | "far" | "close" | "ok";

type FaceOvalProps = {
  $status?: FaceStatus;
};

type FaceHintProps = {
  $status?: FaceStatus;
};

export const Container = styled.View`
  flex: 1;
  background-color: #0c1012;
  align-items: center;
  justify-content: center;
  padding: 18px;
  gap: 14px;
`;

export const Card = styled.View`
  width: 100%;
  max-width: 420px;
  background-color: #12181b;
  border-radius: 14px;
  padding: 14px;
  gap: 12px;
  border-width: 1px;
  border-color: #1e2a2f;
`;

export const BodyText = styled.Text`
  color: #ffffff;
  font-size: 16px;
  text-align: center;
`;

export const PrimaryBtn = styled.Pressable<PrimaryBtnProps>`
  width: 100%;
  height: 48px;
  border-radius: 12px;
  background-color: #ffffff;
  align-items: center;
  justify-content: center;
  opacity: ${({ $disabled }: PrimaryBtnProps) => ($disabled ? 0.6 : 1)};
`;

export const PrimaryBtnText = styled.Text`
  color: #111111;
  font-size: 16px;
  font-weight: 700;
`;

export const PrimaryBtnTextDisabled = styled.Text`
  color: #111111;
  font-size: 16px;
  font-weight: 700;
`;

export const GhostBtn = styled.Pressable`
  width: 100%;
  height: 44px;
  border-radius: 12px;
  border-width: 1px;
  border-color: #1e2a2f;
  align-items: center;
  justify-content: center;
  background-color: transparent;
`;

export const GhostBtnText = styled.Text`
  color: #ffffff;
  font-size: 14px;
  font-weight: 600;
`;

export const CameraWrap = styled.View`
  width: 100%;
  max-width: 420px;
  height: 420px;
  border-radius: 18px;
  overflow: hidden;
  border-width: 1px;
  border-color: #1e2a2f;
  background-color: #000000;
`;

export const CameraPreview = styled(CameraView)`
  flex: 1;
`;

export const CapturedImage = styled.Image`
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
`;

export const FaceOverlay = styled.View.attrs({
  style: { pointerEvents: "none" },
})`
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  align-items: center;
  justify-content: center;
  z-index: 10;
`;

export const FaceOval = styled.View<FaceOvalProps>`
  width: 260px;
  height: 320px;
  border-radius: 160px;
  border-width: 3px;
  border-color: ${({ $status }: FaceOvalProps) => {
    if ($status === "ok") return "#22c55e";
    if ($status === "detecting") return "#f59e0b";
    if ($status === "idle") return "#64748b";
    if ($status === "no-face") return "#ef4444";
    if ($status === "off-center") return "#f97316";
    if ($status === "far") return "#f97316";
    if ($status === "close") return "#f97316";
    return "#64748b";
  }};
  opacity: 0.9;
`;

export const FaceHint = styled.Text<FaceHintProps>`
  margin-top: 14px;
  color: #ffffff;
  font-size: 14px;
  font-weight: 700;
  background-color: ${({ $status }: FaceHintProps) => {
    if ($status === "ok") return "rgba(34, 197, 94, 0.25)";
    if ($status === "detecting") return "rgba(245, 158, 11, 0.25)";
    if ($status === "idle") return "rgba(100, 116, 139, 0.25)";
    if ($status === "no-face") return "rgba(239, 68, 68, 0.25)";
    if ($status === "off-center") return "rgba(249, 115, 22, 0.25)";
    if ($status === "far") return "rgba(249, 115, 22, 0.25)";
    if ($status === "close") return "rgba(249, 115, 22, 0.25)";
    return "rgba(0, 0, 0, 0.35)";
  }};
  padding: 6px 12px;
  border-radius: 999px;
`;

export const EmployeeBox = styled.View`
  width: 100%;
  max-width: 420px;
  padding: 12px;
  background-color: #12181b;
  border-radius: 14px;
  border-width: 1px;
  border-color: #1e2a2f;
  align-items: center;
  gap: 4px;
`;

export const EmployeeCode = styled.Text`
  color: #ffffff;
  font-size: 16px;
  font-weight: 800;
`;

export const EmployeeName = styled.Text`
  color: #cfcfcf;
  font-size: 14px;
  font-weight: 600;
`;
