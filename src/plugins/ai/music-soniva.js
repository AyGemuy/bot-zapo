// @generated wudysoft-api — /api/ai/music/soniva (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/music/soniva","name":"music-soniva","params":["action"],"required":["action"],"actions":["reg_dev","info","genres","moods","lyrics","create","search","library","song","job","wait"],"options":{"action":["reg_dev","info","genres","moods","lyrics","create","search","library","song","job","wait"]},"primary":null,"image":null,"title":"Music Soniva","resp":["action"]};

export default {
  name: "music-soniva",
  aliases: ["musicsoniva"],
  description: "Music Soniva (API ai)",
  example: "music-soniva",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
