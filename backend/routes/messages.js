const express = require("express");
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
    const userId = req.user._id || req.user.id;
    const { page, limit, skip, meta } = parsePagination(req.query, {
      defaultLimit: 30,
      maxLimit: 100,
    });

    const pipeline = [
      {
        $match: {
          $or: [{ senderId: userId }, { receiverId: userId }],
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

    Message.updateMany(
      {
        conversationId,
        receiverId: userId,
        read: false,
      },
      {
        read: true,
        readAt: new Date(),
      }
    ).catch((err) => console.error("Mark read background error:", err));

    res.json({
      messages: messages.reverse(),
      pagination: meta(total),
    });
  } catch (error) {
    console.error("Error fetching messages:", error);
    res.status(500).json({ message: "Error fetching messages" });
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

    await msg.deleteOne();

    const io = req.app.get("io");
    if (io) {
      const payload = {
        messageId,
        conversationId: msg.conversationId,
        deletedBy: userId.toString(),
      };
      io.to(`user:${msg.senderId.toString()}`).emit("messageDeleted", payload);
      io.to(`user:${msg.receiverId.toString()}`).emit("messageDeleted", payload);
    }

    res.json({ message: "Message deleted", messageId });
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

    const result = await Message.deleteMany({ conversationId });

    const io = req.app.get("io");
    if (io) {
      const payload = { conversationId, clearedBy: userId.toString() };
      io.to(`user:${sample.senderId.toString()}`).emit("conversationCleared", payload);
      io.to(`user:${sample.receiverId.toString()}`).emit("conversationCleared", payload);
    }

    res.json({
      message: "Conversation cleared",
      deletedCount: result.deletedCount || 0,
    });
  } catch (error) {
    console.error("Error clearing conversation:", error);
    res.status(500).json({ message: "Error clearing conversation" });
  }
});

router.setConnectedUsers = setConnectedUsers;
module.exports = router;

