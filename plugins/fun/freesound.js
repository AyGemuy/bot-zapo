// @generated wudysoft-api — /api/sound/freesound (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "sound/freesound",
  name: "freesound",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Freesound",
  kind: "text",
  resp: [
    "error",
    "soundId",
    "title",
    "mp3",
    "ogg",
    "duration",
    "samplerate",
    "numDownloads",
    "numComments",
    "favorite",
    "creator",
    "creatorAvatar"
  ]
};

export default {
  name: "freesound",
  aliases: [],
  description: "Freesound (API sound)",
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
