import styled from "styled-components/native";

export const Container = styled.ScrollView.attrs({
  contentContainerStyle: {
    padding: 18,
    paddingTop: 40,
    gap: 14,
  },
})`
  flex: 1;
  background-color: #0b0f12;
`;

export const Header = styled.View`
  gap: 6px;
`;

export const TitleRow = styled.View`
  flex-direction: row;
  align-items: center;
  gap: 8px;
`;

export const TitleIconWrap = styled.View`
  width: 30px;
  height: 30px;
  border-radius: 15px;
  background-color: rgba(255, 102, 0, 0.45);
  border-width: 1px;
  border-color: #ff6600;
  align-items: center;
  justify-content: center;
`;

export const Title = styled.Text`
  color: #ffffff;
  font-size: 20px;
  font-weight: 700;
`;

export const Subtitle = styled.Text`
  color: #9ca3af;
  font-size: 13px;
`;

export const Card = styled.View`
  width: 100%;
  border-radius: 14px;
  background-color: #12181b;
  border-width: 1px;
  border-color: #1e2a2f;
  padding: 14px;
  gap: 10px;
`;

export const CardHeader = styled.View`
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
`;

export const Label = styled.Text`
  color: #cfcfcf;
  font-size: 12px;
  font-weight: 600;
`;

export const StatusStack = styled.View`
  gap: 6px;
`;

type StatusBadgeProps = {
  $status: "pending" | "success";
};

export const StatusBadge = styled.View<StatusBadgeProps>`
  padding: 4px 10px;
  border-radius: 999px;
  background-color: ${({ $status }: StatusBadgeProps) =>
    $status === "success" ? "rgba(34, 197, 94, 0.2)" : "rgba(245, 158, 11, 0.2)"};
  border-width: 1px;
  border-color: ${({ $status }: StatusBadgeProps) =>
    $status === "success" ? "rgba(34, 197, 94, 0.6)" : "rgba(245, 158, 11, 0.6)"};
  align-self: flex-start;
`;

export const StatusBadgeText = styled.Text`
  color: #e5e7eb;
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
`;

export const Input = styled.TextInput`
  width: 100%;
  height: 46px;
  border-radius: 12px;
  padding: 0 12px;
  color: #ffffff;
  background-color: #0f1518;
  border-width: 1px;
  border-color: #1e2a2f;
  font-size: 14px;
`;

export const PhotoBox = styled.Pressable`
  width: 100%;
  height: 220px;
  border-radius: 14px;
  border-width: 1px;
  border-style: dashed;
  border-color: #2a3a40;
  background-color: #0f1518;
  align-items: center;
  justify-content: center;
  overflow: hidden;
`;

export const PhotoImage = styled.Image`
  width: 100%;
  height: 100%;
`;

export const PhotoHint = styled.Text`
  color: #9ca3af;
  font-size: 12px;
  font-weight: 600;
`;

export const PhotoActions = styled.View`
  flex-direction: row;
  gap: 10px;
`;

export const PhotoBtn = styled.Pressable`
  flex: 1;
  height: 42px;
  border-radius: 10px;
  border-width: 1px;
  border-color: #1e2a2f;
  align-items: center;
  justify-content: center;
  background-color: transparent;
`;

export const PhotoBtnText = styled.Text`
  color: #ffffff;
  font-size: 12px;
  font-weight: 600;
`;

export const PrimaryBtn = styled.Pressable`
  width: 100%;
  height: 48px;
  border-radius: 12px;
  background-color: #ffffff;
  align-items: center;
  justify-content: center;
`;

export const PrimaryBtnText = styled.Text`
  color: #111111;
  font-size: 15px;
  font-weight: 700;
`;

type DangerGhostBtnProps = {
  $disabled?: boolean;
};

export const DangerGhostBtn = styled.Pressable<DangerGhostBtnProps>`
  padding: 6px 10px;
  border-radius: 999px;
  border-width: 1px;
  border-color: rgba(248, 113, 113, 0.45);
  background-color: rgba(248, 113, 113, 0.18);
  flex-direction: row;
  align-items: center;
  gap: 6px;
  opacity: ${({ $disabled }: DangerGhostBtnProps) => ($disabled ? 0.4 : 1)};
`;

export const DangerGhostText = styled.Text`
  color: #fecaca;
  font-size: 11px;
  font-weight: 700;
`;
