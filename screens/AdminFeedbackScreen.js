import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, FlatList } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from "react-native";




export default function AdminFeedbackScreen() {
  const [allFeedbacks, setAllFeedbacks] = useState([]);

  const moodEmojis = {
    Happy: "😄",
    Sad: "😢",
    Crying: "😭",
    Angry: "😡",
    Relaxed: "😌",
    Focus: "🧠",
    Gratitude: "🙏",
    Meditation: "🧘‍♂️",
  };

  const moodColors = {
    Happy: "#FFD700",
    Sad: "#1E90FF",
    Crying: "#1E3A8A",
    Angry: "#FF4500",
    Relaxed: "#32CD32",
    Focus: "#8A2BE2",
    Gratitude: "#FF69B4",
    Meditation: "#00CED1",
    Default: "#999",
  };


  useEffect(() => {
  const loadFeedbacks = async () => {
    try {
      let feedbackPairs = [];

      if (Platform.OS === "web") {
        const keys = Object.keys(localStorage).filter((k) =>
          k.startsWith("feedback_")
        );
        feedbackPairs = keys.map((key) => [key, localStorage.getItem(key)]);
      } else {
        // On mobile, SecureStore doesn’t have getAllKeys(), so we need to store a master list
        const storedKeysStr = await AsyncStorage.getItem("feedback_keys");
        const storedKeys = storedKeysStr ? JSON.parse(storedKeysStr) : [];
        const pairs = await AsyncStorage.multiGet(storedKeys);
        feedbackPairs = pairs;
      }

      const formatted = feedbackPairs.map(([key, value]) => {
        let data;
        try {
          data = JSON.parse(value);
        } catch {
          data = {
            username: "Unknown",
            feedback: value,
            mood: key.replace("feedback_", ""),
            timestamp: new Date().toISOString(),
          };
        }

        return {
          session: data.mood || key.replace("feedback_", ""),
          username: data.username || "Unknown",
          feedback: data.feedback || "",
          timestamp: data.timestamp || new Date().toISOString(),
        };
      });

      formatted.sort(
        (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      );

      setAllFeedbacks(formatted);
    } catch (error) {
      console.log("Error loading feedbacks:", error);
    }
  };

  loadFeedbacks();
}, []);


  const formatDate = (ts) => {
    const date = new Date(ts);
    return `${date.toLocaleDateString()} ${date.toLocaleTimeString()}`;
  };

  const getMood = (session) => {
    if (session.includes("Gratitude")) return "Gratitude";
    if (session.includes("Smile") || session.includes("Happy")) return "Happy";
    if (session.includes("Sad")) return "Sad";
    if (session.includes("Crying")) return "Crying";
    if (session.includes("Anger") || session.includes("Angry")) return "Angry";
    if (session.includes("Meditation")) return "Meditation";
    if (session.includes("Focus")) return "Focus";
    if (
      session.includes("Relax") ||
      session.includes("Breathing") ||
      session.includes("Stretch")
    )
      return "Relaxed";
    return "Default";
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>User Feedbacks</Text>
      {allFeedbacks.length === 0 ? (
        <Text style={styles.noFeedback}>No feedback submitted yet.</Text>
      ) : (
        <FlatList
          data={allFeedbacks}
          keyExtractor={(item, index) => `${item.session}_${item.username}_${index}`}
          contentContainerStyle={{ paddingBottom: 20 }}
          renderItem={({ item }) => {
            const mood = getMood(item.session);
            return (
              <View style={styles.card}>
                <View style={styles.sessionRow}>
                  <Text style={styles.sessionText}>
                    {moodEmojis[mood]} {item.session}
                  </Text>
                  <View style={[styles.moodTag, { backgroundColor: moodColors[mood] }]}>
                    <Text style={styles.moodTagText}>{mood}</Text>
                  </View>
                </View>
                <Text style={styles.username}>From: {item.username}</Text>
                <Text style={styles.timestamp}>Sent: {formatDate(item.timestamp)}</Text>
                <Text style={styles.feedbackText}>{item.feedback}</Text>
              </View>
            );
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 15,
    backgroundColor: "#E8EAED",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 15,
    textAlign: "center",
    color: "#333",
  },
  noFeedback: {
    fontSize: 16,
    textAlign: "center",
    color: "#999",
    marginTop: 20,
  },
  card: {
    backgroundColor: "#ffffff",
    padding: 20,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#ddd",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
  },
  sessionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 5,
  },
  sessionText: {
    fontWeight: "700",
    fontSize: 17,
    color: "#1A237E",
  },
  moodTag: {
    borderRadius: 10,
    paddingVertical: 2,
    paddingHorizontal: 8,
  },
  moodTagText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 12,
  },
  username: {
    fontWeight: "600",
    fontSize: 15,
    color: "#4A148C",
    marginBottom: 3,
  },
  timestamp: {
    fontSize: 12,
    color: "#999",
    marginBottom: 8,
  },
  feedbackText: {
    fontSize: 15,
    color: "#333",
    lineHeight: 22,
  },
});
