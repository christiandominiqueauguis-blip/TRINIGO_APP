import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Image,
  ScrollView,
  RefreshControl,
} from "react-native";
import React, { useState, useEffect } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { API_BASE_URL } from "../config/api";
import BottomNav from "../../components/BottomNav";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function AccommodationFeedback() {
  const router = useRouter();
  const { name, address, image, accommodationId } = useLocalSearchParams();
  const [rating, setRating] = useState<number>(0);
  const [feedback, setFeedback] = useState("");
  const [averageRating, setAverageRating] = useState(0);
  const [reviewCount, setReviewCount] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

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

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: 100 }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <View style={styles.header}>
          <Ionicons
            name="arrow-back"
            size={24}
            onPress={() => router.push("/accommodations")}
          />
          <Text style={styles.headerTitle}>Rating & Feedback</Text>
        </View>

        <View style={styles.card}>
          {image && (
            <Image
              source={{ uri: `${API_BASE_URL}${image}` }}
              style={styles.image}
            />
          )}
          <View style={{ flex: 1 }}>
            <Text style={styles.title}>{name}</Text>
            <Text style={styles.address}>{address}</Text>
          </View>
        </View>

        <Text style={{ marginHorizontal: 15, marginBottom: 10 }}>
          ⭐ {averageRating > 0 ? averageRating : "No rating yet"} ({reviewCount} reviews)
        </Text>

        <Text style={styles.sectionTitle}>Your Rating</Text>

        <View style={styles.ratingRow}>
          {[1, 2, 3, 4, 5].map((num) => (
            <TouchableOpacity
              key={num}
              style={[
                styles.emoji,
                rating === num && styles.emojiSelected,
              ]}
              onPress={() => setRating(num)}
            >
              <Text style={styles.emojiText}>
                {num === 1 ? "😢" :
                 num === 2 ? "😟" :
                 num === 3 ? "😐" :
                 num === 4 ? "😊" : "🤩"}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.sectionTitle}>Detailed Feedback</Text>

        <TextInput
          style={styles.textArea}
          placeholder="Share your experience here..."
          multiline
          numberOfLines={6}
          value={feedback}
          onChangeText={setFeedback}
        />

        <TouchableOpacity
          style={styles.submitButton}
          onPress={async () => {
            if (!rating) return;

            const userSessionId = await AsyncStorage.getItem("sessionId") || "";

            await fetch(`${API_BASE_URL}/api/accommodation-reviews`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                accommodationId,
                rating,
                feedback,
                userSessionId,
              }),
            });

            const res = await fetch(
              `${API_BASE_URL}/api/accommodation-reviews/${accommodationId}`
            );
            const data = await res.json();

            setAverageRating(parseFloat(data.averageRating) || 0);
            setReviewCount(data.reviewCount || 0);

            setRating(0);
            setFeedback("");
          }}
        >
          <Text style={styles.submitText}>Submit Feedback</Text>
        </TouchableOpacity>
      </ScrollView>

      <BottomNav active="home" />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#f2f2f2" },

  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingTop: 50,
    paddingHorizontal: 15,
    marginBottom: 15,
  },

  headerTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginLeft: 10,
  },

  card: {
    flexDirection: "row",
    backgroundColor: "#116735",
    marginHorizontal: 15,
    borderRadius: 12,
    padding: 12,
    marginBottom: 20,
  },

  image: {
    width: 80,
    height: 80,
    borderRadius: 10,
    marginRight: 10,
  },

  title: { fontSize: 16, fontWeight: "bold", color: "white", },

  address: { fontSize: 13, marginTop: 5, color: "yellow", },

  sectionTitle: {
    marginHorizontal: 15,
    fontSize: 15,
    fontWeight: "600",
    marginBottom: 10,
  },

  ratingRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginHorizontal: 40,
    marginBottom: 20,
  },

  emoji: {
    backgroundColor: "#e0e0e0",
    padding: 8,
    borderRadius: 8,
  },

  emojiSelected: {
    backgroundColor: "#a8d5b5",
    borderWidth: 2,
    borderColor: "#116735",
  },

  emojiText: { fontSize: 32 },

  textArea: {
    backgroundColor: "#ddd",
    marginHorizontal: 15,
    borderRadius: 10,
    padding: 12,
    textAlignVertical: "top",
    marginBottom: 20,
  },

  submitButton: {
    backgroundColor: "#116735",
    marginHorizontal: 15,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: "center",
  },

  submitText: {
    color: "#fff",
    fontWeight: "bold",
  },
});