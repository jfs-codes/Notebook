import {
  Text,
  View,
  Pressable,
  TextInput,
  ScrollView,
  StyleSheet,
  Button,
} from "react-native";
import { useState, useEffect } from "react";
import { database } from "./firebase";
import {
  addDoc,
  collection,
  onSnapshot,
  doc,
  updateDoc,
  increment,
} from "firebase/firestore";

export default function Home({ navigation }) {
  const [text, setText] = useState("");
  const [notes, setNotes] = useState([]);

  useEffect(() => {
    const noteRef = collection(database, "notebook");
    const unsubscribe = onSnapshot(noteRef, (snap) => {
      setNotes(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    return unsubscribe;
  }, []);

  async function save() {
    if (!text.trim()) return;
    await addDoc(collection(database, "notebook"), { text });
    setText("");
  }

  async function likeNote(note) {
    await updateDoc(doc(database, "notebook", note.id), {
      likes: increment(1),
    });
  }

  return (
    <View style={styles.container}>
      <View style={styles.marginLine} />

      <View style={styles.content}>
        <Text style={styles.title}>Notebook</Text>

        <TextInput
          style={styles.input}
          placeholder="Write a note..."
          value={text}
          onChangeText={setText}
        />

        <Pressable style={styles.saveButton} onPress={save}>
          <Text style={styles.saveButtonText}>Save</Text>
        </Pressable>

        <ScrollView
          style={{ width: "100%" }}
          contentContainerStyle={styles.list}
        >
          {notes.map((note) => (
            <Pressable
              key={note.id}
              style={styles.noteCard}
              onPress={() => navigation.navigate("Note", { note })}
            >
              <Text style={styles.noteText}>
                {note.text.length > 25
                  ? note.text.slice(0, 25) + "..."
                  : note.text}
              </Text>
              <Text>{note.likes ?? 0} likes</Text>
              <Button title="Like" onPress={() => likeNote(note)} />
            </Pressable>
          ))}
        </ScrollView>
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
  title: {
    fontSize: 26,
    fontWeight: "700",
    color: "#3E3E3E",
    marginBottom: 24,
  },
  input: {
    width: "100%",
    backgroundColor: "#FFFFFF",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E0DFDA",
    paddingVertical: 12,
    paddingHorizontal: 15,
    fontSize: 16,
    marginBottom: 16,
  },
  saveButton: {
    backgroundColor: "#3E3E3E",
    paddingVertical: 12,
    paddingHorizontal: 36,
    borderRadius: 8,
    marginBottom: 28,
  },
  saveButtonText: {
    color: "#FFFBEA",
    fontWeight: "600",
    fontSize: 15,
  },
  list: {
    width: "100%",
    paddingBottom: 40,
  },
  noteCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#EFEFEF",
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 1,
  },
  noteText: {
    fontSize: 16,
    color: "#3E3E3E",
  },
});
