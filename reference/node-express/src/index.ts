import { createApp, secretFrom } from "./wallet.ts";

const port = Number(process.env.PORT ?? 8081);
createApp(secretFrom()).listen(port, () => console.log(`wallet listening on :${port}`));
