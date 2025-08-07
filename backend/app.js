const express = require("express");
const cors = require("cors");
const path = require("path");
const { createServer } = require("http");
const { Server } = require("socket.io");
const connectionService = require("./services/connectionService");
const Connection = require("./models/Connection");
const businessOwnerRoutes = require("./routes/users/businessOwner/businessOwnerRoutes");
const salesPersonRoutes = require("./routes/users/salesPerson/salesPersonRoutes");
const authRoutes = require("./routes/shared/authRoutes");
const storeRoutes = require("./routes/store/storeRoutes");
const productRoutes = require("./routes/shared/product/productRoutes");
const stockRoutes = require("./routes/store/stockRoutes");
const superAdminRoutes = require("./routes/users/superAdmin/superAdminRoutes");
const privacypolicyRoutes = require("./routes/users/superAdmin/privacypolicyRoutes");
const expenditureRoutes = require("./routes/users/businessOwner/expenditureRoutes");
const feedbackRoutes = require("./routes/users/businessOwner/feedbackRoutes");
const customerRoutes = require("./routes/users/customer/customerRoutes");
const cartRoutes = require("./routes/users/customer/cartRoutes");
const purchaseRoutes = require("./routes/users/customer/purchaseRoutes");
const subscriptionRoutes = require("./routes/store/subscriptionRoutes");
const termsRoutes = require("./routes/users/superAdmin/termsRoutes");
const stripeWebhookRoutes = require("./routes/users/customer/stripeWebhookRoutes");
const connectionRoutes = require("./routes/connectionRoutes");
const salesPersonPurchaseRoutes = require("./routes/users/salesPerson/purchaseRoute"); // New import for salesperson purchase routes

const app = express();
const httpServer = createServer(app);

// Define allowed origins
const allowedOrigins = [
  "http://localhost:5173", // Web app
  "http://localhost:8082", // Alternative web port
  "exp://*", // Expo development
  "http://10.9.91.200:8082", // Mobile app
  "http://10.9.91.200:*", // Mobile app with any port
  "exp://10.9.91.200:*", // Expo with any port
];

// Initialize Socket.IO with CORS
const io = new Server(httpServer, {
  cors: {
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps)
      if (!origin) return callback(null, true);

      // Check if origin is in allowedOrigins
      if (
        allowedOrigins.some((allowed) => {
          if (allowed.includes("*")) {
            const base = allowed.replace("*", "");
            return origin.startsWith(base);
          }
          return allowed === origin;
        })
      ) {
        return callback(null, true);
      }

      callback(new Error("Not allowed by CORS"));
    },
    methods: ["GET", "POST"],
    credentials: true,
    transports: ["websocket", "polling"],
  },
  transports: ["websocket", "polling"],
  pingTimeout: 60000,
  pingInterval: 25000,
  path: "/socket.io/",
});

// Socket.IO connection handling
io.on("connection", (socket) => {
  console.log("Client connected:", socket.id);

  // Handle pairing code
  socket.on("connection:pair", async ({ pairingCode }) => {
    try {
      console.log("Received pairing code:", pairingCode);
      const connection = await connectionService.validatePairingCode(
        pairingCode
      );

      // Update the connection with the socket ID
      connection.socketId = socket.id;
      await connection.save();

      // Join a room for this store
      socket.join(`store:${connection.storeId}`);

      // Emit to the specific socket that established the connection
      socket.emit("connection:established", {
        connectionId: connection.id,
        storeId: connection.storeId,
        salesPersonId: connection.salesPersonId,
      });

      // Notify all clients in the store room about the new connection
      io.to(`store:${connection.storeId}`).emit("connection:status", {
        type: "CONNECTED",
        salesPersonId: connection.salesPersonId,
        storeId: connection.storeId,
        connectionId: connection.id,
      });
    } catch (error) {
      console.error("Connection pairing error:", error);
      socket.emit("connection:error", { message: error.message });
    }
  });

  // Handle connection establishment
  socket.on("connection:establish", async ({ connectionId }) => {
    try {
      console.log("Establishing connection:", connectionId);
      const connection = await connectionService.establishConnection(
        connectionId,
        socket.id
      );

      // Join a room for this store
      socket.join(`store:${connection.storeId}`);

      // Emit to the specific socket that established the connection
      socket.emit("connection:established", {
        connectionId: connection.id,
        storeId: connection.storeId,
        salesPersonId: connection.salesPersonId,
      });

      // Notify all clients in the store room about the new connection
      io.to(`store:${connection.storeId}`).emit("connection:status", {
        type: "CONNECTED",
        salesPersonId: connection.salesPersonId,
        storeId: connection.storeId,
        connectionId: connection.id,
      });
    } catch (error) {
      console.error("Connection establishment error:", error);
      socket.emit("connection:error", { message: error.message });
    }
  });

  // Handle manual disconnection
  socket.on("connection:disconnect", async ({ connectionId }) => {
    try {
      const connection = await connectionService.disconnect(connectionId);

      // Notify all clients in the store room about the disconnection
      io.to(`store:${connection.storeId}`).emit("connection:status", {
        type: "DISCONNECTED",
        salesPersonId: connection.salesPersonId,
        storeId: connection.storeId,
      });
    } catch (error) {
      socket.emit("connection:error", { message: error.message });
    }
  });

  // Handle product scanning
  socket.on("product:scanned", async ({ connectionId, product }) => {
    try {
      const connection = await Connection.findOne({
        where: { id: connectionId, status: "CONNECTED" },
      });
      if (!connection) {
        throw new Error("Invalid or disconnected connection");
      }
      // Broadcast product data to the store room
      io.to(`store:${connection.storeId}`).emit("product:scanned", product);
    } catch (error) {
      socket.emit("connection:error", { message: error.message });
    }
  });

  // Handle automatic disconnection
  socket.on("disconnect", async () => {
    try {
      // Find and disconnect any active connections for this socket
      const connection = await Connection.findOne({
        where: { socketId: socket.id },
      });
      if (connection) {
        await connectionService.disconnect(connection.id);

        // Notify all clients in the store room about the disconnection
        io.to(`store:${connection.storeId}`).emit("connection:status", {
          type: "DISCONNECTED",
          salesPersonId: connection.salesPersonId,
          storeId: connection.storeId,
        });
      }
    } catch (error) {
      console.error("Error handling disconnect:", error);
    }
  });

  // Handle connection status check
  socket.on("connection:status", async ({ storeId }) => {
    try {
      const connections = await Connection.findAll({
        where: {
          storeId,
          status: "CONNECTED",
        },
      });

      socket.emit("connection:status:response", {
        connections: connections.map((conn) => ({
          id: conn.id,
          salesPersonId: conn.salesPersonId,
          storeId: conn.storeId,
          status: conn.status,
        })),
      });
    } catch (error) {
      socket.emit("connection:error", { message: error.message });
    }
  });
});

// Update CORS middleware to match Socket.IO configuration
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps)
      if (!origin) return callback(null, true);

      // Check if origin is in allowedOrigins
      if (
        allowedOrigins.some((allowed) => {
          if (allowed.includes("*")) {
            const base = allowed.replace("*", "");
            return origin.startsWith(base);
          }
          return allowed === origin;
        })
      ) {
        return callback(null, true);
      }

      callback(new Error("Not allowed by CORS"));
    },
    methods: "GET,POST,PUT,DELETE,PATCH,OPTIONS",
    allowedHeaders: "Content-Type,Authorization",
    credentials: true,
  })
);

// Stripe webhook needs raw body - must be before any body parsing middleware
app.use("/api/users/purchase", stripeWebhookRoutes);

// Parse JSON bodies for all other routes
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "view")));

app.use("/api/users/businessOwner", businessOwnerRoutes);
app.use("/api/users/salesPerson", salesPersonRoutes);
app.use("/api/store", storeRoutes);
app.use("/api/users/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/stocks", stockRoutes);
app.use("/api/privacypolicy", privacypolicyRoutes);
app.use("/api/expenditures", expenditureRoutes);
app.use("/api/users/superadmin/feedback", feedbackRoutes);
app.use("/api/users/businessOwner/feedback", feedbackRoutes);
app.use("/api/superadmin", superAdminRoutes);
app.use("/api/feedback", feedbackRoutes);
app.use("/api/terms", termsRoutes);
app.use("/api/connections", connectionRoutes);
app.use("/api/purchases", salesPersonPurchaseRoutes); // Add salesperson purchase routes
// Customers
app.use("/api/users/customer", customerRoutes);

// Cart
app.use("/api/users/cart", cartRoutes);

// Purchase (customer-specific)
app.use("/api/users/purchase", purchaseRoutes);

// Subscription
app.use("/api/subscription", subscriptionRoutes);

app.get("/verifyEmail", (req, res) => {
  res.sendFile(path.join(__dirname, "view", "verifyEmail.html"));
});
// Add new route for subscription upgrade page
app.get("/subscription/upgrade", (req, res) => {
  res.sendFile(path.join(__dirname, "view", "subscriptionUpgrade.html"));
});

// Export both app and httpServer
module.exports = { app, httpServer };
