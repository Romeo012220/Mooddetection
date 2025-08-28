import React, { useState, useEffect } from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal } from "react-native";
import * as SecureStore from "expo-secure-store";
import { getMoodHistory } from "../database";
import { parseISO, format } from "date-fns";
import { Calendar } from "react-native-calendars";

const moodEmojis = {
  Happy: "😄",
  Sad: "😔",
  Angry: "😡",
  Crying: "😭",
  Thinking: "🤔",
  Tired: "😴",
  Surprised: "😱",
  Sick: "🤢",
};

// Messages based on highest mood
const moodMessages = {
  Happy: "🎉 You are feeling happy today! Keep smiling! 😊",
  Sad: "😢 Feeling sad today? Take a deep breath and try to relax.",
  Angry: "😡 Feeling angry? Take a moment to calm down and breathe.",
  Crying: "😭 It's okay to cry. Let your emotions out and care for yourself.",
  Thinking: "🤔 You are reflective today. Consider journaling your thoughts.",
  Tired: "😴 Feeling tired? Rest well and recharge your energy.",
  Surprised: "😱 You had some surprising moments today! Stay alert.",
  Sick: "🤢 Not feeling well? Take care of your health and rest.",
};


export default function UserReportsScreen() {
  const [userEmail, setUserEmail] = useState(null);
  const [allMoods, setAllMoods] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [aggregatedMoods, setAggregatedMoods] = useState({});
  const [displayMessage, setDisplayMessage] = useState("");
  const [modalVisible, setModalVisible] = useState(false);

  useEffect(() => {
    const fetchUser = async () => {
      const email = await SecureStore.getItemAsync("loggedInUser");
      if (email) setUserEmail(email);
    };
    fetchUser();
  }, []);

  useEffect(() => {
    if (userEmail) loadMoodHistory();
  }, [userEmail]);

  useEffect(() => {
    aggregateMoods();
  }, [allMoods, selectedDate]);

  useEffect(() => {
    generateDisplayMessage();
  }, [aggregatedMoods]);

  const loadMoodHistory = async () => {
    const moods = await getMoodHistory(userEmail);
    moods.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    setAllMoods(moods);
  };

  const aggregateMoods = () => {
    if (!allMoods) return;
    const filtered = allMoods.filter((m) => {
      const moodDate = parseISO(m.timestamp);
      return (
        moodDate.getFullYear() === selectedDate.getFullYear() &&
        moodDate.getMonth() === selectedDate.getMonth() &&
        moodDate.getDate() === selectedDate.getDate()
      );
    });

    const aggregation = {};
    filtered.forEach((m) => {
      if (!aggregation[m.mood]) aggregation[m.mood] = 0;
      aggregation[m.mood] += 1;
    });

    setAggregatedMoods(aggregation);
  };

  const generateDisplayMessage = () => {
    const moodsKeys = Object.keys(aggregatedMoods);
    if (moodsKeys.length === 0) {
      setDisplayMessage("");
      return;
    }

    const maxCount = Math.max(...Object.values(aggregatedMoods));
    const topMoods = Object.entries(aggregatedMoods)
      .filter(([mood, count]) => count === maxCount)
      .map(([mood]) => mood);

    if (topMoods.length > 1) {
      // Tie or all moods equal
      setDisplayMessage(
        `⚠️ Your moods are changing today. You need to do something to make yourself happy!`
      );
    } else {
      const maxMood = topMoods[0];
      if (moodsKeys.length > 1) {
        // Fluctuating moods
        setDisplayMessage(
          `⚠️ Your moods are changing today. Take a moment to relax and reflect — but your most ${maxMood.toLowerCase()} today! ${moodMessages[maxMood]}`
        );
      } else {
        // Stable mood
        setDisplayMessage(moodMessages[maxMood] || "");
      }
    }
  };

  const formatDateHeader = () => format(selectedDate, "PPP");

  const aggregatedMoodKeys = Object.keys(aggregatedMoods);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Mood Tracker</Text>

      {/* Filter Button */}
      <TouchableOpacity style={styles.filterBtnMain} onPress={() => setModalVisible(true)}>
        <Text style={styles.filterBtnMainText}>📅 {formatDateHeader()}</Text>
      </TouchableOpacity>

      {/* Calendar Modal */}
      <Modal visible={modalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Select a Date</Text>
            <Calendar
              onDayPress={(day) => {
                setSelectedDate(parseISO(day.dateString));
                setModalVisible(false);
              }}
              markedDates={{
                [format(selectedDate, "yyyy-MM-dd")]: {
                  selected: true,
                  selectedColor: "#4A90E2",
                },
              }}
              theme={{
                selectedDayBackgroundColor: "#4A90E2",
                todayTextColor: "#4A90E2",
                arrowColor: "#4A90E2",
                monthTextColor: "#333",
              }}
            />
          </View>
        </View>
      </Modal>

      {/* Mood Cards */}
      {aggregatedMoodKeys.length === 0 ? (
        <Text style={styles.noData}>No moods logged for this day.</Text>
      ) : (
        <>
          <View style={styles.cardsContainer}>
            {aggregatedMoodKeys.map((mood) => (
              <View key={mood} style={styles.card}>
                <Text style={styles.emoji}>{moodEmojis[mood]}</Text>
                <Text style={styles.moodLabel}>{mood}</Text>
                <Text style={styles.count}>{aggregatedMoods[mood]}</Text>
              </View>
            ))}
          </View>

          {displayMessage !== "" && (
            <View
              style={aggregatedMoodKeys.length > 1 ? styles.fluctuationContainer : styles.messageContainer}
            >
              <Text
                style={
                  aggregatedMoodKeys.length > 1 ? styles.fluctuationMessage : styles.moodMessage
                }
              >
                {displayMessage}
              </Text>
            </View>
          )}
        </>
      )}
    </ScrollView>
  );
}


const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 20, backgroundColor: "#F9FAFB", alignItems: "center" },
  title: { fontSize: 28, fontWeight: "bold", marginBottom: 20, color: "#333" },
  filterBtnMain: {
    padding: 15,
    backgroundColor: "#4A90E2",
    borderRadius: 12,
    marginBottom: 20,
    width: "90%",
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 6,
    elevation: 6,
  },
  filterBtnMainText: { color: "#fff", fontWeight: "600", fontSize: 16 },
  cardsContainer: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center" },
  card: {
    width: 110,
    height: 130,
    backgroundColor: "#fff",
    margin: 10,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    padding: 10,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 6,
    elevation: 4,
  },
  emoji: { fontSize: 40, marginBottom: 8 },
  moodLabel: { fontSize: 16, fontWeight: "600", color: "#333" },
  count: { fontSize: 20, fontWeight: "bold", marginTop: 5, color: "#4A90E2" },
  noData: { fontSize: 16, color: "#999", textAlign: "center", marginTop: 50 },

  messageContainer: {
    marginTop: 20,
    backgroundColor: "#E8F4FF",
    padding: 15,
    borderRadius: 12,
    width: "90%",
    alignItems: "center",
  },
  moodMessage: { fontSize: 16, fontWeight: "600", color: "#333", textAlign: "center" },

  fluctuationContainer: {
    marginTop: 15,
    backgroundColor: "#FFF4E5",
    padding: 12,
    borderRadius: 12,
    width: "90%",
    alignItems: "center",
  },
  fluctuationMessage: { fontSize: 15, fontWeight: "600", color: "#FF8C42", textAlign: "center" },

  // Modal
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.35)", justifyContent: "center", alignItems: "center" },
  modalContent: {
    width: "90%",
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 10,
    elevation: 10,
  },
  modalTitle: { fontSize: 20, fontWeight: "bold", marginBottom: 15, color: "#333" },
});
