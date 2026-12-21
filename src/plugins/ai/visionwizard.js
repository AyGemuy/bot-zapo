// @generated wudysoft-api — /api/ai/vision-wizard
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/vision-wizard","name":"visionwizard","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Vision Wizard","kind":"data","resp":["result","history","info","error"]};

export default {
  name: "visionwizard",
  aliases: ["vision-wizard"],
  description: "Vision Wizard (API ai)",
  example: "visionwizard <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
