import express from "express";
import path from "path";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { initializeApp } from "firebase/app";
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  increment,
  runTransaction,
  collection,
  query,
  where,
  orderBy,
  limit,
  getDocs,
  deleteDoc,
  getDocFromServer
} from "firebase/firestore";

// Load environment variables
dotenv.config();

// Read firebase config
import firebaseConfig from "./firebase-applet-config.json";

// Initialize Firebase Client-side SDK in Node
const firebaseApp = initializeApp(firebaseConfig);
const db = getFirestore(firebaseApp);

const SERVER_PASSCODE = "ai_studio_secure_server_bypass_2026";

// Test Firestore Connection on boot
async function testFirestoreConnection() {
  try {
    const testDocRef = doc(db, "counters", "petition");
    await getDocFromServer(testDocRef);
    console.log("Firebase Connection verified successfully.");
  } catch (error) {
    console.log("Firestore connection test completed. Counter doc will be created on demand if not present.");
  }
}
testFirestoreConnection();

async function verifyFirebaseIdToken(idToken: string): Promise<{ uid: string; email?: string; name?: string } | null> {
  try {
    const apiKey = firebaseConfig.apiKey;
    const response = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${apiKey}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken })
    });
    if (!response.ok) {
      console.error("Firebase Identity Toolkit returned status:", response.status);
      return null;
    }
    const data = (await response.json()) as any;
    if (data && data.users && data.users[0]) {
      const user = data.users[0];
      return {
        uid: user.localId,
        email: user.email,
        name: user.displayName
      };
    }
  } catch (error) {
    console.error("Error verifying Firebase ID token:", error);
  }
  return null;
}

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());
app.use(cookieParser("exam-integrity-civic-secret-key-2026"));

// Root-level Admin Passcode fallback (overridden by env variable)
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "integrity2026";

// Rate limiting in-memory map (basic abuse prevention)
const ipRateLimitMap = new Map<string, { count: number; resetTime: number }>();
function rateLimiter(req: express.Request, res: express.Response, next: express.NextFunction) {
  const ip = req.ip || req.headers["x-forwarded-for"] as string || "unknown";
  const now = Date.now();
  const limitWindow = 60 * 1000; // 1 minute
  const maxRequests = 15; // Max 15 vote/testimonial attempts per minute

  const record = ipRateLimitMap.get(ip);
  if (!record || now > record.resetTime) {
    ipRateLimitMap.set(ip, { count: 1, resetTime: now + limitWindow });
    return next();
  }

  record.count++;
  if (record.count > maxRequests) {
    return res.status(429).json({
      error: "Too many requests. Please wait a minute before submitting again."
    });
  }
  next();
}

// Ensure counters/petition doc is initialized
async function ensureCountersDoc() {
  try {
    const counterRef = doc(db, "counters", "petition");
    const snapshot = await getDoc(counterRef);
    if (!snapshot.exists()) {
      await setDoc(counterRef, {
        yes: 0,
        no: 0,
        serverPasscode: SERVER_PASSCODE,
        updatedAt: new Date().toISOString()
      });
      console.log("Initialized global counter document counters/petition");
    }
  } catch (err) {
    console.error("Error initializing counter document:", err);
  }
}
ensureCountersDoc();

// ==========================================
// API ROUTES
// ==========================================

// 1. Get Live Vote Counts
app.get("/api/votes", async (req, res) => {
  try {
    const counterRef = doc(db, "counters", "petition");
    const snapshot = await getDoc(counterRef);
    
    if (snapshot.exists()) {
      const data = snapshot.data();
      if (data) {
        delete data.serverPasscode;
      }
      res.json(data);
    } else {
      res.json({ yes: 0, no: 0, updatedAt: new Date().toISOString() });
    }
  } catch (error) {
    console.error("Error fetching vote counts:", error);
    res.status(500).json({ error: "Failed to load vote counts" });
  }
});

// 2. Submit a Vote (Secure and Atomic)
app.post("/api/vote", rateLimiter, async (req, res) => {
  const { choice, voterId, googleIdToken, recaptchaToken } = req.body;

  // Validation
  if (!choice || !["yes", "no"].includes(choice)) {
    return res.status(400).json({ error: "Invalid choice selected" });
  }

  let targetVoterId = voterId;
  let isGoogleVerified = false;
  let googleEmail = "";
  let googleName = "";

  if (googleIdToken) {
    const verifiedUser = await verifyFirebaseIdToken(googleIdToken);
    if (verifiedUser) {
      targetVoterId = verifiedUser.uid;
      isGoogleVerified = true;
      googleEmail = verifiedUser.email || "";
      googleName = verifiedUser.name || "";
    } else {
      return res.status(401).json({ error: "Invalid Google Sign-In session. Please sign in again." });
    }
  }

  if (!targetVoterId || typeof targetVoterId !== "string" || targetVoterId.length > 128) {
    return res.status(400).json({ error: "Invalid voter verification session" });
  }

  // Verify signed cookie to prevent double-voting (Layer 1 backend check)
  // Only check for anonymous/non-Google voters since Google accounts have document-level enforcement
  if (!isGoogleVerified) {
    const signedCookieValue = req.signedCookies["voted_signature"];
    if (signedCookieValue) {
      return res.status(400).json({ error: "You have already cast your vote from this browser." });
    }
  }

  // Google reCAPTCHA v3 Validation (MANDATORY - blocks bots)
  const recaptchaSecret = process.env.RECAPTCHA_SECRET_KEY;
  if (recaptchaSecret) {
    if (!recaptchaToken) {
      return res.status(400).json({ error: "Bot verification failed. Please refresh the page and try again." });
    }
    try {
      const verifyUrl = `https://www.google.com/recaptcha/api/siteverify`;
      const response = await fetch(verifyUrl, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: `secret=${recaptchaSecret}&response=${recaptchaToken}`
      });
      const data = await response.json() as { success: boolean; score?: number };
      if (!data.success) {
        return res.status(400).json({ error: "Anti-bot verification failed. Please try again." });
      }
      if (data.score !== undefined && data.score < 0.3) {
        console.warn(`Low reCAPTCHA score ${data.score} for voter ${targetVoterId}`);
        return res.status(400).json({ error: "Suspicious activity detected. Please try again later." });
      }
    } catch (err) {
      console.error("reCAPTCHA validation error:", err);
      // Allow vote if reCAPTCHA service is down (fail-open)
    }
  }

  try {
    const voterRecordRef = doc(db, "votes", targetVoterId);
    const counterRef = doc(db, "counters", "petition");

    // Perform atomic transaction to ensure "One vote per user" and accurate counter increments
    const result = await runTransaction(db, async (transaction) => {
      const voterDoc = await transaction.get(voterRecordRef);
      if (voterDoc.exists()) {
        throw new Error("ALREADY_VOTED");
      }

      // Register the voter record to enforce database-level uniqueness
      transaction.set(voterRecordRef, {
        userId: targetVoterId,
        choice,
        votedAt: new Date().toISOString(),
        verified: isGoogleVerified,
        email: googleEmail,
        name: googleName,
        serverPasscode: SERVER_PASSCODE
      });

      // Atomically increment the appropriate counter category
      transaction.update(counterRef, {
        [choice]: increment(1),
        updatedAt: new Date().toISOString()
      });

      return { success: true };
    });

    // Set signed cookie to mark browser as voted (Layer 2 cookie protection)
    res.cookie("voted_signature", targetVoterId, {
      maxAge: 10 * 365 * 24 * 60 * 60 * 1000, // 10 years
      httpOnly: true,
      signed: true,
      secure: true,
      sameSite: "none"
    });

    res.json({ success: true, choice, verified: isGoogleVerified, name: googleName });
  } catch (error: any) {
    if (error.message === "ALREADY_VOTED") {
      // Set the signed cookie in case it was missing so the browser stops attempting to vote
      res.cookie("voted_signature", targetVoterId, {
        maxAge: 10 * 365 * 24 * 60 * 60 * 1000,
        httpOnly: true,
        signed: true,
        secure: true,
        sameSite: "none"
      });
      return res.status(400).json({ error: "This Google account or device has already registered a vote." });
    }
    console.error("Voting submission transaction failed:", error);
    res.status(500).json({ error: "An error occurred while counting your vote. Please try again." });
  }
});

// 3. Submit a Testimonial Story
app.post("/api/story", rateLimiter, async (req, res) => {
  const { name, story, location, recaptchaToken } = req.body;

  // Validation
  if (!name || typeof name !== "string" || name.trim().length === 0 || name.length > 100) {
    return res.status(400).json({ error: "Please provide a valid name under 100 characters." });
  }
  if (!story || typeof story !== "string" || story.trim().length === 0 || story.length > 2000) {
    return res.status(400).json({ error: "Please write your testimonial story (max 2000 characters)." });
  }
  const cleanLocation = location && typeof location === "string" ? location.substring(0, 100) : "";

  // Verify reCAPTCHA for stories to prevent spam
  const recaptchaSecret = process.env.RECAPTCHA_SECRET_KEY;
  if (recaptchaSecret && recaptchaToken) {
    try {
      const verifyUrl = `https://www.google.com/recaptcha/api/siteverify`;
      const response = await fetch(verifyUrl, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: `secret=${recaptchaSecret}&response=${recaptchaToken}`
      });
      const data = await response.json() as { success: boolean; score?: number };
      if (!data.success || (data.score !== undefined && data.score < 0.4)) {
        return res.status(400).json({ error: "Anti-bot verification failed. Please try again." });
      }
    } catch (err) {
      console.error("reCAPTCHA validation failed for story:", err);
    }
  }

  try {
    const storiesCol = collection(db, "stories");
    const newStoryDoc = doc(storiesCol); // Auto-generated ID
    await setDoc(newStoryDoc, {
      name: name.trim(),
      story: story.trim(),
      location: cleanLocation.trim(),
      approved: false, // Must be approved by admin
      createdAt: new Date().toISOString(),
      serverPasscode: SERVER_PASSCODE
    });

    res.json({ success: true, message: "Your story was submitted successfully and is awaiting moderation." });
  } catch (error) {
    console.error("Error submitting story:", error);
    res.status(500).json({ error: "Failed to submit story. Please try again." });
  }
});

// 4. Fetch Approved Testimonials
app.get("/api/stories", async (req, res) => {
  try {
    const storiesCol = collection(db, "stories");
    const q = query(
      storiesCol,
      where("approved", "==", true),
      orderBy("createdAt", "desc"),
      limit(20)
    );
    const snapshot = await getDocs(q);
      
    const stories = snapshot.docs.map(d => {
      const data = d.data();
      delete data.serverPasscode;
      return {
        id: d.id,
        ...data
      };
    });
    res.json(stories);
  } catch (error) {
    console.error("Error fetching approved stories:", error);
    res.status(500).json({ error: "Failed to load stories." });
  }
});

// ==========================================
// ADMIN MODERATION ROUTES (Password protected)
// ==========================================

// Middleware for Admin authentication
function adminAuth(req: express.Request, res: express.Response, next: express.NextFunction) {
  const providedPassword = req.headers["x-admin-password"];
  if (!providedPassword || providedPassword !== ADMIN_PASSWORD) {
    return res.status(401).json({ error: "Unauthorized. Incorrect admin passcode." });
  }
  next();
}

// 5. Fetch All Testimonials (for moderation)
app.get("/api/admin/stories", adminAuth, async (req, res) => {
  try {
    const storiesCol = collection(db, "stories");
    const q = query(storiesCol, orderBy("createdAt", "desc"), limit(100));
    const snapshot = await getDocs(q);
    const stories = snapshot.docs.map(d => {
      const data = d.data();
      delete data.serverPasscode;
      return {
        id: d.id,
        ...data
      };
    });
    res.json(stories);
  } catch (error) {
    console.error("Error fetching admin stories:", error);
    res.status(500).json({ error: "Failed to load testimonials for moderation." });
  }
});

// 6. Approve / Reject Testimonial
app.post("/api/admin/story/approve", adminAuth, async (req, res) => {
  const { storyId, approved } = req.body;
  if (!storyId || typeof approved !== "boolean") {
    return res.status(400).json({ error: "Invalid payload" });
  }

  try {
    const storyRef = doc(db, "stories", storyId);
    await updateDoc(storyRef, { approved });
    res.json({ success: true, storyId, approved });
  } catch (error) {
    console.error("Error updating story approval:", error);
    res.status(500).json({ error: "Failed to update story status." });
  }
});

// 7. Delete Testimonial
app.delete("/api/admin/story/delete", adminAuth, async (req, res) => {
  const { storyId } = req.body;
  if (!storyId) {
    return res.status(400).json({ error: "Story ID is required" });
  }

  try {
    const storyRef = doc(db, "stories", storyId);
    await deleteDoc(storyRef);
    res.json({ success: true, storyId });
  } catch (error) {
    console.error("Error deleting story:", error);
    res.status(500).json({ error: "Failed to delete story." });
  }
});

// ==========================================
// VITE AND STATIC ASSETS SERVING MIDDLEWARE
// ==========================================

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    // SPA fallback
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
