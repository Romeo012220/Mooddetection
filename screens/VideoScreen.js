import React from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";
import YoutubePlayer from "react-native-youtube-iframe";

export default function VideoScreen({ route }) {
  const { videos, mood } = route.params;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Video Recommendations for {mood}</Text>
      {videos.map((videoUrl, index) => (
        <View key={index} style={styles.videoContainer}>
          <YoutubePlayer height={200} play={false} videoId={getYoutubeID(videoUrl)} />
        </View>
      ))}
    </ScrollView>
  );
}

// Helper function to extract YouTube video ID from URL
function getYoutubeID(url) {
  const match = url.match(/(?:https?:\/\/)?(?:www\.)?youtu(?:be\.com\/watch\?v=|\.be\/)([\w-]+)/);
  return match ? match[1] : "";
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 20, backgroundColor: "#fff", alignItems: "center" },
  title: { fontSize: 20, fontWeight: "bold", marginBottom: 20, textAlign: "center" },
  videoContainer: { marginBottom: 20, width: "100%" },
});
