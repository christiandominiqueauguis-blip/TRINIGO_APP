import { Ionicons } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import { useRouter } from "expo-router";
import { Platform, StyleSheet, Text, TouchableOpacity, View } from "react-native";

type Props = {
  active: "home" | "calendar" | "profile";
  onNavigate?: (path: "/home" | "/profile", message: string) => void;
};

const NAV_ITEMS = [
  { key: "home", icon: "home", iconOutline: "home-outline", label: "Home" },
  { key: "calendar", icon: "calendar", iconOutline: "calendar-outline", label: "Bookings" },
  { key: "profile", icon: "person", iconOutline: "person-outline", label: "Profile" },
] as const;

export default function BottomNav({ active, onNavigate }: Props) {
  const router = useRouter();

  const handlePress = (key: "home" | "calendar" | "profile") => {
    if (key === "home") {
      if (active === "home" && onNavigate) return;
      onNavigate ? onNavigate("/home", "Loading...") : router.push("/home");
    } else if (key === "calendar") {
      if (active === "calendar") return;
      router.push("/my_bookings");
    } else if (key === "profile") {
      if (active === "profile" && onNavigate) return;
      onNavigate ? onNavigate("/profile", "Loading...") : router.push("/profile");
    }
  };

  const Inner = (
    <View style={styles.row}>
      {NAV_ITEMS.map(({ key, icon, iconOutline, label }) => {
        const isActive = active === key;
        return (
          <TouchableOpacity
            key={key}
            style={styles.navItem}
            onPress={() => handlePress(key)}
            activeOpacity={0.7}
          >
            {isActive && <View style={styles.activePill} />}
            <Ionicons
              name={isActive ? icon : iconOutline}
              size={22}
              color={isActive ? "#f5c518" : "rgba(255,255,255,0.75)"}
            />
            <Text style={[styles.navLabel, isActive && styles.navLabelActive]}>
              {label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );

  if (Platform.OS === "ios") {
    return (
      <BlurView intensity={60} tint="dark" style={styles.container}>
        <View style={styles.glassOverlay} />
        {Inner}
      </BlurView>
    );
  }

  // Android fallback — BlurView doesn't blur on Android, use semi-transparent bg
  return (
    <View style={[styles.container, styles.androidContainer]}>
      {Inner}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    overflow: "hidden",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },

  androidContainer: {
    backgroundColor: "rgba(4, 38, 80, 0.94)",
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.1)",
    elevation: 20,
  },

  glassOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(4, 38, 80, 0.55)",
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.15)",
  },

  row: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingVertical: 10,
    paddingBottom: Platform.OS === "ios" ? 24 : 10,
  },

  navItem: {
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
    paddingVertical: 4,
    gap: 3,
  },

  activePill: {
    position: "absolute",
    top: -2,
    width: 32,
    height: 3,
    backgroundColor: "#f5c518",
    borderRadius: 2,
  },

  navLabel: {
    fontSize: 10,
    color: "rgba(255,255,255,0.6)",
    fontWeight: "500",
  },

  navLabelActive: {
    color: "#f5c518",
    fontWeight: "700",
  },
});
