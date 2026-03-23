import { Ionicons } from "@expo/vector-icons";
import Svg, { Path } from "react-native-svg";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { GoogleSignin, statusCodes } from "@react-native-google-signin/google-signin";
import { useFocusEffect, useRouter } from "expo-router";
import React, { useState } from "react";
import {
  Animated,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import LoadingModal from "../../components/LoadingModal";
import { API_BASE_URL } from "../../config/api";

GoogleSignin.configure({
  webClientId:
    "543524631916-7g33rme2mhdek0emrff25agu9d109rjj.apps.googleusercontent.com",
});

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [emailFocused, setEmailFocused] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);
  const emailLabelAnim = React.useRef(new Animated.Value(0)).current;
  const passwordLabelAnim = React.useRef(new Animated.Value(0)).current;
  const [loadingMessage, setLoadingMessage] = useState("");
  const [forgotVisible, setForgotVisible] = useState(false);
  const [forgotStep, setForgotStep] = useState<1 | 2>(1);
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotError, setForgotError] = useState("");
  const [forgotSuccess, setForgotSuccess] = useState("");
  const [forgotLoading, setForgotLoading] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleGoogleSignIn = async () => {
    try {
      await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
      await GoogleSignin.signOut().catch(() => {}); // clear cached account so picker always shows
      const response = await GoogleSignin.signIn();

      // Only show loading AFTER the user has picked their account
      setLoadingMessage("Signing in with Google...");
      setLoading(true);

      const user = (response as any).data?.user ?? (response as any).user;

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 15000);

      let backendRes: Response;
      try {
        backendRes = await fetch(`${API_BASE_URL}/api/auth/google`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            googleId: user.id,
            email: user.email,
            fullName: user.name,
            profileImage: user.photo,
          }),
          signal: controller.signal,
        });
      } finally {
        clearTimeout(timeout);
      }

      let data: any;
      try {
        data = await backendRes.json();
      } catch (jsonErr: any) {
        setError(jsonErr?.message || `Server error (${backendRes.status}). Please try again.`);
        setLoading(false);
        return;
      }

      if (backendRes.ok) {
        await AsyncStorage.setItem("sessionId", data.sessionId);
        setTimeout(() => {
          setLoading(false);
          router.replace("/home");
        }, 1000);
      } else {
        setError(data.message || "Google sign-in failed");
        setLoading(false);
      }
    } catch (error: any) {
      setLoading(false);
      if (error.code === statusCodes.SIGN_IN_CANCELLED) {
        // user cancelled — do nothing
      } else if (error.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
        setError("Google Play Services not available on this device");
      } else if (error.name === "AbortError") {
        setError("Connection timed out. Please try again.");
      } else {
        setError(error?.message || "Google sign-in failed. Please try again.");
      }
    }
  };

  useFocusEffect(
    React.useCallback(() => {
      // Reset all form state every time this screen comes into focus
      setEmail("");
      setPassword("");
      setError("");
      setEmailError("");
      setPasswordError("");
      setShowPassword(false);
      setLoading(false);
      setLoadingMessage("");
    }, []),
  );

  React.useEffect(() => {
    Animated.timing(emailLabelAnim, {
      toValue: emailFocused || email ? 1 : 0,
      duration: 180,
      useNativeDriver: true,
    }).start();
  }, [emailFocused, email]);

  React.useEffect(() => {
    Animated.timing(passwordLabelAnim, {
      toValue: passwordFocused || password ? 1 : 0,
      duration: 180,
      useNativeDriver: true,
    }).start();
  }, [passwordFocused, password]);

  const handleVerifyEmail = async () => {
    if (!forgotEmail.trim()) {
      setForgotError("Please enter your email address.");
      return;
    }
    setForgotLoading(true);
    setForgotError("");
    try {
      const res = await fetch(`${API_BASE_URL}/api/verify-email`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: forgotEmail.trim() }),
      });
      const data = await res.json();
      if (res.ok) {
        setForgotStep(2);
      } else {
        setForgotError(data.message || "Something went wrong.");
      }
    } catch {
      setForgotError("Network error. Please try again.");
    } finally {
      setForgotLoading(false);
    }
  };

  const handleResetPassword = async () => {
    if (!newPassword.trim() || !confirmPassword.trim()) {
      setForgotError("Please fill in both password fields.");
      return;
    }
    if (newPassword.length < 6) {
      setForgotError("Password must be at least 6 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setForgotError("Passwords do not match.");
      return;
    }
    setForgotLoading(true);
    setForgotError("");
    try {
      const res = await fetch(`${API_BASE_URL}/api/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: forgotEmail.trim(), newPassword }),
      });
      const data = await res.json();
      if (res.ok) {
        setForgotSuccess("Password reset successfully! You can now log in.");
        setTimeout(() => {
          setForgotVisible(false);
          setForgotStep(1);
          setForgotEmail("");
          setNewPassword("");
          setConfirmPassword("");
          setForgotSuccess("");
        }, 2000);
      } else {
        setForgotError(data.message || "Something went wrong.");
      }
    } catch {
      setForgotError("Network error. Please try again.");
    } finally {
      setForgotLoading(false);
    }
  };

  const onLogin = async () => {
    setLoading(true);
    setError("");
    setEmailError("");
    setPasswordError("");

    // FRONTEND VALIDATION
    if (!email && !password) {
      setPasswordError("Email and password are required");
      setLoading(false);
      return;
    }

    if (!email) {
      setEmailError("Email is required");
      setLoading(false);
      return;
    }

    if (!password) {
      setPasswordError("Password is required");
      setLoading(false);
      return;
    }

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 15000);

      let response: Response;
      try {
        response = await fetch(`${API_BASE_URL}/api/login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
          signal: controller.signal,
        });
      } finally {
        clearTimeout(timeout);
      }

      const data = await response.json();
      if (!response.ok) {
        if (data.message === "Invalid email") {
          setEmailError("Invalid email");
        } else if (data.message === "Invalid password") {
          setPasswordError("Invalid password");
        } else {
          setPasswordError(data.message || "Login failed");
        }
      } else {
        await AsyncStorage.setItem("sessionId", data.sessionId);
        setLoading(true);

        setTimeout(() => {
          setLoading(false);
          router.replace("/home");
        }, 1500);
      }
    } catch (err: any) {
      if (err?.name === "AbortError") {
        setError("Connection timed out. Check your network.");
      } else {
        setError("Network error. Please try again.");
      }
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.container}
    >
      <Image
        source={require("../../assets/images/trinigo-logo.png")}
        style={styles.logo}
      />

      <Text style={styles.title}>Log in</Text>

      <View style={styles.inputWrapper}>
        <Animated.Text
          style={[
            styles.floatingLabel,
            {
              opacity: emailLabelAnim,
              transform: [
                {
                  translateY: emailLabelAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [10, 0], // slide up
                  }),
                },
              ],
            },
          ]}
        >
          Email Address
        </Animated.Text>

        <TextInput
          style={styles.input}
          placeholder={emailFocused ? "" : "Enter your email address..."}
          placeholderTextColor="#aaa"
          value={email}
          onChangeText={(text) => {
            setEmail(text);
            setEmailError("");
            setError("");
          }}
          autoCapitalize="none"
          keyboardType="email-address"
          autoComplete="username"
          textContentType="username"
          importantForAutofill="yes"
          onFocus={() => setEmailFocused(true)}
          onBlur={() => setEmailFocused(false)}
        />
      </View>

      {emailError ? <Text style={styles.error}>{emailError}</Text> : null}

      {/* PASSWORD */}
      <View style={styles.inputWrapper}>
        <Animated.Text
          style={[
            styles.floatingLabel,
            {
              opacity: passwordLabelAnim,
              transform: [
                {
                  translateY: passwordLabelAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [10, 0], // slide up
                  }),
                },
              ],
            },
          ]}
        >
          Password
        </Animated.Text>

        <TouchableOpacity activeOpacity={1} style={styles.passwordWrapper}>
          <TextInput
            style={[styles.passwordInput, { color: "#000" }]}
            placeholder={passwordFocused ? "" : "Enter your password..."}
            placeholderTextColor="#aaa"
            value={password}
            onChangeText={(text) => {
              setPassword(text);
              setPasswordError("");
              setError("");
            }}
            secureTextEntry={!showPassword}
            autoComplete="current-password"
            textContentType="password"
            importantForAutofill="yes"
            onFocus={() => setPasswordFocused(true)}
            onBlur={() => setPasswordFocused(false)}
          />

          <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
            <Ionicons
              name={showPassword ? "eye" : "eye-off"}
              size={22}
              color="#2e7d32"
            />
          </TouchableOpacity>
        </TouchableOpacity>
      </View>

      {passwordError ? <Text style={styles.error}>{passwordError}</Text> : null}

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <TouchableOpacity
        style={[styles.button, loading && styles.buttonDisabled]}
        onPress={onLogin}
        disabled={loading}
      >
        <Text style={styles.buttonText}>Login</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => { setForgotEmail(""); setForgotError(""); setForgotSuccess(""); setForgotVisible(true); }}>
        <Text style={styles.forgotText}>Forgot password?</Text>
      </TouchableOpacity>

      <Text style={styles.footer}>
        Don&apos;t have an account?{" "}
        <Text
          style={styles.register}
          onPress={() => {
            setLoadingMessage("Loading...");
            setLoading(true);

            setTimeout(() => {
              setEmail("");
              setPassword("");
              setError("");
              setEmailError("");
              setPasswordError("");
              setShowPassword(false);

              setLoading(false);
              router.replace("/basic_info");
            }, 1500);
          }}
        >
          Register
        </Text>
      </Text>

      <View style={styles.dividerRow}>
        <View style={styles.dividerLine} />
        <Text style={styles.dividerText}>or</Text>
        <View style={styles.dividerLine} />
      </View>

      <TouchableOpacity
        style={[styles.googleButton, loading && styles.buttonDisabled]}
        onPress={handleGoogleSignIn}
        disabled={loading}
      >
        <Svg width={20} height={20} viewBox="0 0 48 48" style={styles.googleIcon}>
          <Path fill="#EA4335" d="M24 9.5c3.14 0 5.95 1.08 8.17 2.86l6.1-6.1C34.36 3.08 29.45 1 24 1 14.82 1 7.07 6.48 3.64 14.22l7.1 5.52C12.4 13.62 17.73 9.5 24 9.5z"/>
          <Path fill="#4285F4" d="M46.52 24.5c0-1.64-.15-3.22-.42-4.75H24v9h12.67c-.55 2.98-2.2 5.5-4.67 7.2l7.18 5.58C43.45 37.3 46.52 31.35 46.52 24.5z"/>
          <Path fill="#FBBC05" d="M10.74 28.26A14.55 14.55 0 0 1 9.5 24c0-1.48.26-2.91.74-4.26l-7.1-5.52A23.93 23.93 0 0 0 0 24c0 3.86.92 7.5 2.55 10.72l8.19-6.46z"/>
          <Path fill="#34A853" d="M24 47c5.45 0 10.03-1.8 13.37-4.88l-7.18-5.58C28.4 38.1 26.3 38.5 24 38.5c-6.27 0-11.6-4.12-13.26-9.74l-8.19 6.46C6.07 43.52 14.45 47 24 47z"/>
        </Svg>
        <Text style={styles.googleButtonText}>Sign in with Google</Text>
      </TouchableOpacity>

      {/* FORGOT PASSWORD MODAL */}
      <Modal visible={forgotVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Image
              source={require("../../assets/images/trinigo-logo.png")}
              style={styles.modalLogo}
            />
            <Text style={styles.modalTitle}>Reset Password</Text>

            {forgotStep === 1 ? (
              <>
                <Text style={styles.modalSubtitle}>
                  Enter your email address to continue.
                </Text>
                <TextInput
                  style={styles.modalInput}
                  placeholder="Enter your email address..."
                  placeholderTextColor="#aaa"
                  value={forgotEmail}
                  onChangeText={(t) => { setForgotEmail(t); setForgotError(""); }}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
                {forgotError ? <Text style={styles.modalError}>{forgotError}</Text> : null}
                <TouchableOpacity
                  style={[styles.modalBtn, forgotLoading && styles.buttonDisabled]}
                  onPress={handleVerifyEmail}
                  disabled={forgotLoading}
                >
                  <Text style={styles.modalBtnText}>
                    {forgotLoading ? "Checking..." : "Continue"}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => { setForgotVisible(false); setForgotEmail(""); setForgotError(""); }}>
                  <Text style={styles.modalCancel}>Cancel</Text>
                </TouchableOpacity>
              </>
            ) : (
              <>
                <Text style={styles.modalSubtitle}>
                  Set a new password for{" "}
                  <Text style={{ fontWeight: "700", color: "#116735" }}>{forgotEmail}</Text>
                </Text>
                <View style={styles.modalPasswordWrapper}>
                  <TextInput
                    style={styles.modalPasswordInput}
                    placeholder="New password..."
                    placeholderTextColor="#aaa"
                    value={newPassword}
                    onChangeText={(t) => { setNewPassword(t); setForgotError(""); }}
                    secureTextEntry={!showNewPassword}
                    autoCapitalize="none"
                  />
                  <TouchableOpacity onPress={() => setShowNewPassword(!showNewPassword)}>
                    <Ionicons name={showNewPassword ? "eye" : "eye-off"} size={20} color="#2e7d32" />
                  </TouchableOpacity>
                </View>
                <View style={styles.modalPasswordWrapper}>
                  <TextInput
                    style={styles.modalPasswordInput}
                    placeholder="Confirm new password..."
                    placeholderTextColor="#aaa"
                    value={confirmPassword}
                    onChangeText={(t) => { setConfirmPassword(t); setForgotError(""); }}
                    secureTextEntry={!showConfirmPassword}
                    autoCapitalize="none"
                  />
                  <TouchableOpacity onPress={() => setShowConfirmPassword(!showConfirmPassword)}>
                    <Ionicons name={showConfirmPassword ? "eye" : "eye-off"} size={20} color="#2e7d32" />
                  </TouchableOpacity>
                </View>
                {forgotError ? <Text style={styles.modalError}>{forgotError}</Text> : null}
                {forgotSuccess ? <Text style={styles.modalSuccess}>{forgotSuccess}</Text> : null}
                <TouchableOpacity
                  style={[styles.modalBtn, forgotLoading && styles.buttonDisabled]}
                  onPress={handleResetPassword}
                  disabled={forgotLoading}
                >
                  <Text style={styles.modalBtnText}>
                    {forgotLoading ? "Saving..." : "Reset Password"}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => { setForgotStep(1); setForgotError(""); setNewPassword(""); setConfirmPassword(""); }}>
                  <Text style={styles.modalCancel}>Back</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </Modal>

      <LoadingModal visible={loading} message={loadingMessage} />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    padding: 20,
    justifyContent: "center",
  },

  logoBox: {
    width: 120,
    height: 120,
    backgroundColor: "#eee",
    alignSelf: "center",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 12,
    marginBottom: 20,
  },

  logoText: {
    fontSize: 24,
    fontWeight: "700",
    color: "#b3b3cc",
  },

  title: {
    fontSize: 22,
    fontWeight: "600",
    textAlign: "center",
    marginBottom: 20,
  },

  input: {
    borderWidth: 1,
    borderColor: "#116735",
    borderRadius: 10,
    padding: 14,
    fontSize: 16,
    marginBottom: 12,
  },

  button: {
    backgroundColor: "#116735",
    padding: 16,
    borderRadius: 25,
    alignItems: "center",
    marginTop: 10,
  },

  buttonDisabled: {
    opacity: 0.7,
  },

  buttonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 16,
  },

  error: {
    color: "#d9534f",
    fontSize: 13,
    marginBottom: 8,
    textAlign: "center",
  },

  footer: {
    marginTop: 20,
    textAlign: "center",
    fontSize: 13,
  },

  register: {
    color: "#116735",
    fontWeight: "600",
  },

  logo: {
    width: 120,
    height: 120,
    resizeMode: "contain",
    borderRadius: 999,
    overflow: "hidden",
    alignSelf: "center",
    marginBottom: 20,
  },

  passwordWrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#116735",
    borderRadius: 10,
    paddingHorizontal: 14,
    marginBottom: 12,
  },

  passwordInput: {
    flex: 1,
    fontSize: 16,
    paddingVertical: 14,
  },

  eye: {
    fontSize: 18,
  },

  inputWrapper: {
    position: "relative",
    marginBottom: 12,
  },

  floatingLabel: {
    position: "absolute",
    top: -8,
    left: 12,
    backgroundColor: "#fff",
    paddingHorizontal: 6,
    fontSize: 12,
    color: "#116735",
    zIndex: 1,
  },

  dividerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 16,
  },

  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: "#ddd",
  },

  dividerText: {
    marginHorizontal: 10,
    fontSize: 13,
    color: "#999",
  },

  googleButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 25,
    padding: 14,
    backgroundColor: "#fff",
  },

  googleIcon: {
    marginRight: 10,
  },

  googleButtonText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#333",
  },

  forgotText: {
    textAlign: "right",
    color: "#116735",
    fontWeight: "600",
    fontSize: 13,
    marginTop: 6,
    marginBottom: 4,
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    padding: 24,
  },

  modalBox: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 24,
    alignItems: "center",
  },

  modalLogo: {
    width: 72,
    height: 72,
    borderRadius: 36,
    resizeMode: "contain",
    marginBottom: 12,
  },

  modalTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#116735",
    marginBottom: 6,
  },

  modalSubtitle: {
    fontSize: 13,
    color: "#666",
    textAlign: "center",
    marginBottom: 16,
    lineHeight: 18,
  },

  modalInput: {
    width: "100%",
    borderWidth: 1,
    borderColor: "#116735",
    borderRadius: 10,
    padding: 12,
    fontSize: 15,
    marginBottom: 10,
  },

  modalError: {
    color: "#d9534f",
    fontSize: 12,
    marginBottom: 8,
    textAlign: "center",
  },

  modalSuccess: {
    color: "#116735",
    fontSize: 13,
    marginBottom: 8,
    textAlign: "center",
    fontWeight: "600",
  },

  modalBtn: {
    backgroundColor: "#116735",
    borderRadius: 25,
    paddingVertical: 13,
    paddingHorizontal: 24,
    width: "100%",
    alignItems: "center",
    marginBottom: 12,
  },

  modalBtnText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 15,
  },

  modalCancel: {
    color: "#999",
    fontSize: 13,
  },

  modalPasswordWrapper: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
    borderWidth: 1,
    borderColor: "#116735",
    borderRadius: 10,
    paddingHorizontal: 12,
    marginBottom: 10,
  },

  modalPasswordInput: {
    flex: 1,
    fontSize: 15,
    paddingVertical: 12,
    color: "#000",
  },
});
