// @generated wudysoft-api — /api/nsfw/teamskeet (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "nsfw/teamskeet",
  name: "teamskeet",
  params: ["action", "query", "url"],
  required: ["action"],
  actions: ["search", "detail"],
  primary: "query",
  image: null,
  title: "Teamskeet"
};

export default {
  name: "teamskeet",
  aliases: [],
  description: "Teamskeet (API nsfw)",
  example: "teamskeet <query>",
  category: "NSFW",
  limit: false,
  nsfw: true,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
