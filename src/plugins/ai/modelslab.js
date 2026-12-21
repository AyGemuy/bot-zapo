// @generated wudysoft-api — /api/ai/models-lab (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/models-lab","name":"modelslab","versions":[1,2],"v":{"1":{"params":["action","prompt","imageUrl","type","task_id","specific_object","faceImageUrl","audioUrl","lyrics_generation","lyrics"],"required":["action"],"actions":["img2vid","txt2vid","img2img","txt2img","status","super_resolution","mask_creator","face_gen","head_shot","tts","music_gen","voice_cover","song_generator","chat"]},"2":{"params":["prompt"],"required":["prompt"]}},"params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Models Lab"};

export default {
  name: "modelslab",
  aliases: ["models-lab"],
  description: "Models Lab (API ai) · 2 versi",
  example: "modelslab <prompt> --v 2",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
