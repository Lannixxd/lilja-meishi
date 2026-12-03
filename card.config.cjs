// Card text. To print your own details without committing them, copy this file to
// card.config.local.cjs (git-ignored) and edit that copy — it is used instead when present.
// An empty contact value leaves a blank line to fill in by hand.
module.exports = {
  idol: '葛城リーリヤ',        // written vertically at the top right of the front
  role: '担当',
  contacts: [                  // up to three fields along the bottom of the front
    { label: 'REDNOTE', value: '' },
    { label: 'BILIBILI', value: '' },
    { label: 'QQ', value: '' },
  ],
  // the "Lanni P" signature is drawn from pen centrelines in src/front.cjs → signature()
};
