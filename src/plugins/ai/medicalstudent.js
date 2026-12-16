// @generated wudysoft-api — /api/ai/medicalstudent
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/medicalstudent",
  name: "medicalstudent",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Medicalstudent",
  kind: "data",
  resp: ["status", "result", "messages"]
};

export default {
  name: "medicalstudent",
  aliases: [],
  description: "Medicalstudent (API ai)",
  example: "medicalstudent <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
