// @generated wudysoft-api — /api/ai/answersai (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/answersai",
  name: "answersai",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Answersai",
  resp: [
    "status_code",
    "final_result",
    "data_chunks",
    "chat_history",
    "session_state",
    "answer_id",
    "chat_id",
    "worksheet_id",
    "meta_info",
    "error_message"
  ]
};

export default {
  name: "answersai",
  aliases: [],
  description: "Answersai (API ai)",
  example: "answersai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
