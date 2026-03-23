import {
  Alert,
  Image,
  Modal,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useEffect, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import BottomNav from "../../components/BottomNav";
import { API_BASE_URL } from "../../config/api";

export default function MyBookings() {
  const router = useRouter();
  const [bookings, setBookings] = useState<any[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<any>(null);

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/bookings`);
      const data = await response.json();

if (Array.isArray(data)) {
  setBookings(data);
} else {
  setBookings([]); // fallback
}
    } catch (error) {
      console.log(error);
    }
  };

  const onRefresh = async () => {
  setRefreshing(true);
  await fetchBookings();
  setRefreshing(false);
};
  // ✅ Open Booking Details Modal
const openDetails = (booking: any) => {
  setSelectedBooking(booking);
  setShowDetailsModal(true);
};

// =============================
// ✅ Cancel Booking Function
// =============================
const cancelBooking = async (bookingId: string) => {
  try {
    const response = await fetch(
      `${API_BASE_URL}/api/bookings/${bookingId}`,
      {
        method: "DELETE",
      }
    );

    const result = await response.json();

    if (response.ok) {
      alert("Booking cancelled successfully ✅");

      // ✅ Remove card instantly from UI
      setBookings((prevBookings) =>
        prevBookings.filter((b) => b._id !== bookingId)
      );
    } else {
      alert(result.message || "Failed to cancel booking");
    }
  } catch (error) {
    console.log(error);
    alert("Something went wrong");
  }
};

// ✅ Booking Status Order Priority
const statusPriority: any = {
  Pending: 1,
  Approved: 2,
  Completed: 3,
};

// ✅ Sort bookings: Pending → Approved → Completed
const sortedBookings = [...bookings].sort((a, b) => {
  return statusPriority[a.status] - statusPriority[b.status];
});

  return (
    <View style={styles.screen}>
      
{/* HEADER */}
<View style={styles.header}>
  <Text style={styles.headerTitle}>My Bookings</Text>
</View>

      <ScrollView
  contentContainerStyle={styles.container}
  refreshControl={
    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
  }
>
        {sortedBookings.map((booking, index) => (
          <View key={index} style={styles.card}>

  <Image
    source={{
      uri: booking?.accommodationProfileImage
        ? `${API_BASE_URL}${booking.accommodationProfileImage}`
        : "https://via.placeholder.com/60",
    }}
    style={styles.profileImage}
  />

  <View style={styles.cardContent}>
    <Text style={styles.title}>
  {booking.accommodationName || booking.roomType}
</Text>
<Text style={styles.addressText}>
  {booking.businessAddress}
</Text>

              <View
  style={[
    styles.statusBadge,
    booking.status === "Approved" && styles.approvedBadge,
    booking.status === "Completed" && styles.completedBadge,
  ]}
>
  <Text style={styles.statusText}>
    {booking.status}
  </Text>
</View>

              <View style={styles.buttonRow}>
                <TouchableOpacity
  style={styles.detailsButton}
  onPress={() => openDetails(booking)}
>
  <Text style={styles.detailsText}>View Details</Text>
</TouchableOpacity>

                {/* ✅ Show Cancel Button ONLY if NOT Completed */}
{booking.status !== "Completed" && (
  <TouchableOpacity
    style={styles.cancelButton}
    onPress={() =>
      Alert.alert(
        "Cancel Booking",
        "Are you sure you want to cancel this booking?",
        [
          { text: "No" },
          {
            text: "Yes",
            onPress: () => cancelBooking(booking._id),
          },
        ]
      )
    }
  >
    <Text style={styles.cancelText}>Cancel Booking</Text>
  </TouchableOpacity>
)}
              </View>
            </View>
          </View>
        ))}
      </ScrollView>

{/* ============================= */}
{/* ✅ VIEW DETAILS MODAL */}
{/* ============================= */}
<Modal visible={showDetailsModal} transparent animationType="slide">
  <View style={styles.modalOverlay}>
    <View style={styles.modalBox}>

      {/* HEADER */}
      <View style={styles.modalHeader}>
        <Text style={styles.modalTitle}>Booking Details</Text>

        <TouchableOpacity onPress={() => setShowDetailsModal(false)}>
          <Ionicons name="close" size={24} color="#000" />
        </TouchableOpacity>
      </View>

      {/* CONTENT */}
      {selectedBooking && (
        <ScrollView>

          <Text style={styles.modalLabel}>
            Accommodation Name:
          </Text>
          <Text style={styles.modalValue}>
            {selectedBooking.accommodationName}
          </Text>

          <Text style={styles.modalLabel}>
            Address:
          </Text>
          <Text style={styles.modalValue}>
            {selectedBooking.businessAddress}
          </Text>

          <Text style={styles.modalLabel}>
            Room Type:
          </Text>
          <Text style={styles.modalValue}>
            {selectedBooking.roomType}
          </Text>

          <Text style={styles.modalLabel}>
            Room Price:
          </Text>
          <Text style={styles.modalValue}>
            ₱ {selectedBooking.roomPrice}
          </Text>

          <Text style={styles.modalLabel}>
            Max Guests:
          </Text>
          <Text style={styles.modalValue}>
            {selectedBooking.maxPersons}
          </Text>

          <Text style={styles.modalLabel}>
            Full Name:
          </Text>
          <Text style={styles.modalValue}>
            {selectedBooking.fullName}
          </Text>

          <Text style={styles.modalLabel}>
            Contact Number:
          </Text>
          <Text style={styles.modalValue}>
            {selectedBooking.contactNumber}
          </Text>

          <Text style={styles.modalLabel}>
            Check-in Date:
          </Text>
          <Text style={styles.modalValue}>
            {new Date(selectedBooking.checkInDate).toDateString()}
          </Text>

          <Text style={styles.modalLabel}>
            Check-out Date:
          </Text>
          <Text style={styles.modalValue}>
            {new Date(selectedBooking.checkOutDate).toDateString()}
          </Text>

          <Text style={styles.modalLabel}>
            GCash Number:
          </Text>
          <Text style={styles.modalValue}>
            {selectedBooking.gcashNumber}
          </Text>

          <Text style={styles.modalLabel}>
            Account Name:
          </Text>
          <Text style={styles.modalValue}>
            {selectedBooking.gcashAccountName}
          </Text>

          <Text style={styles.modalLabel}>
            Reference Number:
          </Text>
          <Text style={styles.modalValue}>
            {selectedBooking.referenceNumber}
          </Text>

          {/* ✅ Proof Image */}
          <Text style={styles.modalLabel}>
            Proof of Payment:
          </Text>

          {selectedBooking.proofImage && (
            <Image
              source={{
                uri: `${API_BASE_URL}${selectedBooking.proofImage}`,
              }}
              style={styles.modalProofImage}
            />
          )}
        </ScrollView>
      )}
    </View>
  </View>
</Modal>

      <BottomNav active="calendar" />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#f2f2f2",
  },

  header: {
  flexDirection: "row",
  alignItems: "center",
  paddingTop: 60,
  paddingBottom: 20,
  paddingHorizontal: 15,
  backgroundColor: "#fff",
  gap: 10,
},

  headerTitle: {
  fontSize: 18,
  fontWeight: "bold",
  color: "#000",
},

  container: {
    padding: 15,
    paddingBottom: 80,
  },

  card: {
  backgroundColor: "#116735",
  borderRadius: 12,
  padding: 16,
  marginBottom: 15,

  flexDirection: "row",
  alignItems: "center",
},

  cardContent: {},

  title: {
    fontSize: 20,
    fontWeight: "bold",
    color: "white",
  },

  addressText: {
  fontSize: 13,
  color: "white",
  marginTop: 2,
},

  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 6,
  },

  dateText: {
    marginLeft: 6,
    color: "#000",
    fontSize: 13,
  },

  statusBadge: {
    marginTop: 10,
    backgroundColor: "#E53935",
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
  },

  approvedBadge: {
    backgroundColor: "#0057b7",
},

  completedBadge: {
    backgroundColor: "green"
},

  statusText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "bold",
  },

  buttonRow: {
  flexDirection: "row",
  marginTop: 15,
},

  detailsButton: {
    backgroundColor: "#0057b7",
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 8,
  },

  detailsText: {
    color: "#fff",
    fontSize: 12,
  },

  cancelButton: {
  backgroundColor: "#E53935",
  paddingVertical: 8,
  paddingHorizontal: 14,
  borderRadius: 8,
  marginLeft: 15,
},

  cancelText: {
    color: "#fff",
    fontSize: 12,
  },

  profileImage: {
  width: 85,
  height: 85,
  borderRadius: 10,
  marginRight: 12,
  backgroundColor: "#eee",
},

// =============================
// ✅ MODAL STYLES
// =============================
modalOverlay: {
  flex: 1,
  backgroundColor: "rgba(0,0,0,0.5)",
  justifyContent: "center",
  alignItems: "center",
},

modalBox: {
  width: "90%",
  backgroundColor: "#fff",
  borderRadius: 15,
  padding: 15,
  maxHeight: "85%",
},

modalHeader: {
  flexDirection: "row",
  justifyContent: "space-between",
  alignItems: "center",
  marginBottom: 10,
},

modalTitle: {
  fontSize: 18,
  fontWeight: "bold",
},

modalLabel: {
  fontSize: 13,
  fontWeight: "bold",
  marginTop: 12,
  color: "#333",
},

modalValue: {
  fontSize: 13,
  color: "#000",
  marginTop: 3,
},

modalProofImage: {
  width: "100%",
  height: 200,
  borderRadius: 10,
  marginTop: 10,
},
});