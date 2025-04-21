import React from "react";
import { StatusBar } from "expo-status-bar";
import 'nativewind/tailwind.css';
import { TailwindProvider } from "tailwindcss-react-native";
import { Slot } from "expo-router";

export default function App() {
  return (
    <TailwindProvider>
      <StatusBar style="light" />
      <Slot />
    </TailwindProvider>
  );
}
 
