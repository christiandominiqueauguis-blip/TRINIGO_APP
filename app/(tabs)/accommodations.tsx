import {
  Image,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Linking,
  Alert,
} from "react-native";
import React, { useEffect, useState } from "react";
import { API_BASE_URL } from "../config/api";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import BottomNav from "../../components/BottomNav";

export default function Accommodations() {
  const [accommodations, setAccommodations] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [accommodationRatings, setAccommodationRatings] = useState<{ [key: string]: { averageRating: number; reviewCount: number } }>({});
  const router = useRouter();

  const fetchAccommodations = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/accommodations`);
      const data = await res.json();
      setAccommodations(data);

      const ratingsMap: { [key: string]: { averageRating: number; reviewCount: number } } = {};
      await Promise.all(
        data.map(async (item: any) => {
          try {
            const ratingRes = await fetch(`${API_BASE_URL}/api/accommodation-reviews/${item._id}`);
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
      setAccommodationRatings(ratingsMap);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    fetchAccommodations();
    fetch(`${API_BASE_URL}/api/accommodations`)
      .then((res) => res.json())
      .then((data) => {
        setAccommodations(data);
      })
      .catch((err) => console.log(err));
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchAccommodations();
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
        <Text style={styles.headerTitle}>Accommodations</Text>
      </View>

      <View style={styles.divider} />

      {/* CONTENT */}
      <ScrollView
        style={styles.container}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {accommodations.map((item: any) => (
          <View key={item._id} style={styles.card}>
            <View style={styles.cardRow}>
              {item.profileImage && (
                <Image
                  source={{ uri: `${API_BASE_URL}${item.profileImage}` }}
                  style={styles.cardImage}
                />
              )}

              <View style={styles.cardDetails}>
                <Text style={styles.cardTitle}>
                  {item.accommodationName}
                </Text>

                <Text style={styles.cardAddress}>
                  {item.businessAddress}
                </Text>

                <View style={styles.roomsBadge}>
                  <Text style={styles.roomsBadgeText}>
                    {(() => {
                      const total = item.rooms?.reduce(
                        (sum: number, room: any) => sum + Number(room.availableRooms || 0),
                        0
                      );
                      return `${total} ${total === 1 ? "room" : "rooms"} available`;
                    })()}
                  </Text>
                </View>

                <View style={styles.ratingRow}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Text
                      key={star}
                      style={[
                        styles.stars,
                        {
                          color:
                            star <= Math.round(accommodationRatings[item._id]?.averageRating || 0)
                              ? "#FFD700"
                              : "rgba(255,255,255,0.4)",
                        },
                      ]}
                    >
                      ★
                    </Text>
                  ))}
                  <Text style={styles.ratingText}>
                    {accommodationRatings[item._id]?.averageRating > 0
                      ? `${accommodationRatings[item._id].averageRating}`
                      : "No rating"}{" "}
                    | {accommodationRatings[item._id]?.reviewCount || 0} reviews
                  </Text>
                </View>
              </View>
            </View>

            <View style={styles.buttonRow}>
              <TouchableOpacity
                style={styles.visitButton}
                onPress={() =>
                  router.push({
                    pathname: "/accommodation_details",
                    params: { id: item._id },
                  })
                }
              >
                <Text style={styles.buttonText}>Visit</Text>
              </TouchableOpacity>

              {/* ✅ NEW: View on Map Button */}
              <TouchableOpacity
                style={styles.mapButton}
                onPress={() => openInGoogleMaps(item.accommodationName, item.businessAddress)}
              >
                <Text style={styles.buttonText}>View on Map</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.feedbackButton}
                onPress={() =>
                  router.push({
                    pathname: "/accommodation_feedback",
                    params: {
                      accommodationId: item._id,
                      name: item.accommodationName,
                      address: item.businessAddress,
                      image: item.profileImage,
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

      {/* BOTTOM NAV */}
      <BottomNav active="home" />

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f2f2f2",
    padding: 15,
  },

  card: {
    backgroundColor: "#116735",
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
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
    fontSize: 20,
    fontWeight: "bold",
    color: "white",
  },

  cardAddress: {
    fontSize: 13,
    color: "yellow",
    marginTop: 3,
  },

  roomsBadge: {
    backgroundColor: "#0a58ca",
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 20,
    marginTop: 6,
  },

  roomsBadgeText: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "600",
  },

  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 6,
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

  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 8,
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

  screen: {
    flex: 1,
    backgroundColor: "#f2f2f2",
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 15,
    paddingTop: 50,
    paddingBottom: 10,
  },

  headerTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginLeft: 10,
    color: "#000",
  },

  divider: {
    height: 1,
    backgroundColor: "#ccc",
    marginHorizontal: 15,
  },
});