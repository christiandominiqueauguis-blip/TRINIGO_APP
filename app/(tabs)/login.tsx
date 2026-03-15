import {
  Animated,
  Image,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter, useFocusEffect } from "expo-router";
import React, { useState } from "react";
import LoadingModal from "../../components/LoadingModal";
import { API_BASE_URL } from "../config/api";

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

  useFocusEffect(
  React.useCallback(() => {
    setEmail("");
    setPassword("");
    setError("");
    setEmailError("");
    setPasswordError("");
    setShowPassword(false);
  }, [])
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
      const response = await fetch(`${API_BASE_URL}/api/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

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
        console.log("Login success ✅");
        setLoading(true);

        setTimeout(() => {
          setLoading(false);
          router.replace("/home");
        }, 1500);
      }
    } catch (err) {
      setError("Network error");
    } finally {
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
          placeholder={
            emailFocused ? "Enter your email address..." : "Email Address"
          }
          value={email}
          onChangeText={(text) => {
  setEmail(text);
  setEmailError("");
  setError("");
}}
          autoCapitalize="none"
          keyboardType="email-address"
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
            style={styles.passwordInput}
            placeholder={
              passwordFocused ? "Enter your password..." : "Password"
            }
            value={password}
            onChangeText={(text) => {
  setPassword(text);
  setPasswordError("");
  setError("");
}}
            secureTextEntry={!showPassword}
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
});