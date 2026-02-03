import { useLocalSearchParams } from "expo-router";
import React from "react";
import { Text, View } from "react-native";

export default function LogDetailScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: "#0b0f12",
        padding: 18,
        paddingTop: 40,
        gap: 10,
      }}
    >
      <Text style={{ color: "#ffffff", fontSize: 18, fontWeight: "700" }}>
        Detalhe do log
      </Text>
      <Text style={{ color: "#9ca3af", fontSize: 13 }}>
        ID: {id ?? "--"}
      </Text>
      <Text style={{ color: "#cfcfcf", fontSize: 13 }}>
        Tela placeholder. Detalhes completos podem ser adicionados depois.
      </Text>
    </View>
  );
}
