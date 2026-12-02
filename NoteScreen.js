import {
  Pressable,
  Text,
  View,
  StyleSheet,
  TextInput,
  Image,
  Button,
} from "react-native";
import { database, storage } from "./firebase";
import {
  doc,
  updateDoc,
  deleteDoc,
  collection,
  addDoc,
  onSnapshot,
  increment,
} from "firebase/firestore";
import { useEffect, useState } from "react";
import * as ImagePicker from "expo-image-picker";
import {
  ref,
  uploadBytes,
  getDownloadURL,
  deleteObject,
} from "firebase/storage";
import { ScrollView } from "react-native";

export default function NoteScreen({ route, navigation }) {
  const { note } = route.params;
  const [editText, setEditText] = useState("");
  const [imagePath, setImagePath] = useState(null);
  const [images, setImages] = useState([]);
  const [likes, setLikes] = useState(note.likes ?? 0);

  useEffect(() => {
    const noteRef = doc(database, "notebook", note.id);
    const unsubscribe = onSnapshot(noteRef, (snap) => {
      setLikes(snap.data().likes ?? 0);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    const imagesRef = collection(database, "notebook", note.id, "images");
    const unsubscribe = onSnapshot(imagesRef, (snap) => {
      setImages(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    setEditText(note.text);
  }, []);

  async function saveOnUpdate() {
    await updateDoc(doc(database, "notebook", note.id), { text: editText });
    if (imagePath) {
      await uploadImage();
    }
    navigation.goBack();
  }

  async function deleteDocument() {
    await deleteDoc(doc(database, "notebook", note.id));
    navigation.goBack();
  }

  async function likeNote() {
    await updateDoc(doc(database, "notebook", note.id), {
      likes: increment(1),
    });
  }

  async function PickImage() {
    const result = await ImagePicker.launchImageLibraryAsync({
      allowsEditing: true,
    });
    if (!result.canceled) {
      setImagePath(result.assets[0].uri);
    }
  }

  async function uploadImage() {
    const res = await fetch(imagePath);
    const blob = await res.blob();
    const docRef = await addDoc(
      collection(database, "notebook", note.id, "images"),
      {},
    );
    const storageRef = ref(storage, `images/${note.id}/${docRef.id}.jpg`);
    await uploadBytes(storageRef, blob)
      .then(async (snapshot) => {
        const url = await getDownloadURL(storageRef);
        await updateDoc(
          doc(database, "notebook", note.id, "images", docRef.id),
          { url },
        );
        setImagePath(null);
        alert("photo uploaded");
      })
      .catch((error) => {
        alert("error in upload " + error);
      });
  }

  async function takePhoto() {
    await ImagePicker.requestCameraPermissionsAsync();
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ["images"],
    });
    if (result.canceled) return;
    setImagePath(result.assets[0].uri)
  }

  async function deleteImage(image) {
    await deleteObject(ref(storage, `images/${note.id}/${image.id}.jpg`));
    await deleteDoc(doc(database, "notebook", note.id, "images", image.id));
  }

  return (
    <View style={styles.container}>
      <View style={styles.marginLine} />

      <ScrollView contentContainerStyle={styles.content}>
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

        <View style={styles.likeRow}>
          <Text style={styles.likeText}>{likes} likes</Text>
          <Button title="Like" onPress={likeNote} />
        </View>

        <Image
          style={{ width: 150, height: 150 }}
          source={{ uri: imagePath }}
        />

        {images.map((img) => (
          <View key={img.id} style={{ marginBottom: 10 }}>
            <Image
              style={{ width: 150, height: 150 }}
              source={{ uri: img.url }}
            />
            <Button title="Delete" onPress={() => deleteImage(img)} />
          </View>
        ))}
        <Button title="Camera" onPress={takePhoto} />
        <Button title="Upload image" onPress={uploadImage} />
        <Button title="Pick image" onPress={PickImage} />
        <Button title="Map" onPress={() => navigation.navigate("Map", { note })} />
        <Pressable onPress={() => navigation.goBack()} style={styles.backLink}>
          <Text style={styles.backLinkText}>← Go back</Text>
        </Pressable>
      </ScrollView>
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

  likeRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 12,
    gap: 10,
  },
  likeText: {
    fontSize: 15,
    color: "#3E3E3E",
  },
});
