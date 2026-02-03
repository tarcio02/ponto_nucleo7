import React, { memo, useMemo } from "react";
import styled from "styled-components/native";

export type ActivityLog = {
  id: string;
  type: string | null;
  status: string | null;
  title: string;
  description: string | null;
  created_at: string;
  metadata?: Record<string, unknown> | null;
};

type ActivityLogItemProps = {
  item: ActivityLog;
  actionLabel: string;
  onPressAction: (item: ActivityLog) => void;
  dateLabel: string;
};

type StatusTone = {
  color: string;
  soft: string;
};

function getStatusTone(status?: string | null): StatusTone {
  switch (status) {
    case "success":
    case "approved":
      return { color: "#22c55e", soft: "rgba(34, 197, 94, 0.16)" };
    case "pending":
      return { color: "#facc15", soft: "rgba(250, 204, 21, 0.16)" };
    case "warning":
      return { color: "#f97316", soft: "rgba(249, 115, 22, 0.16)" };
    case "rejected":
    case "error":
      return { color: "#ef4444", soft: "rgba(239, 68, 68, 0.16)" };
    default:
      return { color: "#3b82f6", soft: "rgba(59, 130, 246, 0.16)" };
  }
}

function ActivityLogItem({ item, actionLabel, onPressAction, dateLabel }: ActivityLogItemProps) {
  const tone = useMemo(() => getStatusTone(item.status), [item.status]);

  return (
    <Card $accent={tone.color}>
      <CenterColumn>
        <DateText>{dateLabel}</DateText>
        <TitleRow>
          <TitleText $accent={tone.color}>{item.title}</TitleText>
        </TitleRow>
        {!!item.description && <DescriptionText>{item.description}</DescriptionText>}
      </CenterColumn>
      <RightColumn>
        <ActionBtn $accent={tone.color} $soft={tone.soft} onPress={() => onPressAction(item)}>
          <ActionText $accent={tone.color}>{actionLabel}</ActionText>
        </ActionBtn>
      </RightColumn>
    </Card>
  );
}

export default memo(ActivityLogItem);

const Card = styled.View<{ $accent: string }>`
  flex-direction: row;
  align-items: flex-start;
  gap: 10px;
  padding: 12px 12px 12px 10px;
  border-radius: 12px;
  background-color: #0f1518;
  border-width: 1px;
  border-color: #1f2937;
  border-left-width: 3px;
  border-left-color: ${({ $accent }) => $accent};
`;

const CenterColumn = styled.View`
  flex: 1;
  gap: 4px;
`;

const RightColumn = styled.View`
  align-items: flex-end;
`;

const DateText = styled.Text`
  color: #9ca3af;
  font-size: 11px;
  text-transform: uppercase;
`;

const TitleRow = styled.View`
  flex-direction: row;
  align-items: center;
  gap: 6px;
`;

const TitleText = styled.Text<{ $accent: string }>`
  color: ${({ $accent }) => $accent};
  font-size: 14px;
  font-weight: 700;
`;

const DescriptionText = styled.Text`
  color: #cfcfcf;
  font-size: 12px;
  line-height: 16px;
`;

const ActionBtn = styled.Pressable<{ $accent: string; $soft: string }>`
  padding: 4px 10px;
  border-radius: 999px;
  border-width: 1px;
  border-color: ${({ $accent }) => $accent};
  background-color: ${({ $soft }) => $soft};
`;

const ActionText = styled.Text<{ $accent: string }>`
  color: ${({ $accent }) => $accent};
  font-size: 12px;
  font-weight: 700;
`;
