import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

const isWeb = Platform.OS === "web";
function sanitizeKey(email) {
  return email.replace(/[^a-zA-Z0-9._-]/g, "_") + "_moods";
}

/* -------- User functions -------- */
export async function saveUser(email, password, role = "user") {
  try {
    const newUser = { email, password, role };
    let users = [];

    if (isWeb) {
      const stored = localStorage.getItem("users");
      users = stored ? JSON.parse(stored) : [];
      users = users.filter(u => u.email !== email); // remove duplicates
      users.push(newUser);
      localStorage.setItem("users", JSON.stringify(users));
    } else {
      const storedStr = await SecureStore.getItemAsync("users");
      users = storedStr ? JSON.parse(storedStr) : [];
      users = users.filter(u => u.email !== email);
      users.push(newUser);
      await SecureStore.setItemAsync("users", JSON.stringify(users));
    }

    return true;
  } catch (error) {
    console.log("Error saving user:", error);
    return false;
  }
}

// Fetch user by email, or return the "current logged-in user" if no email provided+
export async function getUser(email) {
  try {
    if (!email) return null; // don't default to first user

    let users = [];
    if (isWeb) {
      const stored = localStorage.getItem("users");
      users = stored ? JSON.parse(stored) : [];
    } else {
      const storedStr = await SecureStore.getItemAsync("users");
      users = storedStr ? JSON.parse(storedStr) : [];
    }

    // Ensure default admin exists only if no users
    if (users.length === 0) {
      const admin = { email: "admin@gmail.com", password: "123", role: "admin" };
      users.push(admin);
      if (isWeb) localStorage.setItem("users", JSON.stringify(users));
      else await SecureStore.setItemAsync("users", JSON.stringify(users));
    }

    return users.find(u => u.email === email) || null;
  } catch (error) {
    console.log("Error getting user:", error);
    return null;
  }
}







export async function deleteUser(email) {
  try {
    let users = [];

    if (isWeb) {
      const stored = localStorage.getItem("users");
      users = stored ? JSON.parse(stored) : [];
      users = users.filter(u => u.email !== email);
      localStorage.setItem("users", JSON.stringify(users));
    } else {
      const storedStr = await SecureStore.getItemAsync("users");
      users = storedStr ? JSON.parse(storedStr) : [];
      users = users.filter(u => u.email !== email);
      await SecureStore.setItemAsync("users", JSON.stringify(users));
    }

    return true;
  } catch (error) {
    console.log("Error deleting user:", error);
    return false;
  }
}

/* -------- Mood functions (unchanged) -------- */
export async function saveMood(email, mood, reason, note = "") {
  try {
    const key = sanitizeKey(email);
    let existingMoods = [];
    if (isWeb) {
      const storedStr = localStorage.getItem(key);
      existingMoods = storedStr ? JSON.parse(storedStr) : [];
    } else {
      const storedStr = await SecureStore.getItemAsync(key);
      existingMoods = storedStr ? JSON.parse(storedStr) : [];
    }
    const now = new Date();
    const newMood = { mood, reason, note, timestamp: now.toISOString(), localDate: now.toLocaleDateString() };
    existingMoods.push(newMood);

    if (isWeb) localStorage.setItem(key, JSON.stringify(existingMoods));
    else await SecureStore.setItemAsync(key, JSON.stringify(existingMoods));

    return true;
  } catch (error) {
    console.log("Error saving mood:", error);
    return false;
  }
}

export async function getMoodHistory(email) {
  try {
    const key = sanitizeKey(email);
    let storedStr = isWeb ? localStorage.getItem(key) : await SecureStore.getItemAsync(key);
    return storedStr ? JSON.parse(storedStr) : [];
  } catch (error) {
    console.log("Error getting mood history:", error);
    return [];
  }
}



/* -------- Feedback functions -------- */
export async function saveFeedback(mood, feedbackText, userEmail = null) {
  try {
    // If userEmail not provided, get from SecureStore
    if (!userEmail) {
      userEmail = await SecureStore.getItemAsync("loggedInUser");
    }
    
    const user = userEmail ? await getUser(userEmail) : null;
    const feedbackKey = `feedback_${mood}_${Date.now()}`;

    const feedbackData = {
      username: user?.email || "Unknown",
      feedback: feedbackText,
      timestamp: new Date().toISOString(),
      mood: mood,
    };

    if (Platform.OS === "web") {
      localStorage.setItem(feedbackKey, JSON.stringify(feedbackData));
    } else {
      await AsyncStorage.setItem(feedbackKey, JSON.stringify(feedbackData));
      
      // Save/update master key list
      const storedKeysStr = await AsyncStorage.getItem("feedback_keys");
      const storedKeys = storedKeysStr ? JSON.parse(storedKeysStr) : [];
      storedKeys.push(feedbackKey);
      await AsyncStorage.setItem("feedback_keys", JSON.stringify(storedKeys));
    }

    return true;
  } catch (error) {
    console.log("Error saving feedback:", error);
    return false;
  }
}



export async function deleteMood(email, timestamp) {
  try {
    const key = sanitizeKey(email);
    let moods = isWeb ? JSON.parse(localStorage.getItem(key) || "[]") : JSON.parse(await SecureStore.getItemAsync(key) || "[]");
    moods = moods.filter(item => item.timestamp !== timestamp);
    if (isWeb) localStorage.setItem(key, JSON.stringify(moods));
    else await SecureStore.setItemAsync(key, JSON.stringify(moods));
    return true;
  } catch (error) {
    console.log("Error deleting mood:", error);
    return false;
  }
}

export async function getMoodDates(email) {
  try {
    const moods = await getMoodHistory(email);
    const dates = {};
    moods.forEach(item => { dates[item.localDate] = { marked: true, dotColor: "#4A90E2" }; });
    return dates;
  } catch (error) {
    console.log("Error getting mood dates:", error);
    return {};
  }
}




//edit log mood
export async function updateMood(email, timestamp, updates) {
  try {
    const key = sanitizeKey(email);
    const raw = isWeb ? localStorage.getItem(key) : await SecureStore.getItemAsync(key);
    let moods = raw ? JSON.parse(raw) : [];

    const idx = moods.findIndex(m => m.timestamp === timestamp);
    if (idx === -1) return false;

    // merge updates (e.g., { reason, note } or mood too if you pass it)
    moods[idx] = { ...moods[idx], ...updates };

    if (isWeb) {
      localStorage.setItem(key, JSON.stringify(moods));
    } else {
      await SecureStore.setItemAsync(key, JSON.stringify(moods));
    }
    return true;
  } catch (e) {
    console.log("Error updating mood:", e);
    return false;
  }
}

// Add this function inside MoodCalendarScreen


