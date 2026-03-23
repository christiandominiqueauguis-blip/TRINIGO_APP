import { View, Text, StyleSheet } from "react-native";

export default function TouristSpotMap() {
  return (
    <View style={styles.container}>
      <Text>Tourist Spot Map</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
