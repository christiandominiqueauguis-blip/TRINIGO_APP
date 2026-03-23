import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  Dimensions,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import BottomNav from "../../components/BottomNav";
import LoadingModal from "../../components/LoadingModal";

const { width } = Dimensions.get("window");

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
      <LinearGradient
        colors={["#0a4d2e", "#116735"]}
        style={styles.header}
      >
        <View style={styles.headerLeft}>
          <Image
            source={require("../../assets/images/trinigo-logo.png")}
            style={styles.headerLogo}
          />
          <View>
            <Text style={styles.headerGreeting}>Welcome to</Text>
            <Text style={styles.logo}>TriniGo</Text>
          </View>
        </View>
        <TouchableOpacity style={styles.notifBtn}>
          <Ionicons name="notifications-outline" size={22} color="#fff" />
        </TouchableOpacity>
      </LinearGradient>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* HERO BANNER */}
        <LinearGradient
          colors={["#0d5c30", "#1a8a4a"]}
          style={styles.heroBanner}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={styles.heroTextBlock}>
            <Text style={styles.heroTitle}>Explore Trinidad,{"\n"}Bohol</Text>
            <Text style={styles.heroSub}>
              Discover hidden gems, cozy stays, and unforgettable experiences.
            </Text>
          </View>
          <Image
            source={require("../../assets/images/trinigo-logo.png")}
            style={styles.heroImage}
          />
        </LinearGradient>

        {/* SECTION LABEL */}
        <View style={styles.sectionRow}>
          <Text style={styles.sectionTitle}>Explore Categories</Text>
        </View>

        {/* ACCOMMODATIONS CARD */}
        <TouchableOpacity
          activeOpacity={0.92}
          style={styles.card}
          onPress={() => router.push("/accommodations")}
        >
          <Image
            source={require("../../assets/images/accommodation.png")}
            style={styles.cardImage}
          />
          <LinearGradient
            colors={["transparent", "rgba(0,0,0,0.82)"]}
            style={styles.cardGradient}
          >
            <View style={styles.cardBadge}>
              <Ionicons name="bed-outline" size={13} color="#fff" />
              <Text style={styles.cardBadgeText}>Accommodations</Text>
            </View>
            <Text style={styles.cardTitle}>Find Your Stay</Text>
            <Text style={styles.cardDesc}>
              Browse hotels, resorts, and guesthouses in Trinidad, Bohol — rated by real travelers.
            </Text>
            <View style={styles.cardFooter}>
              <View style={styles.chipRow}>
                <View style={styles.chip}>
                  <Ionicons name="star" size={11} color="#f5c518" />
                  <Text style={styles.chipText}>Top Rated</Text>
                </View>
                <View style={styles.chip}>
                  <Ionicons name="shield-checkmark-outline" size={11} color="#4ade80" />
                  <Text style={styles.chipText}>Verified</Text>
                </View>
              </View>
              <View style={styles.exploreBtn}>
                <Text style={styles.exploreText}>Explore</Text>
                <Ionicons name="arrow-forward" size={14} color="#fff" />
              </View>
            </View>
          </LinearGradient>
        </TouchableOpacity>

        {/* TOURIST SPOTS CARD */}
        <TouchableOpacity
          activeOpacity={0.92}
          style={styles.card}
          onPress={() => router.push("/tourist_spots")}
        >
          <Image
            source={require("../../assets/images/tourist.png")}
            style={styles.cardImage}
          />
          <LinearGradient
            colors={["transparent", "rgba(0,30,80,0.85)"]}
            style={styles.cardGradient}
          >
            <View style={[styles.cardBadge, { backgroundColor: "rgba(0,87,183,0.75)" }]}>
              <Ionicons name="location-outline" size={13} color="#fff" />
              <Text style={styles.cardBadgeText}>Tourist Spots</Text>
            </View>
            <Text style={styles.cardTitle}>Discover Attractions</Text>
            <Text style={styles.cardDesc}>
              From scenic waterfalls to historic landmarks — explore the best of Trinidad, Bohol.
            </Text>
            <View style={styles.cardFooter}>
              <View style={styles.chipRow}>
                <View style={[styles.chip, { backgroundColor: "rgba(0,87,183,0.5)" }]}>
                  <Ionicons name="map-outline" size={11} color="#93c5fd" />
                  <Text style={styles.chipText}>Map View</Text>
                </View>
                <View style={[styles.chip, { backgroundColor: "rgba(0,87,183,0.5)" }]}>
                  <Ionicons name="ticket-outline" size={11} color="#93c5fd" />
                  <Text style={styles.chipText}>Entry Fees</Text>
                </View>
              </View>
              <View style={[styles.exploreBtn, { backgroundColor: "#0057b7" }]}>
                <Text style={styles.exploreText}>Explore</Text>
                <Ionicons name="arrow-forward" size={14} color="#fff" />
              </View>
            </View>
          </LinearGradient>
        </TouchableOpacity>

        {/* QUICK INFO STRIP */}
        <View style={styles.quickStrip}>
          <View style={styles.quickItem}>
            <Ionicons name="map" size={22} color="#116735" />
            <Text style={styles.quickLabel}>Trinidad,{"\n"}Bohol</Text>
          </View>
          <View style={styles.stripDivider} />
          <View style={styles.quickItem}>
            <Ionicons name="sunny-outline" size={22} color="#116735" />
            <Text style={styles.quickLabel}>Tropical{"\n"}Climate</Text>
          </View>
          <View style={styles.stripDivider} />
          <View style={styles.quickItem}>
            <Ionicons name="language-outline" size={22} color="#116735" />
            <Text style={styles.quickLabel}>Cebuano{"\n"}Language</Text>
          </View>
        </View>
      </ScrollView>

      <BottomNav active="home" onNavigate={handleNavWithLoading} />
      <LoadingModal visible={loading} message={loadingMessage} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f0f4f0",
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 18,
    paddingTop: 48,
    paddingBottom: 14,
    alignItems: "center",
  },

  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  headerLogo: {
    width: 36,
    height: 36,
    borderRadius: 18,
  },

  headerGreeting: {
    fontSize: 11,
    color: "rgba(255,255,255,0.7)",
    fontWeight: "400",
  },

  logo: {
    fontSize: 22,
    fontWeight: "800",
    color: "#ffffff",
    letterSpacing: 0.5,
  },

  notifBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "rgba(255,255,255,0.15)",
    justifyContent: "center",
    alignItems: "center",
  },

  scrollContent: {
    paddingBottom: 24,
  },

  heroBanner: {
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 20,
    padding: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    overflow: "hidden",
  },

  heroTextBlock: {
    flex: 1,
    paddingRight: 10,
  },

  heroTitle: {
    fontSize: 24,
    fontWeight: "800",
    color: "#fff",
    lineHeight: 30,
  },

  heroSub: {
    fontSize: 12,
    color: "rgba(255,255,255,0.75)",
    marginTop: 8,
    lineHeight: 18,
  },

  heroImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
    opacity: 0.9,
  },

  sectionRow: {
    paddingHorizontal: 18,
    paddingTop: 20,
    paddingBottom: 8,
  },

  sectionTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#0a3d20",
    letterSpacing: 0.2,
  },

  card: {
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 20,
    overflow: "hidden",
    height: 230,
    backgroundColor: "#000",
    elevation: 6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },

  cardImage: {
    width: "100%",
    height: "100%",
    position: "absolute",
  },

  cardGradient: {
    flex: 1,
    justifyContent: "flex-end",
    padding: 16,
  },

  cardBadge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    backgroundColor: "rgba(17,103,53,0.75)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    marginBottom: 8,
    gap: 4,
  },

  cardBadgeText: {
    fontSize: 11,
    color: "#fff",
    fontWeight: "600",
  },

  cardTitle: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "800",
    letterSpacing: 0.2,
  },

  cardDesc: {
    color: "rgba(255,255,255,0.78)",
    fontSize: 12,
    marginTop: 4,
    lineHeight: 17,
  },

  cardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 10,
  },

  chipRow: {
    flexDirection: "row",
    gap: 6,
  },

  chip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(17,103,53,0.45)",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 20,
    gap: 4,
  },

  chipText: {
    fontSize: 10,
    color: "#fff",
    fontWeight: "500",
  },

  exploreBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#116735",
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    gap: 5,
  },

  exploreText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 13,
  },

  quickStrip: {
    flexDirection: "row",
    backgroundColor: "#fff",
    marginHorizontal: 16,
    borderRadius: 16,
    padding: 16,
    alignItems: "center",
    justifyContent: "space-around",
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
  },

  quickItem: {
    alignItems: "center",
    gap: 6,
    flex: 1,
  },

  quickLabel: {
    fontSize: 11,
    color: "#333",
    textAlign: "center",
    fontWeight: "500",
    lineHeight: 15,
  },

  stripDivider: {
    width: 1,
    height: 36,
    backgroundColor: "#e5e5e5",
  },
});
