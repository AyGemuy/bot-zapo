// @generated wudysoft-api — /api/sound/sound-board
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"sound/sound-board","name":"sound-board","params":["action","id"],"required":["action"],"actions":["sounds","trending","new_sounds","category","detail","direct","related","categories","views"],"options":{"action":["sounds","trending","new_sounds","category","detail","direct","related","categories","views"]},"primary":"id","image":null,"title":"Sound Board","kind":"data","resp":["status","action","results","result"]};

export default {
  name: "sound-board",
  aliases: [],
  description: "Sound Board (API sound)",
  example: "sound-board <id>",
  category: "Fun",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
