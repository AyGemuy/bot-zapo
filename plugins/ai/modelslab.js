// @generated wudysoft-api — /api/ai/modelslab (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/modelslab",
  name: "modelslab",
  versions: [1, 2],
  params: ["action", "prompt"],
  required: [],
  actions: [
    "img2vid",
    "txt2vid",
    "img2img",
    "txt2img",
    "status",
    "super_resolution",
    "mask_creator",
    "face_gen",
    "head_shot",
    "tts",
    "music_gen",
    "voice_cover",
    "song_generator",
    "chat"
  ],
  primary: "prompt",
  image: null,
  title: "Modelslab"
};

export default {
  name: "modelslab",
  aliases: [],
  description: "Modelslab (API ai) · 2 versi",
  example: "modelslab <prompt> --v 2",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
