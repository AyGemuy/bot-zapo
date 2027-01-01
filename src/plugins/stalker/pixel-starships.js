// @generated wudysoft-api — /api/stalker/pixel-starships (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"stalker/pixel-starships","name":"pixel-starships","params":["action","q","access_token","accessToken","device_key","deviceKey"],"required":["action"],"actions":["search_user","search_users","user","inspect_ship","inspect_starbase","room_actions","ladder","alliances","alliance","market","price_history","chat","liveops","catalog","galaxy","battles","challenge_ladder","self","login","raw"],"options":{"action":["search_user","search_users","user","inspect_ship","inspect_starbase","room_actions","ladder","alliances","alliance","market","price_history","chat","liveops","catalog","galaxy","battles","challenge_ladder","self","login","raw"]},"primary":"q","image":null,"title":"Pixel Starships","resp":["action"]};

export default {
  name: "pixel-starships",
  aliases: ["pixelstarships"],
  description: "Pixel Starships (API stalker)",
  example: "pixel-starships <q>",
  category: "Stalker",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
