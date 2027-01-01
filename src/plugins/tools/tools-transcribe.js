// @generated wudysoft-api — /api/tools/transcribe
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/transcribe","name":"tools-transcribe","versions":[1,2,3,4,5,6,7,8,9,10],"params":["input"],"required":[],"primary":"input","image":null,"title":"Transcribe","kind":"text","resp":["error","status","data","action","result","state","success","transcript","jobId","filePath","code","text"]};

export default {
  name: "tools-transcribe",
  aliases: ["toolstranscribe"],
  description: "Transcribe (API tools) · 10 versi",
  example: "tools-transcribe <input> --v 10",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
