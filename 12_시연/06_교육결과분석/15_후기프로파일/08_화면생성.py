"""AX 후기 분석값으로 강사 시연 화면 생성."""
from html import escape

CSS = """
*{box-sizing:border-box}body{margin:0;color:#252525;background:white;font:17px/1.75 'Noto Sans KR','Apple SD Gothic Neo',sans-serif;overflow-wrap:anywhere}
main{width:min(960px,calc(100% - 36px));margin:auto;padding-bottom:60px}
header{padding:40px 0 22px}h1,h2,h3{line-height:1.36;letter-spacing:-.035em;color:#202020}
h1{font-size:clamp(30px,5vw,48px);margin:10px 0}h2{font-size:clamp(24px,3vw,31px);margin:0 0 12px}
h3{font-size:21px;margin:0 0 8px}section{border-top:1px solid #ddd;padding:28px 0}
.kicker,.accent{color:#903800;font-weight:700}.kicker{font-size:14px}.meta,.note,dt{color:#525252;font-size:15px}
blockquote{border-left:4px solid #ef6b13;margin:18px 0;padding:12px 18px;background:#fff5ec;font-weight:600}
figure{margin:16px 0}figcaption{font-weight:700;margin-bottom:6px}.wrap{overflow-x:auto}
table{border-collapse:collapse;width:100%;font-size:15px}th,td{text-align:left;vertical-align:top;border-bottom:1px solid #ddd;padding:8px}
th{background:#f5f5f3}.profiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:16px}
article,details{border:1px solid #ddd;border-radius:12px;padding:17px}article blockquote{font-size:16px}article strong{font-weight:700}
dl{margin:10px 0}dd{margin:1px 0 12px}summary{cursor:pointer;font-weight:650}details{margin:14px 0}
button,a{font:inherit}button{padding:8px 14px;cursor:pointer;background:#fff;border:1px solid #a64300;border-radius:6px;color:#842f00;font-weight:650}
a{color:#873300;text-underline-offset:4px}pre{white-space:pre-wrap;overflow-wrap:anywhere;background:#f6f6f4;padding:16px;border-radius:8px;font:15px/1.7 'SFMono-Regular',Consolas,monospace}
.status{display:inline-block;margin-left:10px;font-size:14px}footer{font-size:14px;color:#555}p{margin:10px 0}
@media(max-width:520px){body{font-size:16px}header{padding-top:22px}th,td{padding:7px 4px}table{font-size:14px}}
"""

COPY_SCRIPT = """
document.addEventListener('click',async(event)=>{
  const button=event.target.closest('button[data-copy]');
  if(!button)return;
  const source=document.getElementById(button.dataset.copy);
  const status=button.nextElementSibling;
  let copied=false;
  try{await navigator.clipboard.writeText(source.textContent);copied=true;}catch{
    const range=document.createRange();range.selectNodeContents(source);
    const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);
    try{copied=document.execCommand('copy');}catch{}
    if(copied)selection.removeAllRanges();
  }
  status.textContent=copied?'복사 완료':'선택한 내용을 Ctrl+C 또는 ⌘C로 복사하세요.';
});
"""


def table(headers, rows):
    top = "".join(f'<th scope="col">{escape(str(h))}</th>' for h in headers)
    body = "".join("<tr>" + "".join(f"<td>{escape(str(x))}</td>" for x in row) + "</tr>" for row in rows)
    return f'<div class="wrap"><table><thead><tr>{top}</tr></thead><tbody>{body}</tbody></table></div>'


def copy_panel(key, label, content):
    return (f'<button type="button" data-copy="{key}">{label}</button>'
            f'<span role="status" class="status"></span><pre id="{key}">{escape(content)}</pre>')


def render(s, features, by_text, prompt, command, powershell):
    kote, cluster = s["kote"], s["clustering"]
    cards = []
    for p in s["profiles"]:
        members = table(["대표 응답 ID", "고유 원문", "응답 건수"],
                        [(m["example_id"], m["text"], m["n_responses"]) for m in p["members"]])
        cards.append(f"""<article><p class="kicker">{p['id']} · 고유 {p['n_unique']}문장 · {p['n_responses']}건</p>
<h3>{escape(p['name'])}</h3><blockquote>{escape(p['representative_text'])}</blockquote>
<p class="meta">중심에 가장 가까운 원문 · {escape(p['representative_id'])}</p><p>{escape(p['interpretation'])}</p>
<dl><dt>개선 후보</dt><dd>{escape(p['action'])}</dd><dt>담당 역할</dt><dd>{escape(p['owner'])}</dd>
<dt>30일 후 확인 지표안</dt><dd>{escape(p['indicator'])}</dd></dl><details><summary>이 군집의 모든 고유 문장</summary>{members}</details></article>""")
    sens = []
    for entry in [kote, *kote["sensitivity"]]:
        counts = {item["label"]: item["n_responses"] for item in entry["top_labels"]}
        sens.append((entry["threshold"], entry["n_unlabeled"], entry["n_multilabel"],
                     entry["n_none_with_others"], counts.get("안타까움/실망", 0)))
    sensitivity = table(["임계값", "무라벨", "복수 라벨", "‘없음’과 타 라벨 동시", "안타까움/실망"], sens)
    candidates = table(["군집 수", "최소 군집 크기(고유 문장)", "평균 실루엣"],
                       [(r["k"], r["min_unique"], f"{r['silhouette']:.3f}") for r in cluster["candidates"]])
    label_table = table(["시연 임계값 이상 라벨", "응답 건수", "고유 문장 수"],
                        [(q["label"], q["n_responses"], q["n_unique"]) for q in kote["top_labels"][:5]])
    mixed = ""
    example = next((i for i, t in enumerate(features["texts"]) if "AX_S004" in by_text[t]), None)
    if example is not None:
        selected = sorted(zip(features["labels"], features["emotions"][example]), key=lambda x: -x[1])
        votes = " · ".join(f"{lab} {score:.3f}" for lab, score in selected if score >= kote["threshold"])
        sentence = features["texts"][example]
        reading = ""
        if sentence == "연습은 유용했지만 화면 전환이 빨라 다시 확인할 시간이 부족했습니다.":
            reading = "<p><strong>원문 검토</strong>　연습의 유용성과 복습 시간 부족 동시 언급. 실습 유지, 화면 전환 전 재확인 시간 배정 검토.</p>"
        mixed = f'<blockquote>{escape(sentence)}</blockquote><p class="meta">AX_S004 · 임계값 이상 {escape(votes)}</p>{reading}'
    p = s['provenance']
    return f"""<!doctype html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>AX 후기의 정서와 현업 적용 조건</title><style>{CSS}</style></head><body><main>
<header><p class="kicker">교원그룹 AX 특강 · 가상 자료 시연</p><h1>후기에서 현업 적용 조건 읽기</h1>
<p>설문 {s['n_total']}건 중 유효 후기 {s['n_valid']}건, 무응답 {s['n_missing']}건. 반복 원문을 묶은 분석 단위 {s['n_unique']}문장.</p></header>
<section><h2>한 문장에 담긴 두 가지 평가</h2>{mixed}
<details><summary>KOTE 집계와 임계값별 변화</summary>
<p>44개 정서 출력별 독립 sigmoid 점수. 임계값 {kote['threshold']}에서 복수 라벨 {kote['n_multilabel']}건.
‘없음’은 모델의 독립 라벨로 타 라벨과 동시 선택 가능. 응답 건수는 같은 원문의 반복 횟수 포함.</p>
{label_table}<figure><figcaption>임계값 민감도 · 유효 후기 {s['n_valid']}건 기준</figcaption>{sensitivity}</figure>
<p class="note">한국어 온라인 댓글 학습 모델의 교육 후기 영역 정확도 미검증. 점수의 용도는 원문 재검토 후보 선별.</p></details></section>
<section><h2>비슷한 후기의 업무 조건</h2>
<p>E5 임베딩 384차원 · 코사인 거리 · 평균연결 군집. 고유 문장 기준 {cluster['k']}개 군집.
실루엣 {cluster['silhouette']:.3f}으로 군집 간 구분 약함. 원문 근거와 함께 검토할 잠정 프로파일.</p>
<div class="profiles">{''.join(cards)}</div>
<details><summary>군집 수 선정과 민감도</summary>{candidates}
<p>{escape(cluster['selection'])} 각 고유 문장을 한 번씩 제외하고 같은 군집 수로 재적합.
남은 문장 사이의 분할 일치도(조정 랜드지수, ARI) 평균 {cluster['loo_ari_mean']:.3f}, 범위 {cluster['loo_ari_min']:.3f}~{cluster['loo_ari_max']:.3f}.</p>
<p class="note">ARI 1은 두 분할의 완전 일치. 특정 문장 제외 시 구성 변화. 분석 대상은 후기 문장에 나타난 업무 조건.</p></details></section>
<section><h2>최종보고서로 넘길 개선안</h2>
<p>아래 분석요약·후기별 결과와 앞 단계 운영일지·과정 설계안 첨부. 제안한 조치의 담당과 30일 후 확인 지표 결정.</p>
<p><a href="02_분석요약.json" download>분석요약 JSON</a>　<a href="03_후기별결과.csv" download>후기별 근거 CSV</a></p>
{copy_panel('next-prompt','후속 요청문 복사',prompt)}
<details><summary>강사용 군집 재실행</summary><p>저장소 루트에서 실행. 보관한 실제 모델 출력으로 동일 군집·후기별 결과 재계산.</p>
{copy_panel('run-command','macOS 명령 복사',command)}
<p>Windows PowerShell · Python 환경 활성화 후 실행.</p>
{copy_panel('run-powershell','Windows PowerShell 명령 복사',powershell)}</details></section>
<footer><p>모델 출처　<a href="https://huggingface.co/{s['kote_model']}/tree/{p['kote_revision']}">KOTE 분류기</a> ·
<a href="https://huggingface.co/{s['embedding_model']}/tree/{p['embedding_revision']}">multilingual-e5-small</a></p></footer>
</main><script>{COPY_SCRIPT}</script></body></html>"""
