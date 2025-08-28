import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  Modal,
  TextInput,
  FlatList,
  Platform,
} from "react-native";
import { useRoute } from "@react-navigation/native";
import YoutubePlayer from "react-native-youtube-iframe";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SecureStore from "expo-secure-store";
import { getUser } from "../database";

// Function to get logged-in user email for both web and native
const getLoggedInUserEmail = async () => {
  if (Platform.OS === "web") {
    return localStorage.getItem("loggedInUser");
  } else {
    return await SecureStore.getItemAsync("loggedInUser");
  }
};

// Session video IDs
const sessionVideos = {
  "Gratitude Journaling (5 mins)": "LiUnFJ8P4gM",
  "Smile Meditation (2 mins)": "LiUnFJ8P4gM",
  "Deep Breathing Exercise (4-7-8)": "LiUnFJ8P4gM",
  "Mindful Walk for 10 mins": "F28MGLlpP90",
  "Journaling Thoughts for 5 mins": "F28MGLlpP90",
  "Box Breathing (4-4-4-4)": "LiUnFJ8P4gM",
  "Progressive Muscle Relaxation (5 mins)": "1nZEdqcGVzo",
  "Visualization to Calm Mind": "oHg5SJYRHA0",
  "Soothing Music Session (10 mins)": "2OEL4P1Rz04",
  "Self-Compassion Meditation (5 mins)": "LiUnFJ8P4gM",
  "Focus Meditation (5 mins)": "aK0Zl2NwW4A",
  "Mind Mapping Exercise": "UxZ2VYkXMiE",
  "Brain Dump Journaling": "XK6Q1lQ6Nx0",
  "Power Nap Guidance (15-20 mins)": "0H5v-3I6Yc4",
  "Gentle Stretching Routine": "8T9iyMj3k4M",
  "Relaxing Breathing Exercise": "qkB0P8_-kHQ",
  "Processing Reflection Meditation (3 mins)": "3R4aQjX9vYs",
  "Breathing Reset (2 mins)": "3WY4yQ2J9FY",
  "Restful Meditation (5 mins)": "TXl0iUNuOZs",
  "Hydration Reminder & Breathing Exercise": "V0zIu1-4tG4",
  "Gentle Stretching if able": "xC0ZKHjFHJg",
};

export default function MoodSessionScreen() {
  const route = useRoute();
  const { mood, sessions } = route.params;

  const [playingSession, setPlayingSession] = useState(null);
  const [watchedSessions, setWatchedSessions] = useState([]);
  const [completed, setCompleted] = useState(false);

  const [feedbackVisible, setFeedbackVisible] = useState(false);
  const [feedbackText, setFeedbackText] = useState("");
  const [savedFeedback, setSavedFeedback] = useState("");
  const [userRole, setUserRole] = useState("user");
  const [allFeedbacks, setAllFeedbacks] = useState([]);

  const storageKey = `completed_${mood}`;
  const feedbackSentKey = `feedbackSent_${mood}`;

  // Load user data and feedback status
  useEffect(() => {
    const loadData = async () => {
      try {
        const email = await getLoggedInUserEmail();
        const user = email ? await getUser(email) : null;
        setUserRole(user?.role || "user");

        if (user?.role === "user") {
          const value = await AsyncStorage.getItem(storageKey);
          if (value === "true") setCompleted(true);

          const sent = await AsyncStorage.getItem(feedbackSentKey);
          if (sent === "true") setSavedFeedback("sent");
        } else if (user?.role === "admin") {
          const storedKeysStr = await AsyncStorage.getItem("feedback_keys");
          const feedbackKeys = storedKeysStr ? JSON.parse(storedKeysStr) : [];
          const feedbacks = await AsyncStorage.multiGet(feedbackKeys);
          const formatted = feedbacks.map(([k, v]) => ({
            session: k.replace("feedback_", ""),
            feedback: v,
          }));
          setAllFeedbacks(formatted);
        }
      } catch (error) {
        console.log("Failed to load data:", error);
      }
    };
    loadData();
  }, []);

  // Mark video as watched
  const handleVideoEnd = (session) => {
    if (!watchedSessions.includes(session)) {
      setWatchedSessions([...watchedSessions, session]);
    }
  };

  // Complete all sessions
  const handleSessionCompleted = async () => {
    if (watchedSessions.length === sessions.length) {
      Alert.alert("Congratulations!", `You have completed all ${mood} sessions! 🎉`);
      setCompleted(true);
      await AsyncStorage.setItem(storageKey, "true");
    } else {
      Alert.alert("Not Completed", `Please watch all sessions before marking as completed.`);
    }
  };

  // Retake sessions
  const handleRetakeSessions = async () => {
    Alert.alert("Retake Sessions", `You can now retake all ${mood} sessions.`);
    setWatchedSessions([]);
    setCompleted(false);
    setSavedFeedback("");
    await AsyncStorage.removeItem(storageKey);
    await AsyncStorage.removeItem(feedbackSentKey);
  };

  // Send feedback
  const handleSendFeedback = async () => {
    if (!feedbackText.trim()) {
      Alert.alert("Feedback Required", "Please enter your feedback before sending.");
      return;
    }
    try {
      const userEmail = await getLoggedInUserEmail();
      const feedbackData = {
        username: userEmail || "Unknown",
        feedback: feedbackText,
        timestamp: new Date().toISOString(),
        mood,
      };

      const key = `feedback_${mood}_${Date.now()}`;
      await AsyncStorage.setItem(key, JSON.stringify(feedbackData));

      const storedKeysStr = await AsyncStorage.getItem("feedback_keys");
      const storedKeys = storedKeysStr ? JSON.parse(storedKeysStr) : [];
      storedKeys.push(key);
      await AsyncStorage.setItem("feedback_keys", JSON.stringify(storedKeys));

      await AsyncStorage.setItem(feedbackSentKey, "true");

      setSavedFeedback("sent");
      setFeedbackText("");
      setFeedbackVisible(false);

      Alert.alert("Thank You!", "Your feedback has been sent 🙏");
    } catch (error) {
      console.log("Error saving feedback:", error);
    }
  };

  // Admin view
  if (userRole === "admin") {
    return (
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Admin Feedback Dashboard</Text>
        {allFeedbacks.length === 0 ? (
          <Text style={styles.noSessionText}>No feedback submitted yet.</Text>
        ) : (
          <FlatList
            data={allFeedbacks}
            keyExtractor={(item) => item.session}
            renderItem={({ item }) => {
              let data;
              try {
                data = JSON.parse(item.feedback);
              } catch {
                data = { username: "Unknown", feedback: item.feedback, timestamp: new Date().toISOString() };
              }
              const date = new Date(data.timestamp);
              const formattedDate = `${date.toLocaleDateString()} ${date.toLocaleTimeString()}`;
              return (
                <View style={styles.sessionCard}>
                  <Text style={{ fontWeight: "bold" }}>{item.session}</Text>
                  <Text style={{ fontWeight: "bold" }}>From: {data.username}</Text>
                  <Text style={{ fontSize: 12, color: "#666" }}>Sent: {formattedDate}</Text>
                  <Text>{data.feedback}</Text>
                </View>
              );
            }}
          />
        )}
      </ScrollView>
    );
  }

  // User view
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>{mood} - Guided Sessions</Text>

      {completed && (
        <Text style={styles.completedNotice}>
          You already completed this session. If you want to retake it, press the button below.
        </Text>
      )}

      {sessions && sessions.length > 0 ? (
        <>
          {sessions.map((session, index) => (
            <View key={index} style={{ width: "100%" }}>
              <TouchableOpacity
                style={[styles.sessionCard, watchedSessions.includes(session) && styles.watchedSession]}
                onPress={() => setPlayingSession(playingSession === session ? null : session)}
              >
                <Text style={styles.sessionText}>{session}</Text>
              </TouchableOpacity>

              {playingSession === session && sessionVideos[session] && (
                <View style={styles.videoContainer}>
                  <YoutubePlayer
                    height={200}
                    play={true}
                    videoId={sessionVideos[session]}
                    onChangeState={(state) => {
                      if (state === "ended") handleVideoEnd(session);
                    }}
                  />
                </View>
              )}
            </View>
          ))}

          <TouchableOpacity
            style={[
              styles.completedButton,
              !completed && watchedSessions.length !== sessions.length && styles.disabledButton,
            ]}
            onPress={completed ? handleRetakeSessions : handleSessionCompleted}
            disabled={!completed && watchedSessions.length !== sessions.length}
          >
            <Text style={styles.completedButtonText}>
              {completed ? "Retake Sessions 🔄" : "Session Completed ✅"}
            </Text>
          </TouchableOpacity>

          {completed && !savedFeedback && (
            <TouchableOpacity
              style={[styles.completedButton, { backgroundColor: "#FF9800", marginTop: 10 }]}
              onPress={() => {
                setFeedbackText("");
                setFeedbackVisible(true);
              }}
            >
              <Text style={styles.completedButtonText}>Send Feedback ✍️</Text>
            </TouchableOpacity>
          )}

          {completed && savedFeedback && (
            <Text style={{ marginTop: 15, color: "#888", fontStyle: "italic" }}>
              You already sent feedback for this session. Retake to send again.
            </Text>
          )}
        </>
      ) : (
        <Text style={styles.noSessionText}>No sessions available for this mood.</Text>
      )}

      <Modal visible={feedbackVisible} animationType="slide" transparent={true}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Send Feedback</Text>
            <TextInput
              style={styles.input}
              placeholder="Write your feedback..."
              multiline
              value={feedbackText}
              onChangeText={setFeedbackText}
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.modalButtonCancel}
                onPress={() => {
                  setFeedbackText("");
                  setFeedbackVisible(false);
                }}
              >
                <Text style={styles.modalButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalButtonSend} onPress={handleSendFeedback}>
                <Text style={styles.modalButtonText}>Send</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 20, backgroundColor: "#fff", alignItems: "center" },
  title: { fontSize: 22, fontWeight: "bold", marginBottom: 20, textAlign: "center" },
  completedNotice: { fontSize: 16, color: "#4CAF50", marginBottom: 15, textAlign: "center" },
  sessionCard: {
    width: "100%",
    padding: 15,
    marginBottom: 5,
    borderRadius: 10,
    backgroundColor: "#F0F4FF",
    borderWidth: 1,
    borderColor: "#4A90E2",
  },
  watchedSession: { backgroundColor: "#D6FFD6", borderColor: "#4CAF50" },
  sessionText: { fontSize: 16, fontWeight: "500", color: "#333" },
  videoContainer: { marginBottom: 15 },
  completedButton: { marginTop: 20, backgroundColor: "#4A90E2", padding: 15, borderRadius: 10, width: "100%", alignItems: "center" },
  disabledButton: { backgroundColor: "#aaa" },
  completedButtonText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
  noSessionText: { fontSize: 16, color: "#666", textAlign: "center", marginTop: 20 },
  modalOverlay: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "rgba(0,0,0,0.5)" },
  modalContainer: { width: "85%", backgroundColor: "#fff", padding: 20, borderRadius: 10, elevation: 5 },
  modalTitle: { fontSize: 18, fontWeight: "bold", marginBottom: 10 },
  input: { borderWidth: 1, borderColor: "#ccc", borderRadius: 8, padding: 10, height: 100, textAlignVertical: "top", marginBottom: 15 },
  modalButtons: { flexDirection: "row", justifyContent: "flex-end" },
  modalButtonCancel: { backgroundColor: "#aaa", padding: 10, borderRadius: 8, marginRight: 10 },
  modalButtonSend: { backgroundColor: "#4A90E2", padding: 10, borderRadius: 8 },
  modalButtonText: { color: "#fff", fontWeight: "bold" },
});
