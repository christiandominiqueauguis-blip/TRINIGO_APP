import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useNavigation } from "@react-navigation/native";
import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Alert,
  Image,
  Modal,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import BottomNav from "../../components/BottomNav";
import { API_BASE_URL } from "../../config/api";
import LoadingModal from "../../components/LoadingModal";

export default function Profile() {
  const router = useRouter();
  const navigation = useNavigation();
  const [loading, setLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState("");

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [image, setImage] = useState<string | null>(null);
  const [isGoogleUser, setIsGoogleUser] = useState(false);
  const [currentAddress, setCurrentAddress] = useState("");
  const [locLoading, setLocLoading] = useState(false);

  const [termsVisible, setTermsVisible] = useState(false);
  const [deleteVisible, setDeleteVisible] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    navigation.setOptions({ headerShown: false });
  }, [navigation]);

  useEffect(() => {
    const loadProfile = async () => {
      const sessionId = await AsyncStorage.getItem("sessionId");
      if (!sessionId) return;
      try {
        const res = await fetch(`${API_BASE_URL}/api/profile/${sessionId}`);
        const data = await res.json();
        setFullName(data.fullName || "");
        setEmail(data.email || "");
        setIsGoogleUser(data.isGoogleUser || false);
        if (data.profileImage) {
          setImage(
            data.profileImage.startsWith("http")
              ? data.profileImage
              : `${API_BASE_URL}${data.profileImage}`
          );
        }
      } catch {}
    };
    loadProfile();
  }, []);

  const handleGetLocation = async () => {
    setLocLoading(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permission Denied", "Allow location access to use this feature.");
        return;
      }
      const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const [place] = await Location.reverseGeocodeAsync({
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
      });
      if (place) {
        const parts = [place.street, place.district, place.city, place.region].filter(Boolean);
        setCurrentAddress(parts.join(", "));
      }
    } catch {
      Alert.alert("Error", "Could not get your location. Please try again.");
    } finally {
      setLocLoading(false);
    }
  };

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 0.7,
    });
    if (!result.canceled) await uploadImage(result.assets[0].uri);
  };

  const uploadImage = async (uri: string) => {
    const sessionId = await AsyncStorage.getItem("sessionId");
    if (!sessionId) return;
    setLoadingMessage("Updating photo...");
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("image", { uri, name: "profile.jpg", type: "image/jpeg" } as any);
      const res = await fetch(`${API_BASE_URL}/api/profile/upload/${sessionId}`, {
        method: "POST",
        body: formData,
        headers: { "Content-Type": "multipart/form-data" },
      });
      const data = await res.json();
      if (res.ok) setImage(`${API_BASE_URL}${data.image}`);
    } finally {
      setLoading(false);
      setLoadingMessage("");
    }
  };

  const handleLogout = async () => {
    setLoadingMessage("Logging you out...");
    setLoading(true);
    await AsyncStorage.removeItem("sessionId");
    setTimeout(() => { setLoading(false); router.replace("/login"); }, 1500);
  };

  const handleDeleteAccount = async () => {
    setDeleting(true);
    try {
      const sessionId = await AsyncStorage.getItem("sessionId");
      const res = await fetch(`${API_BASE_URL}/api/account/${sessionId}`, { method: "DELETE" });
      if (res.ok) {
        await AsyncStorage.removeItem("sessionId");
        setDeleteVisible(false);
        router.replace("/login");
      } else {
        Alert.alert("Error", "Failed to delete account. Please try again.");
      }
    } catch {
      Alert.alert("Error", "Network error. Please try again.");
    } finally {
      setDeleting(false);
    }
  };

  const handleNavWithLoading = (path: "/home" | "/profile", message: string) => {
    setLoadingMessage(message);
    setLoading(true);
    setTimeout(() => { setLoading(false); router.push(path); }, 1200);
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#116735" />

      {/* HEADER BANNER */}
      <View style={styles.banner}>
        <Text style={styles.appName}>TriniGo</Text>
        <View style={styles.avatarWrapper}>
          <Image
            source={image ? { uri: image } : require("../../assets/images/default-avatar.png")}
            style={styles.avatar}
          />
          {!isGoogleUser && (
            <TouchableOpacity style={styles.cameraBtn} onPress={pickImage}>
              <Ionicons name="camera" size={16} color="#fff" />
            </TouchableOpacity>
          )}
        </View>
        <Text style={styles.nameText}>{fullName || "—"}</Text>
        <Text style={styles.emailText}>{email}</Text>
        {isGoogleUser && (
          <View style={styles.googleBadge}>
            <Ionicons name="logo-google" size={12} color="#fff" />
            <Text style={styles.googleBadgeText}>Google Account</Text>
          </View>
        )}
      </View>

      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>

        {/* CURRENT LOCATION */}
        <Text style={styles.sectionTitle}>Location</Text>
        <View style={styles.card}>
          <View style={styles.cardRow}>
            <View style={styles.cardIcon}>
              <Ionicons name="location-outline" size={20} color="#116735" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.cardLabel}>Current Address</Text>
              <Text style={styles.cardValue}>
                {currentAddress || "Tap to detect your location"}
              </Text>
            </View>
            <TouchableOpacity onPress={handleGetLocation} disabled={locLoading}>
              <Ionicons
                name={locLoading ? "hourglass-outline" : "navigate-outline"}
                size={20}
                color="#116735"
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* ACCOUNT ACTIONS */}
        <Text style={styles.sectionTitle}>Account</Text>
        <View style={styles.card}>
          <TouchableOpacity style={styles.cardRow} onPress={() => setTermsVisible(true)}>
            <View style={styles.cardIcon}>
              <Ionicons name="document-text-outline" size={20} color="#116735" />
            </View>
            <Text style={styles.cardActionText}>Terms & Conditions</Text>
            <Ionicons name="chevron-forward" size={18} color="#bbb" />
          </TouchableOpacity>

          <View style={styles.divider} />

          <TouchableOpacity style={styles.cardRow} onPress={handleLogout}>
            <View style={styles.cardIcon}>
              <Ionicons name="log-out-outline" size={20} color="#e67e22" />
            </View>
            <Text style={[styles.cardActionText, { color: "#e67e22" }]}>Logout</Text>
            <Ionicons name="chevron-forward" size={18} color="#bbb" />
          </TouchableOpacity>

          <View style={styles.divider} />

          <TouchableOpacity style={styles.cardRow} onPress={() => setDeleteVisible(true)}>
            <View style={styles.cardIcon}>
              <Ionicons name="trash-outline" size={20} color="#d9534f" />
            </View>
            <Text style={[styles.cardActionText, { color: "#d9534f" }]}>Delete Account</Text>
            <Ionicons name="chevron-forward" size={18} color="#bbb" />
          </TouchableOpacity>
        </View>

        <View style={{ height: 20 }} />
      </ScrollView>

      {/* TERMS & CONDITIONS MODAL */}
      <Modal visible={termsVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Terms & Conditions</Text>
              <TouchableOpacity onPress={() => setTermsVisible(false)}>
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.termsText}>
                {"Welcome to TriniGo!\n\n"}
                {"1. ACCEPTANCE OF TERMS\n"}
                {"By using the TriniGo app, you agree to be bound by these Terms and Conditions. If you do not agree, please stop using the app.\n\n"}
                {"2. USE OF THE APP\n"}
                {"TriniGo is a travel companion application designed to help users explore Trinidad and Tobago. You agree to use the app only for lawful purposes.\n\n"}
                {"3. USER ACCOUNTS\n"}
                {"You are responsible for maintaining the confidentiality of your account credentials. You agree to notify us immediately of any unauthorized use of your account.\n\n"}
                {"4. PRIVACY\n"}
                {"We collect basic personal information (name, email, location) to provide our services. Your data is stored securely and is never sold to third parties.\n\n"}
                {"5. LOCATION DATA\n"}
                {"The app may request access to your device's location to provide location-based features. You can disable location access at any time in your device settings.\n\n"}
                {"6. CONTENT\n"}
                {"All content within the app, including tourist spots, accommodations, and reviews, is provided for informational purposes only.\n\n"}
                {"7. LIMITATION OF LIABILITY\n"}
                {"TriniGo is not liable for any damages arising from your use of the app or reliance on any information provided within it.\n\n"}
                {"8. CHANGES TO TERMS\n"}
                {"We reserve the right to modify these Terms at any time. Continued use of the app after changes constitutes acceptance of the new Terms.\n\n"}
                {"9. CONTACT\n"}
                {"For questions about these Terms, please contact us through the app's support channels.\n\n"}
                {"Last updated: March 2026"}
              </Text>
            </ScrollView>
            <TouchableOpacity style={styles.termsCloseBtn} onPress={() => setTermsVisible(false)}>
              <Text style={styles.termsCloseBtnText}>I Understand</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* DELETE ACCOUNT MODAL */}
      <Modal visible={deleteVisible} animationType="fade" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalBox, { padding: 28 }]}>
            <View style={styles.deleteIconWrapper}>
              <Ionicons name="trash" size={36} color="#d9534f" />
            </View>
            <Text style={styles.deleteTitle}>Delete Account</Text>
            <Text style={styles.deleteSubtitle}>
              This action is permanent and cannot be undone. All your data will be deleted.
            </Text>
            <TouchableOpacity
              style={[styles.deleteConfirmBtn, deleting && { opacity: 0.6 }]}
              onPress={handleDeleteAccount}
              disabled={deleting}
            >
              <Text style={styles.deleteConfirmText}>
                {deleting ? "Deleting..." : "Yes, Delete My Account"}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setDeleteVisible(false)} disabled={deleting}>
              <Text style={styles.deleteCancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <BottomNav active="profile" onNavigate={handleNavWithLoading} />
      <LoadingModal visible={loading} message={loadingMessage} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f4f6f8" },

  // BANNER
  banner: {
    backgroundColor: "#116735",
    paddingTop: 50,
    paddingBottom: 30,
    alignItems: "center",
  },
  appName: {
    color: "rgba(255,255,255,0.7)",
    fontSize: 13,
    fontWeight: "600",
    letterSpacing: 2,
    marginBottom: 16,
  },
  avatarWrapper: { position: "relative", marginBottom: 12 },
  avatar: {
    width: 96,
    height: 96,
    borderRadius: 48,
    borderWidth: 3,
    borderColor: "#fff",
  },
  cameraBtn: {
    position: "absolute",
    bottom: 2,
    right: 2,
    backgroundColor: "#0a4d27",
    padding: 7,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: "#fff",
  },
  nameText: { color: "#fff", fontSize: 18, fontWeight: "700", marginBottom: 4 },
  emailText: { color: "rgba(255,255,255,0.8)", fontSize: 13 },
  googleBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 8,
    backgroundColor: "rgba(255,255,255,0.2)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  googleBadgeText: { color: "#fff", fontSize: 11, fontWeight: "600" },

  // BODY
  body: { padding: 16, paddingBottom: 100 },
  sectionTitle: {
    fontSize: 12,
    fontWeight: "700",
    color: "#999",
    letterSpacing: 1,
    marginBottom: 8,
    marginTop: 16,
    marginLeft: 4,
  },

  // CARD
  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  cardRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  cardIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: "#f0f9f4",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  cardLabel: { fontSize: 11, color: "#999", marginBottom: 2 },
  cardValue: { fontSize: 13, color: "#333", fontWeight: "500" },
  cardActionText: { flex: 1, fontSize: 15, color: "#222", fontWeight: "500" },
  divider: { height: 1, backgroundColor: "#f0f0f0", marginLeft: 64 },

  // MODALS
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  modalBox: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    maxHeight: "85%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  modalTitle: { fontSize: 18, fontWeight: "700", color: "#116735" },

  // TERMS
  termsText: { fontSize: 14, color: "#444", lineHeight: 22 },
  termsCloseBtn: {
    backgroundColor: "#116735",
    borderRadius: 12,
    padding: 14,
    alignItems: "center",
    marginTop: 16,
  },
  termsCloseBtnText: { color: "#fff", fontWeight: "700", fontSize: 15 },

  // DELETE
  deleteIconWrapper: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: "#fff0f0",
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
    marginBottom: 16,
  },
  deleteTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#d9534f",
    textAlign: "center",
    marginBottom: 8,
  },
  deleteSubtitle: {
    fontSize: 14,
    color: "#666",
    textAlign: "center",
    lineHeight: 20,
    marginBottom: 24,
  },
  deleteConfirmBtn: {
    backgroundColor: "#d9534f",
    borderRadius: 12,
    padding: 14,
    alignItems: "center",
    marginBottom: 12,
  },
  deleteConfirmText: { color: "#fff", fontWeight: "700", fontSize: 15 },
  deleteCancelText: { color: "#999", textAlign: "center", fontSize: 14, paddingVertical: 8 },
});
