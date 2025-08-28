import React, { useState, useEffect } from "react";
import { View, Text, TouchableOpacity, TextInput, StyleSheet, Alert, ScrollView, ActivityIndicator } from "react-native";
import { getUser, saveMood } from "../database";
import * as SecureStore from "expo-secure-store";

export default function LogMoodScreen() {
  const [selectedMood, setSelectedMood] = useState(null);
  const [reason, setReason] = useState("");
  const [note, setNote] = useState(""); 
  const [userEmail, setUserEmail] = useState(null);
  const [loading, setLoading] = useState(false); // new loading state

  const moods = [
    { emoji: "😄", label: "Happy" },
    { emoji: "😔", label: "Sad" },
    { emoji: "😡", label: "Angry" },
    { emoji: "😭", label: "Crying" },
    { emoji: "🤔", label: "Thinking" },
    { emoji: "😴", label: "Tired" },
    { emoji: "😱", label: "Surprised" },
    { emoji: "🤢", label: "Sick" },
  ];

  useEffect(() => {
    const fetchUser = async () => {
      const email = await SecureStore.getItemAsync("loggedInUser");
      if (email) {
        const user = await getUser(email);
        if (user) setUserEmail(user.email);
      }
    };
    fetchUser();
  }, []);

  const handleSubmit = async () => {
    if (!selectedMood) {
      Alert.alert("Please select your mood");
      return;
    }

    if (!userEmail) {
      Alert.alert("User not found, please login again");
      return;
    }

    setLoading(true); // show spinner

    // simulate 2-second save delay
    setTimeout(async () => {
      const success = await saveMood(userEmail, selectedMood, reason, note);
      setLoading(false); // hide spinner

      if (success) {
        Alert.alert(
          "Mood Logged!",
          `Your mood has been saved. You can check your mood history.`,
          [{ text: "OK" }]
        );
        setSelectedMood(null);
        setReason("");
        setNote("");
      } else {
        Alert.alert("Error", "Could not save mood. Try again.");
      }
    }, 2000);
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>How do you feel today?</Text>

      <View style={styles.emojiCard}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.moodContainer}>
          {moods.map((mood) => (
            <TouchableOpacity
              key={mood.label}
              style={[styles.moodButton, selectedMood === mood.label && styles.selectedMood]}
              onPress={() => setSelectedMood(mood.label)}
              disabled={loading} // disable during loading
            >
              <Text style={styles.moodEmoji}>{mood.emoji}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {selectedMood && <Text style={styles.selectedMoodLabel}>You selected: {selectedMood}</Text>}

      <TextInput
        style={styles.input}
        placeholder="Why do you feel this way?"
        placeholderTextColor="#888"
        value={reason}
        onChangeText={setReason}
        multiline
        editable={!loading}
      />

      <TextInput
        style={[styles.input, { height: 80 }]}
        placeholder="Add a note (optional)"
        placeholderTextColor="#888"
        value={note}
        onChangeText={setNote}
        multiline
        editable={!loading}
      />

      {loading ? (
        <ActivityIndicator size="large" color="#4A90E2" style={{ marginVertical: 20 }} />
      ) : (
        <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
          <Text style={styles.submitText}>Log Mood</Text>
        </TouchableOpacity>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, alignItems: "center", padding: 20, backgroundColor: "#fff" },
  title: { fontSize: 22, fontWeight: "bold", marginBottom: 30, textAlign: "center" },
  emojiCard: { width: "100%", backgroundColor: "#F0F4FF", borderRadius: 12, paddingVertical: 15, marginBottom: 20 },
  moodContainer: { flexDirection: "row", alignItems: "center", paddingHorizontal: 10 },
  moodButton: { padding: 20, borderRadius: 50, borderWidth: 2, borderColor: "#ccc", alignItems: "center", justifyContent: "center", marginHorizontal: 8 },
  selectedMood: { borderColor: "#4A90E2", backgroundColor: "#D6E4FF" },
  moodEmoji: { fontSize: 36 },
  selectedMoodLabel: { fontSize: 18, fontWeight: "bold", color: "#4A90E2", marginBottom: 20 },
  input: { borderWidth: 1, borderColor: "#ccc", borderRadius: 8, width: "100%", padding: 15, marginBottom: 20, textAlignVertical: "top" },
  submitButton: { backgroundColor: "#4A90E2", padding: 15, borderRadius: 8, width: "80%", alignItems: "center" },
  submitText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
});
