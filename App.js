import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import SignupScreen from "./screens/SignupScreen";
import LoginScreen from "./screens/LoginScreen";
import DashboardScreen from "./screens/DashboardScreen";
import LogMoodScreen from "./screens/LogMoodScreen";
import MoodHistoryScreen from "./screens/MoodHistoryScreen";
import FacialScanScreen from "./screens/FacialScanScreen";
import MindfulnessToolsScreen from "./screens/MindfulnessToolsScreen";
import MoodCalendarScreen from "./screens/MoodCalendarScreen";
import VideoScreen from "./screens/VideoScreen";
import MoodSessionScreen from "./screens/MoodSessionScreen";
import AdminFeedbackScreen from "./screens/AdminFeedbackScreen";
import AdminDashboardScreen from "./screens/AdminDashboardScreen";
import UserReportsScreen from "./screens/UserReportsScreen";

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Login">
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Signup" component={SignupScreen} />
        <Stack.Screen name="Dashboard" component={DashboardScreen} />
          <Stack.Screen name="LogMood" component={LogMoodScreen} />
        <Stack.Screen name="MoodHistory" component={MoodHistoryScreen} />
        <Stack.Screen name="FacialScan" component={FacialScanScreen} />
        <Stack.Screen name="MindfulnessTools" component={MindfulnessToolsScreen} />
        <Stack.Screen name="MoodCalendar" component={MoodCalendarScreen} />
          <Stack.Screen name="Video" component={VideoScreen} />
          <Stack.Screen name="MoodSession" component={MoodSessionScreen} />
            <Stack.Screen name="AdminFeedbackScreen" component={AdminFeedbackScreen} />
  <Stack.Screen name="AdminDashboardScreen" component={AdminDashboardScreen} />
  <Stack.Screen name="UserReportsScreen" component={UserReportsScreen} />
  

      </Stack.Navigator>
    </NavigationContainer>
  );
}
