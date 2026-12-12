import connect from "./config/db.js";
import app from "./app.js";
if (!(process.env.JWT_SECRET?.length >= 32 && process.env.CLIENT_URL))
  throw Error("Configure JWT_SECRET (32+ characters) and CLIENT_URL.");
await connect();
app.listen(process.env.PORT || 5000, () => console.log("PhishGuard API ready"));
