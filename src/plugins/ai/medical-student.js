// @generated wudysoft-api — /api/ai/medical-student
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/medical-student","name":"medical-student","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Medical Student","kind":"data","resp":["status","result","messages"]};

export default {
  name: "medical-student",
  aliases: ["medicalstudent"],
  description: "Medical Student (API ai)",
  example: "medical-student <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
