// @generated wudysoft-api — /api/ai/quiz-gen (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/quiz-gen","name":"quiz-gen","versions":[1,2,3,4,5,6],"v":{"1":{"params":["prompt"],"required":["prompt"],"kind":"text","resp":["success","error","message","response"]},"2":{"params":["prompt"],"required":["prompt"],"kind":"text","resp":["success","response","chatId","error"]},"3":{"params":["prompt"],"required":["prompt"],"kind":"text","resp":["success","error","message"]},"4":{"params":["prompt"],"required":["prompt"]},"5":{"params":["prompt"],"required":["prompt"],"kind":"text","resp":["success","error","message","rawError"]},"6":{"params":["prompt"],"required":["prompt"]}},"params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Quiz Gen"};

export default {
  name: "quiz-gen",
  aliases: ["quizgen"],
  description: "Quiz Gen (API ai) · 6 versi",
  example: "quiz-gen <prompt> --v 6",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
