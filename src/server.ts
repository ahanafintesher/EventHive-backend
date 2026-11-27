import app from "./app";
import pool from "./config/db";
import config from "./config";

const startServer = async () => {
  try {
    await pool.query("SELECT 1");

    console.log("Database connected successfully!");

    app.listen(config.port, () => {
      console.log(`EventHive server is running on port ${config.port}`);
    });
  } catch (error) {
    console.error("Database connection failed:", error);
    process.exit(1);
  }
};

startServer();