import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { StyleSheet, View } from "react-native";

type Props = {
  active: "home" | "calendar" | "profile";
  onNavigate?: (path: "/home" | "/profile", message: string) => void;
};

export default function BottomNav({ active, onNavigate }: Props) {
  const router = useRouter();

  return (
    <View style={styles.bottomNav}>
      <Ionicons
        name={active === "home" ? "home" : "home-outline"}
        size={24}
        color={active === "home" ? "#f5c518" : "#fff"}
        onPress={() => {
  if (active === "home") return;

  onNavigate
    ? onNavigate("/home", "Loading...")
    : router.push("/home");
}}
      />

      <Ionicons
  name={active === "calendar" ? "calendar" : "calendar-outline"}
  size={24}
  color={active === "calendar" ? "#f5c518" : "#fff"}
  onPress={() => {
    if (active === "calendar") return;

    onNavigate
      ? onNavigate("/my_bookings", "Loading...")
      : router.push("/my_bookings");
  }}
/>

      <Ionicons
        name={active === "profile" ? "person" : "person-outline"}
        size={24}
        color={active === "profile" ? "#f5c518" : "#fff"}
        onPress={() => {
  if (active === "profile") return;

  onNavigate
    ? onNavigate("/profile", "Loading...")
    : router.push("/profile");
}}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  bottomNav: {
    flexDirection: "row",
    justifyContent: "space-around",
    padding: 14,
    backgroundColor: "#0057b7",
  },
});