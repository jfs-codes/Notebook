import { StatusBar } from "expo-status-bar";
import { StyleSheet, Text, View, FlatList, Pressable, TextInput } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import Home from "./HomeScreen";
import NoteScreen from "./NoteScreen";
import MapScreen from "./MapScreen";
import { useState } from "react";

const Stack = createNativeStackNavigator();

export default function App() {

  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen name="Home" component={Home} />
        <Stack.Screen name="Note" component={NoteScreen} />
        <Stack.Screen name="Map" component={MapScreen}/>
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
});
