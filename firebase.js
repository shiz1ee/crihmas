import { initializeApp }
    from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";

import {
    getFirestore,
    collection,
    doc,
    getDoc,
    writeBatch,
    onSnapshot
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

import {
    getAuth,
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";

const firebaseConfig = {
    apiKey: "AIzaSyCgoMNBNUmPwbdWh1NwfVJU2JsI6gcVdyk",
    authDomain: "crihmas-bdea6.firebaseapp.com",
    projectId: "crihmas-bdea6",
    storageBucket: "crihmas-bdea6.firebasestorage.app",
    messagingSenderId: "468403301553",
    appId: "1:468403301553:web:260213a04fa2e663bc8690"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

const ownerUID = "7aSuUs24AAXm1zit1cPVYrVAIfi1";

export function isOwner() {
    return auth.currentUser?.uid === ownerUID;
}

export async function login(email, password) {
    const result = await signInWithEmailAndPassword(
        auth, email, password
    );

    if (result.user.uid !== ownerUID) {
        await signOut(auth);
        throw new Error("Not the owner");
    }
}

export function logout() {
    return signOut(auth);
}

export function watchOwner(callback) {
    return onAuthStateChanged(auth, user => {
        callback(user?.uid === ownerUID);
    });
}

export async function saveGift(gift) {
    const giftRef = doc(collection(db, "gifts"));
    const messageRef = doc(db, "messages", giftRef.id);

    const batch = writeBatch(db);

    batch.set(giftRef, {
        design: gift.design,
        x: gift.x,
        y: gift.y
    });

    batch.set(messageRef, {
        sender: gift.sender,
        message: gift.message
    });

    await batch.commit();
}

export function watchGifts(callback) {
    return onSnapshot(collection(db, "gifts"), snapshot => {
        const gifts = snapshot.docs.map(item => ({
            id: item.id,
            ...item.data()
        }));

        callback(gifts);
    }, error => {
        console.error("Gift loading failed: ", error);
        alert("couldn't load the gifts!");
    });
}

export async function getMessage(id) {
    const snapshot = await getDoc(doc(db, "messages", id));

    if (!snapshot.exists()) return null;

    return snapshot.data();
}