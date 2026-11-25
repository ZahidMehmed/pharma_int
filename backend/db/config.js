const mongoose = require("mongoose");
const dotenv = require("dotenv");

dotenv.config();

// Sirf local computer (development) par Google DNS lagayein, Vercel par nahi
if (process.env.NODE_ENV !== "production") {
  const dns = require("dns");
  dns.setServers(["8.8.8.8", "8.8.4.4"]);
}

mongoose.set("strictQuery", false);
const dbUrl = process.env.DATABASE_URL;

let cached = global.mongoose;
if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

async function connectDB() {
  if (!dbUrl) {
    throw new Error("DATABASE_URL environment variable missing hai!");
  }
  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(dbUrl, {
        bufferCommands: false, // Buffering timeout error khatam karne ke liye
        serverSelectionTimeoutMS: 5000,
      })
      .then((mongooseInstance) => {
        console.log("✅ MongoDB Successfully Connected!");
        return mongooseInstance;
      });
  }

  try {
    cached.conn = await cached.promise;
  } catch (error) {
    cached.promise = null;
    console.error("❌ Database connection failure:", error.message);
    throw error;
  }

  return cached.conn;
}

module.exports = connectDB;
