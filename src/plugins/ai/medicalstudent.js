// @generated wudysoft-api — /api/ai/medical-student
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/medical-student","name":"medicalstudent","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Medical Student","kind":"data","resp":["status","result","messages"]};

export default {
  name: "medicalstudent",
  aliases: ["medical-student"],
  description: "Medical Student (API ai)",
  example: "medicalstudent <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
