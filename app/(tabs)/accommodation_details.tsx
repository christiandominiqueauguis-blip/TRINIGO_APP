import {
  ActivityIndicator,
  Dimensions,
  Image,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import React, { useEffect, useState } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import { API_BASE_URL } from "../../config/api";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import BottomNav from "../../components/BottomNav";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

const EMOJI_MAP: Record<number, { emoji: string; label: string }> = {
  1: { emoji: "😢", label: "Bad" },
  2: { emoji: "😟", label: "Poor" },
  3: { emoji: "😐", label: "Average" },
  4: { emoji: "😊", label: "Good" },
  5: { emoji: "🤩", label: "Excellent" },
};

export default function AccommodationDetails() {
  const router = useRouter();
  const { id } = useLocalSearchParams();

  const [accommodation, setAccommodation] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [reviews, setReviews] = useState<any[]>([]);
  const [averageRating, setAverageRating] = useState(0);
  const [reviewCount, setReviewCount] = useState(0);

  const fetchDetails = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/accommodations`);
      const data = await res.json();
      const found = data.find((item: any) => item._id === id);
      setAccommodation(found ?? null);

      if (found) {
        const reviewRes = await fetch(
          `${API_BASE_URL}/api/accommodation-reviews/${found._id}`
        );
        const reviewData = await reviewRes.json();
        setAverageRating(parseFloat(reviewData.averageRating) || 0);
        setReviewCount(reviewData.reviewCount || 0);
        setReviews(reviewData.reviews || []);
      }
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetails();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchDetails();
    setRefreshing(false);
  };

  // Loading state — no more black screen
  if (loading) {
    return (
      <View style={styles.loadingScreen}>
        <ActivityIndicator size="large" color="#116735" />
      </View>
    );
  }

  if (!accommodation) {
    return (
      <View style={styles.loadingScreen}>
        <Ionicons name="alert-circle-outline" size={48} color="#ccc" />
        <Text style={styles.notFoundText}>Accommodation not found</Text>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.goBackLink}>Go back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const heroImage =
    accommodation.coverImages?.[0] || accommodation.profileImage || null;

  return (
    <View style={styles.screen}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* HERO IMAGE */}
        <View style={styles.heroContainer}>
          {heroImage ? (
            <Image
              source={{ uri: `${API_BASE_URL}${heroImage}` }}
              style={styles.heroImage}
            />
          ) : (
            <View style={[styles.heroImage, styles.heroPlaceholder]}>
              <Ionicons name="bed-outline" size={48} color="rgba(255,255,255,0.3)" />
            </View>
          )}
          <LinearGradient
            colors={["rgba(0,0,0,0.45)", "transparent", "rgba(0,0,0,0.6)"]}
            style={styles.heroGradient}
          />
          {/* Back button */}
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => router.push("/accommodations")}
          >
            <Ionicons name="arrow-back" size={22} color="#fff" />
          </TouchableOpacity>

          {/* Rating chip */}
          {averageRating > 0 && (
            <View style={styles.ratingChip}>
              <Text style={styles.ratingChipEmoji}>
                {EMOJI_MAP[Math.round(averageRating)]?.emoji ?? "⭐"}
              </Text>
              <Text style={styles.ratingChipText}>{averageRating}</Text>
            </View>
          )}
        </View>

        {/* COVER IMAGES STRIP (if more than 1) */}
        {accommodation.coverImages && accommodation.coverImages.length > 1 && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.imageStrip}
          >
            {accommodation.coverImages.map((img: string, i: number) => (
              <Image
                key={i}
                source={{ uri: `${API_BASE_URL}${img}` }}
                style={styles.stripImage}
              />
            ))}
          </ScrollView>
        )}

        <View style={styles.body}>
          {/* TITLE & ADDRESS */}
          <Text style={styles.title}>{accommodation.accommodationName}</Text>

          <View style={styles.addressRow}>
            <Ionicons name="location-outline" size={14} color="#116735" />
            <Text style={styles.address}>{accommodation.businessAddress}</Text>
          </View>

          {/* RATING ROW */}
          <View style={styles.ratingRow}>
            {[1, 2, 3, 4, 5].map((s) => {
              const isSelected = s === Math.round(averageRating);
              return (
                <Text
                  key={s}
                  style={[styles.ratingEmoji, isSelected && styles.ratingEmojiActive]}
                >
                  {EMOJI_MAP[s].emoji}
                </Text>
              );
            })}
            <Text style={styles.ratingLabel}>
              {averageRating > 0
                ? `${EMOJI_MAP[Math.round(averageRating)]?.label ?? ""} · ${averageRating}/5`
                : "No rating"}{" "}
              · {reviewCount} {reviewCount === 1 ? "review" : "reviews"}
            </Text>
          </View>

          {/* QUICK INFO CHIPS */}
          <View style={styles.chipRow}>
            {accommodation.propertyType && (
              <View style={styles.chip}>
                <Ionicons name="business-outline" size={12} color="#116735" />
                <Text style={styles.chipText}>{accommodation.propertyType}</Text>
              </View>
            )}
            <View style={styles.chip}>
              <Ionicons name="bed-outline" size={12} color="#116735" />
              <Text style={styles.chipText}>
                {accommodation.rooms?.reduce(
                  (s: number, r: any) => s + Number(r.availableRooms || 0),
                  0
                ) ?? 0}{" "}
                rooms available
              </Text>
            </View>
          </View>

          {/* ABOUT */}
          <Text style={styles.sectionTitle}>About the Place</Text>
          <View style={styles.card}>
            <Text style={styles.description}>
              {accommodation.description ||
                `A welcoming ${(accommodation.propertyType || "accommodation").toLowerCase()} in Trinidad, Bohol offering comfortable stays for every traveler.`}
            </Text>
          </View>

          {/* ROOM TYPES */}
          <Text style={styles.sectionTitle}>Available Room Types</Text>

          {(accommodation.rooms || []).map((room: any, index: number) => (
            <View key={index} style={styles.roomCard}>
              {/* Room image strip */}
              {room.images && room.images.length > 0 && (
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{ gap: 8, marginBottom: 12 }}
                >
                  {room.images.map((img: string, i: number) => (
                    <Image
                      key={i}
                      source={{ uri: `${API_BASE_URL}${img}` }}
                      style={styles.roomImage}
                    />
                  ))}
                </ScrollView>
              )}

              <View style={styles.roomHeader}>
                <Text style={styles.roomName}>{room.roomName}</Text>
                <View style={styles.availableBadge}>
                  <Text style={styles.availableBadgeText}>
                    {room.availableRooms}{" "}
                    {Number(room.availableRooms) === 1 ? "room" : "rooms"} left
                  </Text>
                </View>
              </View>

              <View style={styles.roomInfoRow}>
                <View style={styles.roomInfoItem}>
                  <Ionicons name="people-outline" size={15} color="#555" />
                  <Text style={styles.roomInfoText}>
                    Up to {room.maxPersons} persons
                  </Text>
                </View>
                <View style={styles.roomInfoItem}>
                  <Ionicons name="cash-outline" size={15} color="#555" />
                  <Text style={styles.roomInfoText}>
                    ₱{Number(room.price).toLocaleString("en-US")} / stay
                  </Text>
                </View>
              </View>

              <TouchableOpacity
                style={styles.bookBtn}
                onPress={() =>
                  router.push({
                    pathname: "/book_room",
                    params: {
                      roomType: room.roomName,
                      roomPrice: room.price,
                      maxPersons: room.maxPersons,
                      gcashNumber: accommodation.gcashNumber,
                      gcashAccountName: accommodation.gcashAccountName,
                      id: accommodation._id,
                    },
                  })
                }
              >
                <Ionicons name="calendar-outline" size={16} color="#fff" />
                <Text style={styles.bookBtnText}>Book Now</Text>
              </TouchableOpacity>
            </View>
          ))}

          {/* REVIEWS */}
          <Text style={styles.sectionTitle}>Guest Reviews</Text>

          <View style={styles.card}>
            {/* Summary */}
            <View style={styles.reviewSummary}>
              <Text style={styles.reviewScore}>
                {averageRating > 0 ? averageRating : "—"}
              </Text>
              <View>
                <View style={styles.summaryStars}>
                  {[1, 2, 3, 4, 5].map((s) => {
                    const isSelected = s === Math.round(averageRating);
                    return (
                      <Text
                        key={s}
                        style={[styles.summaryEmoji, isSelected && styles.summaryEmojiActive]}
                      >
                        {EMOJI_MAP[s].emoji}
                      </Text>
                    );
                  })}
                </View>
                <Text style={styles.reviewSummaryLabel}>
                  {averageRating > 0
                    ? `${EMOJI_MAP[Math.round(averageRating)]?.label ?? ""} · ${reviewCount} ${reviewCount === 1 ? "review" : "reviews"}`
                    : "No reviews yet"}
                </Text>
              </View>
            </View>

            {/* Individual reviews */}
            {reviews.length === 0 ? (
              <View style={styles.emptyReviews}>
                <Ionicons name="chatbubble-outline" size={28} color="#ccc" />
                <Text style={styles.emptyReviewText}>
                  No reviews yet. Be the first!
                </Text>
              </View>
            ) : (
              reviews.map((review, i) => (
                <View
                  key={i}
                  style={[
                    styles.reviewItem,
                    i > 0 && styles.reviewItemBorder,
                  ]}
                >
                  <View style={styles.reviewUserRow}>
                    <Image
                      source={
                        review.userProfileImage
                          ? {
                              uri: `${API_BASE_URL}${review.userProfileImage}`,
                            }
                          : require("../../assets/images/default-avatar.png")
                      }
                      style={styles.reviewAvatar}
                    />
                    <View style={styles.reviewUserInfo}>
                      <Text style={styles.reviewUserName}>
                        {review.userName || "Anonymous"}
                      </Text>
                      <View style={styles.reviewMeta}>
                        {[1, 2, 3, 4, 5].map((s) => {
                          const isSelected = s === review.rating;
                          return (
                            <View
                              key={s}
                              style={[
                                styles.reviewEmojiWrap,
                                isSelected && styles.reviewEmojiWrapSelected,
                              ]}
                            >
                              <Text
                                style={[
                                  styles.reviewEmoji,
                                  !isSelected && styles.reviewEmojiDim,
                                ]}
                              >
                                {EMOJI_MAP[s].emoji}
                              </Text>
                            </View>
                          );
                        })}
                        <Text style={styles.reviewEmojiLabel}>
                          {EMOJI_MAP[review.rating]?.label ?? ""}
                        </Text>
                      </View>
                      <Text style={styles.reviewDate}>
                        {new Date(review.createdAt).toLocaleDateString(
                          "en-US",
                          { month: "short", day: "numeric", year: "numeric" }
                        )}
                      </Text>
                    </View>
                  </View>
                  {review.feedback ? (
                    <Text style={styles.reviewText}>{review.feedback}</Text>
                  ) : null}
                </View>
              ))
            )}
          </View>

          {/* FEEDBACK BUTTON */}
          <TouchableOpacity
            style={styles.feedbackBtn}
            onPress={() =>
              router.push({
                pathname: "/accommodation_feedback",
                params: {
                  accommodationId: accommodation._id,
                  name: accommodation.accommodationName,
                  address: accommodation.businessAddress,
                  image: accommodation.profileImage,
                },
              })
            }
          >
            <Ionicons name="chatbubble-ellipses-outline" size={18} color="#fff" />
            <Text style={styles.feedbackBtnText}>Write a Review</Text>
          </TouchableOpacity>
        </View>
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

  loadingScreen: {
    flex: 1,
    backgroundColor: "#f0f4f0",
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
  },

  notFoundText: {
    fontSize: 16,
    color: "#999",
  },

  goBackLink: {
    color: "#116735",
    fontWeight: "600",
    fontSize: 14,
  },

  // HERO
  heroContainer: {
    height: 260,
    position: "relative",
  },

  heroImage: {
    width: "100%",
    height: "100%",
  },

  heroPlaceholder: {
    backgroundColor: "#1a2a1a",
    justifyContent: "center",
    alignItems: "center",
  },

  heroGradient: {
    ...StyleSheet.absoluteFillObject,
  },

  backBtn: {
    position: "absolute",
    top: 48,
    left: 16,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    alignItems: "center",
  },

  ratingChip: {
    position: "absolute",
    bottom: 14,
    right: 14,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.55)",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
    gap: 5,
  },

  ratingChipEmoji: {
    fontSize: 15,
  },

  ratingChipText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 13,
  },

  imageStrip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 8,
  },

  stripImage: {
    width: 110,
    height: 80,
    borderRadius: 10,
  },

  body: {
    padding: 16,
    paddingBottom: 24,
  },

  title: {
    fontSize: 22,
    fontWeight: "800",
    color: "#0a2e18",
    marginBottom: 6,
  },

  addressRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginBottom: 10,
  },

  address: {
    fontSize: 13,
    color: "#555",
    flex: 1,
  },

  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginBottom: 12,
    flexWrap: "wrap",
  },

  ratingEmoji: {
    fontSize: 22,
    opacity: 0.3,
  },

  ratingEmojiActive: {
    opacity: 1,
    fontSize: 26,
  },

  ratingLabel: {
    fontSize: 13,
    color: "#444",
    marginLeft: 4,
  },

  chipRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 20,
    flexWrap: "wrap",
  },

  chip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#e8f5e9",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 5,
  },

  chipText: {
    fontSize: 12,
    color: "#116735",
    fontWeight: "600",
  },

  sectionTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: "#0a2e18",
    marginBottom: 10,
    marginTop: 4,
  },

  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.07,
    shadowRadius: 6,
  },

  description: {
    fontSize: 14,
    color: "#444",
    lineHeight: 22,
  },

  // ROOM CARD
  roomCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 14,
    marginBottom: 14,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.07,
    shadowRadius: 6,
  },

  roomImage: {
    width: 160,
    height: 110,
    borderRadius: 12,
  },

  roomHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },

  roomName: {
    fontSize: 15,
    fontWeight: "700",
    color: "#0a2e18",
    flex: 1,
  },

  availableBadge: {
    backgroundColor: "#e8f5e9",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
  },

  availableBadgeText: {
    fontSize: 11,
    color: "#116735",
    fontWeight: "600",
  },

  roomInfoRow: {
    flexDirection: "row",
    gap: 16,
    marginBottom: 12,
  },

  roomInfoItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },

  roomInfoText: {
    fontSize: 13,
    color: "#555",
  },

  bookBtn: {
    backgroundColor: "#116735",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
  },

  bookBtnText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 15,
  },

  // REVIEWS
  reviewSummary: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },

  reviewScore: {
    fontSize: 44,
    fontWeight: "800",
    color: "#0a2e18",
    lineHeight: 48,
  },

  summaryStars: {
    flexDirection: "row",
    gap: 4,
    marginBottom: 4,
    alignItems: "center",
  },

  summaryEmoji: {
    fontSize: 18,
    opacity: 0.3,
  },

  summaryEmojiActive: {
    opacity: 1,
    fontSize: 22,
  },

  reviewSummaryLabel: {
    fontSize: 12,
    color: "#777",
  },

  emptyReviews: {
    alignItems: "center",
    gap: 8,
    paddingVertical: 16,
  },

  emptyReviewText: {
    color: "#aaa",
    fontSize: 13,
  },

  reviewItem: {
    paddingVertical: 12,
  },

  reviewItemBorder: {
    borderTopWidth: 1,
    borderTopColor: "#f0f0f0",
  },

  reviewUserRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
    gap: 10,
  },

  reviewAvatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#e0e0e0",
  },

  reviewUserInfo: {
    flex: 1,
  },

  reviewUserName: {
    fontWeight: "700",
    fontSize: 14,
    color: "#111",
    marginBottom: 3,
  },

  reviewMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    flexWrap: "wrap",
    marginTop: 2,
  },

  reviewEmojiWrap: {
    borderRadius: 6,
    padding: 2,
  },

  reviewEmojiWrapSelected: {
    backgroundColor: "#d4edda",
    borderWidth: 1.5,
    borderColor: "#116735",
  },

  reviewEmoji: {
    fontSize: 18,
  },

  reviewEmojiDim: {
    opacity: 0.3,
  },

  reviewEmojiLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: "#116735",
    marginLeft: 4,
  },

  reviewDate: {
    fontSize: 11,
    color: "#999",
    marginTop: 2,
  },

  reviewText: {
    fontSize: 13,
    color: "#444",
    lineHeight: 20,
  },

  feedbackBtn: {
    backgroundColor: "#0057b7",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    borderRadius: 14,
    gap: 8,
    marginTop: 4,
    marginBottom: 8,
  },

  feedbackBtnText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 15,
  },
});
