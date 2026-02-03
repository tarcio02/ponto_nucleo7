import styled from "styled-components/native";

type PrimaryBtnProps = {
  $disabled?: boolean;
};

export const CodeContainer = styled.KeyboardAvoidingView`
  flex: 1;
  background-color: #0c1012;
  align-items: center;
  justify-content: center;
  padding: 18px;
  gap: 14px;
`;

export const Logo = styled.Image`
  width: 200px;
  height: 70px;
  margin-bottom: 8px;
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

export const Input = styled.TextInput`
  width: 100%;
  height: 48px;
  border-radius: 12px;
  padding: 0 14px;
  color: #ffffff;
  background-color: #0f1518;
  border-width: 1px;
  border-color: #1e2a2f;
  font-size: 16px;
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

export const PrimaryBtnRow = styled.View`
  flex-direction: row;
  align-items: center;
  gap: 8px;
`;

export const DevBtn = styled.Pressable`
  width: 100%;
  height: 44px;
  border-radius: 12px;
  border-width: 1px;
  border-color: #1e2a2f;
  align-items: center;
  justify-content: center;
  background-color: transparent;
`;

export const DevBtnText = styled.Text`
  color: #ffffff;
  font-size: 13px;
  font-weight: 600;
`;

export const LinkBtn = styled.Pressable`
  margin: 0 auto;
  flex-direction: row;
  align-items: center;
  gap: 6px;
  padding: 6px 10px;
`;

export const LinkText = styled.Text`
  color: #f59e0b;
  font-size: 13px;
  font-weight: 600;
`;
