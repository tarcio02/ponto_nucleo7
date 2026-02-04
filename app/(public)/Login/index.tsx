import { router } from "expo-router";
import { User } from "lucide-react-native";
import React, { useState } from "react";
import { Alert, View } from "react-native";

import * as S from "../../../components/tabs/TabsStyles";
import { setSession } from "../../../lib/authSession";
import { supabase } from "../../../lib/supabase";

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loadingLogin, setLoadingLogin] = useState(false);

  async function handleLogin() {
    if (!email.trim() || !password.trim()) {
      Alert.alert("Atencao", "Preencha email e senha.");
      return;
    }

    if (loadingLogin) return;
    setLoadingLogin(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error || !data.session) {
        throw new Error(error?.message ?? "Falha ao autenticar.");
      }

      // Mantém compatibilidade com quem usa getSession() em memória
      await setSession({
        access_token: data.session.access_token,
        refresh_token: data.session.refresh_token ?? "",
        token_type: data.session.token_type ?? "bearer",
        expires_in: data.session.expires_in ?? 0,
        user: {
          id: data.session.user.id,
          email: data.session.user.email ?? null,
        },
      });

      Alert.alert("Login", "Autenticacao enviada.", [
        {
          text: "OK",
          onPress: () => {
            setEmail("");
            setPassword("");
            router.push("/(tabs)/Profile");
          },
        },
      ]);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Falha ao autenticar.";
      Alert.alert("Erro", message);
    } finally {
      setLoadingLogin(false);
    }
  }

  return (
    <S.CodeContainer>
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
          <User size={16} color="#ff6600" />
        </View>
        <S.Title>Login</S.Title>
      </View>
      <S.Subtitle>Entre com seu email e senha.</S.Subtitle>

      <S.Card style={{ backgroundColor: "rgba(18, 24, 27, 0.7)" }}>
        <S.Input
          placeholder="Digite seu email"
          placeholderTextColor="#6b7280"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
        />
        <S.Input
          placeholder="Digite sua senha"
          placeholderTextColor="#6b7280"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />
        <S.PrimaryBtn
          onPress={handleLogin}
          style={{ backgroundColor: "#ff6600" }}
          disabled={loadingLogin}
        >
          <S.PrimaryBtnText style={{ color: "#ffffff" }}>
            {loadingLogin ? "Entrando..." : "Entrar"}
          </S.PrimaryBtnText>
        </S.PrimaryBtn>
      </S.Card>

      <S.LinkBtn onPress={() => null}>
        <S.LinkText style={{ color: "#ffffff" }}>
          Esqueci minha senha
        </S.LinkText>
      </S.LinkBtn>
    </S.CodeContainer>
  );
}
