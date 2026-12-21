// @generated wudysoft-api — /api/tools/send-mail
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/send-mail","name":"send-mail","versions":[1,2,3],"params":["to","subject","message","from","text","email","name"],"required":[],"primary":"text","image":null,"title":"Send Mail","kind":"text","resp":["success","data","message","result"]};

export default {
  name: "send-mail",
  aliases: ["sendmail"],
  description: "Send Mail (API tools) · 3 versi",
  example: "send-mail <text> --v 3",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
