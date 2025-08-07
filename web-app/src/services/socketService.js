import { io } from "socket.io-client";

const API_URL = "http://10.9.91.200:8082";

class SocketService {
  constructor() {
    this.socket = null;
    this.listeners = new Map();
    this.connectionPromise = null;
    this.retryCount = 0;
    this.maxRetries = 3;
  }

  connect() {
    console.log("Attempting to connect to socket server...", API_URL);
    if (this.socket?.connected) {
      console.log("Socket already connected");
      return Promise.resolve();
    }

    if (this.connectionPromise) {
      console.log("Connection already in progress");
      return this.connectionPromise;
    }

    this.connectionPromise = new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        console.log(
          "Initial connection timeout, will retry if attempts remain"
        );
        this.connectionPromise = null;

        if (this.retryCount < this.maxRetries) {
          this.retryCount++;
          console.log(
            `Retrying connection (${this.retryCount}/${this.maxRetries})...`
          );
          this.connect().then(resolve).catch(reject);
        } else {
          reject(
            new Error("Socket connection timeout after multiple attempts")
          );
        }
      }, 30000);

      console.log("Creating new socket connection...");
      this.socket = io(API_URL, {
        transports: ["polling", "websocket"],
        autoConnect: true,
        reconnection: true,
        reconnectionAttempts: 5,
        reconnectionDelay: 2000,
        timeout: 30000,
        path: "/socket.io/",
        forceNew: true,
        extraHeaders: {
          "Access-Control-Allow-Origin": "*",
        },
      });

      this.setupListeners();

      this.socket.on("connect", () => {
        console.log("Socket connected successfully");
        clearTimeout(timeout);
        this.connectionPromise = null;
        this.retryCount = 0;
        this.notifyListeners("connect");
        resolve();
      });

      this.socket.on("connect_error", (error) => {
        console.error("Socket connection error:", error);
        clearTimeout(timeout);
        this.connectionPromise = null;

        if (this.retryCount < this.maxRetries) {
          this.retryCount++;
          console.log(
            `Retrying after error (${this.retryCount}/${this.maxRetries})...`
          );
          setTimeout(() => {
            this.connect().then(resolve).catch(reject);
          }, 2000);
        } else {
          this.notifyListeners("connect_error", error);
          reject(error);
        }
      });

      this.socket.on("error", (error) => {
        console.error("Socket error:", error);
        this.notifyListeners("error", error);
      });
    });

    return this.connectionPromise;
  }

  disconnect() {
    console.log("Disconnecting socket...");
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.listeners.clear();
      this.connectionPromise = null;
      this.retryCount = 0;
      console.log("Socket disconnected");
    }
  }

  checkConnectionHealth() {
    if (this.socket?.connected && this.connectionId) {
      console.log("Checking connection health for ID:", this.connectionId);
      this.socket.emit("connection:status", { storeId: this.connectionId });
      this.socket.on("connection:status:response", (data) => {
        if (!data.connections.some((conn) => conn.id === this.connectionId)) {
          console.log("Connection not found, disconnecting...");
          this.disconnect();
        }
      });
    }
  }

  setupListeners() {
    if (!this.socket) {
      console.log("No socket instance available for setting up listeners");
      return;
    }

    this.socket.on("connect", () => {
      console.log("Socket connected successfully");
      this.notifyListeners("connect");
    });

    this.socket.on("disconnect", () => {
      console.log("Socket disconnected");
      this.notifyListeners("disconnect");
    });

    this.socket.on("connect_error", (error) => {
      console.error("Socket connection error:", error);
      this.notifyListeners("connect_error", error);
    });

    this.socket.on("connection:status", (data) => {
      console.log("Connection status update:", data);
      this.notifyListeners("connection:status", data);
    });

    this.socket.on("connection:established", (data) => {
      console.log("Connection established:", data);
      this.connectionId = data.connectionId;
      this.notifyListeners("connection:established", data);
    });

    this.socket.on("connection:error", (error) => {
      console.error("Connection error:", error);
      this.notifyListeners("connection:error", error);
    });
  }

  addListener(event, callback) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event).add(callback);
  }

  removeListener(event, callback) {
    if (this.listeners.has(event)) {
      this.listeners.get(event).delete(callback);
    }
  }

  notifyListeners(event, data) {
    if (this.listeners.has(event)) {
      this.listeners.get(event).forEach((callback) => callback(data));
    }
  }

  establishConnection(data) {
    if (!this.socket?.connected) {
      throw new Error("Socket not connected");
    }
    console.log("Establishing connection with data:", data);
    this.socket.emit("connection:establish", {
      connectionId: data.connectionId,
    });
  }

  disconnectConnection(connectionId) {
    if (!this.socket?.connected) {
      throw new Error("Socket not connected");
    }
    this.socket.emit("connection:disconnect", { connectionId });
  }

  checkConnectionStatus(storeId) {
    if (!this.socket?.connected) {
      throw new Error("Socket not connected");
    }
    this.socket.emit("connection:status", { storeId });
  }
}

const socketService = new SocketService();

export default socketService;
