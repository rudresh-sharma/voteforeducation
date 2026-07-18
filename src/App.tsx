import React, { useState, useEffect } from "react";
import { initializeApp } from "firebase/app";
import { getAuth, signInAnonymously, onAuthStateChanged, User, GoogleAuthProvider, signInWithPopup, signOut } from "firebase/auth";
import { getFirestore, doc, setDoc } from "firebase/firestore";
import firebaseConfig from "../firebase-applet-config.json";

// Import Custom Modular Components
import Header from "./components/Header";
import VotingSection from "./components/VotingSection";
import Footer from "./components/Footer";



// Initialize Firebase client-side
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [voterId, setVoterId] = useState<string | null>(null);
  const [hasVotedLocal, setHasVotedLocal] = useState<boolean>(false);


  // Authenticate user anonymously or check active Google session
  useEffect(() => {
    // Check local storage state
    const savedVoted = localStorage.getItem("voted_choice") !== null;
    setHasVotedLocal(savedVoted);

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        setVoterId(currentUser.uid);
      } else {
        // Fallback to local anonymous voter session identifier to avoid restricted auth/admin-restricted-operation
        let localVoterId = localStorage.getItem("guest_voter_id");
        if (!localVoterId) {
          localVoterId = "guest_" + Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
          localStorage.setItem("guest_voter_id", localVoterId);
        }
        setVoterId(localVoterId);
      }
    });

    return () => unsubscribe();
  }, []);

  const handleGoogleSignIn = async () => {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });
    try {
      const result = await signInWithPopup(auth, provider);
      if (result.user) {
        // Save user data to Firestore users collection
        await setDoc(doc(db, "users", result.user.uid), {
          uid: result.user.uid,
          name: result.user.displayName,
          email: result.user.email,
          photoURL: result.user.photoURL,
          updatedAt: new Date().toISOString()
        }, { merge: true });
      }
    } catch (err: any) {
      console.error("Google authentication failed:", err);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
    } catch (err) {
      console.error("Logout failed:", err);
    }
  };

  const handleVoteSuccess = (choice: string) => {
    setHasVotedLocal(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50/50 text-gray-900 font-sans selection:bg-indigo-600 selection:text-white">
      {/* Sticky Header Nav */}
      <Header 
        user={user}
        onSignIn={handleGoogleSignIn}
        onSignOut={handleSignOut}
      />

      <main className="flex-grow flex flex-col justify-center py-12 sm:py-20">
        <div className="mx-auto w-full max-w-4xl px-4 sm:px-6">

          {/* Voting & Polling Section */}
          <VotingSection
            voterId={voterId}
            hasVotedLocal={hasVotedLocal}
            onVoteSuccess={handleVoteSuccess}
            user={user}
            onSignIn={handleGoogleSignIn}
          />

        </div>
      </main>

      {/* Footer Section */}
      <Footer />


    </div>
  );
}
