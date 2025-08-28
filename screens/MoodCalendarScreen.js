import React, { useState } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  Modal,
  TouchableOpacity,
  TextInput,
  Alert,
} from "react-native";
import { Calendar } from "react-native-calendars";
import { getUser, getMoodHistory, deleteMood, updateMood } from "../database";
import * as SecureStore from "expo-secure-store";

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

export default function MoodCalendarScreen() {
  const [selectedDate, setSelectedDate] = useState(null);
  const [moods, setMoods] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);

  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [editReason, setEditReason] = useState("");
  const [editNote, setEditNote] = useState("");


    const openEditModal = (item) => {
    setEditTarget(item);
    setEditReason(item.reason || "");
    setEditNote(item.note || "");
    setEditModalVisible(true);
  };

  const fetchMoods = async (date) => {
  try {
    const email = await SecureStore.getItemAsync("loggedInUser"); // ✅ get logged-in email
    if (!email) return;

    const user = await getUser(email); // ✅ pass email
    if (!user) return;

    let savedMoods = await getMoodHistory(user.email);
    if (!Array.isArray(savedMoods)) savedMoods = [];

    const dateToUse = normalizeDate(date);
    if (!dateToUse) return;

    savedMoods = savedMoods.filter((item) => {
      const entryDate = normalizeDate(item.timestamp || item.date || item.localDate);
      return entryDate === dateToUse;
    });

    savedMoods = savedMoods.sort((a, b) => {
      const da = new Date(a.timestamp || a.date);
      const db = new Date(b.timestamp || b.date);
      return db - da;
    });

    setMoods(savedMoods);
  } catch (err) {
    console.log("Error fetching moods for calendar:", err);
  }
};

  const handleDayPress = (day) => {
    setSelectedDate(day.dateString);
    fetchMoods(day.dateString);
    setModalVisible(true);
  };

  const handleDelete = async (timestamp) => {
  const email = await SecureStore.getItemAsync("loggedInUser");
  if (!email) return;

  Alert.alert("Delete entry", "Are you sure?", [
    { text: "Cancel", style: "cancel" },
    {
      text: "Delete",
      style: "destructive",
      onPress: async () => {
        const ok = await deleteMood(email, timestamp);
        if (ok) {
          await fetchMoods(selectedDate);
          Alert.alert("Deleted", "Mood entry deleted.");
        } else {
          Alert.alert("Error", "Could not delete entry.");
        }
      },
    },
  ]);
};

const handleSaveEdit = async () => {
  const email = await SecureStore.getItemAsync("loggedInUser");
  if (!email || !editTarget) return;

  const ok = await updateMood(email, editTarget.timestamp, {
    reason: editReason,
    note: editNote,
  });

  if (ok) {
    setEditModalVisible(false);
    await fetchMoods(selectedDate);
    Alert.alert("Updated", "Mood entry updated.");
  } else {
    Alert.alert("Error", "Could not update entry.");
  }
};


  return (
    <View style={styles.container}>
      <Calendar
        onDayPress={handleDayPress}
        markedDates={
          selectedDate
            ? {
                [selectedDate]: {
                  selected: true,
                  marked: true,
                  selectedColor: "#4CAF50",
                },
              }
            : {}
        }
      />

      {/* Mood List Modal */}
      <Modal
        visible={modalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>
              {selectedDate
                ? `Moods on ${new Date(selectedDate).toLocaleDateString()}`
                : "Moods"}
            </Text>

            {moods.length > 0 ? (
              <FlatList
                data={moods}
                keyExtractor={(item, index) => index.toString()}
                renderItem={({ item }) => (
                  <View style={styles.moodCard}>
                    <Text style={styles.moodLabel}>Mood</Text>
                    <Text style={styles.moodValue}>{item.mood}</Text>

                    <Text style={styles.moodLabel}>Why do you feel this way?</Text>
                    <Text style={styles.moodAnswer}>
                      {item.reason || "No reason given"}
                    </Text>

                    <Text style={styles.moodLabel}>Note</Text>
                    <Text style={styles.moodAnswer}>
                      {item.note || "No note provided"}
                    </Text>

                    <Text style={styles.timestamp}>
                      {item.timestamp
                        ? new Date(item.timestamp).toLocaleTimeString()
                        : "No time"}
                    </Text>

                    <View style={styles.actions}>
                     <TouchableOpacity
  style={styles.editButton}
  onPress={() => openEditModal(item)}
>
  <Text style={styles.btnText}>✏️ Edit</Text>
</TouchableOpacity>

                      <TouchableOpacity
                        style={styles.deleteButton}
                        onPress={() => handleDelete(item.timestamp)}
                      >
                        <Text style={styles.btnText}>🗑 Delete</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                )}
              />
            ) : (
              <Text style={styles.noData}>No moods logged for this date.</Text>
            )}

            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setModalVisible(false)}
            >
              <Text style={styles.closeText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Edit Modal */}
      <Modal
        visible={editModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setEditModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Edit Mood</Text>

            <Text style={styles.moodLabel}>
              {editTarget ? `Mood: ${editTarget.mood}` : ""}
            </Text>
            <TextInput
              style={styles.input}
              placeholder="Reason"
              value={editReason}
              onChangeText={setEditReason}
              multiline
            />
            <TextInput
              style={styles.input}
              placeholder="Note"
              value={editNote}
              onChangeText={setEditNote}
              multiline
            />

            <TouchableOpacity style={styles.saveButton} onPress={handleSaveEdit}>
              <Text style={styles.closeText}>💾 Save</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setEditModalVisible(false)}
            >
              <Text style={styles.closeText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F9FAFB" },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContainer: {
    width: "90%",
    maxHeight: "80%",
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    elevation: 10,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 15,
    textAlign: "center",
    color: "#333",
  },
  moodCard: {
    backgroundColor: "#fdfdfd",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    borderWidth: 1,
    borderColor: "#eee",
  },
  moodLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#555",
    marginTop: 6,
  },
  moodValue: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#222",
    marginBottom: 4,
  },
  moodAnswer: {
    fontSize: 15,
    color: "#444",
    backgroundColor: "#f3f3f3",
    padding: 8,
    borderRadius: 8,
    marginTop: 4,
  },
  timestamp: { fontSize: 12, color: "#888", marginTop: 8, textAlign: "right" },
  noData: {
    fontSize: 16,
    textAlign: "center",
    marginVertical: 20,
    color: "#777",
  },
  actions: { flexDirection: "row", marginTop: 12 },
  editButton: {
    flex: 1,
    padding: 10,
    backgroundColor: "#2196F3",
    borderRadius: 8,
    alignItems: "center",
    marginRight: 5,
  },
  deleteButton: {
    flex: 1,
    padding: 10,
    backgroundColor: "#f44336",
    borderRadius: 8,
    alignItems: "center",
    marginLeft: 5,
  },
  btnText: { color: "#fff", fontWeight: "600" },
  closeButton: {
    marginTop: 15,
    padding: 14,
    backgroundColor: "#4CAF50",
    borderRadius: 10,
    alignItems: "center",
  },
  saveButton: {
    marginTop: 10,
    padding: 14,
    backgroundColor: "#2196F3",
    borderRadius: 10,
    alignItems: "center",
  },
  closeText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 10,
    padding: 12,
    marginTop: 10,
    marginBottom: 10,
    fontSize: 15,
    backgroundColor: "#f9f9f9",
  },
});
