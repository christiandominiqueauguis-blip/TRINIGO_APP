import {
  Image,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import React, { useEffect, useState } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { API_BASE_URL } from "../../config/api";
import BottomNav from "../../components/BottomNav";
import AsyncStorage from "@react-native-async-storage/async-storage";

const EMOJI_MAP: Record<number, { emoji: string; label: string }> = {
  1: { emoji: "😢", label: "Bad" },
  2: { emoji: "😟", label: "Poor" },
  3: { emoji: "😐", label: "Average" },
  4: { emoji: "😊", label: "Good" },
  5: { emoji: "🤩", label: "Excellent" },
};

export default function AccommodationFeedback() {
  const router = useRouter();
  const { name, address, image, accommodationId } = useLocalSearchParams();
  const [rating, setRating] = useState<number>(0);
  const [feedback, setFeedback] = useState("");
  const [averageRating, setAverageRating] = useState(0);
  const [reviewCount, setReviewCount] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const fetchRatings = async () => {
    if (!accommodationId) return;
    try {
      const res = await fetch(
        `${API_BASE_URL}/api/accommodation-reviews/${accommodationId}`
      );
      const data = await res.json();
      setAverageRating(parseFloat(data.averageRating) || 0);
      setReviewCount(data.reviewCount || 0);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchRatings();
  }, [accommodationId]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchRatings();
    setRefreshing(false);
  };

  const handleSubmit = async () => {
    if (!rating) return;

    const userSessionId = (await AsyncStorage.getItem("sessionId")) || "";

    await fetch(`${API_BASE_URL}/api/accommodation-reviews`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ accommodationId, rating, feedback, userSessionId }),
    });

    const res = await fetch(
      `${API_BASE_URL}/api/accommodation-reviews/${accommodationId}`
    );
    const data = await res.json();
    setAverageRating(parseFloat(data.averageRating) || 0);
    setReviewCount(data.reviewCount || 0);

    setRating(0);
    setFeedback("");
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 3000);
  };

  return (
    <View style={styles.screen}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* HEADER */}
        <LinearGradient colors={["#0a4d2e", "#116735"]} style={styles.header}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => router.push("/accommodations")}
          >
            <Ionicons name="arrow-back" size={22} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Rate & Review</Text>
        </LinearGradient>

        {/* PROPERTY CARD */}
        <View style={styles.propertyCard}>
          {image ? (
            <Image
              source={{ uri: `${API_BASE_URL}${image}` }}
              style={styles.propertyImage}
            />
          ) : (
            <View style={[styles.propertyImage, styles.imagePlaceholder]}>
              <Ionicons name="bed-outline" size={28} color="rgba(255,255,255,0.4)" />
            </View>
          )}
          <View style={styles.propertyInfo}>
            <Text style={styles.propertyName} numberOfLines={2}>
              {name}
            </Text>
            <View style={styles.propertyAddressRow}>
              <Ionicons name="location-outline" size={12} color="#4ade80" />
              <Text style={styles.propertyAddress} numberOfLines={1}>
                {address}
              </Text>
            </View>
            <View style={styles.currentRatingRow}>
              <Ionicons name="star" size={13} color="#f5c518" />
              <Text style={styles.currentRatingText}>
                {averageRating > 0
                  ? `${averageRating} · ${reviewCount} reviews`
                  : "No reviews yet"}
              </Text>
            </View>
          </View>
        </View>

        {/* EMOJI RATING */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Your Rating</Text>
          <Text style={styles.sectionSub}>Tap an emoji to rate</Text>

          <View style={styles.starsRow}>
            {[1, 2, 3, 4, 5].map((num) => (
              <TouchableOpacity
                key={num}
                onPress={() => setRating(num)}
                activeOpacity={0.7}
                style={[styles.emojiBtn, rating === num && styles.emojiBtnSelected]}
              >
                <Text style={styles.emojiText}>{EMOJI_MAP[num].emoji}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {rating > 0 && (
            <Text style={styles.ratingLabel}>{EMOJI_MAP[rating].label}</Text>
          )}
        </View>

        {/* FEEDBACK TEXT */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Your Feedback</Text>
          <Text style={styles.sectionSub}>Tell others about your experience</Text>
          <TextInput
            style={styles.textArea}
            placeholder="What did you like or dislike? Was the staff friendly? How was the room?"
            placeholderTextColor="#aaa"
            multiline
            numberOfLines={5}
            value={feedback}
            onChangeText={setFeedback}
            textAlignVertical="top"
          />
        </View>

        {/* SUCCESS MESSAGE */}
        {submitted && (
          <View style={styles.successBanner}>
            <Ionicons name="checkmark-circle" size={18} color="#116735" />
            <Text style={styles.successText}>Review submitted! Thank you.</Text>
          </View>
        )}

        {/* SUBMIT */}
        <TouchableOpacity
          style={[styles.submitBtn, !rating && styles.submitBtnDisabled]}
          onPress={handleSubmit}
          disabled={!rating}
        >
          <Ionicons name="send-outline" size={17} color="#fff" />
          <Text style={styles.submitBtnText}>Submit Review</Text>
        </TouchableOpacity>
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

  scrollContent: {
    paddingBottom: 32,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingTop: 50,
    paddingHorizontal: 16,
    paddingBottom: 16,
    gap: 12,
  },

  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.2)",
    justifyContent: "center",
    alignItems: "center",
  },

  headerTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: "#fff",
  },

  propertyCard: {
    flexDirection: "row",
    backgroundColor: "#116735",
    margin: 14,
    borderRadius: 16,
    padding: 12,
    gap: 12,
    alignItems: "center",
  },

  propertyImage: {
    width: 72,
    height: 72,
    borderRadius: 12,
  },

  imagePlaceholder: {
    backgroundColor: "rgba(255,255,255,0.1)",
    justifyContent: "center",
    alignItems: "center",
  },

  propertyInfo: {
    flex: 1,
    gap: 4,
  },

  propertyName: {
    fontSize: 15,
    fontWeight: "700",
    color: "#fff",
  },

  propertyAddressRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },

  propertyAddress: {
    fontSize: 12,
    color: "rgba(255,255,255,0.75)",
    flex: 1,
  },

  currentRatingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 2,
  },

  currentRatingText: {
    fontSize: 12,
    color: "rgba(255,255,255,0.85)",
    fontWeight: "500",
  },

  section: {
    backgroundColor: "#fff",
    marginHorizontal: 14,
    marginBottom: 12,
    borderRadius: 16,
    padding: 16,
    elevation: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0a2e18",
    marginBottom: 2,
  },

  sectionSub: {
    fontSize: 12,
    color: "#999",
    marginBottom: 14,
  },

  starsRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
    marginBottom: 8,
  },

  emojiBtn: {
    backgroundColor: "#f0f0f0",
    borderRadius: 12,
    padding: 8,
  },

  emojiBtnSelected: {
    backgroundColor: "#d4edda",
    borderWidth: 2,
    borderColor: "#116735",
  },

  emojiText: {
    fontSize: 32,
  },

  ratingLabel: {
    textAlign: "center",
    fontSize: 15,
    fontWeight: "700",
    color: "#116735",
    marginTop: 4,
  },

  textArea: {
    backgroundColor: "#f5f5f5",
    borderRadius: 12,
    padding: 14,
    fontSize: 14,
    color: "#333",
    minHeight: 110,
    lineHeight: 22,
  },

  successBanner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#e8f5e9",
    marginHorizontal: 14,
    marginBottom: 12,
    padding: 12,
    borderRadius: 12,
    gap: 8,
    borderLeftWidth: 3,
    borderLeftColor: "#116735",
  },

  successText: {
    color: "#116735",
    fontWeight: "600",
    fontSize: 13,
  },

  submitBtn: {
    backgroundColor: "#116735",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginHorizontal: 14,
    paddingVertical: 15,
    borderRadius: 14,
    gap: 8,
  },

  submitBtnDisabled: {
    opacity: 0.45,
  },

  submitBtnText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 16,
  },
});
