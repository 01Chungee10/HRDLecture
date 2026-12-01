// Layout adapted from Meta Astryx's documentation-technical template (MIT).
import React, {useCallback, useEffect, useRef, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {Theme} from '@astryxdesign/core/theme';
import {neutralTheme} from '@astryxdesign/theme-neutral/built';
import {Heading, Text} from '@astryxdesign/core/Text';
import {Button} from '@astryxdesign/core/Button';
import {HStack, VStack} from '@astryxdesign/core/Stack';
import {Layout, LayoutContent, LayoutPanel} from '@astryxdesign/core/Layout';
import {Outline} from '@astryxdesign/core/Outline';
import {Collapsible} from '@astryxdesign/core/Collapsible';
import {Stage} from './02_학습본문.jsx';
import '@astryxdesign/core/reset.css';
import '@astryxdesign/core/astryx.css';
import '@astryxdesign/theme-neutral/theme.css';
import '@astryxdesign/theme-neutral/fonts.css';
import './03_배치.css';

const data = window.HRD_ENTERPRISE;
const U = window.HRD_ENTERPRISE_UTILS;
const items = data.stages.map(s => ({id:s.id, label:`${s.number}  ${s.label}`, level:2}));
const stageIds = new Set(data.stages.map(s => s.id));
function readSaved() {
  try { return {state:U.normalizeState(localStorage.getItem(U.storageKey)), blocked:false}; }
  catch (_) { return {state:U.initialState(), blocked:true}; }
}

function App() {
  const [saved] = useState(readSaved);
  const [state,setState] = useState(saved.state);
  const [storageBlocked,setStorageBlocked] = useState(saved.blocked);
  const [active,setActive] = useState('setup');
  const [compact,setCompact] = useState(() => matchMedia('(max-width: 63rem)').matches);
  const [toast,setToast] = useState('');
  const [copyValue,setCopyValue] = useState('');
  const [showReset,setShowReset] = useState(false);
  const copyDialog = useRef(null);
  const copyField = useRef(null);
  const resetTrigger = useRef(null);
  const timer = useRef(null);
  const mobileNav = useRef(null);
  const content = useRef(null);
  const resumeStage = useRef(saved.state.stage);

  const update = useCallback(mutator => setState(prev => U.normalizeState(mutator(prev))), []);
  const notify = useCallback(message => {
    clearTimeout(timer.current); setToast(message);
    timer.current = setTimeout(() => setToast(''), 4500);
  }, []);
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    try { localStorage.setItem(U.storageKey,JSON.stringify(state)); setStorageBlocked(false); }
    catch (_) { setStorageBlocked(true); }
  }, [state]);
  useEffect(() => {
    const media=matchMedia('(max-width: 63rem)');
    const change=()=>setCompact(media.matches);
    media.addEventListener('change',change);
    return ()=>media.removeEventListener('change',change);
  }, []);

  const navigate = useCallback((id,writeHash=true) => {
    if (!stageIds.has(id)) return;
    const section=document.getElementById(id);
    if (!section) return;
    if (writeHash) history.replaceState(null,'','#'+id);
    section.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
    section.focus({preventScroll:true});
  }, []);

  // Reading position never marks an action complete and never scrolls the reader.
  useEffect(() => {
    let frame=0;
    const measure=()=>{
      frame=0;
      const sticky=document.querySelector('.mobile-toc');
      const edge=(sticky?.getBoundingClientRect().height||0)+48;
      let id=data.stages[0].id;
      for (const s of data.stages) {
        if (document.getElementById(s.id)?.getBoundingClientRect().top<=edge) id=s.id;
      }
      if (innerHeight+scrollY>=document.documentElement.scrollHeight-8) id=data.stages.at(-1).id;
      setActive(prev=>prev===id?prev:id);
      setState(prev=>prev.stage===id?prev:{...prev,stage:id});
    };
    const queue=()=>{if(!frame) frame=requestAnimationFrame(measure);};
    addEventListener('scroll',queue,{passive:true});
    addEventListener('resize',queue);
    const resize=new ResizeObserver(queue);
    if(content.current) resize.observe(content.current);
    const onHash=()=>{
      const id=decodeURIComponent(location.hash.slice(1));
      if(stageIds.has(id)) navigate(id,false);
    };
    addEventListener('hashchange',onHash);
    if(location.hash) requestAnimationFrame(onHash);
    queue();
    return()=>{cancelAnimationFrame(frame);resize.disconnect();removeEventListener('scroll',queue);removeEventListener('resize',queue);removeEventListener('hashchange',onHash);};
  },[navigate]);

  useEffect(()=>{
    const nav=mobileNav.current;
    const link=nav?.querySelector(`[href="#${active}"]`);
    if(nav&&link) {
      const left=link.offsetLeft-(nav.clientWidth-link.offsetWidth)/2;
      nav.scrollTo({left,behavior:'instant'});
    }
  },[active,compact]);

  const copy=useCallback(async text=>{
    if(!text) return;
    try {
      if(!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(text);
      notify('복사했어요. 안내한 곳에 붙여넣어 주세요.');
    } catch (_) { setCopyValue(text); }
  },[notify]);
  useEffect(()=>{
    if(copyValue&&copyDialog.current&&!copyDialog.current.open) {
      copyDialog.current.showModal();
      copyField.current?.focus(); copyField.current?.select();
    }
  },[copyValue]);

  const exportNotes=()=>{
    const url=URL.createObjectURL(new Blob([U.exportNotes(state)],{type:'text/markdown;charset=utf-8'}));
    const link=document.createElement('a');link.href=url;link.download='HRD_내확인과메모.md';
    document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),3000);
    notify('메모 파일의 다운로드를 요청했어요. 다운로드 폴더에서 확인해 주세요.');
  };
  const count=Object.values(state.checks).filter(Boolean).length;
  const startLabel=resumeStage.current==='setup'?'직접 따라 해보기':'마지막으로 본 단계';
  const lectureHref=U.resourceHref('11_시연강의/01_발표/01_시연슬라이드.html',window.HRD_SITE_CONFIG?.mode||'local',false);

  const records=<Collapsible trigger="내 기록" defaultIsOpen={false} className="records">
    <VStack gap={3}>
      <Text as="p">직접 확인한 항목 {count}개</Text>
      <Text as="p" color="secondary">체크와 메모는 이 브라우저에 남아요. 결과 파일은 PC에 따로 저장해 주세요.</Text>
      <Button label="메모 내려받기" variant="secondary" onClick={exportNotes}/>
      <Button ref={resetTrigger} label="기록 초기화" variant="ghost" onClick={()=>setShowReset(true)}/>
      {showReset&&<VStack gap={2} className="reset-confirm">
        <Text as="p">이 안내에 남긴 체크와 메모를 모두 지울까요?</Text>
        <HStack gap={2} wrap="wrap">
          <Button label="돌아가기" onClick={()=>{setShowReset(false);resetTrigger.current?.focus();}}/>
          <Button label="기록 지우기" variant="destructive" onClick={()=>{resumeStage.current='setup';setState(U.initialState());setShowReset(false);resetTrigger.current?.focus();notify('이 안내의 기록을 초기화했어요.');}}/>
        </HStack>
      </VStack>}
    </VStack>
  </Collapsible>;

  return <Theme theme={neutralTheme} mode="light">
    <VStack className="course-page" gap={0}>
      <a className="skip-link" href="#setup" onClick={e=>{e.preventDefault();navigate('setup');}}>실습 본문으로 건너뛰기</a>
      <HStack as="header" className="site-header" gap={4} wrap="wrap" vAlign="center">
        <a href="#top" className="brand" aria-label="HRD AI 실습실 처음으로">HRD / AI 실습실</a>
        <Text type="supporting" color="secondary">강의 후 다시 따라하기</Text>
        <a className="repo-link" href={lectureHref}>150분 강의 화면</a>
        <a className="repo-link" href="https://github.com/01Chungee10/HRDLecture" target="_blank" rel="noopener noreferrer">교육자료 ↗</a>
      </HStack>
      {compact&&<nav className="mobile-toc" aria-label="고정 강의 목차">
        <ol ref={mobileNav}>{data.stages.map(s=><li key={s.id}><a href={'#'+s.id} aria-current={active===s.id?'location':undefined} onClick={e=>{e.preventDefault();navigate(s.id);}}>{s.label}</a></li>)}</ol>
      </nav>}
      <Layout height="auto" contentWidth={960} className="learning-layout"
        start={!compact&&<LayoutPanel width={208} padding={4} isScrollable={false} role="complementary" label="강의 목차" className="toc-rail">
          <VStack gap={6}>
            <Text type="label" color="secondary">실습 순서</Text>
            <Outline items={items} activeId={active} onActiveIdChange={navigate} hasScrollOnClick={false} label="강의 단계로 이동"/>
            <Text type="supporting" color="secondary">자율 실습 · 약 180분</Text>
            {records}
          </VStack>
        </LayoutPanel>}
        content={<LayoutContent role="main" isScrollable={false} padding={8} ref={content}>
          <VStack gap={8} className="document-column">
            <VStack as="header" gap={4} className="course-hero" id="top">
              <Text type="label" color="secondary">HRD 실무를 하나의 흐름으로</Text>
              <Heading level={1} type="display-1" textWrap="balance">자료에서<br/>결과보고서까지.</Heading>
              <Text as="p" type="large" color="secondary">자료를 첨부하고, 내 결과를 다음 단계로 이어가요.</Text>
              <HStack gap={4} wrap="wrap" vAlign="center">
                <Button href={lectureHref} label="150분 강의 화면 열기" variant="primary"/>
                <Button href={'#'+resumeStage.current} label={startLabel} variant="secondary" onClick={e=>{e.preventDefault();navigate(resumeStage.current);}}/>
                <Text color="secondary">자율 실습 · 약 180분</Text>
              </HStack>
            </VStack>
            <Collapsible trigger="시작 전에, 이것만 알아두세요" defaultIsOpen={false} className="orientation">
              <VStack gap={4}>
                <Text as="p">현장 강의는 150분 동안 시연을 함께 봅니다. 이 페이지는 강의 후 직접 따라 해보는 약 180분 분량의 실습 안내예요. 사례 속 리더 교육은 240명을 대상으로 한 가상 4차시·12시간 과정이에요.</Text>
                <ol className="file-flow"><li>제공 자료를 첨부해요</li><li>요청문을 보내요</li><li>내 결과를 저장해요</li><li>다음 대화에 다시 첨부해요</li></ol>
                <Text as="p">파일 이름만 붙여넣으면 내용이 전달되지 않아요. ChatGPT의 첨부 메뉴에서 실제 파일을 골라 주세요.</Text>
                <Text as="p" color="secondary">외부 환경자료는 2026년 12월 1일까지 확인한 실제 자료예요. 2027년 니즈·운영·평가는 수업을 위해 만든 가상 기록이에요.</Text>
                <Text as="p"><a href="19_이전실습페이지.html#setup">Git·VS Code 설치 안내</a></Text>
                <table className="schedule"><caption>직접 따라 할 때의 권장 시간</caption><tbody>{data.stages.map(s=><React.Fragment key={s.id}><tr><th scope="row">{s.label}</th><td>{s.minutes}분</td></tr>{s.breakAfterMinutes>0&&<tr><th scope="row">쉬는 시간</th><td>{s.breakAfterMinutes}분</td></tr>}</React.Fragment>)}</tbody></table>
              </VStack>
            </Collapsible>
            {storageBlocked&&<Text as="p" role="status" className="storage-warning">이 브라우저에서는 기록을 저장하지 못했어요. 페이지를 닫기 전에 ‘메모 내려받기’를 눌러 주세요.</Text>}
            {data.stages.map(stage=><Stage key={stage.id} stage={stage} state={state} update={update} copy={copy}/>)}
            <VStack as="footer" gap={3} className="site-footer">
              {compact&&records}
              <Text as="p" color="secondary">오늘 만든 파일을 한 폴더에 모아 두세요. 다음 업무에서도 이 흐름을 다시 꺼내 쓰실 수 있어요.</Text>
              <HStack gap={4} wrap="wrap"><Button label="내 메모 내려받기" onClick={exportNotes}/><a href="#setup" onClick={e=>{e.preventDefault();navigate('setup');}}>처음으로 ↑</a></HStack>
              <Text type="supporting" color="secondary">가상 자료로 연습해요. 체크는 내가 직접 남기는 확인 기록이에요.</Text>
              <a className="license-link" href="24_오픈소스_고지.txt">오픈소스 안내</a>
            </VStack>
          </VStack>
        </LayoutContent>}/>
      <Text as="p" className="toast" role="status" aria-live="polite" hidden={!toast}>{toast}</Text>
      <dialog ref={copyDialog} className="copy-dialog" aria-labelledby="copy-title" onClose={()=>setCopyValue('')}>
        <VStack gap={4}>
          <Heading level={2} id="copy-title">여기에서 복사해 주세요</Heading>
          <Text as="p">전체 선택 후 Ctrl+C 또는 ⌘C를 눌러 주세요.</Text>
          <label htmlFor="copy-text">복사할 내용</label>
          <textarea id="copy-text" ref={copyField} value={copyValue} readOnly rows={12}/>
          <HStack gap={2} wrap="wrap"><Button label="전체 선택" onClick={()=>{copyField.current?.focus();copyField.current?.select();}}/><Button label="닫기" variant="primary" onClick={()=>copyDialog.current?.close()}/></HStack>
        </VStack>
      </dialog>
    </VStack>
  </Theme>;
}

createRoot(document.getElementById('course-flow')).render(<App/>);
