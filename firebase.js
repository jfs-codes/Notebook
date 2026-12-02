// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCSoBifBN-ncBMLnLl3cD5eXWgeMs6OA6M",
  authDomain: "mobile-development-crud.firebaseapp.com",
  projectId: "mobile-development-crud",
  storageBucket: "mobile-development-crud.firebasestorage.app",
  messagingSenderId: "433508935498",
  appId: "1:433508935498:web:a86ebc52ecc0da228e83b3",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const database = getFirestore(app);
const storage = getStorage(app);
export { database, storage };
