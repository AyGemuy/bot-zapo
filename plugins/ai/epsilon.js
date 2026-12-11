// @generated wudysoft-api — /api/ai/epsilon (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/epsilon",
  name: "epsilon",
  params: ["query"],
  required: ["query"],
  primary: "query",
  image: null,
  title: "Epsilon",
  kind: "text",
  resp: [
    "success",
    "query",
    "response",
    "papers",
    "followUpQuestions",
    "threadId",
    "queryId",
    "error"
  ]
};

export default {
  name: "epsilon",
  aliases: [],
  description: "Epsilon (API ai)",
  example: "epsilon <query>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
