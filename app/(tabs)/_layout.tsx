import { router, Tabs, useSegments } from "expo-router";
import {
  Bell,
  CalendarDays,
  Clock,
  LogOut,
  ScanFace,
  User,
} from "lucide-react-native";
import React, { useEffect } from "react";
import { View } from "react-native";

import { getSession } from "../../lib/authSession";
import { bootstrapSession } from "../../lib/authSession";
import { useHasFace } from "../../lib/faceStatus";

export default function TabLayout() {
  const segments = useSegments();
  const activeTab = segments[1];
  const hasFace = useHasFace();
  const showTabBar =
    activeTab === undefined ||
    activeTab === "Profile" ||
    activeTab === "Agenda" ||
    activeTab === "Kairos" ||
    activeTab === "Sair";

  useEffect(() => {
    void bootstrapSession();
  }, []);

  useEffect(() => {
    if (!getSession()) {
      router.replace("/(public)/Login");
    }
  }, [segments]);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: [
          {
            backgroundColor: "#1b2024",
            borderTopColor: "#2b3136",
            height: 64,
            paddingBottom: 8,
            paddingTop: 8,
          },
          { display: showTabBar ? "flex" : "none" },
        ],
        tabBarActiveTintColor: "#f59e0b",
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
        name="Profile/index"
        options={{
          title: "Perfil",
          tabBarIcon: ({ color, size }) => (
            <User size={size ?? 18} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="Agenda/index"
        options={{
          title: "Agenda",
          tabBarIcon: ({ color, size }) => (
            <CalendarDays size={size ?? 18} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="Kairos/index"
        options={{
          title: "Cadastro de face",
          tabBarIcon: ({ color, size }) => (
            <View style={{ position: "relative" }}>
              <ScanFace size={size ?? 18} color={color} />
              {hasFace === false && (
                <View
                  style={{
                    position: "absolute",
                    top: -6,
                    right: -10,
                    width: 16,
                    height: 16,
                    borderRadius: 8,
                    backgroundColor: "#ff6600",
                    borderWidth: 1,
                    borderColor: "#ff6600",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Bell size={10} color="#ffffff" />
                </View>
              )}
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="Sair/index"
        options={{
          title: "Sair",
          tabBarIcon: ({ color, size }) => (
            <LogOut size={size ?? 18} color={color} />
          ),
        }}
      />

      <Tabs.Screen name="Camera/index" options={{ href: null }} />
      <Tabs.Screen name="Result/index" options={{ href: null }} />
      <Tabs.Screen name="Avisos/index" options={{ href: null }} />
      <Tabs.Screen name="Login/index" options={{ href: null }} />
    </Tabs>
  );
}
