import React, { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, ActivityIndicator } from "react-native";
import { useNavigation } from "@react-navigation/native";

export default function MindfulnessToolsScreen() {
  const navigation = useNavigation();
  const [selectedMood, setSelectedMood] = useState(null);
  const [recommendation, setRecommendation] = useState("");
  const [loading, setLoading] = useState(false); // spinner state

  const moods = [
    { label: "Happy", emoji: "😄" },
    { label: "Sad", emoji: "😔" },
    { label: "Angry", emoji: "😡" },
    { label: "Crying", emoji: "😭" },
    { label: "Thinking", emoji: "🤔" },
    { label: "Tired", emoji: "😴" },
    { label: "Surprised", emoji: "😱" },
    { label: "Sick", emoji: "🤢" },
  ];

  const recommendations = {
    Happy: ["Keep your positive energy! Try journaling your happy moments.", "Share your happiness with a friend.", "Celebrate your achievements."],
    Sad: ["Take a short walk or get some fresh air.", "Listen to uplifting music.", "Try deep breathing."],
    Angry: ["Take slow deep breaths to calm down.", "Try mindfulness or meditation.", "Write down your feelings."],
    Crying: ["Allow yourself to feel emotions fully.", "Relax with soothing music or a warm bath.", "Talk to someone you trust."],
    Thinking: ["Try a focus exercise or mindfulness meditation.", "Write down your thoughts.", "Take a short break."],
    Tired: ["Take a power nap or rest.", "Drink water and stretch gently.", "Listen to calming music."],
    Surprised: ["Reflect on what surprised you.", "Talk to someone about your experience.", "Take a few moments to breathe."],
    Sick: ["Rest and hydrate properly.", "Engage in gentle self-care.", "Listen to your body."],
  };

  const sessions = {
    Happy: ["Gratitude Journaling (5 mins)", "Smile Meditation (2 mins)"],
    Sad: ["Deep Breathing Exercise (4-7-8)", "Mindful Walk (10 mins)", "Journaling Thoughts (5 mins)"],
    Angry: ["Box Breathing (4-4-4-4)", "Progressive Muscle Relaxation (5 mins)", "Visualization to Calm Mind"],
    Crying: ["Soothing Music (10 mins)", "Self-Compassion Meditation (5 mins)"],
    Thinking: ["Focus Meditation (5 mins)", "Mind Mapping Exercise", "Brain Dump Journaling"],
    Tired: ["Power Nap Guidance (15-20 mins)", "Gentle Stretching Routine", "Relaxing Breathing Exercise"],
    Surprised: ["Processing Reflection Meditation (3 mins)", "Breathing Reset (2 mins)"],
    Sick: ["Restful Meditation (5 mins)", "Hydration & Breathing Exercise", "Gentle Stretching"],
  };

  const videoRecommendations = {
    Happy: ["https://www.example.com/videos/happy1.mp4", "https://www.example.com/videos/happy2.mp4"],
    Sad: ["https://youtu.be/eGVWRvNe1-A", "https://youtu.be/gyQX6bU1NIY"],
    Angry: ["https://www.example.com/videos/angry1.mp4", "https://www.example.com/videos/angry2.mp4"],
    Crying: ["https://www.example.com/videos/crying1.mp4"],
    Thinking: ["https://www.example.com/videos/thinking1.mp4"],
    Tired: ["https://www.example.com/videos/tired1.mp4"],
    Surprised: ["https://www.example.com/videos/surprised1.mp4"],
    Sick: ["https://www.example.com/videos/sick1.mp4"],
  };

  const handleMoodSelect = (mood) => {
    setSelectedMood(mood);
    const moodRecommendations = recommendations[mood] || ["No recommendation available."];
    const randomIndex = Math.floor(Math.random() * moodRecommendations.length);
    setRecommendation(moodRecommendations[randomIndex]);
  };

  const handleWatchVideo = () => {
    if (!selectedMood) return;
    const moodVideos = videoRecommendations[selectedMood] || [];
    if (moodVideos.length === 0) return;
    navigation.navigate("Video", { videos: moodVideos, mood: selectedMood });
  };

  const handleStartSession = () => {
    if (!selectedMood) return;
    setLoading(true); // show spinner
    setTimeout(() => {
      setLoading(false);
      navigation.navigate("MoodSession", {
        mood: selectedMood,
        sessions: sessions[selectedMood],
      });
    }, 2000);
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Select Your Current Mood</Text>

      <View style={styles.moodContainer}>
        {moods.map((mood) => (
          <TouchableOpacity
            key={mood.label}
            style={[styles.moodButton, selectedMood === mood.label && styles.selectedMood]}
            onPress={() => handleMoodSelect(mood.label)}
            disabled={loading} // disable while loading
          >
            <Text style={styles.moodEmoji}>{mood.emoji}</Text>
            <Text style={styles.moodLabel}>{mood.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {selectedMood && (
        <View style={styles.recommendationBox}>
          <Text style={styles.recommendationTitle}>Recommendation for {selectedMood}:</Text>
          <Text style={styles.recommendationText}>{recommendation}</Text>

          {loading ? (
            <ActivityIndicator size="large" color="#34A853" style={{ marginVertical: 10 }} />
          ) : (
            <TouchableOpacity style={styles.sessionButton} onPress={handleStartSession}>
              <Text style={styles.sessionButtonText}>Start Guided Session 🧘</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity style={styles.videoButton} onPress={handleWatchVideo} disabled={loading}>
            <Text style={styles.videoButtonText}>Watch More Video 🎬</Text>
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 20, alignItems: "center", backgroundColor: "#fff" },
  title: { fontSize: 22, fontWeight: "bold", marginBottom: 20, textAlign: "center" },
  moodContainer: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", marginBottom: 20 },
  moodButton: { width: 85, height: 90, margin: 8, borderRadius: 12, borderWidth: 2, borderColor: "#ccc", alignItems: "center", justifyContent: "center", padding: 5, backgroundColor: "#fff" },
  selectedMood: { borderColor: "#4A90E2", backgroundColor: "#D6E4FF" },
  moodEmoji: { fontSize: 35, marginBottom: 4 },
  moodLabel: { fontSize: 13, fontWeight: "500", textAlign: "center" },
  recommendationBox: { marginTop: 10, padding: 20, backgroundColor: "#F0F4FF", borderRadius: 12, width: "100%", alignItems: "center" },
  recommendationTitle: { fontSize: 16, fontWeight: "bold", marginBottom: 10 },
  recommendationText: { fontSize: 14, marginBottom: 15, textAlign: "center" },
  sessionButton: { backgroundColor: "#34A853", padding: 12, borderRadius: 8, alignItems: "center", marginBottom: 10, width: "100%" },
  sessionButtonText: { color: "#fff", fontWeight: "bold", fontSize: 14 },
  videoButton: { backgroundColor: "#4A90E2", padding: 12, borderRadius: 8, alignItems: "center", width: "100%" },
  videoButtonText: { color: "#fff", fontWeight: "bold", fontSize: 14 },
});
