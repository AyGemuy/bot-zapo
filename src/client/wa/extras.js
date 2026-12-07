// Pembungkus bergaya baileys untuk fungsi zapo-js yang belum punya padanan di facade.
// Sengaja tipis: argumen diteruskan apa adanya ke koordinator native; hasilnya tidak diubah.
// (Akses langsung tetap ada: sock.group / sock.status / sock.privacy / sock.email / sock.bot / … = koordinator zapo.)
function arr(v) {
  return Array.isArray(v) ? v : v == null ? [] : [v];
}
function inviteCode(v) {
  return String(v || "")
    .replace(/^.*chat\.whatsapp\.com\//i, "")
    .split(/[?#]/)[0]
    .trim();
}

/** @param def (nama, fn) => void   @param c WaClient   @param toSource (media) => Promise<Uint8Array|string|Readable> */
function installExtras(def, c, toSource = async m => m) {
  // grup & komunitas
  def("groupMemberLinkMode", (jid, mode) => c.group.setMemberLinkMode(jid, mode)); // admin_link | all_member_link
  def("groupShareHistoryMode", (jid, mode) => c.group.setMemberShareGroupHistoryMode(jid, mode));
  def("groupCancelRequests", (jid, jids) => c.group.cancelMembershipRequests(jid, arr(jids)));
  def("groupJoinViaLink", linkOrCode => c.group.joinGroupViaLink(inviteCode(linkOrCode)));
  def("groupIsInternal", jid => c.group.isInternalGroup(jid));
  def("groupSuspensionAppeal", (jid, options) => c.group.submitGroupSuspensionAppeal(jid, options));
  def("communityDeactivate", jid => c.group.deactivateCommunity(jid));
  def("communityTransferOwnership", (jid, newOwner) =>
    c.group.transferCommunityOwnership(jid, newOwner)
  );
  def("communitySubgroupSuggestions", (communityJid, hintJid) =>
    c.group.fetchSubgroupSuggestions(communityJid, hintJid)
  );
  def("communityJoinLinkedGroup", (communityJid, subGroupJid, options) =>
    c.group.joinLinkedGroup(communityJid, subGroupJid, options)
  );
  def("communityLinkedParticipants", jid => c.group.queryLinkedGroupsParticipants(jid));

  // status (story)
  def("statusRevoke", input => c.status.revokeStatus(input)); // { messageId, ... }
  def("statusSetPrivacy", input => c.status.setPrivacy(input));
  def("statusMuteUser", (jid, muted = true) => c.status.setUserMuted(jid, muted));

  // privasi: daftar pengecualian ("kecuali…") per kategori
  def("privacyGetList", category => c.privacy.getDisallowedList(category));
  def("privacySetList", (category, input) => c.privacy.setDisallowedList(category, input));
  def("privacySync", () => c.privacy.refreshFromAccountSync());

  // profil
  def("fetchProfiles", jids => c.profile.getProfiles(arr(jids)));
  def("fetchAbout", jid => c.profile.getAboutStatus(jid));
  def("fetchTextStatuses", jids => c.profile.getTextStatuses(arr(jids)));
  def("fetchUsernames", jids => c.profile.getUsernames(arr(jids)));
  def("fetchDisappearingMode", jids => c.profile.getDisappearingMode(arr(jids)));

  // bisnis
  def("businessEditProfile", input => c.business.editBusinessProfile(input));
  def("businessUpdateCover", async media => c.business.updateCoverPhoto(await toSource(media)));
  def("businessDeleteCover", id => c.business.deleteCoverPhoto(id));
  def("fetchVerifiedName", jid => c.business.getVerifiedName(jid));
  def("fetchVerifiedNames", jids => c.business.getVerifiedNames(arr(jids)));

  // email akun
  def("emailStatus", () => c.email.getStatus());
  def("emailSet", (email, context) => c.email.setEmail(email, context));
  def("emailRequestCode", input => c.email.requestVerificationCode(input));
  def("emailVerify", code => c.email.verifyCode(String(code)));
  def("emailConfirm", context => c.email.confirm(context));

  // bot Meta AI
  def("botProfile", (jid, options) => c.bot.getBotProfile(jid, options));
  def("botList", () => c.bot.listBots());
  def("botSendPrompt", (to, content, options) => c.bot.sendPrompt(to, content, options));

  // daftar siaran
  def("broadcastListSet", input => c.broadcastList.setList(input));
  def("broadcastListRemove", id => c.broadcastList.removeList(id));
  def("broadcastListSend", input => c.broadcastList.send(input));

  // saluran (newsletter): penemuan, admin, pengikut, insight, pesan
  def("newsletterSearch", options => c.newsletter.searchDirectory(options));
  def("newsletterDirectory", options => c.newsletter.fetchDirectoryList(options));
  def("newsletterDirectoryCategories", options =>
    c.newsletter.fetchDirectoryCategoriesPreview(options)
  );
  def("newsletterRecommended", options => c.newsletter.fetchRecommended(options));
  def("newsletterSimilar", (jid, options) => c.newsletter.fetchSimilar(jid, options));
  def("newsletterSubscribed", options => c.newsletter.listSubscribed(options));
  def("newsletterDehydrated", (keyOrInvite, options) =>
    c.newsletter.fetchDehydrated(keyOrInvite, options)
  );
  def("newsletterDomainPreviewable", domains =>
    c.newsletter.fetchIsDomainPreviewable(arr(domains))
  );
  def("newsletterAdminInfo", jid => c.newsletter.fetchAdminInfo(jid));
  def("newsletterAdminCapabilities", jid => c.newsletter.fetchAdminCapabilities(jid));
  def("newsletterPendingInvites", jid => c.newsletter.fetchPendingInvites(jid));
  def("newsletterAcceptAdminInvite", jid => c.newsletter.acceptAdminInvite(jid));
  def("newsletterRevokeAdminInvite", input => c.newsletter.revokeAdminInvite(input));
  def("newsletterFollowers", (jid, options) => c.newsletter.fetchFollowers(jid, options));
  def("newsletterInsights", (jid, metrics) => c.newsletter.fetchInsights(jid, arr(metrics)));
  def("newsletterEnforcements", jid => c.newsletter.fetchEnforcements(jid));
  def("newsletterReports", () => c.newsletter.fetchReports());
  def("newsletterEditMessage", (jid, parentMessageId, content) =>
    c.newsletter.editMessage(jid, parentMessageId, content)
  );
  def("newsletterRevokeMessage", input => c.newsletter.revoke(input)); // tarik pesan saluran yang sudah terbit
  def("newsletterMessageUpdates", input => c.newsletter.fetchMessageUpdates(input));
  def("newsletterSendViewReceipt", input => c.newsletter.sendViewReceipt(input));
  def("newsletterVotePoll", input => c.newsletter.votePoll(input));
  def("newsletterTosState", ids => c.newsletter.queryTosState(arr(ids)));
  def("newsletterAcceptTos", ids => c.newsletter.acceptTos(arr(ids)));
  def("newsletterLogExposures", list => c.newsletter.logExposures(arr(list)));

  // tingkat rendah: pasang pengendali stanza masuk; hasilnya fungsi untuk melepas lagi
  def("onIncomingNode", registration => c.lowlevel.registerIncomingHandler(registration));
  def("onIncomingStanza", filter => c.lowlevel.registerIncomingStanzaFilter(filter));
  def("offIncomingNode", registration => c.lowlevel.unregisterIncomingHandler(registration));
}

export { installExtras };
