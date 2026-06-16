import { env, validateEnv } from "./env";
import { initFirebaseAdmin } from "./firebaseAdmin";
import { createApp } from "./routes/appFactory";

validateEnv();
initFirebaseAdmin();

const app = createApp();

app.listen(env.PORT, () => {
  console.log(`Server running on http://localhost:${env.PORT}`);
});
