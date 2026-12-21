// @generated wudysoft-api — /api/ai/sara-study
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/sara-study","name":"sara-study","params":["action","question","img"],"required":[],"actions":["chat","image"],"options":{"action":["chat","image"]},"primary":"question","image":"img","title":"Sara Study","kind":"data","resp":["result"]};

export default {
  name: "sara-study",
  aliases: ["sarastudy"],
  description: "Sara Study (API ai)",
  example: "sara-study <question>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
