// @generated wudysoft-api — /api/ai/studyx-ai
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/studyx-ai","name":"studyx-ai","params":["action","paramsText","questionContent","modelType","type","sourceType","promptInput","questionId","sessionId","userId","event","eventId","eventType","paramsS2","paramsS3","paramsS4","paramsType","askType","eventSourceType","eventSourceDetail","shortId","qntType"],"required":[],"actions":["getShortId","getQuestion","searchQuestion"],"options":{"action":["getShortId","getQuestion","searchQuestion"]},"primary":null,"image":null,"title":"Studyx Ai","kind":"data","resp":["result"]};

export default {
  name: "studyx-ai",
  aliases: ["studyxai"],
  description: "Studyx Ai (API ai)",
  example: "studyx-ai",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
