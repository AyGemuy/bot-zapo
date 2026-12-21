// @generated wudysoft-api — /api/ai/models-lab (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/models-lab","name":"models-lab","versions":[1,2],"params":["action","prompt","imageUrl","type","task_id","specific_object","faceImageUrl","audioUrl","lyrics_generation","lyrics"],"required":[],"actions":["img2vid","txt2vid","img2img","txt2img","status","super_resolution","mask_creator","face_gen","head_shot","tts","music_gen","voice_cover"],"options":{"action":["img2vid","txt2vid","img2img","txt2img","status","super_resolution","mask_creator","face_gen","head_shot","tts","music_gen","voice_cover"]},"primary":"prompt","image":"imageUrl","title":"Models Lab"};

export default {
  name: "models-lab",
  aliases: ["modelslab"],
  description: "Models Lab (API ai) · 2 versi",
  example: "models-lab <prompt> --v 2",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
