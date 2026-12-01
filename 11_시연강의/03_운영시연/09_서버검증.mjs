#!/usr/bin/env node
/**
 * Real Supabase integration verification. Node 24; no mocks and no admin key.
 *
 * node 09_서버검증.mjs --client-module /absolute/path/to/@supabase/supabase-js/dist/main/index.js
 *
 * Reads the adjacent public configuration, creates three anonymous Auth users
 * and ONE fictional test room, and closes only that room. It does not reset or
 * delete any existing records. Anonymous test users remain in Auth.
 * Output is one bounded JSON object: booleans, timings and safe error codes.
 * The operation deadline is 42 s; cleanup has the remaining time up to 48 s.
 */
import {readFile} from 'node:fs/promises';
import {isAbsolute} from 'node:path';
import {pathToFileURL} from 'node:url';
import {performance} from 'node:perf_hooks';

// Libraries must not print transport data, access tokens, keys or user IDs.
for (const method of ['log', 'info', 'warn', 'error', 'debug']) console[method] = () => {};

const started = performance.now();
const RUN_MS = 42_000, CLEANUP_END_MS = 48_000;
const checks = [], clients = [];
const cleanup = {test_room_created:false, test_room_closed:false, channels_removed:false};
let host = null, room = null, closing = false, emitted = false, networkStarted = false, phase = 'configuration';
const elapsed = () => Math.round(performance.now() - started);
const internalCodes = new Set([
  'ARGUMENT_ERROR', 'CONFIG_READ_ERROR', 'CONFIG_NOT_READY', 'CLIENT_IMPORT_ERROR',
  'CLIENT_API_MISSING', 'OPERATION_TIMEOUT', 'REALTIME_TIMEOUT', 'REALTIME_CHANNEL_ERROR',
  'ASSERTION_FAILED', 'AUTH_INDEPENDENCE_FAILED', 'UNEXPECTED_PERMISSION_RESULT',
  'UNEXPECTED_WRITE_RESULT', 'UNEXPECTED_SNAPSHOT', 'UNEXPECTED_EVENT', 'NETWORK_ERROR',
  'OVERALL_TIMEOUT', 'CLEANUP_TIMEOUT', 'VERIFICATION_ERROR',
]);
const authCodes = new Set(['anonymous_provider_disabled','over_request_rate_limit','over_email_send_rate_limit',
  'bad_jwt','session_not_found','user_not_found','unexpected_failure','validation_failed','signup_disabled']);

class Failure extends Error {
  constructor(code) { super(code); this.safeCode = internalCodes.has(code) ? code : 'VERIFICATION_ERROR'; }
}
function safeCode(error) {
  if (error instanceof Failure) return error.safeCode;
  const code = typeof error?.code === 'string' ? error.code : '';
  if (/^(?:[0-9A-Z]{5}|PGRST\d{3})$/.test(code) || authCodes.has(code)) return code;
  if (error?.name === 'AbortError' || error?.name === 'TimeoutError') return 'OPERATION_TIMEOUT';
  return 'NETWORK_ERROR';
}
function assert(condition, code='ASSERTION_FAILED') { if (!condition) throw new Failure(code); }
function remaining() { return (closing ? CLEANUP_END_MS : RUN_MS) - elapsed(); }
async function bounded(promise, limit=6_500, code='OPERATION_TIMEOUT') {
  const budget = Math.min(limit, remaining());
  if (budget <= 0) throw new Failure(code);
  let timer;
  try {
    return await Promise.race([Promise.resolve(promise), new Promise((_, reject) => {
      timer = setTimeout(() => reject(new Failure(code)), budget);
    })]);
  } finally { clearTimeout(timer); }
}
async function check(name, fn) {
  phase = name;
  const time = performance.now();
  try {
    const value = await fn();
    checks.push({name, pass:true, ms:Math.round(performance.now()-time)});
    return value;
  } catch (error) {
    checks.push({name, pass:false, ms:Math.round(performance.now()-time), code:safeCode(error)});
    throw error;
  }
}
async function rawRpc(client, name, args) {
  return await bounded(client.rpc('hrd_demo_'+name,args));
}
async function rpc(client, name, args) {
  const result = await rawRpc(client,name,args);
  if (result.error) throw result.error;
  return result.data;
}
async function denied(client, name, args, messagePart) {
  const result = await rawRpc(client,name,args);
  assert(result.error?.code === 'P0001' && String(result.error?.message || '').includes(messagePart), 'UNEXPECTED_PERMISSION_RESULT');
}
function finish(ok, code) {
  if (emitted) return;
  emitted = true;
  const result = {ok, executed_live:networkStarted, elapsed_ms:elapsed(), checks, cleanup};
  if (code) result.error_code = code;
  // Identifiers, addresses, keys, tokens, raw errors and response bodies are absent.
  process.stdout.write(JSON.stringify(result)+'\n');
}
const hardStop = setTimeout(() => {
  checks.push({name:phase, pass:false, ms:0, code:'OVERALL_TIMEOUT'});
  finish(false, 'OVERALL_TIMEOUT');
  process.exit(1);
},49_000);

async function run() {
  const args = process.argv.slice(2);
  assert(args.length === 2 && args[0] === '--client-module' && isAbsolute(args[1]), 'ARGUMENT_ERROR');
  let configuration;
  try { configuration = await bounded(readFile(new URL('./05_공개설정.js',import.meta.url),'utf8')); }
  catch { throw new Failure('CONFIG_READ_ERROR'); }
  // Parse only public string literals; do not execute the configuration file.
  const property = name => configuration.match(new RegExp('["\']?'+name+'["\']?\\s*:\\s*(["\'])([^"\'\\\\]*)\\1'))?.[2] || '';
  const url = property('url').replace(/\/$/,''), key = property('key');
  assert(/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url) && /^sb_publishable_[A-Za-z0-9_-]+$/.test(key), 'CONFIG_NOT_READY');
  let module;
  try { module = await bounded(import(pathToFileURL(args[1]).href)); }
  catch { throw new Failure('CLIENT_IMPORT_ERROR'); }
  const createClient = module.createClient || module.default?.createClient;
  assert(typeof createClient === 'function','CLIENT_API_MISSING');
  const transport = (input, init={}) => {
    const signals = [init.signal, AbortSignal.timeout(Math.max(1,Math.min(6_000,remaining())))].filter(Boolean);
    return fetch(input,{...init,signal:AbortSignal.any(signals)});
  };
  for (const role of ['host','guest','outsider']) {
    clients.push(createClient(url,key,{
      auth:{persistSession:false, autoRefreshToken:false, detectSessionInUrl:false, storageKey:'hrd-verification-'+role},
      global:{fetch:transport},
    }));
  }
  [host] = clients;
  const [,guest,outsider] = clients;
  await check('three_independent_anonymous_sessions',async () => {
    networkStarted = true;
    const auth = await Promise.all(clients.map(client => bounded(client.auth.signInAnonymously())));
    for (const result of auth) if (result.error) throw result.error;
    const ids = auth.map(result => result.data?.user?.id);
    assert(ids.every(Boolean) && new Set(ids).size === 3 && auth.every(result => result.data.user.is_anonymous === true),'AUTH_INDEPENDENCE_FAILED');
  });
  room = await check('host_creates_one_fictional_room',async () => {
    const result = await rpc(host,'create',{p_title:'자동 검증용 가상 HRD 시연',p_alias:'검증 진행자'});
    if (typeof result?.id === 'string') { room = result; cleanup.test_room_created = true; }
    assert(typeof result?.id === 'string' && typeof result?.code === 'string' && /^[A-Z0-9]{8}$/.test(result.code),'UNEXPECTED_WRITE_RESULT');
    return result;
  });
  await check('guest_joins_and_roles_are_distinct',async () => {
    const joined = await rpc(guest,'join',{p_code:room.code,p_alias:'검증 참여자'});
    assert(joined.id === room.id,'UNEXPECTED_WRITE_RESULT');
    const [h,g] = await Promise.all([rpc(host,'snapshot',{p_room:room.id}),rpc(guest,'snapshot',{p_room:room.id})]);
    assert(h.host === true && g.host === false && h.members === 2 && g.members === 2 && h.open === true && h.questions.length === 0,'UNEXPECTED_SNAPSHOT');
  });
  await check('outsider_snapshot_is_denied',() => denied(outsider,'snapshot',{p_room:room.id},'먼저 참여'));
  await check('outsider_event_select_is_empty',async () => {
    const result = await bounded(outsider.from('hrd_demo_events').select('room_id,revision').eq('room_id',room.id).limit(1));
    if (result.error) throw result.error;
    assert(Array.isArray(result.data) && result.data.length === 0,'UNEXPECTED_PERMISSION_RESULT');
  });
  let lastRevision = -1, revisionWaiter = null, readyResolve, readyReject;
  const listenerReady = new Promise((resolve,reject) => { readyResolve=resolve; readyReject=reject; });
  void listenerReady.catch(() => {});
  // SUBSCRIBED confirms the channel join, not that the Postgres listener is
  // ready. Wait for its system acknowledgement before the first test write.
  // Official guidance: /kb/troubleshooting/realtime-postgres-changes-troubleshooting
  const channel = host.channel('hrd-verification-room').on('system','*',payload => {
    if (payload.extension !== 'postgres_changes') return;
    if (payload.status === 'ok') readyResolve();
    else if (payload.status === 'error') readyReject(new Failure('REALTIME_CHANNEL_ERROR'));
  }).on('postgres_changes',{
    event:'UPDATE',schema:'public',table:'hrd_demo_events',filter:'room_id=eq.'+room.id,
  },payload => {
    if (payload.eventType !== 'UPDATE' || payload.new?.room_id !== room.id) return;
    const revision = Number(payload.new.revision);
    if (!Number.isFinite(revision)) return;
    lastRevision = Math.max(lastRevision,revision);
    if (revisionWaiter && lastRevision > revisionWaiter.after) {
      revisionWaiter.resolve(performance.now()); revisionWaiter = null;
    }
  });
  await check('host_realtime_subscription',() => bounded(new Promise((resolve,reject) => {
    channel.subscribe(status => {
      if (status === 'SUBSCRIBED') resolve();
      if (['CHANNEL_ERROR','TIMED_OUT','CLOSED'].includes(status)) reject(new Failure('REALTIME_CHANNEL_ERROR'));
    });
  }),9_000,'REALTIME_TIMEOUT'));
  await check('host_postgres_listener_ready',() => bounded(listenerReady,9_000,'REALTIME_TIMEOUT'));
  let questionId;
  await check('guest_post_reaches_host_through_realtime',async () => {
    const before = await bounded(host.from('hrd_demo_events').select('revision').eq('room_id',room.id).single());
    if (before.error) throw before.error;
    assert(Number.isFinite(Number(before.data?.revision)),'UNEXPECTED_EVENT');
    const baseline = Number(before.data.revision);
    const event = bounded(new Promise(resolve => {
      revisionWaiter = {after:baseline,resolve};
      if (lastRevision > baseline) { resolve(performance.now()); revisionWaiter = null; }
    }),9_000,'REALTIME_TIMEOUT');
    // Attach a rejection handler before awaiting the POST, avoiding an unhandled
    // timeout if the network operation itself fails.
    void event.catch(() => {});
    questionId = await rpc(guest,'post',{p_room:room.id,p_body:'가상 질문: 교육 결과의 근거는 어떻게 확인하나요?'});
    await event;
    const snapshot = await rpc(host,'snapshot',{p_room:room.id});
    assert(snapshot.questions.length === 1 && snapshot.questions[0].id === questionId && snapshot.questions[0].alias === '검증 참여자','UNEXPECTED_SNAPSHOT');
  });
  await check('guest_cannot_answer_or_close',async () => {
    await Promise.all([
      denied(guest,'answer',{p_room:room.id,p_question:questionId,p_answer:'허용되면 안 되는 가상 답변'},'진행자만'),
      denied(guest,'close',{p_room:room.id},'진행자만'),
    ]);
  });
  await check('host_answer_is_visible_to_guest',async () => {
    const answer = '가상 답변: 결과표와 원자료의 근거를 함께 확인해요.';
    await rpc(host,'answer',{p_room:room.id,p_question:questionId,p_answer:answer});
    const snapshot = await rpc(guest,'snapshot',{p_room:room.id});
    assert(snapshot.questions.find(q => q.id === questionId)?.answer === answer,'UNEXPECTED_SNAPSHOT');
  });
  await check('repeated_vote_counts_once',async () => {
    const args = {p_room:room.id,p_question:questionId};
    await rpc(guest,'vote',args); await rpc(guest,'vote',args);
    const snapshot = await rpc(guest,'snapshot',{p_room:room.id});
    const question = snapshot.questions.find(q => q.id === questionId);
    assert(question?.votes === 1 && question.voted === true,'UNEXPECTED_SNAPSHOT');
  });
  await check('response_change_upserts_one_person',async () => {
    await rpc(guest,'respond',{p_room:room.id,p_kind:'poll',p_value:0});
    await rpc(guest,'respond',{p_room:room.id,p_kind:'poll',p_value:2});
    await Promise.all([
      rpc(guest,'respond',{p_room:room.id,p_kind:'quiz',p_value:1}),
      rpc(guest,'respond',{p_room:room.id,p_kind:'reaction',p_value:4}),
    ]);
    const snapshot = await rpc(guest,'snapshot',{p_room:room.id});
    const polls = snapshot.counts.filter(row => row.kind === 'poll');
    assert(polls.length === 1 && polls[0].value === 2 && polls[0].n === 1 && snapshot.mine.poll === 2 && snapshot.mine.quiz === 1 && snapshot.mine.reaction === 4,'UNEXPECTED_SNAPSHOT');
  });
  await check('host_closes_only_test_room',async () => {
    await rpc(host,'close',{p_room:room.id});
    const snapshot = await rpc(host,'snapshot',{p_room:room.id});
    assert(snapshot.open === false,'UNEXPECTED_SNAPSHOT');
    cleanup.test_room_closed = true;
  });
  await check('closed_room_rejects_guest_writes',async () => {
    await Promise.all([
      denied(guest,'post',{p_room:room.id,p_body:'닫힌 방의 가상 질문'},'응답을 마쳤'),
      denied(guest,'respond',{p_room:room.id,p_kind:'poll',p_value:1},'응답을 마쳤'),
      denied(guest,'vote',{p_room:room.id,p_question:questionId},'응답을 마쳤'),
    ]);
  });
  await check('existing_guest_rejoins_closed_room_and_reads',async () => {
    const joined = await rpc(guest,'join',{p_code:room.code,p_alias:'검증 참여자'});
    const snapshot = await rpc(guest,'snapshot',{p_room:room.id});
    assert(joined.id === room.id && snapshot.open === false && snapshot.members === 2 && snapshot.questions.length === 1,'UNEXPECTED_SNAPSHOT');
  });
  await check('closed_room_rejects_new_outsider',() => denied(outsider,'join',{p_code:room.code,p_alias:'검증 외부자'},'새 참여를 마쳤'));
}

async function tidy() {
  closing = true;
  if (room && host && !cleanup.test_room_closed && remaining() > 1_000) {
    try {
      await bounded(rpc(host,'close',{p_room:room.id}),Math.min(3_000,remaining()),'CLEANUP_TIMEOUT');
      cleanup.test_room_closed = true;
    } catch (error) { checks.push({name:'cleanup_close_test_room',pass:false,ms:0,code:safeCode(error)}); }
  }
  try {
    await bounded(Promise.all(clients.map(client => client.removeAllChannels())),Math.min(2_000,remaining()),'CLEANUP_TIMEOUT');
    for (const client of clients) client.realtime.disconnect();
    cleanup.channels_removed = true;
  } catch (error) { checks.push({name:'cleanup_channels',pass:false,ms:0,code:safeCode(error)}); }
}

let failure;
try { await run(); }
catch (error) {
  failure = safeCode(error);
  if (!checks.some(check => check.pass === false)) checks.push({name:phase,pass:false,ms:elapsed(),code:failure});
} finally {
  await tidy();
  clearTimeout(hardStop);
}
const ok = !failure && checks.every(check => check.pass) && cleanup.test_room_closed && cleanup.channels_removed;
finish(ok,failure || (ok ? undefined : 'VERIFICATION_ERROR'));
process.exit(ok ? 0 : 1);
