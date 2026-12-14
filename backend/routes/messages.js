const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();
const Message = require("../models/Message");
const { auth } = require("../middleware/auth");
const { parsePagination } = require("../lib/pagination");

let connectedUsers = new Map();

const setConnectedUsers = (map) => {
  connectedUsers = map;
};

router.get("/conversations", auth, async (req, res) => {
  try {
    const rawUserId = req.user._id || req.user.id;
    const userId = mongoose.Types.ObjectId.isValid(String(rawUserId))
      ? new mongoose.Types.ObjectId(String(rawUserId))
      : rawUserId;
    const { page, limit, skip, meta } = parsePagination(req.query, {
      defaultLimit: 30,
      maxLimit: 100,
    });

    const pipeline = [
      {
        $match: {
          $or: [{ senderId: userId }, { receiverId: userId }],
          deletedFor: { $ne: userId },
        },
      },
      { $sort: { createdAt: -1 } },
      {
        $group: {
          _id: "$conversationId",
          lastMessage: { $first: "$$ROOT" },
          unreadCount: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $eq: ["$receiverId", userId] },
                    { $eq: ["$read", false] },
                  ],
                },
                1,
                0,
              ],
            },
          },
        },
      },
      { $sort: { "lastMessage.createdAt": -1 } },
      {
        $facet: {
          data: [{ $skip: skip }, { $limit: limit }],
          total: [{ $count: "count" }],
        },
      },
    ];

    const [result] = await Message.aggregate(pipeline);
    const conversations = result?.data || [];
    const total = result?.total?.[0]?.count || 0;

    const lastMessages = conversations.map((conv) => conv.lastMessage).filter(Boolean);
    if (lastMessages.length > 0) {
      await Message.populate(lastMessages, [
        { path: "senderId", select: "email profile" },
        { path: "receiverId", select: "email profile" },
      ]);
    }

    res.json({
      conversations,
      pagination: meta(total),
    });
  } catch (error) {
    console.error("Error fetching conversations:", error);
    res.status(500).json({ message: "Error fetching conversations" });
  }
});

router.get("/conversation/:conversationId", auth, async (req, res) => {
  try {
    let { conversationId } = req.params;
    const userId = req.user._id || req.user.id;
    const { page, limit, skip, meta } = parsePagination(req.query, {
      defaultLimit: 50,
      maxLimit: 100,
    });

    if (conversationId.includes("/")) {
      const [userId1, userId2] = conversationId.split("/");
      conversationId = [userId1, userId2].sort().join("_");
    }

    const filter = {
      conversationId,
      $or: [{ senderId: userId }, { receiverId: userId }],
      deletedFor: { $ne: userId },
    };

    const [messages, total] = await Promise.all([
      Message.find(filter)
        .populate("senderId", "email profile")
        .populate("receiverId", "email profile")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Message.countDocuments(filter),
    ]);

    const parts = String(conversationId).split("_");
    const peerId = parts.find((p) => p && String(p) !== String(userId));

    const readAt = new Date();
    Message.updateMany(
      {
        conversationId,
        receiverId: userId,
        read: false,
      },
      {
        read: true,
        readAt,
      }
    )
      .then((result) => {
        if (result?.modifiedCount > 0 && peerId) {
          const io = req.app.get("io");
          if (io) {
            io.to(`user:${peerId}`).emit("messagesRead", {
              conversationId,
              readerId: String(userId),
              readAt: readAt.toISOString(),
            });
          }
        }
      })
      .catch((err) => console.error("Mark read background error:", err));

    let messagingStatus = { allowed: true };
    if (peerId) {
      const { canSendDirectMessage } = require("../lib/clientAccess");
      const check = await canSendDirectMessage(userId, peerId, conversationId);
      messagingStatus = {
        allowed: Boolean(check.allowed),
        code: check.code,
        message: check.message,
        hasPendingJob: Boolean(check.hasPendingJob),
      };
    }

    res.json({
      messages: messages.reverse(),
      pagination: meta(total),
      messagingStatus,
    });
  } catch (error) {
    console.error("Error fetching messages:", error);
    res.status(500).json({ message: "Error fetching messages" });
  }
});

// Check whether the current user is allowed to message a specific peer
router.get("/can-send/:peerId", auth, async (req, res) => {
  try {
    const userId = req.user._id || req.user.id;
    const { peerId } = req.params;
    const { canSendDirectMessage } = require("../lib/clientAccess");
    const check = await canSendDirectMessage(userId, peerId);
    res.json({
      allowed: Boolean(check.allowed),
      code: check.code,
      message: check.message,
      hasPendingJob: Boolean(check.hasPendingJob),
    });
  } catch (error) {
    console.error("Error checking send permission:", error);
    res.status(500).json({ message: "Failed to check messaging status" });
  }
});

router.get("/conversation/:userId1/:userId2", auth, async (req, res) => {
  try {
    const { userId1, userId2 } = req.params;
    const conversationId = [userId1, userId2].sort().join("_");
    res.json({ conversationId });
  } catch (error) {
    console.error("Error getting conversation:", error);
    res.status(500).json({ message: "Error getting conversation" });
  }
});

router.put("/:messageId", auth, async (req, res) => {
  try {
    const { messageId } = req.params;
    const { message } = req.body;
    const userId = req.user._id || req.user.id;

    if (!message || !message.trim()) {
      return res.status(400).json({ message: "Message text is required" });
    }

    const messageToEdit = await Message.findById(messageId);
    if (!messageToEdit) {
      return res.status(404).json({ message: "Message not found" });
    }

    if (messageToEdit.senderId.toString() !== userId.toString()) {
      return res.status(403).json({ message: "Unauthorized to edit this message" });
    }

    messageToEdit.message = message.trim();
    messageToEdit.isEdited = true;
    messageToEdit.editedAt = new Date();
    await messageToEdit.save();

    await messageToEdit.populate("senderId", "email profile");

    const editedMessageData = {
      ...messageToEdit.toObject(),
      sender: messageToEdit.senderId,
      conversationId: messageToEdit.conversationId,
      messageId: messageToEdit._id,
      action: "edit",
      isEdit: true,
    };

    const io = req.app.get("io");
    const getUserSocketId = req.app.get("getUserSocketId");
    if (io) {
      const receiverId = messageToEdit.receiverId.toString();
      const senderId = userId.toString();
      io.to(`user:${receiverId}`).emit("messageEdited", editedMessageData);
      io.to(`user:${senderId}`).emit("messageEdited", editedMessageData);
    }

    res.json({
      message: "Message edited successfully",
      editedMessage: editedMessageData,
    });
  } catch (error) {
    console.error("Error editing message:", error);
    res.status(500).json({ message: "Error editing message" });
  }
});

// Delete a single message (only participants can delete)
router.delete("/:messageId", auth, async (req, res) => {
  try {
    const { messageId } = req.params;
    const userId = req.user._id || req.user.id;
    const forEveryone =
      req.query?.forEveryone === "true" || req.body?.forEveryone === true;

    const msg = await Message.findById(messageId);
    if (!msg) {
      return res.status(404).json({ message: "Message not found" });
    }

    const isParticipant =
      msg.senderId.toString() === userId.toString() ||
      msg.receiverId.toString() === userId.toString();
    if (!isParticipant) {
      return res.status(403).json({ message: "Unauthorized to delete this message" });
    }

    const io = req.app.get("io");
    const payload = {
      messageId,
      conversationId: msg.conversationId,
      deletedBy: userId.toString(),
      forEveryone,
    };

    if (forEveryone) {
      await msg.deleteOne();
      if (io) {
        io.to(`user:${msg.senderId.toString()}`).emit("messageDeleted", payload);
        io.to(`user:${msg.receiverId.toString()}`).emit("messageDeleted", payload);
      }
    } else {
      await Message.updateOne(
        { _id: messageId },
        { $addToSet: { deletedFor: userId } }
      );
      if (io) {
        io.to(`user:${userId.toString()}`).emit("messageDeleted", payload);
      }
    }

    res.json({ message: "Message deleted", messageId, forEveryone });
  } catch (error) {
    console.error("Error deleting message:", error);
    res.status(500).json({ message: "Error deleting message" });
  }
});

// Clear an entire conversation
router.delete("/conversation/:conversationId/all", auth, async (req, res) => {
  try {
    let { conversationId } = req.params;
    const userId = req.user._id || req.user.id;
    const forEveryone =
      req.query?.forEveryone === "true" || req.body?.forEveryone === true;

    if (conversationId.includes("/")) {
      const [userId1, userId2] = conversationId.split("/");
      conversationId = [userId1, userId2].sort().join("_");
    }

    const sample = await Message.findOne({ conversationId }).lean();
    if (!sample) {
      return res.json({ message: "Conversation already empty", deletedCount: 0 });
    }
    const isParticipant =
      sample.senderId.toString() === userId.toString() ||
      sample.receiverId.toString() === userId.toString();
    if (!isParticipant) {
      return res.status(403).json({ message: "Unauthorized to clear this conversation" });
    }

    const io = req.app.get("io");
    const payload = { conversationId, clearedBy: userId.toString(), forEveryone };

    if (forEveryone) {
      const result = await Message.deleteMany({ conversationId });
      if (io) {
        io.to(`user:${sample.senderId.toString()}`).emit("conversationCleared", payload);
        io.to(`user:${sample.receiverId.toString()}`).emit("conversationCleared", payload);
      }
      return res.json({
        message: "Conversation cleared for everyone",
        deletedCount: result.deletedCount || 0,
        forEveryone: true,
      });
    }

    const result = await Message.updateMany(
      { conversationId },
      { $addToSet: { deletedFor: userId } }
    );
    if (io) {
      io.to(`user:${userId.toString()}`).emit("conversationCleared", payload);
    }

    res.json({
      message: "Conversation cleared for you",
      deletedCount: result.modifiedCount || 0,
      forEveryone: false,
    });
  } catch (error) {
    console.error("Error clearing conversation:", error);
    res.status(500).json({ message: "Error clearing conversation" });
  }
});

// Send a message via HTTP (used as fallback when WebSocket isn't connected)
router.post("/", auth, async (req, res) => {
  try {
    const senderId = (req.user._id || req.user.id).toString();
    const {
      receiverId,
      message,
      conversationId,
      messageType,
      voiceData,
      voiceDuration,
      files,
      clientMessageId,
      replyTo,
    } = req.body || {};

    if (!receiverId) {
      return res.status(400).json({ message: "receiverId is required" });
    }
    if (!message && !voiceData && (!Array.isArray(files) || files.length === 0)) {
      return res.status(400).json({ message: "Message content is required" });
    }

    const { canSendDirectMessage } = require("../lib/clientAccess");
    const accessCheck = await canSendDirectMessage(senderId, receiverId, conversationId);
    if (!accessCheck.allowed) {
      return res.status(accessCheck.status || 403).json({
        message: accessCheck.message,
        code: accessCheck.code,
        hasPendingJob: Boolean(accessCheck.hasPendingJob),
      });
    }

    const { persistChatMessage } = require("../services/message-persist");
    const messageData = await persistChatMessage({
      senderId,
      receiverId,
      message: message || "",
      conversationId,
      messageType,
      voiceData,
      voiceDuration,
      files,
      clientMessageId,
      replyTo,
    });

    const io = req.app.get("io");
    if (io) {
      io.to(`user:${receiverId}`).emit("newMessage", messageData);
      io.to(`user:${senderId}`).emit("newMessage", messageData);
    }

    res.status(201).json({ message: messageData });
  } catch (error) {
    console.error("Error sending message via HTTP:", error);
    res.status(500).json({ message: "Error sending message" });
  }
});

router.setConnectedUsers = setConnectedUsers;
module.exports = router;

