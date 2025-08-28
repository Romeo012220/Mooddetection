import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from "react-native";

export default function DashboardScreen({ navigation }) {
  const handleLogout = () => {
    navigation.replace("Login"); // keep saved credentials
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {/* How do you feel text */}
      <Text style={styles.questionText}>How do you feel today?</Text>

      {/* Mood emojis */}
      <View style={styles.emojiContainer}>
        <Text style={styles.emoji}>😄</Text>
        <Text style={styles.emoji}>😔</Text>
        <Text style={styles.emoji}>😡</Text>
        <Text style={styles.emoji}>😭</Text>
      </View>

{/* Feature grid */}
<View style={styles.grid}>
  <TouchableOpacity
    style={styles.gridItem}
    onPress={() => navigation.navigate("LogMood")}
  >
    <Text style={styles.gridText}>Log Mood</Text>
  </TouchableOpacity>

  <TouchableOpacity
    style={styles.gridItem}
    onPress={() => navigation.navigate("MoodCalendar")}
  >
    <Text style={styles.gridText}>Mood History</Text>
  </TouchableOpacity>

  <TouchableOpacity
    style={styles.gridItem}
    onPress={() => navigation.navigate("FacialScan")}
  >
    <Text style={styles.gridText}>Facial Scan</Text>
  </TouchableOpacity>

  <TouchableOpacity
    style={styles.gridItem}
    onPress={() => navigation.navigate("MindfulnessTools")}
  >
    <Text style={styles.gridText}>Mindfulness Tools</Text>
  </TouchableOpacity>

  {/* Centered below previous row */}
  <TouchableOpacity
    style={[styles.gridItem, styles.centeredBelowGridItem]}
    onPress={() => navigation.navigate("UserReportsScreen")}
  >
    <Text style={styles.gridText}>User Reports</Text>
  </TouchableOpacity>
</View>


      {/* Logout button */}
      <TouchableOpacity style={[styles.button, styles.logoutButton]} onPress={handleLogout}>
        <Text style={styles.buttonText}>Logout</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: "flex-start",
    alignItems: "center",
    padding: 20,
    backgroundColor: "#fff",
  },
  questionText: {
    marginTop: "10%",
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
  },
  emojiContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    width: "100%",
    marginBottom: 40,
  },
  emoji: {
    fontSize: 40,
    marginHorizontal: 10,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    width: "100%",
    marginBottom: 30,
  },
  gridItem: {
    backgroundColor: "#4A90E2",
    width: "48%", // 2 items per row
    paddingVertical: 40,
    borderRadius: 12,
    marginBottom: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  centeredGridItem: {
    alignSelf: "center", // centers the last item in its row
    width: "48%",
  },
  gridText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 15,
    textAlign: "center",
  },
  button: {
    backgroundColor: "#4A90E2",
    padding: 15,
    borderRadius: 8,
    width: "80%",
    marginVertical: 10,
    alignItems: "center",
  },
  logoutButton: {
    backgroundColor: "#E94A4A",
    marginTop: 10,
    marginBottom: 20,
  },
  buttonText: { color: "#fff", fontWeight: "bold", fontSize: 16 },


  
  
});

