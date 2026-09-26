import { Pressable, Text, View, StyleSheet, TextInput } from "react-native";
import { database } from "./firebase";
import { doc, updateDoc, deleteDoc } from "firebase/firestore";
import { useState } from "react";

export default function NoteScreen({ route, navigation }) {
  const { note } = route.params;
  const [editText, setEditText] = useState(note.text ?? "");

  async function saveOnUpdate() {
    await updateDoc(doc(database, "notebook", note.id), { text: editText });
    navigation.goBack();
  }

  async function deleteDocument() {
    await deleteDoc(doc(database, "notebook", note.id));
    navigation.goBack();
  }

  return (
    <View style={styles.container}>
      <View style={styles.marginLine} />

      <View style={styles.content}>
        <TextInput
          style={styles.input}
          placeholder="Tekst"
          value={editText}
          onChangeText={setEditText}
          multiline
        />

        <View style={styles.buttonRow}>
          <Pressable
            onPress={saveOnUpdate}
            style={[styles.button, styles.saveButton]}
          >
            <Text style={styles.buttonText}>Save</Text>
          </Pressable>

          <Pressable
            onPress={deleteDocument}
            style={[styles.button, styles.deleteButton]}
          >
            <Text style={styles.buttonText}>Delete</Text>
          </Pressable>
        </View>

        <Pressable onPress={() => navigation.goBack()} style={styles.backLink}>
          <Text style={styles.backLinkText}>← Go back</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFBEA",
    alignItems: "center",
    paddingTop: 50,
  },
  marginLine: {
    position: "absolute",
    left: 40,
    top: 0,
    bottom: 0,
    width: 2,
    backgroundColor: "#E57373",
    opacity: 0.4,
  },
  content: {
    width: "100%",
    maxWidth: 500,
    paddingHorizontal: 30,
    paddingLeft: 50,
    alignItems: "center",
  },
  input: {
    width: "100%",
    minHeight: 180,
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#EFEFEF",
    padding: 16,
    fontSize: 16,
    color: "#3E3E3E",
    textAlignVertical: "top",
    marginBottom: 20,
  },
  buttonRow: {
    flexDirection: "row",
  },
  button: {
    paddingVertical: 12,
    paddingHorizontal: 28,
    borderRadius: 8,
    marginRight: 10,
  },
  saveButton: {
    backgroundColor: "#3E3E3E",
  },
  deleteButton: {
    backgroundColor: "#E57373",
    marginRight: 0,
  },
  buttonText: {
    color: "#FFFBEA",
    fontWeight: "600",
    fontSize: 15,
  },
  backLink: {
    marginTop: 24,
  },
  backLinkText: {
    color: "#3E3E3E",
    fontSize: 15,
  },
});
