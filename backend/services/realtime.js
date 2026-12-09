const Redis = require("ioredis");

/** Socket.IO instance registry + Redis Pub/Sub bridge for worker -> API pod emits. */
const WORKER_EMIT_CHANNEL = "hustlex:worker:emit";

let ioInstance = null;
let workerPubClient = null;
let bridgeSubClient = null;

function setIO(io) {
  ioInstance = io;
}

function getIO() {
  return ioInstance;
}

function getWorkerPubClient() {
  if (workerPubClient) return workerPubClient;
  if (process.env.REDIS_ENABLED !== "true") return null;

  const redisUrl = process.env.REDIS_URL || "redis://localhost:6379";
  workerPubClient = new Redis(redisUrl, {
    maxRetriesPerRequest: 2,
    enableReadyCheck: true,
    connectionName: "hustlex-worker-pub",
  });
  workerPubClient.on("error", (err) => {
    console.warn("[Realtime Pub] Redis error:", err.message);
  });
  return workerPubClient;
}

/**
 * Emit a Socket.IO event to one or more rooms from either the API server or a background worker.
 */
async function emitToRooms(rooms, event, data) {
  const roomList = Array.isArray(rooms) ? rooms : [rooms];
  if (ioInstance) {
    for (const room of roomList) {
      ioInstance.to(room).emit(event, data);
    }
    return true;
  }

  const pub = getWorkerPubClient();
  if (!pub) return false;

  try {
    await pub.publish(
      WORKER_EMIT_CHANNEL,
      JSON.stringify({ rooms: roomList, event, data })
    );
    return true;
  } catch (err) {
    console.warn("[Realtime Pub] Publish failed:", err.message);
    return false;
  }
}

/**
 * Subscribe API pod to worker Socket.IO emit events over Redis Pub/Sub.
 */
async function startRealtimeRedisBridge(io, subClient) {
  if (!io || !subClient || bridgeSubClient) return;

  try {
    bridgeSubClient = subClient.duplicate();
    await bridgeSubClient.subscribe(WORKER_EMIT_CHANNEL);
    bridgeSubClient.on("message", (channel, raw) => {
      if (channel !== WORKER_EMIT_CHANNEL) return;
      try {
        const { rooms, event, data } = JSON.parse(raw);
        if (!event || !Array.isArray(rooms)) return;
        for (const room of rooms) {
          io.to(room).emit(event, data);
        }
      } catch (err) {
        console.warn("[Realtime Bridge] Invalid message:", err.message);
      }
    });
    console.log("✅ Redis Realtime Bridge active (worker -> Socket.IO)");
  } catch (err) {
    console.warn("⚠️  Redis Realtime Bridge failed:", err.message);
  }
}

async function closeRealtimeClients() {
  if (workerPubClient) {
    await workerPubClient.quit().catch(() => {});
    workerPubClient = null;
  }
  if (bridgeSubClient) {
    await bridgeSubClient.quit().catch(() => {});
    bridgeSubClient = null;
  }
}

module.exports = {
  setIO,
  getIO,
  emitToRooms,
  startRealtimeRedisBridge,
  closeRealtimeClients,
};
