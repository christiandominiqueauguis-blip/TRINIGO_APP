import {
  Alert,
  Image,
  Linking,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import React, { useEffect, useState } from "react";
import { API_BASE_URL } from "../../config/api";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import BottomNav from "../../components/BottomNav";

const PROPERTY_TYPE_LABELS: Record<string, string> = {
  hotel: "Hotel",
  resort: "Resort",
  guesthouse: "Guesthouse",
  inn: "Inn",
  hostel: "Hostel",
  villa: "Villa",
  apartment: "Apartment",
};

const PROPERTY_TYPE_ICONS: Record<string, string> = {
  hotel: "business-outline",
  resort: "umbrella-outline",
  guesthouse: "home-outline",
  inn: "bed-outline",
  hostel: "people-outline",
  villa: "home",
  apartment: "cube-outline",
};

export default function Accommodations() {
  const [accommodations, setAccommodations] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [accommodationRatings, setAccommodationRatings] = useState<{
    [key: string]: { averageRating: number; reviewCount: number };
  }>({});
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
            const ratingRes = await fetch(
              `${API_BASE_URL}/api/accommodation-reviews/${item._id}`
            );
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
        Alert.alert("Location Not Found", "This location is not available on Google Maps.");
      }
    } catch {
      Alert.alert("Error", "Unable to open Google Maps. Please try again.");
    }
  };

  const getTotalRooms = (rooms: any[]) =>
    rooms?.reduce((sum: number, room: any) => sum + Number(room.availableRooms || 0), 0) ?? 0;

  return (
    <View style={styles.screen}>
      {/* HEADER */}
      <LinearGradient colors={["#0a4d2e", "#116735"]} style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Accommodations</Text>
          <Text style={styles.headerSub}>Trinidad, Bohol</Text>
        </View>
        <View style={styles.headerBadge}>
          <Text style={styles.headerBadgeText}>{accommodations.length} listed</Text>
        </View>
      </LinearGradient>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {accommodations.length === 0 && (
          <View style={styles.emptyState}>
            <Ionicons name="bed-outline" size={48} color="#ccc" />
            <Text style={styles.emptyText}>No accommodations found</Text>
          </View>
        )}

        {accommodations.map((item: any) => {
          const rating = accommodationRatings[item._id];
          const totalRooms = getTotalRooms(item.rooms);
          const typeKey = (item.propertyType || "").toLowerCase();
          const typeLabel = PROPERTY_TYPE_LABELS[typeKey] || item.propertyType || "Accommodation";
          const typeIcon = (PROPERTY_TYPE_ICONS[typeKey] || "bed-outline") as any;

          return (
            <View key={item._id} style={styles.card}>
              {/* IMAGE BANNER */}
              <View style={styles.imageBanner}>
                {item.profileImage ? (
                  <Image
                    source={{ uri: `${API_BASE_URL}${item.profileImage}` }}
                    style={styles.bannerImage}
                  />
                ) : (
                  <View style={[styles.bannerImage, styles.imagePlaceholder]}>
                    <Ionicons name="bed-outline" size={36} color="rgba(255,255,255,0.3)" />
                  </View>
                )}
                <LinearGradient
                  colors={["transparent", "rgba(0,0,0,0.6)"]}
                  style={styles.bannerGradient}
                />
                {/* Property type badge */}
                <View style={styles.typeBadge}>
                  <Ionicons name={typeIcon} size={11} color="#fff" />
                  <Text style={styles.typeBadgeText}>{typeLabel}</Text>
                </View>
                {/* Rating badge */}
                {rating && rating.averageRating > 0 && (
                  <View style={styles.ratingBadge}>
                    <Ionicons name="star" size={11} color="#f5c518" />
                    <Text style={styles.ratingBadgeText}>{rating.averageRating}</Text>
                  </View>
                )}
              </View>

              {/* CARD BODY */}
              <View style={styles.cardBody}>
                <Text style={styles.cardTitle}>{item.accommodationName}</Text>

                <View style={styles.addressRow}>
                  <Ionicons name="location-outline" size={13} color="#116735" />
                  <Text style={styles.cardAddress}>{item.businessAddress}</Text>
                </View>

                {/* Description */}
                {item.description ? (
                  <Text style={styles.cardDescription} numberOfLines={2}>
                    {item.description}
                  </Text>
                ) : (
                  <Text style={styles.cardDescription} numberOfLines={2}>
                    A welcoming {typeLabel.toLowerCase()} in Trinidad, Bohol offering
                    comfortable rooms and quality service for every traveler.
                  </Text>
                )}

                {/* Info chips */}
                <View style={styles.infoChipRow}>
                  <View style={styles.infoChip}>
                    <Ionicons name="bed-outline" size={13} color="#116735" />
                    <Text style={styles.infoChipText}>
                      {totalRooms} {totalRooms === 1 ? "room" : "rooms"} available
                    </Text>
                  </View>
                  <View style={styles.infoChip}>
                    <Ionicons name="star-outline" size={13} color="#116735" />
                    <Text style={styles.infoChipText}>
                      {rating?.averageRating > 0
                        ? `${rating.averageRating} · ${rating.reviewCount} reviews`
                        : "No reviews yet"}
                    </Text>
                  </View>
                </View>

                {/* ACTIONS */}
                <View style={styles.actionRow}>
                  <TouchableOpacity
                    style={styles.primaryBtn}
                    onPress={() =>
                      router.push({
                        pathname: "/accommodation_details",
                        params: { id: item._id },
                      })
                    }
                  >
                    <Ionicons name="eye-outline" size={15} color="#fff" />
                    <Text style={styles.primaryBtnText}>View Details</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.iconBtn}
                    onPress={() => openInGoogleMaps(item.accommodationName, item.businessAddress)}
                  >
                    <Ionicons name="map-outline" size={17} color="#0057b7" />
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.iconBtn, styles.iconBtnGreen]}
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
                    <Ionicons name="chatbubble-outline" size={17} color="#116735" />
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          );
        })}
      </ScrollView>

      <BottomNav active="home" />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#f0f4f0",
  },

  header: {
    paddingHorizontal: 18,
    paddingTop: 50,
    paddingBottom: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },

  headerTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: "#fff",
  },

  headerSub: {
    fontSize: 12,
    color: "rgba(255,255,255,0.7)",
    marginTop: 2,
  },

  headerBadge: {
    backgroundColor: "rgba(255,255,255,0.2)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },

  headerBadgeText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
  },

  scrollContent: {
    padding: 14,
    paddingBottom: 24,
    gap: 14,
  },

  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 80,
    gap: 10,
  },

  emptyText: {
    color: "#aaa",
    fontSize: 15,
  },

  card: {
    backgroundColor: "#fff",
    borderRadius: 18,
    overflow: "hidden",
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.09,
    shadowRadius: 8,
  },

  imageBanner: {
    height: 160,
    position: "relative",
  },

  bannerImage: {
    width: "100%",
    height: "100%",
  },

  imagePlaceholder: {
    backgroundColor: "#1a2a1a",
    justifyContent: "center",
    alignItems: "center",
  },

  bannerGradient: {
    ...StyleSheet.absoluteFillObject,
  },

  typeBadge: {
    position: "absolute",
    top: 10,
    left: 10,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(17,103,53,0.85)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    gap: 4,
  },

  typeBadgeText: {
    fontSize: 11,
    color: "#fff",
    fontWeight: "600",
  },

  ratingBadge: {
    position: "absolute",
    top: 10,
    right: 10,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.55)",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },

  ratingBadgeText: {
    color: "#f5c518",
    fontSize: 12,
    fontWeight: "700",
  },

  cardBody: {
    padding: 14,
    gap: 8,
  },

  cardTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: "#0a2e18",
  },

  addressRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },

  cardAddress: {
    fontSize: 12,
    color: "#555",
    flex: 1,
  },

  cardDescription: {
    fontSize: 13,
    color: "#666",
    lineHeight: 19,
  },

  infoChipRow: {
    flexDirection: "row",
    gap: 8,
    flexWrap: "wrap",
  },

  infoChip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#e8f5e9",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    gap: 5,
  },

  infoChipText: {
    fontSize: 11,
    color: "#116735",
    fontWeight: "600",
  },

  actionRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 4,
    alignItems: "center",
  },

  primaryBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#116735",
    paddingVertical: 10,
    borderRadius: 12,
    gap: 6,
  },

  primaryBtnText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 14,
  },

  iconBtn: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: "#e8f0fe",
    justifyContent: "center",
    alignItems: "center",
  },

  iconBtnGreen: {
    backgroundColor: "#e8f5e9",
  },
});
