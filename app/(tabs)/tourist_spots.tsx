import {
  Image,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import React, { useEffect, useState } from "react";
import { API_BASE_URL } from "../config/api";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import BottomNav from "../../components/BottomNav";
import { Linking, Alert } from "react-native";

export default function TouristSpots() {
  const [spots, setSpots] = useState([]);
  const [spotRatings, setSpotRatings] = useState<{ [key: string]: { averageRating: number; reviewCount: number } }>({});
  const [refreshing, setRefreshing] = useState(false);
  const router = useRouter();

  const fetchTouristSpots = async () => {
  try {
    const res = await fetch(`${API_BASE_URL}/api/tourist-spots`);
    const data = await res.json();
    setSpots(data);

    // Fetch ratings for each spot
    const ratingsMap: { [key: string]: { averageRating: number; reviewCount: number } } = {};
    await Promise.all(
      data.map(async (item: any) => {
        try {
          const ratingRes = await fetch(`${API_BASE_URL}/api/tourist-reviews/${item._id}`);
          const ratingData = await ratingRes.json();
          ratingsMap[item._id] = {
            averageRating: parseFloat(ratingData.averageRating) || 0,
            reviewCount: ratingData.reviewCount || 0,
          };
        } catch {
          ratingsMap[item._id] = { averageRating: 0, reviewCount: 0 };
        }
      })
    );
    setSpotRatings(ratingsMap);
  } catch (err) {
    console.log(err);
  }
};

  useEffect(() => {
    fetchTouristSpots();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchTouristSpots();
    setRefreshing(false);
  };

  const openInGoogleMaps = async (name: string, address: string) => {
  try {
    const fullAddress = `${name}, ${address}, Trinidad, Bohol`;

    const encodedAddress = encodeURIComponent(fullAddress);

    const googleMapsURL = `https://www.google.com/maps/search/?api=1&query=${encodedAddress}`;

    const supported = await Linking.canOpenURL(googleMapsURL);

    if (supported) {
      await Linking.openURL(googleMapsURL);
    } else {
      Alert.alert(
        "Location Not Found",
        "This location is not available on Google Maps."
      );
    }
  } catch (error) {
    Alert.alert(
      "Error",
      "Unable to open Google Maps. Please try again."
    );
  }
};

  return (
    <View style={styles.screen}>

      {/* HEADER */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Tourist Spots</Text>
      </View>

      <View style={styles.divider} />

      <ScrollView
        style={styles.container}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {spots.map((item: any) => (
          <View key={item._id} style={styles.card}>
            
            <View style={styles.cardRow}>
              {item.profileImage && (
                <Image
                  source={{ uri: `${API_BASE_URL}${item.profileImage}` }}
                  style={styles.cardImage}
                />
              )}

              <View style={styles.cardDetails}>
                <Text style={styles.cardTitle}>{item.name}</Text>

                <Text style={styles.cardAddress}>
                  {item.address}, Trinidad, Bohol
                </Text>

                <View style={styles.ratingRow}>
  {[1, 2, 3, 4, 5].map((star) => (
    <Text
      key={star}
      style={[
        styles.stars,
        {
          color:
            star <= Math.round(spotRatings[item._id]?.averageRating || 0)
              ? "#FFD700"
              : "#ffffff60",
        },
      ]}
    >
      ★
    </Text>
  ))}
  <Text style={styles.ratingText}>
    {spotRatings[item._id]?.averageRating > 0
      ? `${spotRatings[item._id].averageRating}`
      : "No rating"}{" "}
    | {spotRatings[item._id]?.reviewCount || 0} reviews
  </Text>
</View>

                <Text style={styles.entranceText}>
                  Entrance:
                </Text>

                <Text style={styles.feeText}>
                  0–6 years old - Free
                </Text>

                <Text style={styles.feeText}>
                  7–12 years old - {item.entranceFee?.age7to12}
                </Text>

                <Text style={styles.feeText}>
                  13+ years old - {item.entranceFee?.age13up}
                </Text>

              </View>
            </View>

            <View style={styles.buttonRow}>
  <TouchableOpacity
    style={styles.visitButton}
    onPress={() =>
      router.push({
        pathname: "/tourist_spot_details",
        params: { id: item._id },
      })
    }
  >
    <Text style={styles.buttonText}>Visit</Text>
  </TouchableOpacity>

  {/* NEW: View on Map Button */}
  <TouchableOpacity
  style={styles.mapButton}
  onPress={() => openInGoogleMaps(item.name, item.address)}
>
    <Text style={styles.buttonText}>View on Map</Text>
  </TouchableOpacity>

  <TouchableOpacity
  style={styles.feedbackButton}
  onPress={() =>
    router.push({
      pathname: "/tourist_feedback",
      params: {
        name: item.name,
        address: `${item.address}, Trinidad, Bohol`,
        image: item.profileImage,
        touristSpotId: item._id,
      },
    })
  }
>
  <Text style={styles.buttonText}>Give Feedback</Text>
</TouchableOpacity>
</View>

          </View>
        ))}
      </ScrollView>

      <BottomNav active="home" />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#f2f2f2",
  },

  container: {
    padding: 15,
  },

  header: {
    paddingHorizontal: 15,
    paddingTop: 50,
    paddingBottom: 10,
  },

  headerTitle: {
    fontSize: 18,
    fontWeight: "bold",
  },

  divider: {
    height: 1,
    backgroundColor: "#ccc",
    marginHorizontal: 15,
  },

  card: {
    backgroundColor: "#116735",
    borderRadius: 12,
    padding: 12,
    marginBottom: 14,
  },

  cardRow: {
    flexDirection: "row",
  },

  cardImage: {
    width: 80,
    height: 80,
    borderRadius: 10,
    marginRight: 10,
  },

  cardDetails: {
    flex: 1,
  },

  cardTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "white",
  },

  cardAddress: {
    fontSize: 13,
    color: "yellow",
    marginTop: 2,
  },

  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 5,
  },

  stars: {
    color: "#FFD700",
    fontSize: 14,
    marginBottom: 3,
  },

  ratingText: {
    marginLeft: 6,
    fontSize: 12,
    color: "white",
  },

  entranceText: {
    marginTop: 6,
    fontSize: 12,
    fontWeight: "600",
    color: "white",
  },

  feeText: {
    fontSize: 12,
    color: "white",
  },

  buttonRow: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
  },

  visitButton: {
    backgroundColor: "#0a58ca",
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: 8,
  },

  mapButton: {
  backgroundColor: "#0a58ca",
  paddingVertical: 8,
  paddingHorizontal: 14,
  borderRadius: 8,
},

  feedbackButton: {
    backgroundColor: "#0a58ca",
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: 8,
  },

  buttonText: {
    color: "#fff",
    fontWeight: "600",
  },
});