import { createApp, secretFrom } from "./wallet.ts";

// Loopback unless HOST says otherwise: a copied reference is not reachable from the network by default.
const port = Number(process.env.PORT ?? 8081), host = process.env.HOST ?? "127.0.0.1";
createApp(secretFrom()).listen(port, host, () => console.log(`wallet listening on ${host}:${port}`));
