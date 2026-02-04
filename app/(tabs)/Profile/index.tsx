import { AlertTriangle, Clock, FileSpreadsheet } from "lucide-react-native";
import * as DocumentPicker from "expo-document-picker";
import * as ImagePicker from "expo-image-picker";
import React, { useEffect, useMemo, useState } from "react";
import { Alert, Keyboard, Pressable, StyleSheet } from "react-native";

import ActivityLogList from "../../../components/activity-log/ActivityLogList";
import * as S from "../../../components/tabs/ProfileStyles";
import { bootstrapSession } from "../../../lib/authSession";
import { setHasFace } from "../../../lib/faceStatus";
import {
  getAvatarUrl,
  getBankHoursBalance,
  getFaceEnrolled,
  getProfile,
  getUser,
} from "../../../lib/supabaseAuth";
import { supabase } from "../../../lib/supabase";

type BalanceStatus = "positive" | "negative" | "neutral";
export default function ProfileScreen() {
  function formatDateInput(value: string) {
    const digits = value.replace(/\D/g, "").slice(0, 8);
    const parts = [];
    if (digits.length >= 2) parts.push(digits.slice(0, 2));
    else if (digits.length > 0) parts.push(digits);
    if (digits.length >= 4) parts.push(digits.slice(2, 4));
    else if (digits.length > 2) parts.push(digits.slice(2));
    if (digits.length > 4) parts.push(digits.slice(4));
    return parts.join("/");
  }

  const [hasFace, setHasFaceState] = useState<boolean | null>(null);
  const [justifyOpen, setJustifyOpen] = useState(false);
  const [justifyTitle, setJustifyTitle] = useState("");
  const [justifyDescription, setJustifyDescription] = useState("");
  const [justifyStartDate, setJustifyStartDate] = useState("");
  const [justifyEndDate, setJustifyEndDate] = useState("");
  const [justifyUploadOpen, setJustifyUploadOpen] = useState(false);
  const [justifyAttachmentName, setJustifyAttachmentName] = useState("");
  const [receiveOpen, setReceiveOpen] = useState(false);
  const [receiveMode, setReceiveMode] = useState<"timeoff" | "sell">("timeoff");
  const [receiveStartDate, setReceiveStartDate] = useState("");
  const [receiveEndDate, setReceiveEndDate] = useState("");
  const [balanceMinutes, setBalanceMinutes] = useState<number | null>(null);
  const [keyboardVisible, setKeyboardVisible] = useState(false);
  const [employee, setEmployee] = useState<{
    name: string;
    role: string;
    avatarUrl: string;
    online: boolean;
  }>({
    name: "Carregando...",
    role: "Carregando...",
    avatarUrl: "https://i.pravatar.cc/200?img=32",
    online: false,
  });
  const balance = balanceMinutes ?? 0;
  const balanceStatus: BalanceStatus =
    balance > 0 ? "positive" : balance < 0 ? "negative" : "neutral";

  const { balanceValue, balanceLabel } = useMemo(() => {
    const abs = Math.abs(balance);
    const hours = Math.floor(abs / 60);
    const minutes = abs % 60;
    const pad = (n: number) => String(n).padStart(2, "0");
    const value = `${pad(hours)}:${pad(minutes)}`;
    const label =
      balance > 0
        ? "Horas a receber"
        : balance < 0
          ? "Horas a pagar"
          : "Em dia";
    return { balanceValue: value, balanceLabel: label };
  }, [balance]);

  useEffect(() => {
    void bootstrapSession();
  }, []);

  useEffect(() => {
    const showSub = Keyboard.addListener("keyboardDidShow", () =>
      setKeyboardVisible(true),
    );
    const hideSub = Keyboard.addListener("keyboardDidHide", () =>
      setKeyboardVisible(false),
    );

    const run = async () => {
      try {
        // recupera/refresh a sessão
        let { data: sessionData, error: sessionErr } =
          await supabase.auth.getSession();
        let session = sessionData?.session;
        if (sessionErr || !session) {
          const refresh = await supabase.auth.refreshSession();
          session = refresh.data?.session ?? null;
        }
        if (!session?.access_token) {
          throw new Error("Usuario nao autenticado");
        }
        const accessToken = session.access_token;

        const user = await getUser(accessToken);
        if (!user) throw new Error("Usuario nao autenticado");

        const profile = await getProfile(user.id, accessToken);
        if (!profile.active) {
          throw new Error("Usuario inativo");
        }

        try {
          const faceEnrolled = await getFaceEnrolled(user.id, accessToken);
          setHasFaceState(faceEnrolled ?? null);
          setHasFace(faceEnrolled ?? null);
        } catch {
          setHasFaceState(null);
          setHasFace(null);
        }

        const avatarUrl =
          (await getAvatarUrl(profile.avatar_url, accessToken)) ??
          "https://i.pravatar.cc/200?img=32";

        setEmployee({
          name: profile.full_name,
          role: profile.job_title ?? "Colaborador",
          avatarUrl,
          online: true,
        });

        // banco de horas usando o mesmo token
        try {
          const bankBalance = await getBankHoursBalance(accessToken);
          setBalanceMinutes(bankBalance);
        } catch (err) {
          const message =
            err instanceof Error
              ? err.message
              : "Falha ao carregar banco de horas.";
          Alert.alert("Erro", message);
          setBalanceMinutes(0);
        }
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Falha ao carregar perfil.";
        Alert.alert("Erro", message);
      }
    };

    run();

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  function closeReceiveModal() {
    Keyboard.dismiss();
    setReceiveOpen(false);
  }

  function closeJustifyModal() {
    Keyboard.dismiss();
    setJustifyUploadOpen(false);
    setJustifyOpen(false);
  }

  async function handlePickJustifyDocument() {
    try {
      setJustifyUploadOpen(false);
      Keyboard.dismiss();
      await new Promise((resolve) => setTimeout(resolve, 200));
      const result = await DocumentPicker.getDocumentAsync({
        type: ["application/pdf"],
        multiple: false,
        copyToCacheDirectory: true,
      });
      if (result.canceled) return;

      const asset =
        "assets" in result ? result.assets?.[0] : (result as any);
      const name = String(asset?.name ?? "arquivo.pdf");
      setJustifyAttachmentName(name);
      setJustifyUploadOpen(false);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Falha ao selecionar arquivo.";
      Alert.alert("Erro", message);
    }
  }

  async function handlePickJustifyPhoto() {
    try {
      setJustifyUploadOpen(false);
      Keyboard.dismiss();
      await new Promise((resolve) => setTimeout(resolve, 200));
      const mediaPerm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!mediaPerm.granted) {
        Alert.alert(
          "Permissao necessaria",
          "Autorize o acesso a galeria de fotos.",
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes:
          ImagePicker.MediaType?.Images ?? ImagePicker.MediaTypeOptions.Images,
        quality: 0.7,
      });

      if (!result.canceled && result.assets?.[0]) {
        const asset = result.assets[0];
        setJustifyAttachmentName(
          String(asset.fileName ?? asset.uri?.split("/").pop() ?? "foto.jpg"),
        );
        setJustifyUploadOpen(false);
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Falha ao selecionar a imagem.";
      Alert.alert("Erro", message);
    }
  }

  return (
    <S.Container>
      <ActivityLogList
        header={
          <>
            <S.ProfileHeader>
              <S.Avatar source={{ uri: employee.avatarUrl }} />
              <S.ProfileInfo>
                <S.ProfileName>{employee.name}</S.ProfileName>
                <S.ProfileRole>{employee.role}</S.ProfileRole>
                <S.OnlinePill>
                  <S.OnlineDot $active={employee.online} />
                  <S.OnlineText>
                    {employee.online ? "Online" : "Offline"}
                  </S.OnlineText>
                </S.OnlinePill>
              </S.ProfileInfo>
            </S.ProfileHeader>

            {hasFace === false && (
              <S.WarningCard>
                <S.WarningHeader>
                  <S.WarningIconWrap>
                    <AlertTriangle size={16} color="#ff6600" />
                  </S.WarningIconWrap>
                  <S.WarningTitle>Face não cadastrada!</S.WarningTitle>
                </S.WarningHeader>
                <S.WarningText>
                  Clique no botão na barra de pesquisa inferior para cadastrar
                  seu rosto em nosso banco de dados.
                </S.WarningText>
              </S.WarningCard>
            )}

            {hasFace !== false && (
              <S.BankCard $status={balanceStatus}>
                <S.BankTopRow>
                  <Clock size={16} color="#e5e7eb" />
                  <S.BankTitle>Banco de horas</S.BankTitle>
                </S.BankTopRow>
                <S.BankValueRow>
                  <S.BankValue>{balanceValue}</S.BankValue>
                  <S.BankUnit>horas</S.BankUnit>
                </S.BankValueRow>
                <S.BankSubtitle $status={balanceStatus}>
                  {balanceLabel}
                </S.BankSubtitle>
              </S.BankCard>
            )}

            <S.HeaderActions
              style={{ opacity: hasFace === false ? 0.5 : 1 }}
              pointerEvents={hasFace === false ? "none" : "auto"}
            >
              <S.HeaderBtn
                onPress={() => setJustifyOpen(true)}
                disabled={hasFace === false}
              >
                <S.PrimaryBtnRow style={{ gap: 4 }}>
                  <FileSpreadsheet size={14} color="#ffffff" />
                  <S.HeaderBtnText>Justificar</S.HeaderBtnText>
                </S.PrimaryBtnRow>
              </S.HeaderBtn>
              <S.HeaderBtn
                onPress={() => setReceiveOpen(true)}
                disabled={hasFace === false}
              >
                <S.PrimaryBtnRow style={{ gap: 4 }}>
                  <Clock size={14} color="#ffffff" />
                  <S.HeaderBtnText>Receber horas</S.HeaderBtnText>
                </S.PrimaryBtnRow>
              </S.HeaderBtn>
            </S.HeaderActions>
          </>
        }
      />

      <S.Modal
        visible={receiveOpen}
        transparent
        animationType="fade"
        onRequestClose={closeReceiveModal}
      >
        <S.ModalOverlay>
          <Pressable
            style={styles.modalBackdrop}
            onPress={() => {
              if (keyboardVisible) {
                Keyboard.dismiss();
                return;
              }
              closeReceiveModal();
            }}
          />
          <S.ModalCard>
            <S.WarningHeader>
              <S.WarningIconWrap>
                <Clock size={16} color="#ff6600" />
              </S.WarningIconWrap>
              <S.ModalTitle>Receber horas</S.ModalTitle>
            </S.WarningHeader>

            <S.ToggleRow>
              <S.ToggleBtn
                onPress={() => setReceiveMode("timeoff")}
                $active={receiveMode === "timeoff"}
              >
                <S.ToggleOption>
                  <S.ToggleRadio $active={receiveMode === "timeoff"} />
                  <S.ToggleText $active={receiveMode === "timeoff"}>
                    Marcar folga
                  </S.ToggleText>
                </S.ToggleOption>
              </S.ToggleBtn>
              <S.ToggleBtn
                onPress={() => setReceiveMode("sell")}
                $active={receiveMode === "sell"}
              >
                <S.ToggleOption>
                  <S.ToggleRadio $active={receiveMode === "sell"} />
                  <S.ToggleText $active={receiveMode === "sell"}>
                    Receber em salario
                  </S.ToggleText>
                </S.ToggleOption>
              </S.ToggleBtn>
            </S.ToggleRow>

            <S.Input
              placeholder="Data inicio (dd/mm/aaaa)"
              placeholderTextColor="#777"
              value={receiveStartDate}
              onChangeText={setReceiveStartDate}
              editable={receiveMode !== "sell"}
              $disabled={receiveMode === "sell"}
              keyboardType="number-pad"
              maxLength={10}
            />
            <S.Input
              placeholder="Data fim (dd/mm/aaaa)"
              placeholderTextColor="#777"
              value={receiveEndDate}
              onChangeText={setReceiveEndDate}
              editable={receiveMode !== "sell"}
              $disabled={receiveMode === "sell"}
              keyboardType="number-pad"
              maxLength={10}
            />

            <S.ModalActions>
              <S.ModalGhostBtn onPress={closeReceiveModal}>
                <S.ModalGhostText>Cancelar</S.ModalGhostText>
              </S.ModalGhostBtn>
              <S.ModalPrimaryBtn onPress={closeReceiveModal}>
                <S.ModalPrimaryText>Enviar</S.ModalPrimaryText>
              </S.ModalPrimaryBtn>
            </S.ModalActions>
          </S.ModalCard>
        </S.ModalOverlay>
      </S.Modal>

      <S.Modal
        visible={justifyOpen}
        transparent
        animationType="fade"
        onRequestClose={closeJustifyModal}
      >
        <S.ModalOverlay>
          <Pressable
            style={styles.modalBackdrop}
            onPress={() => {
              if (keyboardVisible) {
                Keyboard.dismiss();
                return;
              }
              closeJustifyModal();
            }}
          />
          <S.ModalCard>
            <S.WarningHeader>
              <S.WarningIconWrap>
                <FileSpreadsheet size={16} color="#ff6600" />
              </S.WarningIconWrap>
              <S.ModalTitle>Justificativa</S.ModalTitle>
            </S.WarningHeader>

            <S.Input
              placeholder="Titulo da justificativa"
              placeholderTextColor="#777"
              value={justifyTitle}
              onChangeText={setJustifyTitle}
            />

            <S.UploadArea onPress={() => setJustifyUploadOpen(true)}>
              <S.UploadText>
                {justifyAttachmentName
                  ? justifyAttachmentName
                  : "Enviar arquivo (PDF ou imagem)"}
              </S.UploadText>
            </S.UploadArea>

            <S.Input
              placeholder="Data inicio (dd/mm/aaaa)"
              placeholderTextColor="#777"
              value={justifyStartDate}
              onChangeText={(value) =>
                setJustifyStartDate(formatDateInput(value))
              }
              keyboardType="number-pad"
              maxLength={10}
            />
            <S.Input
              placeholder="Data fim (dd/mm/aaaa)"
              placeholderTextColor="#777"
              value={justifyEndDate}
              onChangeText={(value) => setJustifyEndDate(formatDateInput(value))}
              keyboardType="number-pad"
              maxLength={10}
            />

            <S.TextArea
              placeholder="Descreva sua justificativa"
              placeholderTextColor="#777"
              value={justifyDescription}
              onChangeText={setJustifyDescription}
              multiline
              textAlignVertical="top"
            />

            <S.ModalActions>
              <S.ModalGhostBtn onPress={closeJustifyModal}>
                <S.ModalGhostText>Cancelar</S.ModalGhostText>
              </S.ModalGhostBtn>
              <S.ModalPrimaryBtn onPress={closeJustifyModal}>
                <S.ModalPrimaryText>Enviar</S.ModalPrimaryText>
              </S.ModalPrimaryBtn>
            </S.ModalActions>
          </S.ModalCard>
        </S.ModalOverlay>
      </S.Modal>

      <S.Modal
        visible={justifyUploadOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setJustifyUploadOpen(false)}
      >
        <S.ModalOverlay>
          <Pressable
            style={styles.modalBackdrop}
            onPress={() => {
              Keyboard.dismiss();
              setJustifyUploadOpen(false);
            }}
          />
          <S.ModalCard>
            <S.ModalTitle>Enviar arquivo</S.ModalTitle>
            <S.ModalActions>
              <S.ModalGhostBtn onPress={handlePickJustifyDocument}>
                <S.ModalGhostText>Escolher arquivos</S.ModalGhostText>
              </S.ModalGhostBtn>
              <S.ModalPrimaryBtn onPress={handlePickJustifyPhoto}>
                <S.ModalPrimaryText>Enviar foto</S.ModalPrimaryText>
              </S.ModalPrimaryBtn>
            </S.ModalActions>
          </S.ModalCard>
        </S.ModalOverlay>
      </S.Modal>
    </S.Container>
  );
}

const styles = StyleSheet.create({
  modalBackdrop: {
    ...StyleSheet.absoluteFillObject,
  },
});
