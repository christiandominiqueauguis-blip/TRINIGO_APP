import {
  BackHandler,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Picker } from "@react-native-picker/picker";
import { useRouter } from "expo-router";
import React, { useState, useEffect } from "react";
import { API_BASE_URL } from "../../config/api";
import LoadingModal from "../../components/LoadingModal";
import { useFocusEffect } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import { Image } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { ScrollView } from "react-native";

export default function BasicInfo() {
  const router = useRouter();

  const [firstName, setFirstName] = useState("");
  const [middleName, setMiddleName] = useState("");
  const [lastName, setLastName] = useState("");
  const [extension, setExtension] = useState("");
  const [errors, setErrors] = useState<any>({});
  const [loading, setLoading] = useState(false);
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [imageError, setImageError] = useState("");

  useFocusEffect(
  React.useCallback(() => {
    setFirstName("");
    setMiddleName("");
    setLastName("");
    setExtension("");
    setErrors({});

    const onBack = () => { router.replace("/login"); return true; };
    const sub = BackHandler.addEventListener("hardwareBackPress", onBack);
    return () => sub.remove();
  }, [router])
);

  const onChange = (field: string, value: string) => {
  // ❌ Dito ang magic: auto-clear ng error sa field na iyon
  setErrors((prev: any) => ({ ...prev, [field]: undefined }));

  if (field === "firstName") setFirstName(value);
  if (field === "middleName") setMiddleName(value);
  if (field === "lastName") setLastName(value);
  if (field === "extension") setExtension(value);
};

const pickImage = async () => {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ["images"],
    quality: 0.7,
  });

  if (!result.canceled) {
    setProfileImage(result.assets[0].uri);
    setImageError("");
  }
};

  const onSubmit = async () => {

    if (!profileImage) {
    setImageError("Profile picture is required");
    return;
  }
    setLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/api/register/basic-info`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          firstName,
          middleName,
          lastName,
          extension,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        setErrors(data.errors || {});
      } else {
        setErrors({});
        console.log("Session ID:", data.sessionId);
        await AsyncStorage.setItem("sessionId", data.sessionId);

        // ✅ Upload profile image if meron
if (profileImage) {
  const formData = new FormData();
  formData.append("image", {
    uri: profileImage,
    name: "profile.jpg",
    type: "image/jpeg",
  } as any);

  await fetch(`${API_BASE_URL}/api/profile/upload/${data.sessionId}`, {
    method: "POST",
    body: formData,
    headers: { "Content-Type": "multipart/form-data" },
  });
}

        // ✅ Pumunta sa Page 2
        // ✅ Show loading then go to Page 2
setTimeout(() => {
  router.push({
    pathname: "/account_credentials",
    params: { sessionId: data.sessionId },
  });
}, 1500);
      }
    } catch (error) {
      console.log("Network error:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
  behavior={Platform.OS === "ios" ? "padding" : "height"}
  style={styles.container}
>
      {/* FIXED HEADER */}
  <View style={styles.header}>
    <TouchableOpacity style={styles.backBtn} onPress={() => router.replace("/login")}>
      <Ionicons name="arrow-back" size={24} color="#116735" />
    </TouchableOpacity>
    <Text style={styles.title}>Create an Account</Text>
  </View>

  {/* SCROLLABLE CONTENT */}
  <ScrollView
    contentContainerStyle={{ paddingBottom: 40 }}
    showsVerticalScrollIndicator={false}
  >

      <View style={styles.field}>
        <Text style={styles.label}>First Name *</Text>
        <TextInput
          style={[styles.input, errors?.firstName ? styles.inputError : null]}
          value={firstName}
          onChangeText={(text) => onChange("firstName", text)}
          placeholder="Enter your first name..."
          autoCapitalize="words"
          returnKeyType="next"
        />

        {errors?.firstName ? (
          <Text style={styles.err}>{errors.firstName}</Text>
        ) : null}
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Middle Name (optional)</Text>
        <TextInput
          style={styles.input}
          value={middleName}
          onChangeText={(text) => onChange("middleName", text)}
          placeholder="Enter your middle name..."
          autoCapitalize="words"
          returnKeyType="next"
        />
        <Text style={styles.helper}>If none, you may leave this blank.</Text>
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Last Name *</Text>
        <TextInput
          style={[styles.input, errors?.lastName ? styles.inputError : null]}
          value={lastName}
          onChangeText={(text) => onChange("lastName", text)}
          placeholder="Enter your surname..."
          autoCapitalize="words"
          returnKeyType="next"
        />

        {errors?.lastName ? (
          <Text style={styles.err}>{errors.lastName}</Text>
        ) : null}
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Name Extension (optional)</Text>
        <View style={[styles.input, { padding: 0 }]}>
          <Picker
            selectedValue={extension}
            onValueChange={(value) => onChange("extension", value)}
          >
            <Picker.Item label="None" value="" />
            <Picker.Item label="Jr." value="Jr." />
            <Picker.Item label="Sr." value="Sr." />
            <Picker.Item label="I" value="I" />
            <Picker.Item label="II" value="II" />
            <Picker.Item label="III" value="III" />
            <Picker.Item label="IV" value="IV" />
            <Picker.Item label="V" value="V" />
            <Picker.Item label="VI" value="VI" />
            <Picker.Item label="VII" value="VII" />
            <Picker.Item label="VIII" value="VIII" />
            <Picker.Item label="IX" value="IX" />
            <Picker.Item label="X" value="X" />
          </Picker>
        </View>

        <Text style={styles.helper}>
          Choose your name extension. If none, you may leave this blank.
        </Text>

        {errors?.extension ? (
          <Text style={styles.err}>{errors.extension}</Text>
        ) : null}
      </View>

      {/* PROFILE PICTURE UPLOAD */}
{/* PROFILE PICTURE UPLOAD */}
<View style={styles.field}>
  <Text style={styles.label}>Profile Picture *</Text>

  <View style={{ alignItems: "center" }}>
    <View style={styles.avatarWrapper}>
      <Image
        source={
          profileImage
            ? { uri: profileImage }
            : require("../../assets/images/default-avatar.png")
        }
        style={styles.avatar}
      />

      {/* CAMERA ICON */}
      <TouchableOpacity style={styles.cameraBtn} onPress={pickImage}>
        <Ionicons name="camera" size={18} color="#fff" />
      </TouchableOpacity>
    </View>

    {!profileImage && imageError ? (
      <Text style={styles.err}>{imageError}</Text>
    ) : null}
  </View>
</View>

      <TouchableOpacity
        style={[styles.button, loading ? styles.buttonDisabled : null]}
        onPress={onSubmit}
        disabled={loading}
      >
        <Text style={styles.buttonText}>Continue</Text>
      </TouchableOpacity>
      </ScrollView>

      <LoadingModal
  visible={loading}
  message="Loading..."
/>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  header: {
  alignItems: "center",
  paddingTop: 50,
  paddingBottom: 10,
  position: "relative",
},
  backBtn: {
  position: "absolute",
  left: 0,
  top: 50,
},
  subtitle: { fontSize: 14, color: "#666", marginTop: 5 },
  container: {
  flex: 1,
  padding: 20,
  backgroundColor: "#fff",
},
  title: {
    fontSize: 22,
    fontWeight: "600",
    marginBottom: 20,
    textAlign: "center",
  },
  field: { marginBottom: 16 },
  label: { fontSize: 14, marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: "#fafafa",
  },
  inputError: { borderColor: "#d9534f" },
  helper: { fontSize: 12, color: "#666", marginTop: 6 },
  err: { color: "#d9534f", marginTop: 6, fontSize: 12 },
  button: {
    backgroundColor: "#116735",
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 10,
  },
  buttonDisabled: { opacity: 0.7 },
  buttonText: { color: "#fff", fontWeight: "600", fontSize: 16 },

  avatarWrapper: {
  position: "relative",
  alignSelf: "center",
},

avatar: {
  width: 120,
  height: 120,
  borderRadius: 60,
},

cameraBtn: {
  position: "absolute",
  bottom: 0,
  right: 0,
  backgroundColor: "#116735",
  padding: 8,
  borderRadius: 20,
},
});
