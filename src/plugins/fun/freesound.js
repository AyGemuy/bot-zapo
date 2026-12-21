// @generated wudysoft-api — /api/sound/free-sound (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"sound/free-sound","name":"freesound","params":[],"required":[],"method":"get","primary":null,"image":null,"title":"Free Sound","kind":"text","resp":["error","soundId","title","mp3","ogg","duration","samplerate","numDownloads","numComments","favorite","creator","creatorAvatar"]};

export default {
  name: "freesound",
  aliases: ["free-sound"],
  description: "Free Sound (API sound)",
  example: "freesound",
  category: "Fun",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
