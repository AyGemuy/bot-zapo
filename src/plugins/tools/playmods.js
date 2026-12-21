// @generated wudysoft-api — /api/apps/play-mods (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"apps/play-mods","name":"playmods","params":["action","query"],"required":[],"primary":"query","image":null,"title":"Play Mods"};

export default {
  name: "playmods",
  aliases: ["play-mods"],
  description: "Play Mods (API apps)",
  example: "playmods <query>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
