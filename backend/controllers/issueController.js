const { db } = require("../config/firebase");
const { FieldValue } = require("firebase-admin/firestore");
const { analyzeIssue } = require("../config/gemini");

/**
 * GET ALL ISSUES
 */
exports.getAllIssues = async (req, res) => {
  try {
    const snapshot = await db
      .collection("issues")
      .orderBy("createdAt", "desc")
      .get();

    const issues = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    res.status(200).json(issues);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
};

/**
 * GET SINGLE ISSUE
 */
exports.getIssueById = async (req, res) => {
  try {
    const { id } = req.params;

    const doc = await db.collection("issues").doc(id).get();

    if (!doc.exists) {
      return res.status(404).json({
        error: "Issue not found",
      });
    }

    res.json({
      id: doc.id,
      ...doc.data(),
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
};

/**
 * CREATE ISSUE
 */
exports.createIssue = async (req, res) => {
  try {
    const { title, description, category, lat, lng, image } = req.body;
    
    // 1. Trigger AI Analysis (or fallback)
   // Keep AI only for priority and confidence
const ai = await analyzeIssue(title, description);

// Always use the category selected by the user
const finalCategory = category;

    // If AI suggestion is generic, we use a better title
    let finalTitle = ai?.suggestion || title;
    if (finalTitle === "Reported Other") {
        finalTitle = title || `New ${finalCategory} Report`;
    }

    const newIssue = {
      title: finalTitle,
      description: description || "No additional description provided.",
      category: finalCategory,
      priority: ai?.priority || 'Medium',
      aiConfidence: ai?.confidence || 0,
      status: 'Reported',
      latitude: parseFloat(lat),
      longitude: parseFloat(lng),
      imageURL: image,
      createdBy: req.user.uid,
      creatorEmail: req.user.email,
      createdAt: new Date().toISOString(),
      confirmations: [],
      disputes: [],
      verifiedCount: 0
    };

    const docRef = await db.collection('issues').add(newIssue);

    // Reward Points
    await db.collection('leaderboard').doc(req.user.uid).set({
      email: req.user.email,
      points: FieldValue.increment(20),
      lastUpdated: new Date().toISOString()
    }, { merge: true });

    res.status(201).json({ id: docRef.id, ...newIssue });
  } catch (error) {
    console.error("Create Error:", error);
    res.status(500).json({ error: error.message });
  }
};

/**
 * COMMUNITY VOTE
 */
exports.voteIssue = async (req, res) => {
  try {
    const { id } = req.params;
    const { type } = req.body;

    const userId = req.user.uid;

    const issueRef = db.collection("issues").doc(id);

    const issueDoc = await issueRef.get();

    if (!issueDoc.exists) {
      return res.status(404).json({
        error: "Issue not found",
      });
    }

    const data = issueDoc.data();

    if (
      data.confirmations.includes(userId) ||
      data.disputes.includes(userId)
    ) {
      return res.status(400).json({
        error: "You have already voted.",
      });
    }

    let updateData = {};

    if (type === "confirm") {
      const verifiedCount = data.verifiedCount + 1;

      updateData = {
        confirmations: FieldValue.arrayUnion(userId),
        verifiedCount,
      };

      if (verifiedCount >= 3 && data.status === "Reported") {
        updateData.status = "Verified";
      }

      await db.collection("leaderboard").doc(userId).set(
        {
          points: FieldValue.increment(10),
        },
        { merge: true }
      );
    }

    if (type === "dispute") {
      updateData = {
        disputes: FieldValue.arrayUnion(userId),
      };
    }

    await issueRef.update(updateData);

    res.json({
      message: "Vote recorded successfully",
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: error.message,
    });
  }
};

/**
 * UPDATE STATUS
 */
exports.updateIssueStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const allowed = [
      "Reported",
      "Verified",
      "In Progress",
      "Resolved",
      "Closed",
    ];

    if (!allowed.includes(status)) {
      return res.status(400).json({
        error: "Invalid status",
      });
    }

    await db.collection("issues").doc(id).update({
      status,
      updatedAt: new Date().toISOString(),
    });

    res.json({
      message: `Status updated to ${status}`,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: error.message,
    });
  }
};

/**
 * LEADERBOARD
 */
exports.getLeaderboard = async (req, res) => {
  try {
    const snapshot = await db
      .collection("leaderboard")
      .orderBy("points", "desc")
      .limit(10)
      .get();

    const leaderboard = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    res.json(leaderboard);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: error.message,
    });
  }
};
exports.updateIssueStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body; // e.g. 'Resolved'

    const issueRef = db.collection('issues').doc(id);
    const issueDoc = await issueRef.get();

    if (!issueDoc.exists) return res.status(404).json({ error: "Issue not found" });
    const issueData = issueDoc.data();

    // Update the issue status
    await issueRef.update({ status, updatedAt: new Date().toISOString() });

    // --- GAMIFICATION: REWARD ON RESOLUTION ---
    if (status === 'Resolved') {
      // Reward the original reporter with 50 points
      await db.collection('leaderboard').doc(issueData.createdBy).update({
        points: admin.firestore.FieldValue.increment(50)
      });
    }

    res.status(200).json({ message: `Status updated to ${status}` });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
/**
 * 6. DELETE ISSUE
 * Allows the creator or an admin to remove a report
 */exports.deleteIssue = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.uid;

    console.log(`Attempting to delete issue: ${id} by user: ${userId}`);

    const issueRef = db.collection('issues').doc(id);
    const doc = await issueRef.get();

    if (!doc.exists) {
      return res.status(404).json({ error: "Issue not found in database." });
    }

    const issueData = doc.data();

    // Verification: Only owner can delete
    if (issueData.createdBy !== userId) {
      return res.status(403).json({ error: "You are not authorized to delete this report." });
    }

    // 1. Delete the issue
    await issueRef.delete();
    console.log("Issue document deleted.");

    // 2. Safe Leaderboard Update
    // We use .set with { merge: true } instead of .update 
    // so it doesn't crash if the user doesn't have a leaderboard doc yet.
    const leaderRef = db.collection('leaderboard').doc(userId);
    await leaderRef.set({
      points: FieldValue.increment(-20),
      lastUpdated: new Date().toISOString()
    }, { merge: true });

    console.log("Points deducted successfully.");
    res.status(200).json({ message: "Deleted successfully." });

  } catch (error) {
    console.error("Delete Controller Error:", error);
    res.status(500).json({ error: "Internal Server Error: " + error.message });
  }
};
