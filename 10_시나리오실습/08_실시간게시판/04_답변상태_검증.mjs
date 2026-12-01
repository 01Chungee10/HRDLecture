import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const html=fs.readFileSync(new URL('./02_게시판화면.html',import.meta.url),'utf8');
const script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
const context={window:{}};
vm.runInNewContext(script,context,{filename:'board-client.js'});
const {postKey,mergeReplyDraft,confirmReplyBase}=context.window.HRD_BOARD_UTILS;
const post={id:1,created_at:'2026-12-01T10:00:00Z',reply:''};
const clean=mergeReplyDraft(post);
const local={...clean,value:'작성 중인 내 답변 <script>',dirty:true,open:true,
  selectionStart:3,selectionEnd:8,selectionDirection:'backward',scrollTop:37};
const preserved=mergeReplyDraft(post,local);
assert.equal(preserved.value,local.value);
assert.equal(preserved.open,true);
assert.equal(preserved.selectionStart,3);
assert.equal(preserved.selectionEnd,8);
assert.equal(preserved.selectionDirection,'backward');
assert.equal(preserved.scrollTop,37);
assert.equal(preserved.conflict,false);
assert.equal(local.baseReply,'');

const remote={...post,reply:'다른 참여자가 먼저 보낸 답변'};
const conflict=mergeReplyDraft(remote,local);
assert.equal(conflict.value,local.value);
assert.equal(conflict.baseReply,'');
assert.equal(conflict.conflict,true);
assert.equal(conflict.dirty,true);
assert.equal(conflict.open,true);

const confirmed=confirmReplyBase(remote,conflict);
assert.equal(confirmed.value,local.value);
assert.equal(confirmed.baseReply,remote.reply);
assert.equal(confirmed.dirty,true);
assert.equal(mergeReplyDraft(remote,confirmed).conflict,false);

const fresh=mergeReplyDraft(remote,clean);
assert.equal(fresh.value,remote.reply);
assert.equal(fresh.dirty,false);
assert.equal(fresh.conflict,false);

const pending={...confirmed,sending:true,pendingValue:confirmed.value};
const waiting=mergeReplyDraft(remote,pending);
assert.equal(waiting.value,local.value);
assert.equal(waiting.sending,true);
const ownAcknowledgement=mergeReplyDraft({...remote,reply:local.value},waiting);
assert.equal(ownAcknowledgement.value,local.value);
assert.equal(ownAcknowledgement.baseReply,local.value);
assert.equal(ownAcknowledgement.dirty,false);
assert.equal(ownAcknowledgement.sending,false);
assert.equal(ownAcknowledgement.pendingValue,null);
assert.equal(ownAcknowledgement.open,true);
assert.equal(ownAcknowledgement.selectionStart,3);

const newClassroom={...post,created_at:'2027-01-01T10:00:00Z',reply:'다른 교실의 글'};
assert.notEqual(postKey(newClassroom),postKey(post));
assert.equal(mergeReplyDraft(newClassroom,local).value,newClassroom.reply);

console.log(JSON.stringify({result:'PASS',checks:6,
  scope:'Pure reply-draft transitions: preserve text/open/selection state, detect concurrent edits, explicit confirmation, acknowledge own write, isolate post identity. Actual browser focus and LAN remain separate checks.'}));
