// @generated wudysoft-api — /api/mails
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"mails","name":"mails-","versions":[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44],"params":["action","email","id","update_tag","key","task_id","token","address","messageId","fileName","region","alias","uuid","email_id","domain","state","session","secret","mailbox","salt","sid"],"required":[],"actions":["create","message","list","inbox","download","custom","messages","domains","delete","source","domain"],"options":{"action":["create","message","list","inbox","download","custom","messages","domains","delete","source","domain"]},"primary":"id","image":null,"title":"","kind":"data","resp":["email","data","activationCode","action","status","key","success","urls","domains","timestamp","inbox","settings"]};

export default {
  name: "mails-",
  aliases: ["mails"],
  description: " (API mails) · 44 versi",
  example: "mails- <id> --v 44",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
