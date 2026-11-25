const mongoose = require("mongoose");
const dotenv = require("dotenv");
const dns = require("dns");

dns.setServers(["8.8.8.8", "8.8.4.4"]);
dotenv.config();

mongoose.set("strictQuery", false);

const dbUrl = process.env.DATABASE_URL;

mongoose
  .connect(dbUrl)
  .then(() => {})
  .catch((error) => {
    console.error("Database connection failure:", error);
  });
