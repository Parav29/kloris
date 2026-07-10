import { useState } from "react";
import {
  SafeAreaView,
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  ScrollView,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { StatusBar } from "expo-status-bar";

// Set EXPO_PUBLIC_API_URL in your .env file (see .env.example).
// Must point at your live /predict endpoint, e.g.
// https://kloris-api.onrender.com/predict
const API_URL = process.env.EXPO_PUBLIC_API_URL;

export default function App() {
  const [imageUri, setImageUri] = useState(null);
  const [result, setResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const clearData = () => {
    setImageUri(null);
    setResult(null);
  };

  const sendFile = async (uri) => {
    if (!API_URL) {
      Alert.alert(
        "Missing API URL",
        "Set EXPO_PUBLIC_API_URL in your .env file to your live /predict endpoint, then restart the dev server."
      );
      return;
    }

    setIsLoading(true);
    setResult(null);

    const formData = new FormData();
    const filename = uri.split("/").pop();
    const match = /\.(\w+)$/.exec(filename ?? "");
    const type = match ? `image/${match[1]}` : "image/jpeg";

    formData.append("file", { uri, name: filename ?? "leaf.jpg", type });

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        body: formData,
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (!response.ok) {
        throw new Error(`Server responded with ${response.status}`);
      }

      const data = await response.json();
      setResult(data);
    } catch (error) {
      console.error("Error connecting to backend:", error);
      Alert.alert(
        "Prediction failed",
        "Couldn't reach the backend. Note free Render services can take up to a minute to wake up on the first request — try again in a bit."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const pickImage = async (fromCamera) => {
    const permissionResult = fromCamera
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permissionResult.granted) {
      Alert.alert("Permission required", "Please allow access to continue.");
      return;
    }

    const pickerResult = fromCamera
      ? await ImagePicker.launchCameraAsync({ quality: 0.8 })
      : await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ["images"],
          quality: 0.8,
        });

    if (pickerResult.canceled) return;

    const uri = pickerResult.assets[0].uri;
    setImageUri(uri);
    sendFile(uri);
  };

  const confidencePct = result ? (result.confidence * 100).toFixed(2) : null;

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />
      <View style={styles.appBar}>
        <Text style={styles.appBarTitle}>Kloris: Potato Disease Classification</Text>
      </View>

      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.card}>
          {imageUri ? (
            <Image source={{ uri: imageUri }} style={styles.image} />
          ) : (
            <View style={styles.placeholder}>
              <Text style={styles.placeholderText}>
                Pick or capture a photo of a potato plant leaf to classify it.
              </Text>
            </View>
          )}

          {isLoading && (
            <View style={styles.resultBlock}>
              <ActivityIndicator size="large" color="#be6a77" />
              <Text style={styles.processingText}>Processing…</Text>
            </View>
          )}

          {result && !isLoading && (
            <View style={styles.resultBlock}>
              <View style={styles.resultRow}>
                <Text style={styles.resultLabel}>Label:</Text>
                <Text style={styles.resultValue}>{result.class}</Text>
              </View>
              <View style={styles.resultRow}>
                <Text style={styles.resultLabel}>Confidence:</Text>
                <Text style={styles.resultValue}>{confidencePct}%</Text>
              </View>
            </View>
          )}
        </View>

        <View style={styles.buttonRow}>
          <TouchableOpacity
            style={styles.button}
            onPress={() => pickImage(false)}
            disabled={isLoading}
          >
            <Text style={styles.buttonText}>Choose from Gallery</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.button}
            onPress={() => pickImage(true)}
            disabled={isLoading}
          >
            <Text style={styles.buttonText}>Take Photo</Text>
          </TouchableOpacity>
        </View>

        {(imageUri || result) && (
          <TouchableOpacity style={styles.clearButton} onPress={clearData}>
            <Text style={styles.clearButtonText}>Clear</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#be6a77" },
  appBar: {
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  appBarTitle: { color: "white", fontSize: 18, fontWeight: "700" },
  container: {
    flexGrow: 1,
    backgroundColor: "#f5f5f5",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    alignItems: "center",
  },
  card: {
    width: "100%",
    maxWidth: 420,
    backgroundColor: "white",
    borderRadius: 15,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 4,
    marginTop: 12,
  },
  image: { width: "100%", height: 320, resizeMode: "cover" },
  placeholder: {
    height: 220,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  placeholderText: { textAlign: "center", color: "#00000099", fontSize: 15 },
  resultBlock: { padding: 20, alignItems: "center" },
  processingText: { marginTop: 10, fontWeight: "700", color: "#00000099" },
  resultRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    paddingVertical: 4,
  },
  resultLabel: { fontSize: 18, fontWeight: "700", color: "#00000099" },
  resultValue: { fontSize: 18, fontWeight: "700", color: "#000000de" },
  buttonRow: {
    flexDirection: "row",
    gap: 12,
    marginTop: 20,
    width: "100%",
    maxWidth: 420,
  },
  button: {
    flex: 1,
    backgroundColor: "#be6a77",
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
  },
  buttonText: { color: "white", fontWeight: "700" },
  clearButton: {
    marginTop: 14,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#be6a77",
  },
  clearButtonText: { color: "#be6a77", fontWeight: "700" },
});
