import app from "./app";
import pool from "./config/db";
import config from "./config";
import createUserTable from "./config/schema";

const startServer = async () => {
  try {
    await createUserTable();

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