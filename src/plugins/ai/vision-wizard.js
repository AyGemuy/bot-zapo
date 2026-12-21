// @generated wudysoft-api — /api/ai/vision-wizard
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/vision-wizard","name":"vision-wizard","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Vision Wizard","kind":"data","resp":["result","history","info","error"]};

export default {
  name: "vision-wizard",
  aliases: ["visionwizard"],
  description: "Vision Wizard (API ai)",
  example: "vision-wizard <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
