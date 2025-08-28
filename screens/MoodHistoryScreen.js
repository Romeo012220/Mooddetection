import React, { useEffect, useState } from "react";
import { View, Text, FlatList, StyleSheet } from "react-native";
import { getUser, getMoodHistory } from "../database";

const normalizeDate = (date) => {
  try {
    if (!date) return null;
    const d = new Date(date);
    if (isNaN(d.getTime())) return null;
    return d.toISOString().split("T")[0]; // YYYY-MM-DD
  } catch {
    return null;
  }
};

export default function MoodHistoryScreen({ selectedDate }) {
  const [moods, setMoods] = useState([]);
  const [displayDate, setDisplayDate] = useState("");

  const fetchMoods = async () => {
    try {
      const user = await getUser();
      if (!user) return;

      let savedMoods = await getMoodHistory(user.email);
      if (!Array.isArray(savedMoods)) savedMoods = [];

      const dateToUse = normalizeDate(selectedDate || new Date());
      if (!dateToUse) return;

      setDisplayDate(
        new Date(dateToUse).toLocaleDateString(undefined, {
          year: "numeric",
          month: "long",
          day: "numeric",
        })
      );

      // ✅ Filter only valid entries for that day
      savedMoods = savedMoods.filter((item) => {
        const entryDate = normalizeDate(item.timestamp || item.localDate);
        return entryDate === dateToUse;
      });

      // ✅ Sort safely
      const sortedMoods = savedMoods.sort((a, b) => {
        const da = new Date(a.timestamp);
        const db = new Date(b.timestamp);
        return db - da;
      });

      setMoods(sortedMoods);
    } catch (err) {
      console.log("Error fetching moods for history:", err);
    }
  };

  useEffect(() => {
    fetchMoods();
  }, [selectedDate]);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Mood Logs for {displayDate}</Text>
      {moods.length > 0 ? (
        <FlatList
          data={moods}
          keyExtractor={(item, index) => index.toString()}
          renderItem={({ item }) => (
            <View style={styles.moodItem}>
              <Text style={styles.moodText}>{item.mood}</Text>
              <Text style={styles.note}>{item.note || "No note"}</Text>
              <Text style={styles.timestamp}>
                {item.timestamp
                  ? new Date(item.timestamp).toLocaleTimeString()
                  : "No time"}
              </Text>
            </View>
          )}
        />
      ) : (
        <Text style={styles.noData}>No moods logged for this date.</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 15, backgroundColor: "#F9FAFB" },
  title: { fontSize: 20, fontWeight: "bold", marginBottom: 10, textAlign: "center" },
  moodItem: { padding: 12, marginVertical: 6, backgroundColor: "#fff", borderRadius: 8, elevation: 2 },
  moodText: { fontSize: 18, fontWeight: "bold", color: "#333" },
  note: { fontSize: 14, color: "#666", marginTop: 4 },
  timestamp: { fontSize: 12, color: "#999", marginTop: 4 },
  noData: { fontSize: 16, textAlign: "center", marginTop: 20, color: "#777" },
});
