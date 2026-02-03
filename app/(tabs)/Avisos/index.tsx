import React from "react";
import { StyleSheet, Text, View } from "react-native";

export default function AvisosScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Avisos</Text>
      <Text style={styles.subtitle}>Em breve</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0b0f12",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  title: {
    color: "#ffffff",
    fontSize: 20,
    fontWeight: "700",
  },
  subtitle: {
    color: "#9ca3af",
    fontSize: 13,
  },
});
