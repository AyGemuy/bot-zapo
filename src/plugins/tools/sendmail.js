// @generated wudysoft-api — /api/tools/send-mail
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/send-mail","name":"sendmail","versions":[1,2,3],"v":{"1":{"params":["to","from","subject","message"],"required":["to","subject","message"],"kind":"data","resp":["success","data"]},"2":{"params":["to","subject","text"],"required":["to","subject","text"],"kind":"text","resp":["message","result"]},"3":{"params":["email","name","message"],"required":["email","name","message"],"kind":"text","resp":["message","result"]}},"params":["email","name","message"],"required":["email","name","message"],"primary":"email","image":null,"title":"Send Mail","kind":"text","resp":["message","result"]};

export default {
  name: "sendmail",
  aliases: ["send-mail"],
  description: "Send Mail (API tools) · 3 versi",
  example: "sendmail <email> --v 3",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
