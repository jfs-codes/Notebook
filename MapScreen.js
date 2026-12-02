import { useEffect, useRef, useState } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import MapView, { Marker } from "react-native-maps";
// lokations-bibliotek. Kan bruges til at slå adresser op og finde brugerens lokation
import * as Location from "expo-location";
import {
  collection,
  addDoc,
  doc,
  deleteDoc,
  onSnapshot,
  serverTimestamp,
} from "firebase/firestore";
import { database } from "./firebase";

const CATEGORIES = ["food", "nature", "sights", "other"];
const CATEGORY_COLORS = {
  food: "orange",
  nature: "green",
  sights: "blue",
  other: "red",
};

// neutral world-view før vi kender lokationen på brugeren
const WORLD = {
  latitude: 20,
  longitude: 0,
  latitudeDelta: 100,
  longitudeDelta: 100,
};

// henter adressen, så den er læselig/forståelig for brugeren
async function getAddress(latitude, longitude) {
  try {
    //                    laver koordinater om til en adresse
    const [place] = await Location.reverseGeocodeAsync({ latitude, longitude });
    if (!place) return "Unknown place";
    const text = [place.street, place.streetNumber, place.city]
      .filter(Boolean) // returnerer kun den del af adressen der er sand/kunne findes
      .join(" ");
    return text || place.name || "Unknown place";
  } catch {
    return "Unknown place";
  } // ved evt. fejl får man "unknown place"
}

export default function MapScreen({ route }) {
  const { note } = route.params; // notens id
  const mapRef = useRef(null);
  const [markers, setMarkers] = useState([]);
  const [newCategory, setNewCategory] = useState("other"); // hvilken kategori markers er, den starter som "other"-kategorien
  const [hidden, setHidden] = useState([]); // skjuler markers der er filtreret fra

  const markersRef = collection(database, "notebook", note.id, "markers");

  // Henter markers fra Firestore, holder listen opdateret, stopper med at lytte til DB når kortet lukkes
  useEffect(() => {
    const unsubscribe = onSnapshot(markersRef, (snap) => {
      setMarkers(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    return unsubscribe;
  }, []);

  // spørger om tilladelse til at centrere lokationen til brugerens mobil-lokation
  useEffect(() => {
    (async () => {
      //                        spørger brugeren om lov til at bruge deres lokation
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") return; // ved afslag vil den blive på world-view
      //                henter mobilens lokation
      const pos = await Location.getCurrentPositionAsync({});
      mapRef.current?.animateToRegion({
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
        latitudeDelta: 0.05,
        longitudeDelta: 0.05,
      });
    })();
  }, []);
  // ved godkendelse vil den zoome ind på brugerens lokation

  // ved long press, vil der blive lavet en marker på den specifikke lokation
  async function handleLongPress(e) {
    const { latitude, longitude } = e.nativeEvent.coordinate;
    const address = await getAddress(latitude, longitude);
    await addDoc(markersRef, {
      latitude,
      longitude,
      address,
      category: newCategory,
      createdAt: serverTimestamp(),
    });
  }

  // Håndtere filteret, så det skjules hvis den ikke er valgt og vises hvis den er valgt
  function toggleHidden(cat) {
    setHidden((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat],
    );
  }

  const visible = markers.filter((m) => !hidden.includes(m.category));

  return (
    <View style={styles.container}>
      <View style={styles.bar}>
        <Text style={styles.label}>New marker:</Text>
        <View style={styles.row}>
          {/* knapper til at vælge kategori for en ny marker */}
          {CATEGORIES.map((cat) => (
            <Pressable
              key={cat}
              onPress={() => setNewCategory(cat)}
              style={[styles.chip, newCategory === cat && styles.chipActive]}
            >
              <Text
                style={[
                  styles.chipText,
                  newCategory === cat && styles.chipTextActive,
                ]}
              >
                {cat}
              </Text>
            </Pressable>
          ))}
        </View>
        <Text style={styles.label}>Show:</Text>
        <View style={styles.row}>
          {/* knapper til at vise/skjule markers efter kategori */}
          {CATEGORIES.map((cat) => (
            <Pressable
              key={cat}
              onPress={() => toggleHidden(cat)}
              style={[styles.chip, !hidden.includes(cat) && styles.chipActive]}
            >
              <Text
                style={[
                  styles.chipText,
                  !hidden.includes(cat) && styles.chipTextActive,
                ]}
              >
                {cat}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      {/* kortet. Long press opretter en ny marker */}
      <MapView
        ref={mapRef}
        style={styles.map}
        initialRegion={WORLD}
        showsUserLocation
        onLongPress={handleLongPress}
      >
        {/* viser de markers, der ikke er skjult af filteret */}
        {visible.map((m) => (
          <Marker
            key={m.id}
            coordinate={{ latitude: m.latitude, longitude: m.longitude }}
            title={m.address}
            description={`${m.category} - tap here to delete`}
            pinColor={CATEGORY_COLORS[m.category]}
            onCalloutPress={() => deleteDoc(doc(markersRef, m.id))}
          />
        ))}
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFFBEA" },
  map: { flex: 1 },
  bar: { padding: 12, paddingTop: 16 },
  label: { fontSize: 13, color: "#3E3E3E", marginBottom: 4 },
  row: { flexDirection: "row", marginBottom: 8 },
  chip: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#3E3E3E",
    marginRight: 8,
    backgroundColor: "#FFFFFF",
  },
  chipActive: { backgroundColor: "#3E3E3E" },
  chipText: { color: "#3E3E3E", fontSize: 13 },
  chipTextActive: { color: "#FFFBEA" },
});
