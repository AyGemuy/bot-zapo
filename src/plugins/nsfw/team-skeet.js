// @generated wudysoft-api — /api/nsfw/team-skeet (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"nsfw/team-skeet","name":"team-skeet","params":["action","query","url"],"required":["action"],"actions":["search","detail"],"options":{"action":["search","detail"]},"primary":"query","image":null,"title":"Team Skeet"};

export default {
  name: "team-skeet",
  aliases: ["teamskeet"],
  description: "Team Skeet (API nsfw)",
  example: "team-skeet <query>",
  category: "NSFW",
  limit: false,
  nsfw: true,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
