import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import React, { useEffect, useRef } from "react";
import { ActivityIndicator, Animated, Image, StyleSheet, View } from "react-native";
import { API_BASE_URL } from "../../config/api";

export default function SplashScreen() {
  const router = useRouter();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.7)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1200,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 3,
        tension: 40,
        useNativeDriver: true,
      }),
    ]).start();

    const checkSession = async () => {
      try {
        const sessionId = await AsyncStorage.getItem("sessionId");
        if (sessionId) {
          const res = await fetch(`${API_BASE_URL}/api/profile/${sessionId}`);
          if (res.ok) {
            router.replace("/home");
            return;
          }
          // Session invalid — clear it
          await AsyncStorage.removeItem("sessionId");
        }
      } catch {
        // Network error — fall through to onboarding
      }
      router.replace("/onboarding");
    };

    const timer = setTimeout(checkSession, 1500);
    return () => clearTimeout(timer);
  }, [fadeAnim, scaleAnim, router]);

  return (
    <View style={styles.container}>
      <Animated.View
        style={{
          opacity: fadeAnim,
          transform: [{ scale: scaleAnim }],
        }}
      >
        <Image
          source={require("../../assets/images/trinigo-logo.png")}
          style={styles.logo}
        />
      </Animated.View>

      <ActivityIndicator size="large" color="#fff" style={{ marginTop: 30 }} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#116735",
    justifyContent: "center",
    alignItems: "center",
  },
  logo: {
    width: 150,
    height: 150,
    resizeMode: "cover",
    borderRadius: 999,
    overflow: "hidden",
  },
});