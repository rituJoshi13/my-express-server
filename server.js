const express = require("express");
const dotenv = require("dotenv");
const connectDB = require("./config/db");
const cors = require("cors");

dotenv.config();
connectDB();

const app = express();

app.use(express.json()); // 1. Middleware first
app.use(cors());
const userRoute = require("./routes/userRoutes");
app.use("/api/v1/users", userRoute); // 2. Routes second

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

// // Get the URI from the .env file
// const uri = process.env.MONGO_URI;

// // Connect to MongoDB
// mongoose
//   .connect(uri)
//   .then(() => {
//     console.log("Success! Connected to MongoDB Atlas 🚀");
//   })
//   .catch((err) => {
//     console.error("Database connection error:", err);
//   });

// const PORT = process.env.PORT || 5000;

// app.listen(PORT, () => {
//   console.log(`Server is running on port ${PORT}`);
// });
