import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function AdminDashboardScreen({ navigation }) {
  const [feedbackCount, setFeedbackCount] = useState(0);
  const [completedSessionsCount, setCompletedSessionsCount] = useState(0);

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        // Load feedback keys
        const storedKeysStr = await AsyncStorage.getItem("feedback_keys");
        const feedbackKeys = storedKeysStr ? JSON.parse(storedKeysStr) : [];
        setFeedbackCount(feedbackKeys.length);

        // Load completed sessions (all keys starting with completed_)
        const allKeys = await AsyncStorage.getAllKeys();
        const completedKeys = allKeys.filter((k) => k.startsWith("completed_"));
        setCompletedSessionsCount(completedKeys.length);

      } catch (error) {
        console.log("Error loading dashboard data:", error);
      }
    };

    loadDashboardData();
  }, []);

  const handleLogout = async () => {
    Alert.alert("Logout", "Are you sure you want to logout?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Logout",
        style: "destructive",
        onPress: async () => {
          try {
            await AsyncStorage.removeItem("loggedInUser");
            navigation.replace("Login");
          } catch (error) {
            console.log("Error during logout:", error);
          }
        },
      },
    ]);
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Admin Dashboard</Text>

      <View style={styles.cardContainer}>
        <View style={[styles.card, { backgroundColor: "#4CAF50" }]}>
          <Text style={styles.cardNumber}>{feedbackCount}</Text>
          <Text style={styles.cardLabel}>Total Feedbacks 📝</Text>
        </View>

        <View style={[styles.card, { backgroundColor: "#2196F3" }]}>
          <Text style={styles.cardNumber}>{completedSessionsCount}</Text>
          <Text style={styles.cardLabel}>Completed Sessions 🎉</Text>
        </View>
      </View>

      <View style={styles.linksContainer}>
        <TouchableOpacity
          style={styles.linkButton}
          onPress={() => navigation.navigate("AdminFeedbackScreen")}
        >
          <Text style={styles.linkText}>View Feedbacks 📝</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.linkButton, { backgroundColor: "#F44336" }]} onPress={handleLogout}>
          <Text style={styles.linkText}>Logout 🚪</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, backgroundColor: "#E8EAED", padding: 20, alignItems: "center" },
  title: { fontSize: 26, fontWeight: "bold", marginBottom: 20, color: "#333" },
  cardContainer: { flexDirection: "row", justifyContent: "space-between", width: "100%", marginBottom: 30 },
  card: { flex: 1, padding: 25, borderRadius: 15, marginHorizontal: 5, alignItems: "center", shadowColor: "#000", shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.1, shadowRadius: 5, elevation: 3 },
  cardNumber: { fontSize: 28, fontWeight: "bold", color: "#fff", marginBottom: 5 },
  cardLabel: { fontSize: 16, color: "#fff", textAlign: "center" },
  linksContainer: { width: "100%", marginTop: 10 },
  linkButton: { backgroundColor: "#FF9800", paddingVertical: 15, borderRadius: 12, marginBottom: 15, alignItems: "center", shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 5, elevation: 2 },
  linkText: { color: "#fff", fontSize: 16, fontWeight: "600" },
});
