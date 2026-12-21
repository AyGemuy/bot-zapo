// @generated wudysoft-api — /api/sticker/tenor (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"sticker/tenor","name":"tenor","versions":[1,2],"v":{"1":{"params":["query","sticker","all","type"],"required":["query"],"resp":["gifs","gif"]},"2":{"params":["query","sticker","all"],"required":["query"],"resp":["gifs","gif"]}},"params":["query","sticker","all"],"required":["query"],"primary":"query","image":null,"title":"Tenor","resp":["gifs","gif"]};

export default {
  name: "tenor",
  aliases: [],
  description: "Tenor (API sticker) · 2 versi",
  example: "tenor <query> --v 2",
  category: "Sticker",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
