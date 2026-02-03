import React, { useMemo } from "react";
import * as S from "../../../components/tabs/AgendaStyles";

const BRAZILIAN_HOLIDAYS = [
  { date: "2024-01-01", name: "Confraternização Universal" },
  { date: "2024-02-12", name: "Carnaval" },
  { date: "2024-02-13", name: "Carnaval" },
  { date: "2024-03-29", name: "Sexta-feira Santa" },
  { date: "2024-04-21", name: "Tiradentes" },
  { date: "2024-05-01", name: "Dia do Trabalho" },
  { date: "2024-05-30", name: "Corpus Christi" },
  { date: "2024-09-07", name: "Independência do Brasil" },
  { date: "2024-10-12", name: "Nossa Senhora Aparecida" },
  { date: "2024-11-02", name: "Finados" },
  { date: "2024-11-15", name: "Proclamação da República" },
  { date: "2024-11-20", name: "Consciência Negra" },
  { date: "2024-12-25", name: "Natal" },
  { date: "2025-01-01", name: "Confraternização Universal" },
  { date: "2025-03-03", name: "Carnaval" },
  { date: "2025-03-04", name: "Carnaval" },
  { date: "2025-04-18", name: "Sexta-feira Santa" },
  { date: "2025-04-21", name: "Tiradentes" },
  { date: "2025-05-01", name: "Dia do Trabalho" },
  { date: "2025-06-19", name: "Corpus Christi" },
  { date: "2025-09-07", name: "Independência do Brasil" },
  { date: "2025-10-12", name: "Nossa Senhora Aparecida" },
  { date: "2025-11-02", name: "Finados" },
  { date: "2025-11-15", name: "Proclamação da República" },
  { date: "2025-11-20", name: "Consciência Negra" },
  { date: "2025-12-25", name: "Natal" },
  { date: "2026-01-01", name: "Confraternização Universal" },
  { date: "2026-02-16", name: "Carnaval" },
  { date: "2026-02-17", name: "Carnaval" },
  { date: "2026-04-03", name: "Sexta-feira Santa" },
  { date: "2026-04-21", name: "Tiradentes" },
  { date: "2026-05-01", name: "Dia do Trabalho" },
  { date: "2026-06-04", name: "Corpus Christi" },
  { date: "2026-09-07", name: "Independência do Brasil" },
  { date: "2026-10-12", name: "Nossa Senhora Aparecida" },
  { date: "2026-11-02", name: "Finados" },
  { date: "2026-11-15", name: "Proclamação da República" },
  { date: "2026-11-20", name: "Consciência Negra" },
  { date: "2026-12-25", name: "Natal" },
];

const WEEK_DAYS = ["D", "S", "T", "Q", "Q", "S", "S"];
const ABSENCE_DATES = ["2025-01-10", "2025-02-04", "2025-03-18"];

function parseDate(date: string) {
  const [year, month, day] = date.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function isSameDay(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function formatDateBR(date: Date) {
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
}


export default function AgendaScreen() {
  const monthCursor = useMemo(() => new Date(), []);

  const today = useMemo(() => new Date(), []);
  const holidayDates = useMemo(
    () => BRAZILIAN_HOLIDAYS.map((h) => parseDate(h.date)),
    [],
  );
  const absenceDates = useMemo(
    () => ABSENCE_DATES.map((date) => parseDate(date)),
    [],
  );

  const currentMonth = monthCursor.getMonth();
  const currentYear = monthCursor.getFullYear();
  const firstDay = new Date(currentYear, currentMonth, 1);
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const offset = firstDay.getDay();

  const daysGrid = Array.from({ length: offset + daysInMonth }, (_, index) => {
    if (index < offset) return null;
    return new Date(currentYear, currentMonth, index - offset + 1);
  });

  const upcomingHolidays = BRAZILIAN_HOLIDAYS.filter((holiday) => {
    const holidayDate = parseDate(holiday.date);
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    return holidayDate >= start;
  }).slice(0, 5);

  return (
    <S.Container>
      <S.Header>
        <S.Title>Agenda</S.Title>
        <S.Subtitle>Calendário de feriados e datas importantes</S.Subtitle>
      </S.Header>

      <S.Card>
        <S.CardTitle>Mês atual</S.CardTitle>
        <S.LegendRow>
          <S.LegendItem>
            <S.LegendDot $color="rgba(245, 158, 11, 0.8)" />
            <S.LegendText>Hoje</S.LegendText>
          </S.LegendItem>
          <S.LegendItem>
            <S.LegendDot $color="rgba(16, 185, 129, 0.8)" />
            <S.LegendText>Feriado</S.LegendText>
          </S.LegendItem>
          <S.LegendItem>
            <S.LegendDot $color="rgba(239, 68, 68, 0.8)" />
            <S.LegendText>Ausência</S.LegendText>
          </S.LegendItem>
        </S.LegendRow>

        <S.WeekRow>
          {WEEK_DAYS.map((day, index) => (
            <S.WeekDay key={`${day}-${index}`}>{day}</S.WeekDay>
          ))}
        </S.WeekRow>

        <S.Grid>
          {Array.from({ length: Math.ceil(daysGrid.length / 7) }).map(
            (_, rowIndex) => (
              <S.Row key={`row-${rowIndex}`}>
                {daysGrid
                  .slice(rowIndex * 7, rowIndex * 7 + 7)
                  .map((date, colIndex) => {
                    if (!date) {
                      return (
                        <S.DayCell key={`empty-${rowIndex}-${colIndex}`} />
                      );
                    }

                    const isHoliday = holidayDates.some((holiday) =>
                      isSameDay(holiday, date),
                    );
                    const isToday = isSameDay(today, date);
                    const isAbsence = absenceDates.some((absence) =>
                      isSameDay(absence, date),
                    );

                    return (
                      <S.DayCell
                        key={date.toISOString()}
                        $holiday={isHoliday}
                        $today={isToday}
                        $absence={isAbsence}
                      >
                        <S.DayText
                          $holiday={isHoliday}
                          $today={isToday}
                          $absence={isAbsence}
                        >
                          {date.getDate()}
                        </S.DayText>
                      </S.DayCell>
                    );
                  })}
              </S.Row>
            ),
          )}
        </S.Grid>
      </S.Card>

      <S.Card>
        <S.CardTitle>Próximos feriados</S.CardTitle>
        <S.List>
          {upcomingHolidays.map((holiday) => (
            <S.ListItem key={holiday.date}>
              <S.ListTitle>{holiday.name}</S.ListTitle>
              <S.ListDate>{formatDateBR(parseDate(holiday.date))}</S.ListDate>
            </S.ListItem>
          ))}
        </S.List>
      </S.Card>
    </S.Container>
  );
}
