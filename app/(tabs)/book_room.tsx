import {
  View,
  Text,
  TextInput,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
} from "react-native";
import React, { useState, useEffect } from "react";
import { Ionicons } from "@expo/vector-icons";
import { useRouter, useLocalSearchParams } from "expo-router";
import BottomNav from "../../components/BottomNav";
import * as ImagePicker from "expo-image-picker";
import { Image } from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import { API_BASE_URL } from "../config/api";
import LoadingModal from "../../components/LoadingModal";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function BookRoom() {
  const router = useRouter();
  const [showGcashInfo, setShowGcashInfo] = useState(false);
  const [proofImage, setProofImage] = useState<string | null>(null);
  const [checkInDate, setCheckInDate] = useState<Date | null>(null);
  const [checkOutDate, setCheckOutDate] = useState<Date | null>(null);
  const [showCheckInPicker, setShowCheckInPicker] = useState(false);
  const [showCheckOutPicker, setShowCheckOutPicker] = useState(false);
  const [fullName, setFullName] = useState("");
  useEffect(() => {
  const fetchFullName = async () => {
    try {
      const sessionId = await AsyncStorage.getItem("sessionId");
      if (!sessionId) return;

      const response = await fetch(
        `${API_BASE_URL}/api/profile/${sessionId}`
      );

      const data = await response.json();

      if (response.ok) {
        setFullName(data.fullName || "");
      }
    } catch (error) {
      console.log("Error fetching full name:", error);
    }
  };

  fetchFullName();
}, []);
  const [contactNumber, setContactNumber] = useState("");
  const [referenceNumber, setReferenceNumber] = useState("");
  const [loading, setLoading] = useState(false);

  const [errors, setErrors] = useState({
  fullName: "",
  contactNumber: "",
  checkInDate: "",
  checkOutDate: "",
  proofImage: "",
  referenceNumber: "",
});

  const { roomType, roomPrice, maxPersons, gcashNumber, gcashAccountName, id } = useLocalSearchParams();

  const pickImage = async () => {
  const permissionResult =
    await ImagePicker.requestMediaLibraryPermissionsAsync();

  if (!permissionResult.granted) {
    alert("Permission to access gallery is required!");
    return;
  }

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Images,
    allowsEditing: true,
    quality: 1,
  });

  if (!result.canceled) {
  setProofImage(result.assets[0].uri);

  if (errors.proofImage) {
    setErrors({ ...errors, proofImage: "" });
  }
}
};

const handleBooking = async () => {
  const newErrors: any = {};

if (!fullName.trim()) {
  newErrors.fullName = "Full name is required";
}

if (!contactNumber.trim()) {
  newErrors.contactNumber = "Contact number is required";
} else if (!/^[0-9]{11}$/.test(contactNumber)) {
  newErrors.contactNumber = "Contact number must be 11 digits";
}

if (!checkInDate) {
  newErrors.checkInDate = "Check-in date is required";
}

if (!checkOutDate) {
  newErrors.checkOutDate = "Check-out date is required";
} else if (checkInDate && checkOutDate <= checkInDate) {
  newErrors.checkOutDate = "Check-out must be after check-in date";
}

if (!proofImage) {
  newErrors.proofImage = "Proof of Payment is required";
}

if (!referenceNumber.trim()) {
  newErrors.referenceNumber = "GCash reference number is required";
}

if (Object.keys(newErrors).length > 0) {
  setErrors(newErrors);
  return;
}

setErrors({
  fullName: "",
  contactNumber: "",
  checkInDate: "",
  checkOutDate: "",
  proofImage: "",
  referenceNumber: "",
});

  try {
    setLoading(true);

    const formData = new FormData();
    const sessionId = await AsyncStorage.getItem("sessionId");
    formData.append("userSessionId", sessionId || "");

    formData.append("accommodationId", String(id));

    formData.append("roomType", String(roomType));
    formData.append("roomPrice", String(roomPrice));
    formData.append("maxPersons", String(maxPersons));
    formData.append("fullName", fullName);
    formData.append("contactNumber", contactNumber);
    formData.append("checkInDate", checkInDate?.toISOString() || "");
    formData.append("checkOutDate", checkOutDate?.toISOString() || "");
    formData.append("gcashNumber", String(gcashNumber));
    formData.append("gcashAccountName", String(gcashAccountName));
    formData.append("referenceNumber", referenceNumber);

    formData.append("proofImage", {
      uri: proofImage,
      name: "proof.jpg",
      type: "image/jpeg",
    } as any);

    const response = await fetch(`${API_BASE_URL}/api/bookings`, {
      method: "POST",
      body: formData,
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    const data = await response.json();

    if (response.ok) {
  alert("Booking submitted successfully ✅");
  router.push("/my_bookings");
} else {
      alert(data.message);
    }
  } catch (error) {
    console.log(error);
    alert("Something went wrong");
  } finally {
    setLoading(false);
  }
};

  return (
    <View style={styles.screen}>
      {/* HEADER */}
      <View style={styles.header}>
  <TouchableOpacity
    onPress={() =>
      router.push({
        pathname: "/accommodation_details",
        params: { id }, // <- dito kailangan mo ipasa ang accommodation ID
      })
    }
  >
    <Ionicons name="arrow-back" size={24} color="#000" />
  </TouchableOpacity>
  <Text style={styles.headerTitle}>Book Your Stay</Text>
</View>

      <ScrollView contentContainerStyle={styles.container}>
        {/* ROOM TYPE */}
        <Text style={styles.label}>Room Type</Text>
        <TextInput
  style={styles.input}
  value={String(roomType || "")}
  editable={false}
/>

        {/* ROOM PRICE */}
        <Text style={styles.label}>Room Price</Text>
        <TextInput
  style={styles.input}
  value={roomPrice ? `₱ ${roomPrice}` : ""}
  editable={false}
/>

{/* NUMBER OF GUEST */}
<Text style={styles.label}>Number of Guest</Text>
<TextInput
  style={styles.input}
  value={String(maxPersons || "")}
  editable={false}
/>

        {/* FULL NAME */}
        <Text style={styles.label}>Full Name</Text>
        <TextInput
  style={[styles.input, { backgroundColor: "white" }]}
  value={fullName}
  editable={false}
/>
{errors.fullName && (
  <Text style={styles.errorText}>{errors.fullName}</Text>
)}

        {/* CONTACT NUMBER */}
        <Text style={styles.label}>Contact Number</Text>
        <TextInput
  style={styles.input}
  keyboardType="phone-pad"
  placeholder="09XXXXXXXXX"
  value={contactNumber}
  onChangeText={(text) => {
    setContactNumber(text);
    if (errors.contactNumber) {
      setErrors({ ...errors, contactNumber: "" });
    }
  }}
/>
{errors.contactNumber && (
  <Text style={styles.errorText}>{errors.contactNumber}</Text>
)}

        {/* CHECK-IN */}
        <Text style={styles.label}>Check-in Date</Text>
<TouchableOpacity
  style={styles.input}
  onPress={() => setShowCheckInPicker(true)}
>
  <Text>
    {checkInDate
      ? checkInDate.toDateString()
      : "📅 Select date"}
  </Text>
</TouchableOpacity>

{showCheckInPicker && (
  <DateTimePicker
    value={checkInDate || new Date()}
    mode="date"
    display="default"
    onChange={(event, selectedDate) => {
  setShowCheckInPicker(false);
  if (selectedDate) {
    setCheckInDate(selectedDate);
    if (errors.checkInDate) {
      setErrors({ ...errors, checkInDate: "" });
    }
  }
}}
  />
)}
{errors.checkInDate && (
  <Text style={styles.errorText}>{errors.checkInDate}</Text>
)}

        {/* CHECK-OUT */}
        <Text style={styles.label}>Check-out Date</Text>
<TouchableOpacity
  style={styles.input}
  onPress={() => setShowCheckOutPicker(true)}
>
  <Text>
    {checkOutDate
      ? checkOutDate.toDateString()
      : "📅 Select date"}
  </Text>
</TouchableOpacity>

{showCheckOutPicker && (
  <DateTimePicker
    value={checkOutDate || new Date()}
    mode="date"
    display="default"
    onChange={(event, selectedDate) => {
  setShowCheckOutPicker(false);
  if (selectedDate) {
    setCheckOutDate(selectedDate);
    if (errors.checkOutDate) {
      setErrors({ ...errors, checkOutDate: "" });
    }
  }
}}
  />
)}
{errors.checkOutDate && (
  <Text style={styles.errorText}>{errors.checkOutDate}</Text>
)}

        {/* GCASH BUTTON */}
        <TouchableOpacity
  style={styles.gcashButton}
  onPress={() => setShowGcashInfo(!showGcashInfo)}
>
          <Text style={styles.gcashText}>
  {showGcashInfo
    ? "Hide GCash Payment Details"
    : "Click to see GCash Details"}
</Text>
        </TouchableOpacity>

        {/* GCASH INFO */}
        {showGcashInfo && (
  <View style={styles.infoBox}>
    <Text style={styles.infoText}>
      GCash Number: {gcashNumber}
    </Text>

    <Text style={styles.infoText}>
      Account Name: {gcashAccountName}
    </Text>

    <Text style={styles.step}>
      Step 1: Open GCash → Send Money → Enter Number
    </Text>
    <Text style={styles.step}>
      Step 2: Enter Amount (shown above)
    </Text>
    <Text style={styles.step}>
      Step 3: Take Screenshot of successful transaction
    </Text>
  </View>
)}

        {/* UPLOAD PROOF */}
        <Text style={styles.label}>
          Upload Proof of Payment (Screenshot)
        </Text>
        <TouchableOpacity
  style={styles.uploadBox}
  onPress={pickImage}
>
  <Text>Choose File</Text>
</TouchableOpacity>
{proofImage && (
  <View style={styles.imageCard}>
    <Image
      source={{ uri: proofImage }}
      style={styles.previewImage}
    />

    <TouchableOpacity
      style={styles.deleteButton}
      onPress={() => setProofImage(null)}
    >
      <Text style={styles.deleteText}>Delete</Text>
    </TouchableOpacity>
  </View>
)}
{errors.proofImage && (
  <Text style={styles.errorText}>{errors.proofImage}</Text>
)}

        {/* REFERENCE NUMBER */}
        <Text style={styles.label}>GCash Reference Number</Text>
        <TextInput
  style={styles.input}
  placeholder="Enter GCash reference number"
  value={referenceNumber}
  onChangeText={(text) => {
    setReferenceNumber(text);
    if (errors.referenceNumber) {
      setErrors({ ...errors, referenceNumber: "" });
    }
  }}
/>
{errors.referenceNumber && (
  <Text style={styles.errorText}>{errors.referenceNumber}</Text>
)}

        {/* CONFIRM */}
        <TouchableOpacity
  style={styles.confirmButton}
  onPress={handleBooking}
  disabled={loading}
>
          <Text style={styles.confirmText}>Confirm Booking</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* BOTTOM NAV */}
      <BottomNav active="home" />
      {/* LOADING MODAL */}
<LoadingModal
  visible={loading}
  message="Submitting your booking..."
/>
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
    paddingTop: 50,
    paddingHorizontal: 15,
    paddingBottom: 10,
    gap: 10,
  },

  headerTitle: {
    fontSize: 18,
    fontWeight: "bold",
  },

  container: {
    padding: 15,
    paddingBottom: 80,
  },

  label: {
    fontSize: 13,
    marginBottom: 4,
    marginTop: 10,
    color: "#333",
  },

  input: {
    backgroundColor: "#fff",
    borderRadius: 8,
    padding: 12,
  },

  gcashButton: {
    backgroundColor: "#116735",
    padding: 14,
    borderRadius: 10,
    marginTop: 20,
    alignItems: "center",
  },

  gcashText: {
    color: "#fff",
    fontWeight: "bold",
  },

  infoBox: {
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 10,
    marginTop: 15,
  },

  infoText: {
    fontSize: 13,
    marginBottom: 4,
  },

  step: {
    fontSize: 12,
    marginTop: 6,
    color: "gray",
  },

  uploadBox: {
    backgroundColor: "#fff",
    padding: 14,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 5,
  },

  confirmButton: {
    backgroundColor: "#116735",
    padding: 16,
    borderRadius: 10,
    marginTop: 25,
    alignItems: "center",
  },

  confirmText: {
    color: "#fff",
    fontWeight: "bold",
  },

  imageCard: {
  backgroundColor: "#fff",
  padding: 10,
  borderRadius: 12,
  marginTop: 10,
  alignItems: "center",
},

previewImage: {
  width: 250,
  height: 200,
  borderRadius: 10,
},

deleteButton: {
  marginTop: 10,
  backgroundColor: "#ff4d4d",
  paddingVertical: 6,
  paddingHorizontal: 20,
  borderRadius: 8,
},

deleteText: {
  color: "#fff",
  fontWeight: "bold",
},

errorText: {
  color: "#ff4d4d",
  fontSize: 12,
  marginTop: 4,
},
});