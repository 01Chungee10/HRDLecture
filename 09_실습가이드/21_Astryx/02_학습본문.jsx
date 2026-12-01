import React, { useState } from 'react';
import { Heading, Text } from '@astryxdesign/core/Text';
import { Button } from '@astryxdesign/core/Button';
import { VStack, HStack } from '@astryxdesign/core/Stack';
import { Collapsible } from '@astryxdesign/core/Collapsible';

export const STAGE_COPY = {
  setup: {
    goal: 'ChatGPT가 내 파일을 읽는지 확인해요.',
    steps: ['회사의 ChatGPT Enterprise 열기', '교육요구 CSV 첨부하기', '요청문을 보내고 파일 내용과 비교하기', '내 결과를 저장할 폴더 확인하기'],
    result: '파일 읽기 확인',
  },
  analysis: {
    goal: '자료에서 교육이 필요한 이유를 찾아요.',
    steps: ['외부 자료와 가상 니즈 첨부하기', '요구분석 요청문 보내기', '우선 필요 하나의 근거 확인하기', '교육·비교육 조치를 정하고 저장하기'],
    result: '요구분석 문서 → 설계에 첨부',
  },
  design: {
    goal: '내 요구분석을 목표·활동·평가로 연결해요.',
    steps: ['내 요구분석과 설계 조건 첨부하기', '과정 설계 요청문 보내기', '목표·활동·확인 기준 맞춰 보기', '만들 한 구간과 초보자 도움 정하기'],
    result: '과정 설계서 → 개발에 첨부',
  },
  development: {
    goal: '한 구간을 만들고, 직접 써 본 뒤 한 곳을 고쳐요.',
    steps: ['내 설계와 제작 자료 첨부하기', 'HTML 또는 PowerPoint로 만들기', '활동을 해 보고 한 곳 수정 요청하기', '수정본을 다시 열고 바뀐 점 적기'],
    result: '콘텐츠 파일·제작 기록 → 운영에 첨부',
  },
  operations: {
    goal: '내 콘텐츠를 연결하고, 질문이 서로 바로 보이는지 확인해요.',
    steps: ['내 설계·콘텐츠와 운영 자료 첨부하기', '운영 페이지를 만들고 콘텐츠 열기', '강사의 게시판을 연결하고 두 화면 열기', '질문·답변을 주고받고 CSV 저장하기'],
    result: '운영 페이지·운영일지 → 일지를 평가에 첨부',
  },
  evaluation: {
    goal: '교육생의 반응과 행동 변화를 나누어 분석해요.',
    steps: ['첫 대화에서 반응·의견 분석하기', '분포 그림·의견 원문을 확인하고 메모 저장하기', '새 대화에 메모를 붙여 PSM·DID 실행하기', '같은 표본의 변화 그림을 읽고 한계 적기'],
    result: '반응 메모·평가 문서·실제 분석 파일',
  },
  report: {
    goal: '앞에서 만든 결과를 한 보고서로 연결해요.',
    steps: ['내 결과 5개와 보고 조건 첨부하기', '최종보고 요청문 보내기', '숫자·출처·해석 한계 확인하기', '보고서를 저장하고 다시 열기'],
    result: '최종 결과보고서',
  },
};

const base = path => String(path).split('/').pop();
const isOwn = path => typeof path === 'string' && path.startsWith('08_실습산출물/');
const data = () => window.HRD_ENTERPRISE;
const utils = () => window.HRD_ENTERPRISE_UTILS;
const href = (path, read = true) => utils().resourceHref(path, window.HRD_SITE_CONFIG?.mode || 'local', read);
const trigger = label => <Text as="span" type="label">{label}</Text>;

function CopyButton({ text, copy, label = '복사', primary = false }) {
  if (!text) return null;
  return <Button type="button" size="sm" variant={primary ? 'primary' : 'secondary'} label={label} onClick={() => { void copy(text); }} />;
}

function FileItem({ path, copy, output = false }) {
  const own = isOwn(path);
  const raw = own ? '' : href(path, false);
  const read = own ? '' : href(path, true);
  return (
    <VStack as="li" gap={1} className="resource-item">
      <Text as="p" type="label">{base(path)}</Text>
      <Text as="p" type="supporting" color="secondary" className="resource-path"><code>{path}</code></Text>
      <HStack gap={2} wrap="wrap" className="resource-links">
        <CopyButton text={path} copy={copy} label="경로 복사" />
        {raw && <a href={raw} download={base(path)}>파일 내려받기</a>}
        {read && !/\.csv$/i.test(path) && <a href={read} target="_blank" rel="noopener noreferrer">내용 보기 ↗</a>}
      </HStack>
      {own && <Text as="p" type="supporting" color="secondary">{output ? 'ChatGPT에서 받은 실제 파일을 이 이름으로 저장하고 다시 열어요.' : '제공 자료가 아니에요. 내 PC에 저장한 파일을 직접 첨부해요.'}</Text>}
    </VStack>
  );
}

function Files({ title, paths = [], copy, output = false }) {
  if (!paths.length) return null;
  return (
    <VStack gap={2}>
      {title && <Heading level={4}>{title}</Heading>}
      <ul className="resource-list">{paths.map(path => <FileItem key={path} path={path} copy={copy} output={output} />)}</ul>
    </VStack>
  );
}

function Choices({ choices = [], copy, output = false }) {
  return choices.map((choice, index) => (
    <VStack gap={1} key={choice.label || index}>
      <Text as="p" type="supporting">{choice.label || '선택한 콘텐츠'} · 실제로 만든 한 파일만 사용해요.</Text>
      <Files paths={choice.oneOf || []} copy={copy} output={output} />
    </VStack>
  ));
}

function Materials({ phase, copy }) {
  return (
    <VStack gap={3}>
      <Files title="앞 단계의 내 파일" paths={phase.previousOutputs} copy={copy} />
      <Choices choices={phase.previousOutputChoices} copy={copy} />
      <Files title="이번에 첨부할 제공 자료" paths={phase.provided} copy={copy} />
      <Files title="필요하면 추가할 자료" paths={phase.optionalProvided} copy={copy} />
      <Text as="p" type="supporting" color="secondary">경로를 붙여넣는 것과 첨부는 달라요. ChatGPT의 첨부 메뉴에서 실제 파일을 선택해 주세요.</Text>
    </VStack>
  );
}

function Prompt({ path, state, copy, revision = false }) {
  const record = data().prompts[path];
  const text = revision ? record?.revision : utils().promptText(path, state.contentFormat);
  if (!text) return null;
  return (
    <VStack gap={2} className="prompt-source">
      <HStack gap={2} wrap="wrap">
        <Text as="p" type="label">{revision ? '내가 본 문제와 이유를 넣어 보내요' : base(path)}</Text>
        <CopyButton text={text} copy={copy} label={revision ? '수정 요청 복사' : '요청문 복사'} />
      </HStack>
      <pre tabIndex={0} aria-label={revision ? '수정 요청문 전문' : `${base(path)} 전문`}><code>{text}</code></pre>
    </VStack>
  );
}

function FormatChoice({ stage, state, update }) {
  if (stage.id !== 'development') return null;
  return (
    <HStack gap={2} wrap="wrap" className="format-choice">
      <label htmlFor="development-content-format"><Text as="span" type="label">만들 형식</Text></label>
      <select id="development-content-format" value={state.contentFormat} onChange={event => {
        const format = event.target.value === 'PowerPoint' ? 'PowerPoint' : 'HTML';
        update(prev => ({ ...prev, contentFormat: format }));
      }}>
        <option value="HTML">HTML</option>
        <option value="PowerPoint">PowerPoint</option>
      </select>
    </HStack>
  );
}

function Sources({ stage, state, copy }) {
  const phases = stage.promptSteps || [{ ...stage, path: stage.prompts[0] }];
  return (
    <VStack gap={5}>
      {phases.map((phase, index) => (
        <VStack key={phase.id} gap={3} className="request-group" data-phase-id={phase.id}>
          {phases.length > 1 && <Heading level={3}>{index === 0 ? '① 반응·의견 분석 대화' : '② 새 대화에서 PSM·DID'}</Heading>}
          {phase.id === 'psm_did' && <Text as="p" type="supporting">앞 대화의 반응 분석 메모를 먼저 저장한 뒤 새 대화에 첨부해요.</Text>}
          <Materials phase={phase} copy={copy} />
          <Collapsible className="stage-detail" trigger={trigger('보낼 요청문 전문')} defaultIsOpen={false}>
            <Prompt path={phase.path} state={state} copy={copy} />
          </Collapsible>
          {data().prompts[phase.path]?.revision && <Collapsible className="stage-detail" trigger={trigger('결과를 고칠 때')} defaultIsOpen={false}>
            <Prompt path={phase.path} state={state} copy={copy} revision />
          </Collapsible>}
        </VStack>
      ))}
      {phases.length > 1 && <Files title="추가로 살펴볼 자료" paths={(stage.optionalProvided || []).filter(path => !phases.some(phase => (phase.optionalProvided || []).includes(path)))} copy={copy} />}
      <Files title="저장할 내 결과" paths={stage.outputs} copy={copy} output />
      <Choices choices={stage.outputChoices} copy={copy} output />
      {stage.optionalOutputs?.length > 0 && <Text as="p" type="supporting">아래 파일은 실제로 생성된 경우에만 보관해요.</Text>}
      <Files title="선택 결과" paths={stage.optionalOutputs} copy={copy} output />
      <Files title="보고서와 함께 확인할 내 파일" paths={stage.optionalPreviousOutputs} copy={copy} />
      {stage.id === 'analysis' && <Files title="보도자료 원본" paths={['10_시나리오실습/01_외부환경/04_고용노동부_AI기초역량_2026_보도자료원본.pdf']} copy={copy} />}
    </VStack>
  );
}

function Recovery({ stage, copy }) {
  const copies = (stage.recoveryCopies || []).filter(item => utils().validPath(item.source) && !isOwn(item.source) && utils().validPath(item.target) && isOwn(item.target));
  const mapped = new Set(copies.map(item => item.source));
  const others = (stage.recoveryExamples || []).filter(path => !mapped.has(path));
  if (!copies.length && !others.length) return null;
  return (
    <VStack gap={3}>
      <Heading level={3}>예시로 이어가기</Heading>
      <ol className="recovery-steps">
        <li><Text as="span" type="body">필요한 예시를 열어 내용을 읽어요.</Text></li>
        <li><Text as="span" type="body">아래 개인 파일명으로 사본을 저장해요.</Text></li>
        <li><Text as="span" type="body">사용한 예시와 내가 직접 한 일을 적고 다음 대화에 첨부해요.</Text></li>
      </ol>
      <Text as="p" type="supporting">기록 예: 제공 예시로 재개함 / 내가 직접 수행한 범위: … / 내가 수정한 판단: …</Text>
      {copies.map(item => (
        <VStack key={item.target} gap={2} className="recovery-copy">
          <Files paths={[item.source]} copy={copy} />
          <Text as="p" type="label">사본을 저장할 이름</Text>
          <Files paths={[item.target]} copy={copy} output />
        </VStack>
      ))}
      <Files title="비교해서 읽을 제공 예시" paths={others} copy={copy} />
      <Text as="p" type="supporting" color="secondary">예시를 읽은 것과 직접 실행한 것을 구분해요. HTML 이름을 바꿨다면 콘텐츠 링크의 파일명도 확인해 주세요.</Text>
      {href(data().recoveryGuide) && <a href={href(data().recoveryGuide)} target="_blank" rel="noopener noreferrer">예시 사용 안내 ↗</a>}
    </VStack>
  );
}

function Diagram({ kind, path }) {
  const lines = kind === 'save'
    ? ['ChatGPT에서 내려받기', '08_실습산출물 → 01_Enterprise로 옮기기', '저장한 파일 다시 열기']
    : ['입력창 옆 + → 사진 및 파일 추가', kind === 'attached' ? `${path ? base(path) : '자료 파일'} 첨부 확인` : '내 PC에서 파일 선택', '입력창에 요청문 붙여넣기 → 보내기'];
  return (
    <VStack gap={2} className="instruction-diagram">
      <Text as="p" type="label">{kind === 'save' ? '파일 저장 위치' : '파일을 첨부하는 순서'}</Text>
      <ol>{lines.map(line => <li key={line}><Text as="span" type="body">{line}</Text></li>)}</ol>
      <Text as="p" type="supporting" color="secondary">위치는 설명을 위한 안내예요. 실제 화면 캡처가 아니에요.</Text>
    </VStack>
  );
}

function ActionContent({ action, stage, state, copy, onJump }) {
  return (
    <VStack gap={3}>
      <Text as="p" type="supporting" color="secondary">{action.location}</Text>
      <Text as="p" type="body">{action.body}</Text>
      {action.phaseTitle && <Text as="p" type="supporting">{action.phaseTitle}{action.inputNumber ? ` · 제공 자료 ${action.inputNumber}/${action.inputTotal}` : ''}</Text>}
      {action.type === 'phase' && <Materials phase={action.phase} copy={copy} />}
      {action.path && <Files paths={[action.path]} copy={copy} output={action.type === 'save'} />}
      {action.choices && <VStack gap={1}><Text as="p" type="supporting">실제로 만든 형식 하나를 골라요.</Text><Files paths={action.choices} copy={copy} output={action.type === 'savechoice'} /></VStack>}
      {action.type === 'prompt' && <VStack gap={3}>
        {action.requestBrief?.ai && <Text as="p" type="body">AI에 부탁할 일: {action.requestBrief.ai}</Text>}
        {action.requestBrief?.learner && <Text as="p" type="body">내가 확인할 것: {action.requestBrief.learner}</Text>}
        <Materials phase={action} copy={copy} />
        {action.formatChoice && <Text as="p" type="supporting">현재 선택한 형식: {state.contentFormat}. 단계 위쪽의 형식 선택에서 바꿀 수 있어요.</Text>}
        <Prompt path={action.promptPath} state={state} copy={copy} />
      </VStack>}
      {action.checks?.length > 0 && <ul>{action.checks.map(check => <li key={check}><Text as="span" type="body">{check}</Text></li>)}</ul>}
      {action.type === 'review' && <Prompt path={action.promptPath} state={state} copy={copy} revision />}
      {action.type === 'visualization' && <VStack gap={2}>
        <Text as="p" type="label">내가 실제로 실행해 만든 파일: {action.resultFile}</Text>
        <ul>{(action.questions || []).map(question => <li key={question}><Text as="span" type="body">{question}</Text></li>)}</ul>
        <Text as="p" type="supporting">직접 실행하지 못했다면 아래 제공 그래프를 읽고 “제공 예시를 읽음 / 직접 미실행”으로 남겨요.</Text>
        <Files paths={action.examplePath ? [action.examplePath] : []} copy={copy} />
      </VStack>}
      {action.type === 'comparison' && <VStack gap={2} className="instruction-diagram">
        <Text as="p" type="label">PSM · 먼저 누구와 비교할까요?</Text>
        <Text as="p" type="body">교육 전 특성이 비슷한 참석자와 불참자를 찾아 짝을 지어요.</Text>
        <Text as="p" type="label">DID · 그다음 얼마나 달라졌나요?</Text>
        <Text as="p" type="body">참석자의 전후 변화 A − 불참자의 같은 기간 변화 B = 두 변화의 차이</Text>
        <Text as="p" type="supporting">설명용 비교예요. 짝을 지어도 남은 차이·결측·사전 변화·평가자 구성을 확인해야 해요.</Text>
      </VStack>}
      {action.outputs && <Files title="다음에 가져갈 내 파일" paths={action.outputs} copy={copy} output />}
      <Choices choices={action.outputChoices} copy={copy} output />
      {action.copy && <VStack gap={2}><CopyButton text={action.copy} copy={copy} label="이 내용 복사" /><pre tabIndex={0}><code>{action.copy}</code></pre></VStack>}
      {action.diagram && <Diagram kind={action.diagram} path={action.path} />}
      {action.note && <Text as="p" type="supporting">{action.note}</Text>}
      {action.links?.length > 0 && <HStack gap={2} wrap="wrap">{action.links.filter(link => /^https:\/\//.test(link.url)).map(link => <a key={link.url} href={link.url} target="_blank" rel="noopener noreferrer">{link.label} ↗</a>)}</HStack>}
      {action.legacy && <a href="19_이전실습페이지.html#setup" target="_blank" rel="noopener noreferrer">Git·VS Code 설치 안내 ↗</a>}
      {action.jump && stage.actions.some(item => item.id === action.jump) && <a href={`#detail-${action.jump}`} onClick={() => onJump(action.jump)}>{action.jumpLabel}</a>}
      {action.breakMinutes > 0 && <Text as="p" type="body">파일을 저장하고 {action.breakMinutes}분 쉬어갈게요.</Text>}
      {action.nextStage && <Text as="p" type="supporting">다음: {action.nextStage}</Text>}
      <VStack gap={1} className="action-expected">
        <Text as="p" type="label">직접 확인할 결과</Text>
        <Text as="p" type="body">{action.expected}</Text>
      </VStack>
    </VStack>
  );
}

function DetailedActions({ stage, state, update, copy }) {
  const [open, setOpen] = useState({});
  function setActionOpen(id, value) {
    setOpen(prev => ({ ...prev, [id]: value }));
    if (value) update(prev => ({ ...prev, actionIds: { ...prev.actionIds, [stage.id]: id } }));
  }
  function setChecked(id, checked) {
    update(prev => {
      const checks = { ...prev.checks };
      if (checked) checks[id] = true;
      else delete checks[id];
      return { ...prev, checks };
    });
  }
  return (
    <VStack gap={3}>
      <Heading level={3}>한 행동씩 자세히 · {stage.actions.length}개</Heading>
      <Text as="p" type="supporting">확인한 항목만 직접 표시해요. 펼치거나 이동해도 완료되지 않아요.</Text>
      <ol className="detailed-actions">{stage.actions.map((action, index) => (
        <li key={action.id} id={`detail-${action.id}`} className="detail-action">
          <label htmlFor={`check-${action.id}`} className="action-check">
            <input id={`check-${action.id}`} data-action-id={action.id} type="checkbox" checked={!!state.checks[action.id]} onChange={event => setChecked(action.id, event.target.checked)} />
            <Text as="span" type="label">{index + 1}. {action.title}</Text>
          </label>
          <Collapsible className="stage-detail" trigger={trigger('방법과 확인할 결과')} isOpen={!!open[action.id]} onOpenChange={value => setActionOpen(action.id, value)}>
            <ActionContent action={action} stage={stage} state={state} copy={copy} onJump={id => setActionOpen(id, true)} />
          </Collapsible>
        </li>
      ))}</ol>
    </VStack>
  );
}

function Notes({ stage, state, update }) {
  return (
    <VStack gap={2} className="stage-notes">
      <label htmlFor={`decision-${stage.id}`}><Text as="span" type="label">이 초안을 어떻게 다룰까요?</Text></label>
      <select id={`decision-${stage.id}`} value={state.decisions[stage.id] || ''} onChange={event => {
        const value = event.target.value;
        update(prev => ({ ...prev, decisions: { ...prev.decisions, [stage.id]: value } }));
      }}>
        <option value="">아직 선택하지 않았어요</option>
        <option value="accept">채택할게요</option>
        <option value="revise">수정할게요</option>
        <option value="hold">확인할 때까지 보류할게요</option>
      </select>
      <label htmlFor={`note-${stage.id}`}><Text as="span" type="label">내 근거와 다음에 확인할 점</Text></label>
      <textarea id={`note-${stage.id}`} rows={4} maxLength={20000} value={state.notes[stage.id] || ''} placeholder="근거 자료, 직접 본 내용, 판단한 이유를 적어 주세요." onChange={event => {
        const value = event.target.value.slice(0, 20000);
        update(prev => ({ ...prev, notes: { ...prev.notes, [stage.id]: value } }));
      }} />
      <Text as="p" type="supporting" color="secondary">메모는 이 브라우저의 기록이에요. 필요한 판단은 내 결과 파일에도 옮겨 주세요.</Text>
    </VStack>
  );
}

export function Stage({ stage, state, update, copy }) {
  const concise = STAGE_COPY[stage.id] || { goal: stage.goal, steps: [], result: '내 결과 저장' };
  return (
    <section id={stage.id} tabIndex={-1} className="course-section" aria-labelledby={`${stage.id}-title`}>
      <VStack gap={4}>
        <VStack gap={2}>
          <Text as="p" type="label" color="secondary">{stage.number} · {stage.minutes}분</Text>
          <Heading level={2} id={`${stage.id}-title`}>{stage.label}</Heading>
          <Text as="p" type="large" className="stage-goal">{concise.goal}</Text>
        </VStack>
        <ol className="stage-steps">{concise.steps.map(step => <li key={step}><Text as="span" type="body">{step}</Text></li>)}</ol>
        <Text as="p" type="supporting" className="stage-result">이번 결과: {concise.result}</Text>
        <FormatChoice stage={stage} state={state} update={update} />
        <VStack gap={2} className="stage-tools">
          <HStack gap={2} wrap="wrap" className="prompt-buttons">
            {stage.prompts.map((path, index) => <CopyButton key={path} text={utils().promptText(path, state.contentFormat)} copy={copy} primary label={stage.id === 'evaluation' ? (index === 0 ? '① 반응 분석 요청 복사' : '② PSM·DID 요청 복사') : '요청문 복사'} />)}
          </HStack>
          <Collapsible className="stage-detail" trigger={trigger('자료와 요청문')} defaultIsOpen={false}>
            <Sources stage={stage} state={state} copy={copy} />
          </Collapsible>
          <Collapsible className="stage-detail" trigger={trigger('예시와 자세한 안내')} defaultIsOpen={false}>
            <VStack gap={5}>
              <Recovery stage={stage} copy={copy} />
              <Collapsible className="stage-detail" trigger={trigger('막힌 부분을 함께 검토할 요청문')} defaultIsOpen={false}>
                <Prompt path={data().reviewPrompt} state={state} copy={copy} />
              </Collapsible>
              <DetailedActions stage={stage} state={state} update={update} copy={copy} />
            </VStack>
          </Collapsible>
          <Collapsible className="stage-detail" trigger={trigger('내 판단·메모')} defaultIsOpen={false}>
            <Notes stage={stage} state={state} update={update} />
          </Collapsible>
        </VStack>
        {stage.breakAfterMinutes > 0 && <Text as="p" type="label" className="stage-break">{stage.breakAfterMinutes}분 휴식 · 파일을 저장하고 쉬어갈게요.</Text>}
      </VStack>
    </section>
  );
}
