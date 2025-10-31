import app from "./app.js";
import sequelize from "./config/database.js";

const PORT = process.env.PORT || 3010;

sequelize
  .authenticate()
  .then(() => {
    console.log("Database connected successfully.");
  })
  .catch((err) => {
    console.error("Unable to connect to the database:", err);
  });

app.listen(PORT, () => console.log(`Server is running on port ${PORT}`));
