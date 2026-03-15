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
import { useLocalSearchParams, useRouter } from "expo-router";
import { API_BASE_URL } from "../config/api";
import { Ionicons } from "@expo/vector-icons";
import BottomNav from "../../components/BottomNav";

export default function AccommodationDetails() {
  const router = useRouter();
  const { id } = useLocalSearchParams();

  const [accommodation, setAccommodation] = useState<any>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [reviews, setReviews] = useState<any[]>([]);
  const [averageRating, setAverageRating] = useState(0);
  const [reviewCount, setReviewCount] = useState(0);

  const fetchDetails = async () => {
  try {
    const res = await fetch(`${API_BASE_URL}/api/accommodations`);
    const data = await res.json();
    const found = data.find((item: any) => item._id === id);
    setAccommodation(found);

    // Fetch reviews
    if (found) {
      const reviewRes = await fetch(`${API_BASE_URL}/api/accommodation-reviews/${found._id}`);
      const reviewData = await reviewRes.json();
      setAverageRating(parseFloat(reviewData.averageRating) || 0);
      setReviewCount(reviewData.reviewCount || 0);
      setReviews(reviewData.reviews || []);
    }
  } catch (err) {
    console.log(err);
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

  if (!accommodation) return null;

  return (
    <View style={styles.screen}>
      {/* HEADER */}
      <View style={styles.header}>
  <TouchableOpacity
    onPress={() => router.push("/accommodations")}
  >
    <Ionicons name="arrow-back" size={24} color="#000" />
  </TouchableOpacity>
</View>

      {/* CONTENT */}
      <ScrollView
  style={styles.container}
  refreshControl={
    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
  }
>

        {accommodation.coverImages &&
  accommodation.coverImages.length > 0 && (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={{ marginBottom: 15 }}
    >
      {accommodation.coverImages.map(
        (img: string, index: number) => (
          <Image
            key={index}
            source={{ uri: `${API_BASE_URL}${img}` }}
            style={{
              width: 300,
              height: 200,
              borderRadius: 15,
              marginRight: 10,
            }}
          />
        )
      )}
    </ScrollView>
)}

        {/* TITLE */}
        <Text style={styles.title}>
          {accommodation.accommodationName}
        </Text>

        {/* ADDRESS */}
        <Text style={styles.address}>
          {accommodation.businessAddress}
        </Text>

        {/* RATING */}
        <View style={styles.ratingRow}>
          {[1, 2, 3, 4, 5].map((star) => (
            <Text
              key={star}
              style={[
                styles.stars,
                { color: star <= Math.round(averageRating) ? "#FFD700" : "#ddd" },
              ]}
            >
              ★
            </Text>
          ))}
          <Text style={styles.ratingText}>
            {averageRating > 0 ? `${averageRating}/5` : "No rating"} ({reviewCount} {reviewCount === 1 ? "Review" : "Reviews"})
          </Text>
        </View>

        {/* ABOUT PLACE */}
        <Text style={styles.sectionTitle}>About the Place</Text>

        <View style={styles.aboutCard}>
          <Text style={styles.description}>
            {accommodation.description}
          </Text>
        </View>

        {/* ROOM TYPES */}
        <Text style={styles.sectionTitle}>Available Room Types</Text>

        {accommodation.rooms.map((room: any, index: number) => (
          <View key={index} style={styles.roomCard}>
            {/* ROOM IMAGES GALLERY */}
{room.images && room.images.length > 0 && (
  <ScrollView
    horizontal
    showsHorizontalScrollIndicator={false}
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

            {/* ROOM INFO */}
            <Text style={styles.roomName}>{room.roomName}</Text>
            <Text style={styles.roomAvailable}>
  {room.availableRooms}{" "}
  {room.availableRooms === 1 ? "room" : "rooms"} available
</Text>

            <Text style={styles.roomPrice}>
              Full Stay: ₱ {Number(room.price).toLocaleString("en-US")}
            </Text>

            <Text style={styles.roomPersons}>
              Good for {room.maxPersons} persons
            </Text>

            <TouchableOpacity
  style={styles.bookButton}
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
  <Text style={styles.bookText}>Book Now</Text>
</TouchableOpacity>
          </View>
        ))}

        {/* USER FEEDBACK */}
        <Text style={styles.sectionTitle}>User Feedback</Text>

        <View style={styles.feedbackCard}>
          {/* Overall Rating */}
          <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 4 }}>
            {[1, 2, 3, 4, 5].map((star) => (
              <Text
                key={star}
                style={{
                  fontSize: 22,
                  color: star <= Math.round(averageRating) ? "#FFD700" : "#ddd",
                }}
              >
                ★
              </Text>
            ))}
          </View>
          <Text style={styles.feedbackRating}>
            {averageRating > 0 ? `${averageRating} out of 5` : "No ratings yet"}
          </Text>
          <Text style={{ fontSize: 13, color: "gray", marginBottom: 12 }}>
            {reviewCount} {reviewCount === 1 ? "Review" : "Reviews"}
          </Text>

          {/* Individual Reviews */}
          {reviews.length === 0 ? (
            <Text style={styles.feedbackText}>No reviews yet. Be the first to review!</Text>
          ) : (
            reviews.map((review, index) => (
              <View
                key={index}
                style={{
                  borderTopWidth: index === 0 ? 0 : 1,
                  borderTopColor: "#eee",
                  paddingTop: index === 0 ? 0 : 12,
                  marginTop: index === 0 ? 0 : 12,
                }}
              >
                {/* User Info Row */}
                <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 6 }}>
                  <Image
                    source={
                      review.userProfileImage
                        ? { uri: `${API_BASE_URL}${review.userProfileImage}` }
                        : require("../../assets/images/default-avatar.png")
                    }
                    style={{
                      width: 38,
                      height: 38,
                      borderRadius: 19,
                      marginRight: 10,
                      backgroundColor: "#ddd",
                    }}
                  />
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontWeight: "600", fontSize: 14 }}>
                      {review.userName || "Anonymous"}
                    </Text>
                    {/* Stars + Date row */}
                    <View style={{ flexDirection: "row", alignItems: "center" }}>
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Text
                          key={star}
                          style={{
                            fontSize: 13,
                            color: star <= review.rating ? "#FFD700" : "#ddd",
                          }}
                        >
                          ★
                        </Text>
                      ))}
                      <Text style={{ fontSize: 11, color: "gray", marginLeft: 6 }}>
                        {new Date(review.createdAt).toLocaleDateString("en-US", {
                          month: "long",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </Text>
                    </View>
                  </View>
                </View>

                {/* Feedback Text */}
                {review.feedback ? (
                  <Text style={{ fontSize: 13, color: "#333" }}>{review.feedback}</Text>
                ) : null}
              </View>
            ))
          )}
        </View>

      </ScrollView>

      {/* ✅ REUSABLE BOTTOM NAV */}
      <BottomNav active="home" />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#f2f2f2",
  },

  header: {
    paddingTop: 50,
    paddingHorizontal: 15,
    paddingBottom: 10,
  },

  container: {
    paddingHorizontal: 15,
  },

  title: {
    fontSize: 22,
    fontWeight: "bold",
    textAlign: "center",
  },

  address: {
    fontSize: 14,
    color: "gray",
    textAlign: "center",
    marginTop: 4,
  },

  ratingRow: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 6,
    marginBottom: 15,
  },

  stars: {
    color: "#FFD700",
    fontSize: 16,
  },

  ratingText: {
    marginLeft: 6,
    fontSize: 13,
    color: "#000",
    marginTop: 4,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginTop: 20,
    marginBottom: 10,
  },

  aboutCard: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 15,
  },

  description: {
    fontSize: 14,
    color: "#333",
    lineHeight: 20,
  },

  roomCard: {
    backgroundColor: "#fff",
    borderRadius: 15,
    padding: 12,
    marginBottom: 15,
  },

  roomImage: {
  width: 180,
  height: 140,
  borderRadius: 15,
  marginRight: 10,
},

  roomName: {
    fontSize: 16,
    fontWeight: "bold",
  },

  roomAvailable: {
  fontSize: 13,
  color: "#0a58ca",
  fontWeight: "600",
  marginTop: 2,
},

  roomPrice: {
    fontSize: 14,
    fontWeight: "600",
    marginTop: 4,
  },

  roomPersons: {
    fontSize: 13,
    color: "gray",
    marginTop: 2,
  },

  bookButton: {
    marginTop: 10,
    backgroundColor: "#116735",
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: "center",
  },

  bookText: {
    color: "#fff",
    fontWeight: "bold",
  },

  feedbackCard: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 15,
    marginBottom: 40,
  },

  feedbackRating: {
    fontSize: 15,
    fontWeight: "bold",
  },

  feedbackText: {
    fontSize: 13,
    marginTop: 4,
    color: "gray",
  },
});