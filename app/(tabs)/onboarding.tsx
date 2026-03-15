import { useRouter } from "expo-router";
import React, { useRef } from "react";
import {
  Animated,
  Dimensions,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useState } from "react";
import LoadingModal from "../../components/LoadingModal";

const { width } = Dimensions.get("window");
const slides = [
  {
    id: 1,
    title: "Welcome to TriniGo!",
    description: "Your travel guide and booking companion for Trinidad, Bohol.",
    image: require("../../assets/images/welcome.png"),
  },
  {
    id: 2,
    title: "Discover Tourist Spots",
    description: "Find the best attractions and hidden gems around Trinidad.",
    image: require("../../assets/images/tourist.png"),
  },
  {
    id: 3,
    title: "Book Accommodations",
    description: "Conveniently book your stay with trusted local hosts.",
    image: require("../../assets/images/accommodation.png"),
  },
];

export default function Onboarding() {
  const scrollX = useRef(new Animated.Value(0)).current;
  const scrollRef = useRef<ScrollView | null>(null);
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleSkip = () => {
    router.replace("/basic_info");
  };

  const handleNext = () => {
    if (!scrollRef.current) return;

    const currentIndex = Math.round((scrollX as any)._value / width);

    // ✅ If last slide → show loading then go to basic_info
if (currentIndex === slides.length - 1) {
  setLoading(true);

  setTimeout(() => {
    setLoading(false);
    router.replace("/basic_info");
  }, 1500);

  return;
}

    // ✅ Otherwise go to next slide
    const nextX = (currentIndex + 1) * width;
    scrollRef.current.scrollTo({ x: nextX, animated: true });
  };

  return (
    <View style={styles.container}>
      {/* SLIDES */}
      <Animated.ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { x: scrollX } } }],
          { useNativeDriver: false },
        )}
        scrollEventThrottle={16}
      >
        {slides.map((item) => (
          <View style={styles.slide} key={item.id}>
            <Animated.Image source={item.image} style={styles.image} />
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.description}>{item.description}</Text>
          </View>
        ))}
      </Animated.ScrollView>

      {/* DOT INDICATORS */}
      <View style={styles.dotContainer}>
        {slides.map((_, i) => {
          const opacity = scrollX.interpolate({
            inputRange: [(i - 1) * width, i * width, (i + 1) * width],
            outputRange: [0.3, 1, 0.3],
            extrapolate: "clamp",
          });

          const scale = scrollX.interpolate({
            inputRange: [(i - 1) * width, i * width, (i + 1) * width],
            outputRange: [0.8, 1.3, 0.8],
            extrapolate: "clamp",
          });

          return (
            <Animated.View
              key={i}
              style={[styles.dot, { opacity, transform: [{ scale }] }]}
            />
          );
        })}
      </View>

      {/* SKIP BUTTON */}
      <TouchableOpacity style={styles.skipBtn} onPress={handleSkip}>
        <Text style={styles.skipText}>Skip</Text>
      </TouchableOpacity>

      {/* NEXT BUTTON */}
      <TouchableOpacity style={styles.nextBtn} onPress={handleNext}>
        <Text style={styles.nextText}>Next</Text>
      </TouchableOpacity>

            <LoadingModal
        visible={loading}
        message="Loading..."
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#116735",
    alignItems: "center",
    justifyContent: "center",
  },
  slide: {
    width,
    alignItems: "center",
    padding: 20,
  },
  image: {
    width: 260,
    height: 260,
    resizeMode: "contain",
    marginTop: 80,
  },
  title: {
    fontSize: 28,
    color: "#fff",
    fontWeight: "bold",
    marginTop: 40,
    textAlign: "center",
  },
  description: {
    fontSize: 16,
    color: "#d3d3d3",
    marginTop: 10,
    width: "80%",
    textAlign: "center",
  },
  dotContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 100,
  },
  dot: {
    width: 10,
    height: 10,
    backgroundColor: "white",
    borderRadius: 5,
    marginHorizontal: 5,
  },
  skipBtn: {
    position: "absolute",
    top: 60,
    right: 20,
  },
  skipText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  nextBtn: {
    position: "absolute",
    bottom: 40,
    right: 20,
    backgroundColor: "#fff",
    paddingHorizontal: 25,
    paddingVertical: 12,
    borderRadius: 25,
  },
  nextText: {
    color: "#116735",
    fontWeight: "bold",
    fontSize: 16,
  },
});
