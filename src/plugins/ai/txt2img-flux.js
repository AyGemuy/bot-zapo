// @generated wudysoft-api — /api/ai/txt2img/flux
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/txt2img/flux","name":"txt2img-flux","versions":[1,2,3,4,5,6,7,8,9,10],"params":["prompt","ration","type","width","height","model","size","style","color","lighting","aspect_ratio","email","go_fast","megapixels","num_outputs","output_format","output_quality","num_inference_steps","steps"],"required":[],"primary":"prompt","image":null,"title":"Txt2img Flux","kind":"data","resp":["status","result","error","success","generatedImageUrl","generatedImageAlt","fullResult","generated","uploaded","failed"]};

export default {
  name: "txt2img-flux",
  aliases: ["txt2imgflux"],
  description: "Txt2img Flux (API ai) · 10 versi",
  example: "txt2img-flux <prompt> --v 10",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
