// @generated wudysoft-api — /api/ai/studyxai
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/studyxai",
  name: "studyxai",
  params: ["action"],
  required: [],
  actions: ["getShortId", "getQuestion", "searchQuestion"],
  primary: null,
  image: null,
  title: "Studyxai",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "studyxai",
  aliases: [],
  description: "Studyxai (API ai)",
  example: "studyxai",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
