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
import { useLocalSearchParams, useRouter, useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import React, { useMemo, useState, useEffect } from "react";
import { API_BASE_URL } from "../../config/api";
import LoadingModal from "../../components/LoadingModal";
import { Modal, ScrollView } from "react-native";

export default function ContactInfo() {
  const router = useRouter();
  const { sessionId } = useLocalSearchParams();
  const safeSessionId = Array.isArray(sessionId) ? sessionId[0] : sessionId;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<any>({});
  const [loading, setLoading] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [agreePrivacy, setAgreePrivacy] = useState(false);
  const [showTermsModal, setShowTermsModal] = useState(false);
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);

  useFocusEffect(
  React.useCallback(() => {
    setEmail("");
    setPassword("");
    setConfirmPassword("");
    setAgreeTerms(false);
    setAgreePrivacy(false);
    setErrors({});
    setShowPassword(false);

    const onBack = () => {
      router.replace({ pathname: "/basic_info" });
      return true;
    };
    const sub = BackHandler.addEventListener("hardwareBackPress", onBack);
    return () => sub.remove();
  }, [router])
);

  // =====================
  // PASSWORD CHECKS
  // =====================
  const rules = useMemo(() => {
    return {
      length: password.length >= 8,
      uppercase: /[A-Z]/.test(password),
      number: /\d/.test(password),
      symbol: /[^A-Za-z0-9]/.test(password),
    };
  }, [password]);

  const strength = useMemo(() => {
    const passed = Object.values(rules).filter(Boolean).length;
    if (passed <= 1) return "Weak";
    if (passed <= 3) return "Medium";
    return "Strong";
  }, [rules]);

  const onSubmit = async () => {
    if (!agreeTerms || !agreePrivacy) {
      setErrors({
        agreement:
          "You must agree to the Terms & Conditions and Privacy Policy",
      });
      return;
    }
    setLoading(true);

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/register/account-credentials`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            sessionId: safeSessionId,
            email,
            password,
            confirmPassword,
          }),
        },
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        setErrors(data.errors || {});
      } else {
        setErrors({});
        console.log("Account credentials saved ✅");

        setLoading(true);

setTimeout(() => {
  setLoading(false);
  router.replace("../login");
}, 1500);
      }
    } catch (err) {
      console.log("Network error:", err);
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
    <TouchableOpacity style={styles.backBtn} onPress={() => router.replace("/basic_info")}>
      <Ionicons name="arrow-back" size={24} color="#116735" />
    </TouchableOpacity>
    <Text style={styles.title}>Create an Account</Text>
  </View>

  {/* SCROLLABLE CONTENT */}
  <ScrollView
    contentContainerStyle={{ paddingBottom: 40 }}
    showsVerticalScrollIndicator={false}
  >

      {/* EMAIL */}
      <View style={styles.field}>
        <Text style={styles.label}>Email Address *</Text>
        <TextInput
          style={[styles.input, errors.email && styles.inputError]}
          value={email}
          onChangeText={(text) => {
  setEmail(text);
  setErrors((prev: any) => ({ ...prev, email: undefined }));
}}
          placeholder="Enter your email..."
          keyboardType="email-address"
          autoCapitalize="none"
        />
        {errors.email && <Text style={styles.err}>{errors.email}</Text>}
      </View>

      {/* PASSWORD */}
      <View style={styles.field}>
        <Text style={styles.label}>Password *</Text>
        <View style={styles.passwordRow}>
          <TextInput
            style={[
              styles.input,
              styles.passwordInput,
              errors.password && styles.inputError,
            ]}
            value={password}
            onChangeText={(text) => {
  setPassword(text);
  setErrors((prev: any) => ({ ...prev, password: undefined }));
}}
            placeholder="Enter password..."
            secureTextEntry={!showPassword}
          />
          <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
            <Text style={styles.toggle}>{showPassword ? "Hide" : "Show"}</Text>
          </TouchableOpacity>
        </View>

        {/* RULES */}
        <View style={styles.rules}>
          <Text style={rules.length ? styles.pass : styles.fail}>
            • At least 8 characters
          </Text>
          <Text style={rules.uppercase ? styles.pass : styles.fail}>
            • 1 uppercase letter
          </Text>
          <Text style={rules.number ? styles.pass : styles.fail}>
            • 1 number
          </Text>
          <Text style={rules.symbol ? styles.pass : styles.fail}>
            • 1 symbol
          </Text>
        </View>

        {/* STRENGTH */}
        <Text style={styles.strength}>
          Strength:{" "}
          <Text
            style={
              strength === "Strong"
                ? styles.strong
                : strength === "Medium"
                  ? styles.medium
                  : styles.weak
            }
          >
            {strength} ▢▢▢
          </Text>
        </Text>

        {errors.password && <Text style={styles.err}>{errors.password}</Text>}
      </View>

      {/* CONFIRM PASSWORD */}
      <View style={styles.field}>
        <Text style={styles.label}>Confirm Password *</Text>
        <TextInput
          style={[styles.input, errors.confirmPassword && styles.inputError]}
          value={confirmPassword}
          onChangeText={(text) => {
  setConfirmPassword(text);
  setErrors((prev: any) => ({ ...prev, confirmPassword: undefined }));
}}
          placeholder="Confirm password..."
          secureTextEntry={!showPassword}
        />
        {errors.confirmPassword && (
          <Text style={styles.err}>{errors.confirmPassword}</Text>
        )}
      </View>

      {/* AGREEMENTS */}
      <View style={styles.agreementBox}>
        <TouchableOpacity
          style={styles.checkboxRow}
          onPress={() => {
  setAgreeTerms(!agreeTerms);
  setErrors((prev: any) => ({ ...prev, agreement: undefined }));
}}
        >
          <View
            style={[styles.checkbox, agreeTerms && styles.checkboxChecked]}
          />
          <Text style={styles.agreementText}>
            I agree to the{" "}
            <Text
  style={styles.link}
  onPress={() => setShowTermsModal(true)}
>
  Terms & Conditions
</Text>
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.checkboxRow}
          onPress={() => {
  setAgreePrivacy(!agreePrivacy);
  setErrors((prev: any) => ({ ...prev, agreement: undefined }));
}}
        >
          <View
            style={[styles.checkbox, agreePrivacy && styles.checkboxChecked]}
          />
          <Text style={styles.agreementText}>
            I agree to the{" "}
            <Text
  style={styles.link}
  onPress={() => setShowPrivacyModal(true)}
>
  Privacy Policy
</Text>
          </Text>
        </TouchableOpacity>

        {errors.agreement && <Text style={styles.err}>{errors.agreement}</Text>}
      </View>

      <TouchableOpacity
        style={[
          styles.button,
          (!agreeTerms || !agreePrivacy || loading) && styles.buttonDisabled,
        ]}
        onPress={onSubmit}
        disabled={!agreeTerms || !agreePrivacy || loading}
      >
        <Text style={styles.buttonText}>Register</Text>
      </TouchableOpacity>
        </ScrollView>

            <LoadingModal
        visible={loading}
        message="Creating your account..."
      />

      {/* TERMS & CONDITIONS MODAL */}
      <Modal
        visible={showTermsModal}
        animationType="slide"
        transparent
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Terms & Conditions</Text>

            <ScrollView>
              <Text style={styles.modalText}>
                • You must provide accurate and complete information.{"\n\n"}
                • Your account is your responsibility.{"\n\n"}
                • Any misuse may result in suspension or termination.{"\n\n"}
                • We reserve the right to update these terms anytime.
              </Text>
            </ScrollView>

            <TouchableOpacity
              style={styles.modalButton}
              onPress={() => setShowTermsModal(false)}
            >
              <Text style={styles.modalButtonText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

            {/* PRIVACY POLICY MODAL */}
      <Modal
        visible={showPrivacyModal}
        animationType="slide"
        transparent
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Privacy Policy</Text>

            <ScrollView>
              <Text style={styles.modalText}>
                • We collect only necessary personal data.{"\n\n"}
                • Your information is securely stored.{"\n\n"}
                • We do not share your data without consent.{"\n\n"}
                • You may request data deletion anytime.
              </Text>
            </ScrollView>

            <TouchableOpacity
              style={styles.modalButton}
              onPress={() => setShowPrivacyModal(false)}
            >
              <Text style={styles.modalButtonText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
  flex: 1,
  padding: 20,
  backgroundColor: "#fff",
},
  header: {
  alignItems: "center",
  paddingTop: 50,
  paddingBottom: 10,
  marginBottom: 20,
  position: "relative",
},
  backBtn: {
  position: "absolute",
  left: 0,
  top: 50,
},
  title: { fontSize: 22, fontWeight: "600" },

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

  passwordRow: { flexDirection: "row", alignItems: "center" },
  passwordInput: { flex: 1, marginRight: 10 },
  toggle: { color: "#116735", fontWeight: "600" },

  rules: { marginTop: 8 },
  pass: { color: "#116735", fontSize: 12 },
  fail: { color: "#999", fontSize: 12 },

  strength: { marginTop: 6, fontSize: 12 },
  weak: { color: "#d9534f" },
  medium: { color: "#f0ad4e" },
  strong: { color: "#116735" },

  err: { color: "#d9534f", fontSize: 12, marginTop: 6 },

  button: {
    backgroundColor: "#116735",
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 10,
  },
  buttonDisabled: { opacity: 0.7 },
  buttonText: { color: "#fff", fontWeight: "600", fontSize: 16 },

  agreementBox: {
    marginTop: 10,
    marginBottom: 10,
  },

  checkboxRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },

  checkbox: {
    width: 18,
    height: 18,
    borderWidth: 1,
    borderColor: "#116735",
    borderRadius: 4,
    marginRight: 8,
  },

  checkboxChecked: {
    backgroundColor: "#116735",
  },

  agreementText: {
    fontSize: 13,
    color: "#333",
  },

  link: {
    color: "#116735",
    fontWeight: "600",
  },

  modalOverlay: {
  flex: 1,
  backgroundColor: "rgba(0,0,0,0.5)",
  justifyContent: "center",
  padding: 20,
},

modalContent: {
  backgroundColor: "#fff",
  borderRadius: 12,
  padding: 20,
  maxHeight: "80%",
},

modalTitle: {
  fontSize: 18,
  fontWeight: "600",
  marginBottom: 10,
  textAlign: "center",
},

modalText: {
  fontSize: 14,
  color: "#333",
  lineHeight: 20,
},

modalButton: {
  marginTop: 15,
  backgroundColor: "#116735",
  padding: 12,
  borderRadius: 8,
  alignItems: "center",
},

modalButtonText: {
  color: "#fff",
  fontWeight: "600",
},
});
