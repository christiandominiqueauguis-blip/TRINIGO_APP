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
import Svg, { Circle, Ellipse, Path, Rect, G, Polygon } from "react-native-svg";
import LoadingModal from "../../components/LoadingModal";

const { width } = Dimensions.get("window");

// Slide 1 – Chocolate Hills & Welcome
function IllustrationWelcome() {
  return (
    <Svg width={260} height={260} viewBox="0 0 260 260">
      {/* Sky */}
      <Rect x="0" y="0" width="260" height="180" fill="#5BB8F5" rx="20" ry="20" />
      {/* Sun */}
      <Circle cx="210" cy="48" r="28" fill="#FFE066" opacity="0.95" />
      <Circle cx="210" cy="48" r="36" fill="#FFD700" opacity="0.25" />
      {/* Cloud 1 */}
      <Ellipse cx="70" cy="55" rx="38" ry="16" fill="#fff" opacity="0.9" />
      <Ellipse cx="50" cy="60" rx="26" ry="13" fill="#fff" opacity="0.9" />
      <Ellipse cx="98" cy="60" rx="28" ry="13" fill="#fff" opacity="0.9" />
      {/* Cloud 2 */}
      <Ellipse cx="158" cy="38" rx="30" ry="13" fill="#fff" opacity="0.7" />
      <Ellipse cx="140" cy="43" rx="20" ry="11" fill="#fff" opacity="0.7" />
      <Ellipse cx="178" cy="43" rx="22" ry="11" fill="#fff" opacity="0.7" />
      {/* Chocolate Hills back row */}
      <Ellipse cx="30"  cy="168" rx="52" ry="44" fill="#8B6914" />
      <Ellipse cx="110" cy="158" rx="62" ry="48" fill="#7A5C0F" />
      <Ellipse cx="195" cy="163" rx="58" ry="46" fill="#8B6914" />
      <Ellipse cx="260" cy="168" rx="52" ry="44" fill="#7A5C0F" />
      {/* Chocolate Hills front row – green tops */}
      <Ellipse cx="55"  cy="182" rx="56" ry="46" fill="#5B8C1A" />
      <Ellipse cx="145" cy="176" rx="66" ry="50" fill="#4A7A12" />
      <Ellipse cx="232" cy="182" rx="58" ry="46" fill="#5B8C1A" />
      {/* Ground */}
      <Rect x="0" y="218" width="260" height="42" fill="#3C7A0E" />
      <Rect x="0" y="240" width="260" height="20" fill="#2E6008" rx="0" />
      {/* Left palm trunk */}
      <Path d="M22 260 Q26 230 28 205" stroke="#6B4226" strokeWidth="7" fill="none" strokeLinecap="round" />
      {/* Left palm leaves */}
      <Ellipse cx="14" cy="200" rx="22" ry="8" fill="#2D8B2D" transform="rotate(-25,14,200)" />
      <Ellipse cx="32" cy="196" rx="22" ry="8" fill="#38A020" transform="rotate(20,32,196)" />
      <Ellipse cx="24" cy="191" rx="20" ry="8" fill="#2E7A1A" transform="rotate(-5,24,191)" />
      {/* Right palm trunk */}
      <Path d="M240 260 Q236 228 234 205" stroke="#6B4226" strokeWidth="7" fill="none" strokeLinecap="round" />
      {/* Right palm leaves */}
      <Ellipse cx="248" cy="200" rx="22" ry="8" fill="#2D8B2D" transform="rotate(25,248,200)" />
      <Ellipse cx="230" cy="196" rx="22" ry="8" fill="#38A020" transform="rotate(-20,230,196)" />
      <Ellipse cx="238" cy="191" rx="20" ry="8" fill="#2E7A1A" transform="rotate(5,238,191)" />
    </Svg>
  );
}

// Slide 2 – Booc Waterfalls / Nature
function IllustrationWaterfall() {
  return (
    <Svg width={260} height={260} viewBox="0 0 260 260">
      {/* Sky peek */}
      <Rect x="0" y="0" width="260" height="80" fill="#5BB8F5" rx="20" ry="20" />
      {/* Background jungle */}
      <Rect x="0" y="60" width="260" height="200" fill="#2E6B10" rx="0" />
      {/* Far trees */}
      <Ellipse cx="20"  cy="75" rx="30" ry="40" fill="#3A8A18" />
      <Ellipse cx="60"  cy="65" rx="36" ry="45" fill="#2E7A12" />
      <Ellipse cx="105" cy="70" rx="32" ry="42" fill="#3A8A18" />
      <Ellipse cx="150" cy="62" rx="38" ry="46" fill="#2E7A12" />
      <Ellipse cx="198" cy="68" rx="34" ry="44" fill="#3A8A18" />
      <Ellipse cx="242" cy="72" rx="30" ry="40" fill="#2E7A12" />
      {/* Cliff rock left */}
      <Path d="M0 80 L0 260 L70 260 L70 110 Q60 100 50 95 Q35 88 20 90 Z" fill="#7A6A50" />
      {/* Cliff rock right */}
      <Path d="M260 80 L260 260 L195 260 L195 108 Q205 98 215 94 Q232 86 248 88 Z" fill="#6B5C44" />
      {/* Rock texture lines */}
      <Path d="M10 120 Q35 115 62 122" stroke="#5A4A34" strokeWidth="2" fill="none" />
      <Path d="M8 145 Q38 140 65 148" stroke="#5A4A34" strokeWidth="2" fill="none" />
      <Path d="M200 118 Q222 112 252 120" stroke="#4E4030" strokeWidth="2" fill="none" />
      {/* Waterfall main stream */}
      <Path d="M100 0 Q108 40 105 80 Q103 110 108 150 Q112 180 110 210 L125 210 Q123 180 127 150 Q130 110 128 80 Q124 40 130 0 Z"
        fill="#B0E0FF" opacity="0.9" />
      {/* Waterfall shimmer streaks */}
      <Path d="M110 10 Q113 60 111 110 Q110 150 112 200" stroke="#fff" strokeWidth="2" opacity="0.5" fill="none" />
      <Path d="M120 10 Q122 60 120 110 Q119 150 121 200" stroke="#fff" strokeWidth="1.5" opacity="0.4" fill="none" />
      {/* Mist at base */}
      <Ellipse cx="117" cy="215" rx="45" ry="14" fill="#C8EEFF" opacity="0.7" />
      <Ellipse cx="117" cy="212" rx="35" ry="10" fill="#E0F5FF" opacity="0.6" />
      {/* Pool */}
      <Ellipse cx="117" cy="230" rx="70" ry="22" fill="#2A9DD4" />
      <Ellipse cx="117" cy="228" rx="58" ry="14" fill="#3BB5E8" opacity="0.7" />
      {/* Pool ripples */}
      <Ellipse cx="117" cy="228" rx="35" ry="7" fill="none" stroke="#5CCFF5" strokeWidth="1.5" opacity="0.6" />
      <Ellipse cx="117" cy="228" rx="50" ry="11" fill="none" stroke="#4EC8F0" strokeWidth="1" opacity="0.4" />
      {/* Foreground rocks */}
      <Ellipse cx="55"  cy="248" rx="28" ry="14" fill="#8A7860" />
      <Ellipse cx="185" cy="245" rx="24" ry="12" fill="#7A6A50" />
      <Ellipse cx="30"  cy="260" rx="22" ry="12" fill="#7A6A50" />
      <Ellipse cx="210" cy="258" rx="20" ry="11" fill="#8A7860" />
      {/* Fern left */}
      <Path d="M72 230 Q60 215 45 205" stroke="#38A020" strokeWidth="3" fill="none" strokeLinecap="round" />
      <Path d="M72 230 Q58 218 48 212" stroke="#2D8B18" strokeWidth="2" fill="none" strokeLinecap="round" />
      <Path d="M72 230 Q65 210 55 198" stroke="#38A020" strokeWidth="2" fill="none" strokeLinecap="round" />
      {/* Fern right */}
      <Path d="M168 228 Q180 213 195 203" stroke="#38A020" strokeWidth="3" fill="none" strokeLinecap="round" />
      <Path d="M168 228 Q182 216 192 210" stroke="#2D8B18" strokeWidth="2" fill="none" strokeLinecap="round" />
      {/* Small tropical bird */}
      <Ellipse cx="88" cy="145" rx="7" ry="5" fill="#E8441A" />
      <Ellipse cx="95" cy="144" rx="5" ry="4" fill="#F06030" />
      <Path d="M82 144 Q78 140 75 142" stroke="#E8441A" strokeWidth="2" fill="none" />
      <Path d="M82 147 Q78 152 75 150" stroke="#E8441A" strokeWidth="2" fill="none" />
    </Svg>
  );
}

// Slide 3 – Beach Resort / Accommodation
function IllustrationResort() {
  return (
    <Svg width={260} height={260} viewBox="0 0 260 260">
      {/* Sky */}
      <Rect x="0" y="0" width="260" height="160" fill="#5BB8F5" rx="20" ry="20" />
      {/* Sun */}
      <Circle cx="210" cy="50" r="25" fill="#FFE066" opacity="0.95" />
      <Circle cx="210" cy="50" r="33" fill="#FFD700" opacity="0.2" />
      {/* Clouds */}
      <Ellipse cx="55"  cy="45" rx="34" ry="14" fill="#fff" opacity="0.85" />
      <Ellipse cx="38"  cy="50" rx="22" ry="11" fill="#fff" opacity="0.85" />
      <Ellipse cx="80"  cy="50" rx="24" ry="11" fill="#fff" opacity="0.85" />
      <Ellipse cx="150" cy="30" rx="28" ry="12" fill="#fff" opacity="0.7" />
      <Ellipse cx="135" cy="35" rx="18" ry="10" fill="#fff" opacity="0.7" />
      <Ellipse cx="168" cy="35" rx="20" ry="10" fill="#fff" opacity="0.7" />
      {/* Ocean */}
      <Path d="M0 155 Q65 145 130 155 Q195 165 260 155 L260 220 L0 220 Z" fill="#1A8FD4" />
      <Path d="M0 162 Q65 152 130 162 Q195 172 260 162 L260 180 L0 180 Z" fill="#2AA8E8" opacity="0.6" />
      {/* Ocean wave lines */}
      <Path d="M10 170 Q45 165 80 170 Q115 175 150 170" stroke="#5CCFF5" strokeWidth="1.5" fill="none" opacity="0.6" />
      <Path d="M110 175 Q145 170 180 175 Q215 180 250 175" stroke="#5CCFF5" strokeWidth="1.5" fill="none" opacity="0.5" />
      {/* Beach */}
      <Path d="M0 205 Q130 195 260 205 L260 260 L0 260 Z" fill="#F0D080" />
      <Path d="M0 215 Q130 205 260 215" stroke="#E0C070" strokeWidth="2" fill="none" opacity="0.5" />
      {/* Nipa Hut base platform */}
      <Rect x="78" y="185" width="104" height="50" fill="#C8A060" rx="4" />
      {/* Hut walls */}
      <Rect x="88" y="192" width="84" height="40" fill="#DEB880" rx="3" />
      {/* Hut door */}
      <Rect x="118" y="210" width="24" height="22" fill="#8B6030" rx="3" />
      {/* Hut windows */}
      <Rect x="94"  cy="200"   y="198" width="16" height="14" fill="#A8D8F0" rx="2" />
      <Rect x="150" y="198" width="16" height="14" fill="#A8D8F0" rx="2" />
      {/* Nipa roof main */}
      <Polygon points="62,195 130,155 198,195" fill="#7A5020" />
      {/* Nipa roof layers (thatch detail) */}
      <Path d="M70 195 Q130 160 190 195" stroke="#5C3A10" strokeWidth="2" fill="none" opacity="0.4" />
      <Path d="M75 190 Q130 157 185 190" stroke="#5C3A10" strokeWidth="1.5" fill="none" opacity="0.35" />
      <Path d="M80 186 Q130 155 180 186" stroke="#6B4520" strokeWidth="1.5" fill="none" opacity="0.3" />
      <Path d="M88 181 Q130 153 172 181" stroke="#5C3A10" strokeWidth="1" fill="none" opacity="0.3" />
      {/* Roof ridge */}
      <Path d="M62 195 L130 155 L198 195" stroke="#5C3A10" strokeWidth="3" fill="none" />
      {/* Left palm */}
      <Path d="M30 260 Q28 230 32 200 Q34 180 28 160" stroke="#6B4226" strokeWidth="8" fill="none" strokeLinecap="round" />
      <Ellipse cx="14" cy="155" rx="26" ry="9" fill="#2D8B2D" transform="rotate(-30,14,155)" />
      <Ellipse cx="36" cy="150" rx="26" ry="9" fill="#38A020" transform="rotate(15,36,150)" />
      <Ellipse cx="22" cy="144" rx="24" ry="9" fill="#2E7A1A" transform="rotate(-10,22,144)" />
      <Ellipse cx="42" cy="158" rx="22" ry="8" fill="#3A9424" transform="rotate(35,42,158)" />
      {/* Coconuts left */}
      <Circle cx="28" cy="162" r="5" fill="#8B6030" />
      <Circle cx="36" cy="158" r="5" fill="#7A5020" />
      {/* Right palm */}
      <Path d="M240 260 Q242 228 238 198 Q236 178 242 158" stroke="#6B4226" strokeWidth="8" fill="none" strokeLinecap="round" />
      <Ellipse cx="256" cy="153" rx="26" ry="9" fill="#2D8B2D" transform="rotate(30,256,153)" />
      <Ellipse cx="234" cy="148" rx="26" ry="9" fill="#38A020" transform="rotate(-15,234,148)" />
      <Ellipse cx="250" cy="142" rx="24" ry="9" fill="#2E7A1A" transform="rotate(10,250,142)" />
      <Ellipse cx="230" cy="156" rx="22" ry="8" fill="#3A9424" transform="rotate(-35,230,156)" />
      {/* Coconuts right */}
      <Circle cx="244" cy="160" r="5" fill="#8B6030" />
      <Circle cx="236" cy="156" r="5" fill="#7A5020" />
      {/* Starfish on sand */}
      <Path d="M205 238 L208 230 L211 238 L218 235 L213 241 L215 249 L208 244 L201 249 L203 241 L198 235 Z" fill="#E87040" />
      {/* Seashell */}
      <Ellipse cx="50" cy="242" rx="8" ry="5" fill="#F0C880" />
      <Path d="M44 242 Q50 237 56 242" stroke="#D4A860" strokeWidth="1.5" fill="none" />
    </Svg>
  );
}

const slides = [
  {
    id: 1,
    title: "Welcome to TriniGo!",
    description:
      "Your ultimate guide to exploring Trinidad, Bohol — home to the iconic Chocolate Hills, crystal-clear springs, and lush tropical landscapes.",
    Illustration: IllustrationWelcome,
  },
  {
    id: 2,
    title: "Explore Trinidad's Wonders",
    description:
      "Discover breathtaking waterfalls, enchanting caves, and serene nature trails that make Trinidad, Bohol one of the Philippines' hidden gems.",
    Illustration: IllustrationWaterfall,
  },
  {
    id: 3,
    title: "Book Your Perfect Stay",
    description:
      "Find comfortable beachside cottages and cozy nipa huts near Trinidad's top attractions — your home away from home in paradise.",
    Illustration: IllustrationResort,
  },
];

export default function Onboarding() {
  const scrollX = useRef(new Animated.Value(0)).current;
  const scrollRef = useRef<ScrollView | null>(null);
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleSkip = () => {
    router.replace("/login");
  };

  const handleNext = () => {
    if (!scrollRef.current) return;

    const currentIndex = Math.round((scrollX as any)._value / width);

    if (currentIndex === slides.length - 1) {
      setLoading(true);
      setTimeout(() => {
        setLoading(false);
        router.replace("/login");
      }, 1500);
      return;
    }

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
            <View style={styles.illustrationContainer}>
              <item.Illustration />
            </View>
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

      {/* NEXT / GET STARTED BUTTON */}
      <TouchableOpacity style={styles.nextBtn} onPress={handleNext}>
        <Text style={styles.nextText}>
          {/* label changes on last slide – computed inline via scrollX listener not possible here,
              so we keep "Next" for simplicity */}
          Next
        </Text>
      </TouchableOpacity>

      <LoadingModal visible={loading} message="Loading..." />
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
  illustrationContainer: {
    width: 260,
    height: 260,
    marginTop: 70,
    borderRadius: 24,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 8,
    backgroundColor: "#5BB8F5",
  },
  title: {
    fontSize: 26,
    color: "#fff",
    fontWeight: "bold",
    marginTop: 36,
    textAlign: "center",
  },
  description: {
    fontSize: 15,
    color: "#d3f0dd",
    marginTop: 12,
    width: "85%",
    textAlign: "center",
    lineHeight: 22,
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
