import { Tabs } from "expo-router";
import { Clock, Shield, User, UserPlus } from "lucide-react-native";
import React from "react";

export default function PublicTabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: "#1b2024",
          borderTopColor: "#2b3136",
          height: 64,
          paddingBottom: 8,
          paddingTop: 8,
        },
        tabBarActiveTintColor: "#ff6600",
        tabBarInactiveTintColor: "#9ca3af",
        tabBarLabelStyle: { fontSize: 11, fontWeight: "600" },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Ponto",
          tabBarIcon: ({ color, size }) => (
            <Clock size={size ?? 18} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="Login/index"
        options={{
          title: "Login",
          tabBarIcon: ({ color, size }) => (
            <User size={size ?? 18} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="Cadastro/index"
        options={{
          title: "Cadastro",
          tabBarIcon: ({ color, size }) => (
            <UserPlus size={size ?? 18} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="Kairos/index"
        options={{
          title: "Cadastrar rosto",
          tabBarIcon: ({ color, size }) => (
            <Shield size={size ?? 18} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
