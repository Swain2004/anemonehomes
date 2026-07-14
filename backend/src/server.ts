import { app } from "@/app";
import { env } from "@/config/env";

app.listen(env.port, () => {
  console.log(`9 Anemone Heights API running on port ${env.port}`);
});
