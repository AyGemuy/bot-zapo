// @generated wudysoft-api — /api/ai/txt2img/flux
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/txt2img/flux","name":"txt2img-flux","versions":[1,2,3,4,5,6,7,8,9,10],"v":{"1":{"params":["prompt","ration"],"required":["prompt"],"kind":"image"},"2":{"params":["type","prompt","width","height"],"required":[],"method":"get"},"3":{"params":["prompt","model","size","style","color","lighting"],"required":[],"kind":"image"},"4":{"params":["prompt","aspect_ratio","email","go_fast","megapixels","num_outputs","output_format","output_quality","num_inference_steps"],"required":["prompt"],"kind":"data","resp":["result"]},"5":{"params":["prompt"],"required":["prompt"]},"6":{"params":["prompt","steps"],"required":["prompt"],"kind":"image"},"7":{"params":["prompt"],"required":["prompt"],"kind":"image"},"8":{"params":["prompt"],"required":["prompt"],"resp":["success","generatedImageUrl","generatedImageAlt","fullResult","error"]},"9":{"params":["prompt"],"required":["prompt"],"kind":"data","resp":["result","generated","uploaded","failed","success","error"]},"10":{"params":["prompt"],"required":["prompt"],"kind":"data","resp":["status","result","error"]}},"params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Txt2img Flux","kind":"data","resp":["status","result","error"]};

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
