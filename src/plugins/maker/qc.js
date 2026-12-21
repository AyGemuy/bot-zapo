// @generated wudysoft-api — /api/maker/qc
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"maker/qc","name":"qc","params":["type","format","backgroundColor","width","height","scale","avatar","id","username","photo","text","reply","replyId","replyUsername","replyPhoto","replyText"],"required":[],"primary":"text","image":"photo","title":"Qc","kind":"image"};

export default {
  name: "qc",
  aliases: [],
  description: "Qc (API maker)",
  example: "qc <text>",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
