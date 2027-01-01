// @generated wudysoft-api — /api/stalker/bank (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"stalker/bank","name":"stalker-bank","params":["rekening","bankType"],"required":["rekening","bankType"],"primary":"rekening","image":null,"title":"Bank"};

export default {
  name: "stalker-bank",
  aliases: ["stalkerbank"],
  description: "Bank (API stalker)",
  example: "stalker-bank <rekening>",
  category: "Stalker",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
