import {
  Alert,
  Dimensions,
  FlatList,
  Image,
  Linking,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import React, { useEffect, useRef, useState } from "react";
import { API_BASE_URL } from "../../config/api";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import BottomNav from "../../components/BottomNav";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const CARD_WIDTH = SCREEN_WIDTH - 48;

export default function TouristSpots() {
  const [spots, setSpots] = useState([]);
  const [spotRatings, setSpotRatings] = useState<{
    [key: string]: { averageRating: number; reviewCount: number };
  }>({});
  const [refreshing, setRefreshing] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const carouselRef = useRef<FlatList>(null);
  const router = useRouter();

  const fetchTouristSpots = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/tourist-spots`);
      const data = await res.json();
      setSpots(data);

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
        Alert.alert("Location Not Found", "This location is not available on Google Maps.");
      }
    } catch {
      Alert.alert("Error", "Unable to open Google Maps. Please try again.");
    }
  };

  const renderCarouselItem = ({ item, index }: { item: any; index: number }) => {
    const rating = spotRatings[item._id];
    return (
      <TouchableOpacity
        activeOpacity={0.93}
        style={styles.carouselCard}
        onPress={() =>
          router.push({ pathname: "/tourist_spot_details", params: { id: item._id } })
        }
      >
        {item.profileImage ? (
          <Image
            source={{ uri: `${API_BASE_URL}${item.profileImage}` }}
            style={styles.carouselImage}
          />
        ) : (
          <View style={[styles.carouselImage, styles.imagePlaceholder]}>
            <Ionicons name="image-outline" size={40} color="rgba(255,255,255,0.4)" />
          </View>
        )}

        <LinearGradient
          colors={["transparent", "rgba(0,0,0,0.85)"]}
          style={styles.carouselGradient}
        >
          {/* Rating badge */}
          {rating && rating.averageRating > 0 && (
            <View style={styles.ratingBadge}>
              <Ionicons name="star" size={11} color="#f5c518" />
              <Text style={styles.ratingBadgeText}>{rating.averageRating}</Text>
            </View>
          )}

          <Text style={styles.carouselTitle}>{item.name}</Text>
          <View style={styles.carouselLocation}>
            <Ionicons name="location-outline" size={12} color="rgba(255,255,255,0.8)" />
            <Text style={styles.carouselAddress}>
              {item.address}, Trinidad, Bohol
            </Text>
          </View>

          {/* Fee chips */}
          <View style={styles.feeChipRow}>
            <View style={styles.feeChip}>
              <Text style={styles.feeChipLabel}>0–6 yrs</Text>
              <Text style={styles.feeChipValue}>Free</Text>
            </View>
            <View style={styles.feeChip}>
              <Text style={styles.feeChipLabel}>7–12 yrs</Text>
              <Text style={styles.feeChipValue}>{item.entranceFee?.age7to12 || "—"}</Text>
            </View>
            <View style={styles.feeChip}>
              <Text style={styles.feeChipLabel}>13+ yrs</Text>
              <Text style={styles.feeChipValue}>{item.entranceFee?.age13up || "—"}</Text>
            </View>
          </View>
        </LinearGradient>
      </TouchableOpacity>
    );
  };

  const renderListItem = ({ item }: { item: any }) => {
    const rating = spotRatings[item._id];
    return (
      <View style={styles.listCard}>
        {item.profileImage && (
          <Image
            source={{ uri: `${API_BASE_URL}${item.profileImage}` }}
            style={styles.listImage}
          />
        )}
        <View style={styles.listDetails}>
          <Text style={styles.listName} numberOfLines={1}>{item.name}</Text>
          <View style={styles.listAddressRow}>
            <Ionicons name="location-outline" size={11} color="#4ade80" />
            <Text style={styles.listAddress} numberOfLines={1}>
              {item.address}, Trinidad, Bohol
            </Text>
          </View>
          {/* Stars */}
          <View style={styles.starsRow}>
            {[1, 2, 3, 4, 5].map((s) => (
              <Ionicons
                key={s}
                name={s <= Math.round(rating?.averageRating || 0) ? "star" : "star-outline"}
                size={11}
                color="#f5c518"
              />
            ))}
            <Text style={styles.listRatingText}>
              {rating?.averageRating > 0 ? `${rating.averageRating}` : "No rating"} · {rating?.reviewCount || 0} reviews
            </Text>
          </View>
        </View>
        <View style={styles.listActions}>
          <TouchableOpacity
            style={styles.listActionBtn}
            onPress={() => router.push({ pathname: "/tourist_spot_details", params: { id: item._id } })}
          >
            <Ionicons name="eye-outline" size={15} color="#fff" />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.listActionBtn, styles.listActionBtnSecondary]}
            onPress={() => openInGoogleMaps(item.name, item.address)}
          >
            <Ionicons name="map-outline" size={15} color="#0057b7" />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.listActionBtn, styles.listActionBtnTertiary]}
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
            <Ionicons name="chatbubble-outline" size={15} color="#116735" />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.screen}>
      {/* HEADER */}
      <LinearGradient colors={["#0a4d2e", "#116735"]} style={styles.header}>
        <Text style={styles.headerTitle}>Tourist Spots</Text>
        <Text style={styles.headerSub}>Trinidad, Bohol</Text>
      </LinearGradient>

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        contentContainerStyle={styles.scrollContent}
      >
        {spots.length > 0 && (
          <>
            {/* CAROUSEL SECTION */}
            <Text style={styles.sectionLabel}>Featured Spots</Text>
            <FlatList
              ref={carouselRef}
              data={spots}
              renderItem={renderCarouselItem}
              keyExtractor={(item: any) => item._id}
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              snapToInterval={CARD_WIDTH + 16}
              decelerationRate="fast"
              contentContainerStyle={styles.carouselContent}
              onScroll={(e) => {
                const idx = Math.round(
                  e.nativeEvent.contentOffset.x / (CARD_WIDTH + 16)
                );
                setActiveIndex(idx);
              }}
              scrollEventThrottle={16}
            />

            {/* DOT INDICATORS */}
            <View style={styles.dotsRow}>
              {spots.map((_: any, i: number) => (
                <View
                  key={i}
                  style={[styles.dot, i === activeIndex && styles.dotActive]}
                />
              ))}
            </View>

            {/* ALL SPOTS LIST */}
            <Text style={styles.sectionLabel}>All Spots</Text>
            <FlatList
              data={spots}
              renderItem={renderListItem}
              keyExtractor={(item: any) => item._id}
              scrollEnabled={false}
              contentContainerStyle={styles.listContent}
            />
          </>
        )}

        {spots.length === 0 && (
          <View style={styles.emptyState}>
            <Ionicons name="map-outline" size={48} color="#ccc" />
            <Text style={styles.emptyText}>No tourist spots found</Text>
          </View>
        )}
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

  scrollContent: {
    paddingBottom: 20,
  },

  sectionLabel: {
    fontSize: 15,
    fontWeight: "700",
    color: "#0a3d20",
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 10,
  },

  // CAROUSEL
  carouselContent: {
    paddingHorizontal: 18,
    gap: 16,
  },

  carouselCard: {
    width: CARD_WIDTH,
    height: 260,
    borderRadius: 20,
    overflow: "hidden",
    backgroundColor: "#1a1a1a",
    elevation: 6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
  },

  carouselImage: {
    width: "100%",
    height: "100%",
    position: "absolute",
  },

  imagePlaceholder: {
    backgroundColor: "#1a2a1a",
    justifyContent: "center",
    alignItems: "center",
  },

  carouselGradient: {
    flex: 1,
    justifyContent: "flex-end",
    padding: 16,
  },

  ratingBadge: {
    position: "absolute",
    top: 12,
    right: 12,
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

  carouselTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: "#fff",
    letterSpacing: 0.2,
  },

  carouselLocation: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 4,
  },

  carouselAddress: {
    fontSize: 12,
    color: "rgba(255,255,255,0.75)",
    flex: 1,
  },

  feeChipRow: {
    flexDirection: "row",
    gap: 6,
    marginTop: 10,
  },

  feeChip: {
    backgroundColor: "rgba(255,255,255,0.15)",
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 5,
    alignItems: "center",
  },

  feeChipLabel: {
    fontSize: 9,
    color: "rgba(255,255,255,0.65)",
    fontWeight: "500",
  },

  feeChipValue: {
    fontSize: 11,
    color: "#fff",
    fontWeight: "700",
  },

  dotsRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 6,
    marginTop: 12,
  },

  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#ccc",
  },

  dotActive: {
    width: 18,
    backgroundColor: "#116735",
  },

  // LIST
  listContent: {
    paddingHorizontal: 14,
    gap: 10,
  },

  listCard: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 10,
    alignItems: "center",
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.07,
    shadowRadius: 4,
  },

  listImage: {
    width: 60,
    height: 60,
    borderRadius: 10,
    marginRight: 10,
  },

  listDetails: {
    flex: 1,
    gap: 3,
  },

  listName: {
    fontSize: 14,
    fontWeight: "700",
    color: "#111",
  },

  listAddressRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },

  listAddress: {
    fontSize: 11,
    color: "#666",
    flex: 1,
  },

  starsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },

  listRatingText: {
    fontSize: 10,
    color: "#888",
    marginLeft: 4,
  },

  listActions: {
    flexDirection: "row",
    gap: 6,
    marginLeft: 8,
  },

  listActionBtn: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: "#116735",
    justifyContent: "center",
    alignItems: "center",
  },

  listActionBtnSecondary: {
    backgroundColor: "#e8f0fe",
  },

  listActionBtnTertiary: {
    backgroundColor: "#e8f5e9",
  },

  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 80,
    gap: 10,
  },

  emptyText: {
    color: "#aaa",
    fontSize: 15,
  },
});
