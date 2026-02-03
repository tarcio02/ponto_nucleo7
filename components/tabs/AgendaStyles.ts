import styled from "styled-components/native";

type DotProps = {
  $color: string;
};

type DayCellProps = {
  $selected?: boolean;
  $today?: boolean;
  $holiday?: boolean;
  $absence?: boolean;
};

export const Container = styled.ScrollView.attrs({
  contentContainerStyle: {
    padding: 18,
    gap: 14,
  },
})`
  flex: 1;
  background-color: #0b0f12;
`;

export const Header = styled.View`
  gap: 6px;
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
  gap: 12px;
`;

export const CardTitle = styled.Text`
  color: #ffffff;
  font-size: 14px;
  font-weight: 700;
`;

export const LegendRow = styled.View`
  flex-direction: row;
  flex-wrap: wrap;
  gap: 10px;
`;

export const LegendItem = styled.View`
  flex-direction: row;
  align-items: center;
  gap: 6px;
`;

export const LegendDot = styled.View<DotProps>`
  width: 10px;
  height: 10px;
  border-radius: 5px;
  background-color: ${({ $color }: DotProps) => $color};
`;

export const LegendText = styled.Text`
  color: #9ca3af;
  font-size: 12px;
  font-weight: 600;
`;

export const WeekRow = styled.View`
  flex-direction: row;
  justify-content: space-between;
  gap: 6px;
`;

export const WeekDay = styled.Text`
  width: 32px;
  text-align: center;
  color: #6b7280;
  font-size: 11px;
  font-weight: 700;
`;

export const Grid = styled.View`
  gap: 8px;
`;

export const Row = styled.View`
  flex-direction: row;
  justify-content: space-between;
  gap: 6px;
`;

export const DayCell = styled.Pressable<DayCellProps>`
  width: 32px;
  height: 32px;
  border-radius: 10px;
  align-items: center;
  justify-content: center;
  background-color: ${({ $today, $holiday, $absence }: DayCellProps) => {
    if ($absence) return "rgba(239, 68, 68, 0.25)";
    if ($holiday) return "rgba(16, 185, 129, 0.25)";
    if ($today) return "rgba(245, 158, 11, 0.25)";
    return "transparent";
  }};
  border-width: ${({ $today, $holiday, $absence }: DayCellProps) =>
    $today || $holiday || $absence ? "1px" : "0px"};
  border-color: ${({ $today, $holiday, $absence }: DayCellProps) => {
    if ($absence) return "rgba(239, 68, 68, 0.7)";
    if ($holiday) return "rgba(16, 185, 129, 0.7)";
    if ($today) return "rgba(245, 158, 11, 0.7)";
    return "transparent";
  }};
`;

export const DayText = styled.Text<DayCellProps>`
  color: ${({ $holiday, $absence }: DayCellProps) => {
    if ($absence) return "#fca5a5";
    if ($holiday) return "#34d399";
    return "#e5e7eb";
  }};
  font-size: 12px;
  font-weight: 700;
`;

export const InfoCard = styled.View`
  border-radius: 12px;
  background-color: #0f1518;
  border-width: 1px;
  border-color: #1f2937;
  padding: 12px;
  gap: 8px;
`;

export const InfoTitle = styled.Text`
  color: #ffffff;
  font-size: 14px;
  font-weight: 700;
`;

export const InfoText = styled.Text`
  color: #cfcfcf;
  font-size: 12px;
  line-height: 16px;
`;

export const Pill = styled.View`
  align-self: flex-start;
  padding: 4px 10px;
  border-radius: 999px;
  background-color: rgba(16, 185, 129, 0.2);
  border-width: 1px;
  border-color: rgba(16, 185, 129, 0.6);
`;

export const PillText = styled.Text`
  color: #34d399;
  font-size: 11px;
  font-weight: 700;
`;

export const List = styled.View`
  gap: 10px;
`;

export const ListItem = styled.View`
  flex-direction: row;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 12px;
  border-radius: 10px;
  background-color: #0f1518;
  border-width: 1px;
  border-color: #1f2937;
`;

export const ListTitle = styled.Text`
  color: #f59e0b;
  font-size: 12px;
  font-weight: 700;
`;

export const ListDate = styled.Text`
  color: #9ca3af;
  font-size: 12px;
  font-weight: 600;
`;
