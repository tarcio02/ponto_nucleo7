import styled from "styled-components/native";

type BankStatus = "positive" | "negative" | "neutral";
type HistoryType = "payable" | "receivable" | "info";

type BankCardProps = {
  $status: BankStatus;
};

type HistoryCardProps = {
  $type: HistoryType;
  $negative?: boolean;
};

export const Container = styled.View`
  flex: 1;
  background-color: #0b0f12;
`;

export const ProfileHeader = styled.View`
  flex-direction: row;
  align-items: center;
  gap: 14px;
  padding-top: 6px;
`;

export const Avatar = styled.Image`
  width: 64px;
  height: 64px;
  border-radius: 32px;
  border-width: 2px;
  border-color: #b45309;
  background-color: #12181b;
`;

export const ProfileName = styled.Text`
  color: #ffffff;
  font-size: 18px;
  font-weight: 700;
`;

export const ProfileRole = styled.Text`
  color: #9ca3af;
  font-size: 14px;
  font-weight: 600;
`;

export const ProfileInfo = styled.View`
  gap: 4px;
`;

type OnlineDotProps = {
  $active?: boolean;
};

export const OnlinePill = styled.View`
  flex-direction: row;
  align-items: center;
  gap: 6px;
  align-self: flex-start;
  padding: 4px 10px;
  border-radius: 999px;
  background-color: rgba(17, 24, 39, 0.8);
  border-width: 1px;
  border-color: #1f2937;
`;

export const OnlineDot = styled.View<OnlineDotProps>`
  width: 6px;
  height: 6px;
  border-radius: 3px;
  background-color: ${({ $active }: OnlineDotProps) =>
    $active ? "#f97316" : "#6b7280"};
`;

export const OnlineText = styled.Text`
  color: #f97316;
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
`;

export const BankCard = styled.View<BankCardProps>`
  width: 100%;
  border-radius: 16px;
  padding: 16px;
  border-width: 1px;
  border-color: ${({ $status }: BankCardProps) => {
    if ($status === "positive") return "rgba(22, 163, 74, 0.6)";
    if ($status === "negative") return "rgba(220, 38, 38, 0.6)";
    return "#1e2a2f";
  }};
  background-color: ${({ $status }: BankCardProps) => {
    if ($status === "positive") return "rgba(34, 197, 94, 0.9)";
    if ($status === "negative") return "rgba(220, 38, 38, 0.2)";
    return "#12181b";
  }};
`;

export const BankTopRow = styled.View`
  flex-direction: row;
  align-items: center;
  gap: 8px;
`;

export const BankTitle = styled.Text`
  color: #e5e7eb;
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 1px;
`;

export const BankValueRow = styled.View`
  flex-direction: row;
  align-items: flex-end;
  gap: 8px;
  margin-top: 8px;
`;

export const BankValue = styled.Text`
  color: #ffffff;
  font-size: 34px;
  font-weight: 800;
`;

export const BankUnit = styled.Text`
  color: #e5e7eb;
  font-size: 14px;
  font-weight: 700;
  margin-bottom: 4px;
`;

export const BankSubtitle = styled.Text<BankCardProps>`
  color: ${({ $status }: BankCardProps) =>
    $status === "positive" ? "#eafff1" : "#cfcfcf"};
  font-size: 14px;
  margin-top: 6px;
`;

export const WarningCard = styled.View`
  width: 100%;
  border-radius: 14px;
  padding: 14px;
  background-color: rgba(255, 102, 0, 0.1);
  border-width: 1px;
  border-color: rgba(255, 102, 0, 0.65);
  gap: 8px;
`;

export const WarningHeader = styled.View`
  flex-direction: row;
  align-items: center;
  gap: 8px;
`;

export const WarningIconWrap = styled.View`
  width: 30px;
  height: 30px;
  border-radius: 15px;
  background-color: rgba(255, 102, 0, 0.22);
  align-items: center;
  justify-content: center;
`;

export const WarningTitle = styled.Text`
  color: #ffffff;
  font-size: 14px;
  font-weight: 700;
`;

export const WarningText = styled.Text`
  color: #e5e7eb;
  font-size: 12px;
  font-weight: 500;
  line-height: 16px;
`;

export const PrimaryBtn = styled.Pressable`
  width: 100%;
  height: 52px;
  border-radius: 14px;
  background-color: #ffffff;
  align-items: center;
  justify-content: center;
`;

export const PrimaryBtnRow = styled.View`
  flex-direction: row;
  align-items: center;
  gap: 8px;
`;

export const PrimaryBtnText = styled.Text`
  color: #111111;
  font-size: 16px;
  font-weight: 700;
`;

export const HistoryPanel = styled.View`
  width: 100%;
  background-color: transparent;
  gap: 12px;
`;

export const HistoryHeader = styled.View`
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
`;

export const HistoryTitle = styled.Text`
  color: #ffffff;
  font-size: 16px;
  font-weight: 700;
`;

export const HistoryTitleRow = styled.View`
  flex-direction: row;
  align-items: center;
  gap: 8px;
`;

export const HistoryIconWrap = styled.View`
  width: 26px;
  height: 26px;
  border-radius: 13px;
  background-color: rgba(255, 102, 0, 0.22);
  border-width: 1px;
  border-color: #ff6600;
  align-items: center;
  justify-content: center;
`;

export const HeaderActions = styled.View`
  flex-direction: row;
  gap: 8px;
`;

export const HeaderBtn = styled.Pressable`
  padding: 6px 12px;
  border-radius: 999px;
  background-color: #ff6600;
  border-width: 1px;
  border-color: #ff6600;
`;

export const HeaderBtnText = styled.Text`
  color: #ffffff;
  font-size: 12px;
  font-weight: 600;
`;

export const HistoryGrid = styled.View`
  gap: 12px;
`;

export const HistoryCard = styled.View<HistoryCardProps>`
  position: relative;
  width: 100%;
  border-radius: 12px;
  padding: 12px 12px 14px;
  background-color: #0f1518;
  border-width: 1px;
  border-color: #1f2937;
  border-left-width: 3px;
  border-left-color: ${({ $type, $negative }: HistoryCardProps) => {
    if ($negative) return "#ef4444";
    if ($type === "receivable") return "#22c55e";
    if ($type === "payable") return "#ef4444";
    return "#22c55e";
  }};
  gap: 6px;
`;

export const CardDate = styled.Text`
  color: #9ca3af;
  font-size: 12px;
  text-transform: uppercase;
`;

type CardTitleProps = {
  $type: HistoryType;
  $negative?: boolean;
};

export const CardTitle = styled.Text<CardTitleProps>`
  color: ${({ $type, $negative }: CardTitleProps) => {
    if ($negative) return "#ef4444";
    if ($type === "receivable") return "#22c55e";
    if ($type === "payable") return "#ef4444";
    return "#22c55e";
  }};
  font-size: 14px;
  font-weight: 700;
`;

export const CardDescription = styled.Text`
  color: #cfcfcf;
  font-size: 12px;
  line-height: 16px;
`;

type CardDescriptionProps = {
  $type: HistoryType;
  $negative?: boolean;
};

export const CardDescriptionText = styled.Text<CardDescriptionProps>`
  color: #cfcfcf;
  font-size: 12px;
  line-height: 16px;
`;

export const CardHeaderRow = styled.View`
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
`;

type CardHeaderActionProps = {
  $type: HistoryType;
  $negative?: boolean;
};

export const CardHeaderAction = styled.Pressable<CardHeaderActionProps>`
  padding: 2px 8px;
  border-radius: 999px;
  background-color: ${({ $type, $negative }: CardHeaderActionProps) => {
    if ($negative || $type === "payable") return "rgba(239, 68, 68, 0.18)";
    return "rgba(34, 197, 94, 0.18)";
  }};
  border-width: 1px;
  border-color: ${({ $type, $negative }: CardHeaderActionProps) => {
    if ($negative || $type === "payable") return "#ef4444";
    return "#22c55e";
  }};
`;

type CardHeaderActionTextProps = {
  $type: HistoryType;
  $negative?: boolean;
};

export const CardHeaderActionText = styled.Text<CardHeaderActionTextProps>`
  color: ${({ $type, $negative }: CardHeaderActionTextProps) => {
    if ($negative) return "#ef4444";
    if ($type === "receivable") return "#22c55e";
    if ($type === "payable") return "#ef4444";
    return "#22c55e";
  }};
  font-size: 12px;
  font-weight: 700;
`;

export const Modal = styled.Modal``;

export const ModalOverlay = styled.View`
  flex: 1;
  background-color: rgba(0, 0, 0, 0.55);
  padding: 18px;
  justify-content: center;
`;

export const ModalCard = styled.View`
  width: 100%;
  border-radius: 16px;
  background-color: #12181b;
  border-width: 1px;
  border-color: #1e2a2f;
  padding: 16px;
  gap: 12px;
`;

export const ModalTitle = styled.Text`
  color: #ffffff;
  font-size: 18px;
  font-weight: 700;
`;

export const UploadArea = styled.Pressable`
  height: 96px;
  border-radius: 12px;
  border-width: 1px;
  border-style: dashed;
  border-color: #2a3a40;
  align-items: center;
  justify-content: center;
  background-color: #0f1518;
`;

export const UploadText = styled.Text`
  color: #cfcfcf;
  font-size: 13px;
  font-weight: 600;
`;

type InputProps = {
  $disabled?: boolean;
};

export const Input = styled.TextInput<InputProps>`
  height: 48px;
  border-radius: 12px;
  padding: 0 12px;
  color: #ffffff;
  background-color: #0f1518;
  border-width: 1px;
  border-color: #1e2a2f;
  font-size: 14px;
  opacity: ${({ $disabled }: InputProps) => ($disabled ? 0.45 : 1)};
`;

export const TextArea = styled.TextInput`
  min-height: 120px;
  border-radius: 12px;
  padding: 12px;
  color: #ffffff;
  background-color: #0f1518;
  border-width: 1px;
  border-color: #1e2a2f;
  font-size: 14px;
`;

export const ModalActions = styled.View`
  flex-direction: row;
  justify-content: flex-end;
  gap: 10px;
`;

export const ModalGhostBtn = styled.Pressable`
  padding: 10px 14px;
  border-radius: 10px;
  border-width: 1px;
  border-color: #1e2a2f;
  background-color: transparent;
`;

export const ModalGhostText = styled.Text`
  color: #cfcfcf;
  font-size: 13px;
  font-weight: 600;
`;

export const ModalPrimaryBtn = styled.Pressable`
  padding: 10px 14px;
  border-radius: 10px;
  background-color: #ff6600;
`;

export const ModalPrimaryText = styled.Text`
  color: #ffffff;
  font-size: 13px;
  font-weight: 700;
`;

type ToggleBtnProps = {
  $active?: boolean;
};

export const ToggleRow = styled.View`
  flex-direction: row;
  gap: 10px;
`;

export const ToggleBtn = styled.Pressable<ToggleBtnProps>`
  flex: 1;
  padding: 10px 12px;
  border-radius: 10px;
  border-width: 1px;
  border-color: transparent;
  background-color: transparent;
`;

export const ToggleText = styled.Text<ToggleBtnProps>`
  color: #ffffff;
  font-size: 13px;
  font-weight: 700;
  text-align: center;
`;

export const ToggleOption = styled.View`
  flex-direction: row;
  align-items: center;
  gap: 8px;
`;

export const ToggleRadio = styled.View<ToggleBtnProps>`
  width: 14px;
  height: 14px;
  border-radius: 7px;
  border-width: 2px;
  border-color: #ff6600;
  background-color: ${({ $active }: ToggleBtnProps) =>
    $active ? "rgba(255, 102, 0, 0.6)" : "transparent"};
`;
