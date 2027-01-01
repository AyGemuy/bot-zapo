// @generated wudysoft-api — /api/tools/ocr
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/ocr","name":"tools-ocr","versions":[1,2,3,4,5,6,7,8,9,10,11,12,13],"params":["image","contentType","filename","url","format","lang"],"required":[],"primary":"url","image":"image","title":"Ocr","kind":"text","resp":["text","result","success","duration"]};

export default {
  name: "tools-ocr",
  aliases: ["toolsocr"],
  description: "Ocr (API tools) · 13 versi",
  example: "tools-ocr <url> --v 13",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
