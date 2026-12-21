// @generated wudysoft-api — /api/ai/studyx-ai
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/studyx-ai","name":"studyxai","params":["action","paramsText","questionContent","modelType","type","sourceType","promptInput","questionId","sessionId","userId","event","eventId","eventType","paramsS2","paramsS3","paramsS4","paramsType","askType","eventSourceType","eventSourceDetail","shortId","qntType"],"required":[],"actions":["getShortId","getQuestion","searchQuestion"],"primary":null,"image":null,"title":"Studyx Ai","kind":"data","resp":["result"]};

export default {
  name: "studyxai",
  aliases: ["studyx-ai"],
  description: "Studyx Ai (API ai)",
  example: "studyxai",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
