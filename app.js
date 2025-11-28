import React, { useEffect } from "react";
import { StatusBar } from "expo-status-bar";
import 'nativewind/tailwind.css';
import { TailwindProvider } from "tailwindcss-react-native";
import { Slot } from "expo-router";
import * as Notifications from 'expo-notifications';
import { getExpoPushToken } from './utils/notifications'; // adjust path if needed

// Show foreground notifications
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

export default function App() {
  useEffect(() => {
    (async () => {
      const token = await getExpoPushToken();
      if (token) {
        console.log("📱 Expo Push Token:", token);
        // Optional: send to your backend or store it for sending pushes
      }
    })();
  }, []);

  return (
    <TailwindProvider>
      <StatusBar style="light" />
      <Slot />
    </TailwindProvider>
  );
}
