import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import BottomNav from "../../components/BottomNav";
import { useState } from "react";
import LoadingModal from "../../components/LoadingModal";

export default function Home() {
  const router = useRouter();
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

  return (
    <View style={styles.container}>
      {/* HEADER */}
      <View style={styles.header}>
        <Text style={styles.logo}>TriniGo</Text>

        <Ionicons name="notifications-outline" size={22} color="#fff" />
      </View>

      {/* HEADER SEPARATOR */}
      <View style={styles.headerDivider} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* ACCOMMODATIONS CARD */}
        <View style={styles.card}>
          <Image
            source={require("../../assets/images/accommodation.png")}
            style={styles.cardImage}
          />
          <View style={styles.cardOverlay}>
            <Text style={styles.cardTitle}>Accommodations</Text>
            <Text style={styles.cardDesc}>
              Find the perfect place to stay for your trip.
            </Text>
          </View>

          <TouchableOpacity
            style={styles.exploreBtn}
            onPress={() => router.push("/accommodations")}
          >
            <Text style={styles.exploreText}>Explore</Text>
          </TouchableOpacity>
        </View>

        {/* TOURIST SPOTS CARD */}
        <View style={styles.card}>
          <Image
            source={require("../../assets/images/tourist.png")}
            style={styles.cardImage}
          />
          <View style={styles.cardOverlay}>
            <Text style={styles.cardTitle}>Tourist Spots</Text>
            <Text style={styles.cardDesc}>
              Discover breathtaking attractions and local gems.
            </Text>
          </View>

          <TouchableOpacity
            style={styles.exploreBtn}
            onPress={() => router.push("/tourist_spots")}
          >
            <Text style={styles.exploreText}>Explore</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* BOTTOM NAV */}
      <BottomNav active="home" onNavigate={handleNavWithLoading} />
      <LoadingModal visible={loading} message={loadingMessage} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#116735" },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingTop: 28,
    paddingBottom: 12,
    alignItems: "center",
  },

  logo: {
    fontSize: 26,
    fontWeight: "700",
    color: "#ffffff",
  },

  card: {
    margin: 16,
    borderRadius: 14,
    overflow: "hidden",
    backgroundColor: "#000",
  },

  cardImage: {
    width: "100%",
    height: 200,
  },

  cardOverlay: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
  },

  cardTitle: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "700",
  },

  cardDesc: {
    color: "#fff",
    fontSize: 13,
    marginTop: 4,
  },

  exploreBtn: {
    backgroundColor: "#0057b7",
    paddingVertical: 14,
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 10,
    alignItems: "center",
  },

  exploreText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 16,
  },

  bottomNav: {
    flexDirection: "row",
    justifyContent: "space-around",
    padding: 14,
    backgroundColor: "#0057b7",
  },

  logoImage: {
    width: 110,
    height: 32,
    resizeMode: "contain",
  },

  scrollContent: {
    paddingTop: 12,
    paddingBottom: 20,
  },

  headerDivider: {
    height: 2,
    marginHorizontal: 16,
    borderRadius: 10,
    backgroundColor: "rgba(0,0,0,0.2)",
  },
});