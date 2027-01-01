// @generated wudysoft-api — /api/game/akinator
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"game/akinator","name":"game-akinator","versions":[1,2,4],"params":["action","id","region","hasOwnProperty","answer","page","limit","lang","mode","sessionId","childMode"],"required":[],"actions":["region","start","step","cancel","back","detail","delete"],"options":{"action":["region","start","step","cancel","back","detail","delete"]},"primary":"id","image":null,"title":"Akinator","kind":"text","resp":["region","id","session","step","progression","finished","createdAt","updatedAt","message","sessions","pagination","success"]};

export default {
  name: "game-akinator",
  aliases: ["gameakinator"],
  description: "Akinator (API game) · 3 versi",
  example: "game-akinator <id> --v 4",
  category: "Game",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
