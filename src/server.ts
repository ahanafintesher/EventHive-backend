import app from "./app";
import pool from "./config/db";
import config from "./config";
import { createEventsTable, createUsersTable } from "./config/schema";

const startServer = async () => {
  try {
    await createUsersTable();
    await createEventsTable();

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