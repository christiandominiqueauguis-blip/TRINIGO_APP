import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useNavigation } from "@react-navigation/native";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { Image, StatusBar, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import BottomNav from "../../components/BottomNav";
import { API_BASE_URL } from "../../config/api";
import LoadingModal from "../../components/LoadingModal";

export default function Profile() {
  const router = useRouter();
  const navigation = useNavigation();
  const [loading, setLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState("");

  const handleNavWithLoading = (
  path: "/home" | "/profile",
  message: string
) => {
  setLoadingMessage(message);
  setLoading(true);

  setTimeout(() => {
    setLoading(false);
    router.push(path);
  }, 1200);
};

const handleLogoutWithLoading = async () => {
  setLoadingMessage("Logging you out...");
  setLoading(true);

  await AsyncStorage.removeItem("sessionId");

  setTimeout(() => {
    setLoading(false);
    router.replace("/login");
  }, 1500);
};

  useEffect(() => {
    navigation.setOptions({
      headerShown: false,
    });
  }, [navigation]);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [image, setImage] = useState<string | null>(null);

  useEffect(() => {
    const loadProfile = async () => {
      const sessionId = await AsyncStorage.getItem("sessionId");

      if (!sessionId) return;

      const res = await fetch(`${API_BASE_URL}/api/profile/${sessionId}`);
      const data = await res.json();

      setFullName(data.fullName);
      setEmail(data.email);

      if (data.profileImage) {
        // Google images are full URLs; uploaded images are /uploads/... paths
        setImage(
          data.profileImage.startsWith("http")
            ? data.profileImage
            : `${API_BASE_URL}${data.profileImage}`
        );
      }
    };

    loadProfile();
  }, []);

  // =====================
  // PICK IMAGE
  // =====================
  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 0.7,
    });

    if (!result.canceled) {
      await uploadImage(result.assets[0].uri);
    }
  };

  const uploadImage = async (uri: string) => {
    const sessionId = await AsyncStorage.getItem("sessionId");
    if (!sessionId) return;

    setLoadingMessage("Updating profile photo...");
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("image", {
        uri,
        name: "profile.jpg",
        type: "image/jpeg",
      } as any);

      const res = await fetch(`${API_BASE_URL}/api/profile/upload/${sessionId}`, {
        method: "POST",
        body: formData,
        headers: { "Content-Type": "multipart/form-data" },
      });

      const data = await res.json();
      if (res.ok) {
        setImage(`${API_BASE_URL}${data.image}`);
      }
    } finally {
      setLoading(false);
      setLoadingMessage("");
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      <Text style={styles.header}>TriniGo</Text>

      <View style={{ flex: 1 }}>
        <View style={styles.centerContent}>
          {/* PROFILE IMAGE */}
          <View style={styles.avatarWrapper}>
            <Image
              source={
                image
                  ? { uri: image }
                  : require("../../assets/images/default-avatar.png")
              }
              style={styles.avatar}
            />

            <TouchableOpacity style={styles.cameraBtn} onPress={pickImage}>
              <Ionicons name="camera" size={18} color="#fff" />
            </TouchableOpacity>
          </View>

          {/* INFO */}
          <View style={styles.infoBox}>
            <Text style={styles.label}>Full Name:</Text>
            <Text style={styles.value}>{fullName}</Text>
          </View>

          <View style={styles.infoBox}>
            <Text style={styles.label}>Email Address:</Text>
            <Text style={styles.value}>{email}</Text>
          </View>

          {/* LOGOUT */}
          <TouchableOpacity
            style={styles.logout}
            onPress={handleLogoutWithLoading}
          >
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* BOTTOM NAV */}
      <BottomNav active="profile" onNavigate={handleNavWithLoading} />
      <LoadingModal visible={loading} message={loadingMessage} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  header: {
    fontSize: 24,
    fontWeight: "700",
    color: "#006400",
    position: "absolute",
    top: 20,
    left: 20,
  },

  avatarWrapper: {
    alignSelf: "center",
    marginBottom: 30,
  },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
  },
  cameraBtn: {
    position: "absolute",
    bottom: 0,
    right: 0,
    backgroundColor: "#006400",
    padding: 8,
    borderRadius: 20,
  },

  infoBox: {
    backgroundColor: "#f5f5f5",
    padding: 14,
    borderRadius: 10,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#116735",
  },
  label: { fontSize: 13, color: "#555" },
  value: { fontSize: 15, fontWeight: "600", marginTop: 4 },

  logout: {
    backgroundColor: "#d9534f",
    padding: 16,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 30,
  },
  logoutText: { color: "#fff", fontWeight: "700" },

  centerContent: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 20,
  },
});