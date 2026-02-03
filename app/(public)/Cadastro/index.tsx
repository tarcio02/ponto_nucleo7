import * as ImagePicker from "expo-image-picker";
import { UserPlus } from "lucide-react-native";
import React, { useState } from "react";
import { Alert, View } from "react-native";

import * as S from "../../../components/tabs/CadastroStyles";
import { signupWithProfile } from "../../../lib/signupWithProfile";

export default function CadastroScreen() {
  const imageMediaType =
    ImagePicker.MediaType?.Images ?? ImagePicker.MediaTypeOptions.Images;
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [employeeCode, setEmployeeCode] = useState("");
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [loadingCapture, setLoadingCapture] = useState(false);
  const [photoBase64, setPhotoBase64] = useState<string | null>(null);
  const [photoMime, setPhotoMime] = useState<string | null>(null);
  const [loadingRegister, setLoadingRegister] = useState(false);
  const [savedProfile, setSavedProfile] = useState<{
    name: string;
    code: string;
  } | null>(null);

  async function handlePickImage() {
    try {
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
          imageMediaType === ImagePicker.MediaTypeOptions.Images
            ? imageMediaType
            : [imageMediaType],
        base64: true,
        quality: 0.7,
        allowsEditing: true,
        aspect: [4, 5],
      });

      if (!result.canceled && result.assets?.[0]?.uri) {
        const asset = result.assets[0];
        setPhotoUri(asset.uri);
        setPhotoBase64(asset.base64 ?? null);
        setPhotoMime(asset.mimeType ?? null);
      }
    } catch (err) {
      console.error("ImagePicker library error:", err);
      const message =
        err instanceof Error
          ? err.message
          : "Falha ao selecionar a imagem.";
      Alert.alert("Erro", message);
    }
  }

  async function handleTakePhoto() {
    try {
      const camPerm = await ImagePicker.requestCameraPermissionsAsync();
      if (!camPerm.granted) {
        Alert.alert("Permissao necessaria", "Autorize o acesso a camera.");
        return;
      }

      if (loadingCapture) return;
      setLoadingCapture(true);

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes:
          imageMediaType === ImagePicker.MediaTypeOptions.Images
            ? imageMediaType
            : [imageMediaType],
        base64: true,
        quality: 0.7,
        allowsEditing: true,
        aspect: [4, 5],
      });

      if (!result.canceled && result.assets?.[0]?.uri) {
        const asset = result.assets[0];
        setPhotoUri(asset.uri);
        setPhotoBase64(asset.base64 ?? null);
        setPhotoMime(asset.mimeType ?? null);
        setLoadingCapture(false);
        return;
      }

      setLoadingCapture(false);
    } catch (err) {
      setLoadingCapture(false);
      console.error("ImagePicker camera error:", err);
      const message =
        err instanceof Error ? err.message : "Falha ao capturar a imagem.";
      Alert.alert("Erro", message);
    }
  }

  async function handleRegister() {
    if (!fullName.trim() || !email.trim() || !password.trim()) {
      Alert.alert("Atencao", "Preencha nome, email e senha.");
      return;
    }
    if (!employeeCode.trim()) {
      Alert.alert("Atencao", "Preencha o codigo do colaborador.");
      return;
    }
    if (!photoUri || !photoBase64) {
      Alert.alert("Atencao", "Envie uma foto para continuar.");
      return;
    }

    if (loadingRegister) return;
    setLoadingRegister(true);

    try {
      const data = await signupWithProfile({
        full_name: fullName.trim(),
        email: email.trim(),
        password,
        employee_code: employeeCode.trim(),
        avatar_base64: photoBase64,
        avatar_mime: photoMime ?? "image/jpeg",
      });

      setSavedProfile({ name: fullName.trim(), code: employeeCode.trim() });
      console.log("signup-with-profile:", data);
      Alert.alert("Cadastro", "Cadastro concluido.");
      setFullName("");
      setEmail("");
      setPassword("");
      setEmployeeCode("");
      setPhotoUri(null);
      setPhotoBase64(null);
      setPhotoMime(null);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Nao foi possivel concluir o cadastro.";
      Alert.alert("Erro", message);
    } finally {
      setLoadingRegister(false);
    }
  }

  return (
    <S.Container>
      <S.Header>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
          }}
        >
          <View
            style={{
              width: 30,
              height: 30,
              borderRadius: 15,
              backgroundColor: "rgba(255, 102, 0, 0.45)",
              borderWidth: 1,
              borderColor: "#ff6600",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <UserPlus size={16} color="#ff6600" />
          </View>
          <S.Title>Cadastro de usuario</S.Title>
        </View>
        <S.Subtitle>Preencha seus dados para criar o perfil.</S.Subtitle>
      </S.Header>

      <S.Card>
        <S.Label>Nome completo</S.Label>
        <S.Input
          placeholder="Digite seu nome"
          placeholderTextColor="#6b7280"
          value={fullName}
          onChangeText={setFullName}
        />

        <S.Label>Email</S.Label>
        <S.Input
          placeholder="Digite seu email"
          placeholderTextColor="#6b7280"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
        />

        <S.Label>Senha</S.Label>
        <S.Input
          placeholder="Digite sua senha"
          placeholderTextColor="#6b7280"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        <S.Label>Codigo do colaborador</S.Label>
        <S.Input
          placeholder="Somente numeros"
          placeholderTextColor="#6b7280"
          value={employeeCode}
          onChangeText={(value: string) =>
            setEmployeeCode(value.replace(/\D/g, ""))
          }
          keyboardType="number-pad"
        />
      </S.Card>

      <S.Card>
        <S.Label>Foto do usuario</S.Label>
        <S.PhotoBox onPress={handlePickImage}>
          {photoUri ? (
            <S.PhotoImage source={{ uri: photoUri }} />
          ) : (
            <S.PhotoHint>Toque para enviar uma foto</S.PhotoHint>
          )}
        </S.PhotoBox>

        <S.PhotoActions>
          <S.PhotoBtn onPress={handlePickImage}>
            <S.PhotoBtnText>Enviar foto</S.PhotoBtnText>
          </S.PhotoBtn>
          <S.PhotoBtn onPress={handleTakePhoto}>
            <S.PhotoBtnText>
              {loadingCapture ? "Abrindo..." : "Tirar foto"}
            </S.PhotoBtnText>
          </S.PhotoBtn>
        </S.PhotoActions>
      </S.Card>

      <S.PrimaryBtn
        onPress={handleRegister}
        style={{ backgroundColor: "#ff6600" }}
        disabled={loadingRegister}
      >
        <S.PrimaryBtnText style={{ color: "#ffffff" }}>
          {loadingRegister ? "Cadastrando..." : "Cadastrar"}
        </S.PrimaryBtnText>
      </S.PrimaryBtn>
    </S.Container>
  );
}
