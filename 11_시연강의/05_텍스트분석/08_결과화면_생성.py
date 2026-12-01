"""Build a self-contained results view from actual, saved model outputs only."""
from pathlib import Path
import csv
import hashlib
import html
import json
import re

ROOT=Path(__file__).resolve().parent
RESULT=ROOT/"07_실행결과"

def load_json(path):
    return json.loads(path.read_text(encoding="utf-8")) if path.exists() else None

def load_csv(path):
    if not path.exists():return []
    with path.open(encoding="utf-8-sig",newline="") as f:return list(csv.DictReader(f))

def e(x):return html.escape(str(x))

def save_plot(path,draw):
    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.pyplot as plt
    import matplotlib.font_manager as fm
    font=next((f.name for f in fm.fontManager.ttflist if "Noto Sans CJK" in f.name),"DejaVu Sans")
    plt.rcParams.update({"font.family":font,"font.size":12,"axes.unicode_minus":False,
                         "svg.fonttype":"path","svg.hashsalt":"hrd-text-demo-20261201"})
    fig,ax=plt.subplots(figsize=(9,4.8),layout="constrained")
    draw(ax)
    ax.spines[["top","right"]].set_visible(False)
    fig.savefig(path,format="svg",metadata={"Date":None})
    fig.savefig(path.with_suffix(".png"),dpi=160)
    plt.close(fig)
    svg=path.read_text(encoding="utf-8")
    # Standalone SVG is retained; embedded version starts at the SVG element.
    embedded=svg[svg.index("<svg"):]
    prefix="plot_"+hashlib.sha256(path.name.encode("utf-8")).hexdigest()[:10]+"_"
    ids={old:prefix+old for old in re.findall(r'\bid="([^"]+)"',embedded)}
    embedded=re.sub(r'\bid="([^"]+)"',lambda m:'id="'+ids[m.group(1)]+'"',embedded)
    embedded=re.sub(r'(href=["\'])#([^"\']+)(["\'])',
                    lambda m:m.group(1)+'#'+ids.get(m.group(2),m.group(2))+m.group(3),embedded)
    embedded=re.sub(r'url\(#([^)]+)\)',lambda m:'url(#'+ids.get(m.group(1),m.group(1))+')',embedded)
    return embedded

def main():
    corpus=load_json(ROOT/"09_생성기록.json")
    kote=load_json(RESULT/"01_KOTE"/"03_KOTE_실행요약.json")
    examples=load_json(RESULT/"03_KOTE_예문"/"01_KOTE_문서별결과.json") or []
    stm=load_json(RESULT/"02_STM"/"09_STM_실행요약.json")
    diagrams=RESULT/"04_차트";diagrams.mkdir(parents=True,exist_ok=True)
    sections=[]
    if kote and kote.get("status")=="executed":
        top=kote["top_emotions"][:8]
        def draw(ax):
            y=list(reversed(range(len(top))))
            ax.barh(y,[x["documents"] for x in top],color="#196f79",height=.65)
            ax.set_yticks(y,[x["label"] for x in top]);ax.set_xlim(0,kote["documents"]*1.08)
            ax.set_xlabel("해당 정서 점수가 0.4 이상인 문서 수 (중복 가능)")
            for y0,item in zip(y,top):ax.text(item["documents"]+5,y0,str(item["documents"]),va="center")
            ax.grid(axis="x",alpha=.15);ax.set_axisbelow(True)
        chart=save_plot(diagrams/"01_KOTE_상위정서.svg",draw)
        sections.append(f'''<section id="emotion"><p class="eyebrow">KOTE · 실제 추론 결과</p>
        <h2>같은 후기 안에 여러 감정이 있을 수 있어요.</h2>
        <p>가상 후기 {kote['documents']}개에 원저자 모델을 실행했습니다. 정서 점수 0.4는 시연용 기준입니다. 한 문서가 여러 막대에 포함되므로 합계는 문서 수와 다릅니다.</p>
        <div class="plot">{chart}</div><p class="note">이 수치를 만족도나 긍정률로 바꾸지 않습니다. 온라인 댓글 모형이 교육 후기에서 적절한지 원문을 함께 읽어 봅니다.</p></section>''')
    else:
        sections.append('<section id="emotion"><h2>KOTE 결과는 아직 실행하지 않았어요.</h2><p>05_KOTE_실행.py를 실행하면 실제 결과가 여기에 표시됩니다.</p></section>')
    if examples:
        options="".join(f'<option value="{i}">{e(x["document_id"])} · {e(x["text"][:27])}…</option>' for i,x in enumerate(examples))
        sections.append(f'''<section><p class="eyebrow">원문 대조 · 8개 가상 예문</p><h2>이 표현을 이렇게 읽어도 될까요?</h2>
        <label for="example">검토할 문장을 골라 보세요.</label><select id="example">{options}</select>
        <div id="example-result" aria-live="polite"></div><p class="note">여기에 나오는 점수는 실제 모델 출력입니다. ‘없음’과 다른 정서가 함께 높거나 원문의 의도와 어긋나 보이면, 그 문장을 다시 읽고 판단을 남깁니다.</p></section>''')
    if stm and stm.get("status")=="executed":
        contrast=stm["contrast_table"]
        def draw(ax):
            for r in contrast:
                y=5-r["topic"];mid=r["estimate"]*100;lo=r["ci_low"]*100;hi=r["ci_high"]*100
                ax.plot([lo,hi],[y,y],color="#196f79",linewidth=3)
                ax.scatter([mid],[y],color="#103d52",s=55,zorder=3)
            ax.axvline(0,color="#72848e",linestyle="--",linewidth=1)
            ax.set_yticks([4,3,2,1],[f"토픽 {k}" for k in range(1,5)])
            ax.set_xlabel("사전 AI 경험 있음 − 없음: 예상 토픽 비중 차이 (%p), 95% 구간")
            ax.grid(axis="x",alpha=.15);ax.set_axisbelow(True)
        chart=save_plot(diagrams/"02_STM_사전경험차이.svg",draw)
        topics=stm["topics"]
        representatives=load_csv(RESULT/"02_STM"/"04_토픽별대표원문.csv")
        cards=[]
        for t in topics:
            rep=next((r for r in representatives if int(r['topic'])==t['topic']),None)
            quote=f'<blockquote>{e(rep["text"])}</blockquote><p class="small">근거: {e(rep["document_id"])}</p>' if rep else ''
            cards.append(f'<article><h3>토픽 {t["topic"]} · 평균 비중 {t["mean_proportion"]*100:.1f}%</h3><p>{e(t["frex_words"])}</p>{quote}</article>')
        rows="".join(f'<tr><td>토픽 {r["topic"]}</td><td>{r["estimate"]*100:+.1f}%p</td><td>{r["ci_low"]*100:+.1f}~{r["ci_high"]*100:+.1f}%p</td></tr>' for r in contrast)
        sections.append(f'''<section id="topics"><p class="eyebrow">STM · 실제 적합 결과</p><h2>사전 경험에 따라 어떤 이야기를 더 많이 할까요?</h2>
        <p>직무·사전 경험·근속을 포함한 모형입니다. 가상 자료에 설계한 차이이며, 실제 조직의 인과효과를 뜻하지 않습니다.</p>
        <div class="plot">{chart}</div><table><thead><tr><th>토픽</th><th>차이</th><th>95% 구간</th></tr></thead><tbody>{rows}</tbody></table>
        <p class="note">사전 경험 1−0의 비교입니다. 다른 공변량은 패키지의 기본 중앙값 처리에 따릅니다. 구간은 토픽 비중의 측정 불확실성을 반영하지만 모형 선택·전처리의 모든 불확실성을 포함하지는 않습니다.</p>
        <div class="cards">{''.join(cards)}</div><p>상위 단어와 원문을 읽은 뒤, 토픽에 어떤 이름을 붙일지 정해 보세요.</p></section>''')
        contents=load_csv(RESULT/"02_STM"/"05_직무별표현_별도모형.csv")
        crows="".join(f'<tr><td>{"현장" if r["content_level"]=="frontline" else "사무"}</td><td>{r["topic"]}</td><td>{e(r["top_words"])}</td></tr>' for r in contents)
        drows="".join(f'<tr><td>{r["K"]}</td><td>{r["semantic_coherence_mean"]:.2f}</td><td>{r["exclusivity_mean"]:.2f}</td><td>{"수렴" if r["converged"] else "미수렴"}</td></tr>' for r in stm["K_diagnostics"])
        sections.append(f'''<section id="content"><p class="eyebrow">직무별 표현 · 별도 STM content 모형</p><h2>같은 주제도 다른 말로 설명할 수 있어요.</h2>
        <p>직무별로 토픽의 단어 분포를 다르게 추정했습니다. 아래 번호는 앞의 prevalence 전용 모형과 자동으로 대응하지 않습니다.</p>
        <div class="table-wrap"><table><thead><tr><th>직무</th><th>토픽</th><th>상위 단어</th></tr></thead><tbody>{crows}</tbody></table></div>
        <details><summary>토픽 수와 초기값을 바꾸면 어떨까요?</summary>
        <table><thead><tr><th>K</th><th>평균 coherence</th><th>평균 exclusivity</th><th>수렴</th></tr></thead><tbody>{drows}</tbody></table>
        <p>K=4는 미리 정한 시연 규격입니다. 지표와 대표 원문, 다른 초기값을 함께 확인합니다. 의미가 잘 맞는 토픽 수를 자동 확정하지 않습니다.</p>
        <p>보조 Random 초기값: {'수렴' if stm['stability']['alternative_converged'] else '미수렴'}. 평균 coherence {stm['stability']['alternative_mean_coherence']:.2f}. 토픽의 내용과 번호가 바뀔 수 있어 대표 원문을 다시 확인해야 합니다.</p></details></section>''')
    else:
        sections.append('<section id="topics"><h2>STM 결과는 아직 실행하지 않았어요.</h2><p id="content">Rscript 06_STM_실행.R로 실제 구조적 토픽 모형을 적합합니다. LDA나 가상의 수치를 STM 결과로 대신 표시하지 않습니다.</p></section>')
    script_data=json.dumps(examples,ensure_ascii=False).replace("</","<\\/")
    page='''<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
    <title>교육 후기를 감정과 주제로 읽어 볼까요? · HRD AI</title><style>
    *{box-sizing:border-box}body{margin:0;background:#f3f6f8;color:#17313f;font:18px/1.7 system-ui,-apple-system,sans-serif}main{width:min(1120px,100% - 40px);margin:auto}header{padding:72px 0 36px}h1{font-size:clamp(32px,5vw,54px);line-height:1.22;max-width:850px;letter-spacing:-.04em}h2{font-size:clamp(25px,3vw,34px);line-height:1.35}h3{font-size:21px}p{max-width:920px}.eyebrow{font-size:15px;font-weight:700;letter-spacing:.04em;color:#196f79}.badge{background:#e0edf0;border-radius:30px;padding:5px 13px;font-size:15px;display:inline-block}.nav{position:sticky;top:0;display:flex;gap:18px;flex-wrap:wrap;background:#f3f6f8ed;border-bottom:1px solid #d3dfe5;padding:14px 0;z-index:2}a{color:#155c75;text-underline-offset:4px}.nav a{text-decoration:none;font-size:16px}section{background:white;padding:36px;border:1px solid #dce5e9;border-radius:18px;margin:28px 0;scroll-margin-top:85px}.plot svg{display:block;width:100%;height:auto}.plot{margin:26px 0}.note,.small{font-size:15px;color:#4b6370}.note{padding:15px 18px;background:#eef4f6;border-radius:8px}select{width:100%;padding:13px 10px;border:1px solid #9db6c2;border-radius:8px;font-size:17px;background:white;color:inherit;margin:12px 0}blockquote{border-left:3px solid #73a7b2;margin:16px 0;padding:0 0 0 18px}article{padding:22px;background:#f6f8f9;border-radius:12px}.cards{display:grid;grid-template-columns:1fr 1fr;gap:18px;margin-top:24px}table{border-collapse:collapse;width:100%;font-size:16px}th,td{text-align:left;padding:12px;border-bottom:1px solid #dce5e9}th{background:#eef4f6}.table-wrap{overflow:auto}.scores{display:flex;gap:10px;flex-wrap:wrap}.scores span{padding:8px 12px;background:#e0edf0;border-radius:8px}.scores b{display:block;font-size:22px}summary{cursor:pointer;padding:18px 0;font-weight:650}footer{padding:30px 0 60px;color:#4b6370;font-size:15px}button:focus-visible,a:focus-visible,select:focus-visible,summary:focus-visible{outline:3px solid #1b7d9c;outline-offset:4px}@media(max-width:700px){main{width:calc(100% - 28px)}section{padding:22px}.cards{grid-template-columns:1fr}header{padding-top:36px}}@media print{.nav{position:static}section{break-inside:avoid}.cards{display:block}details{display:block}}
    </style></head><body><main><header><p class="eyebrow">HRD AI · 평가 확장 시연</p><h1>교육 후기를 감정과 주제로<br>읽어 볼까요?</h1><p>숫자로 본 만족도 옆에, 사람들이 무엇을 말했고 어떤 점에서 막혔는지 놓아 봅니다.</p><span class="badge">별도 가상 후기 600개 · 기존 리더 데이터와 구분</span></header><nav class="nav" aria-label="결과 목차"><a href="#emotion">정서 표현</a><a href="#topics">주제와 사전 경험</a><a href="#content">직무별 표현</a><a href="00_시연안내.md">실행 안내</a></nav>'''+"".join(sections)+'''
    <footer>모델 출력은 검토의 출발점입니다. 원문을 확인하고 교육 활동·운영 조건·현업 지원 중 무엇을 바꿀지 정합니다.<br><a href="12_출처.json">논문과 구현 출처</a> · <a href="13_결과검토_프롬프트.md">결과 검토 프롬프트</a></footer></main><script>
    const examples='''+script_data+''';
    const escapeHTML=(s)=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    function showExample(){const select=document.getElementById('example');if(!select)return;const r=examples[Number(select.value)];const node=document.getElementById('example-result');node.innerHTML='<blockquote>'+escapeHTML(r.text)+'</blockquote><div class="scores">'+r.top_three.map(x=>'<span>'+escapeHTML(x.label)+'<b>'+x.score.toFixed(3)+'</b></span>').join('')+'</div><p class="small">상위 3개 sigmoid 점수 · 전체 44개 정서 중 일부</p>';}
    document.getElementById('example')?.addEventListener('change',showExample);showExample();
    </script></body></html>'''
    (ROOT/"10_텍스트결과보기.html").write_text(page,encoding="utf-8")
    print(json.dumps({"html":"10_텍스트결과보기.html","kote_executed":bool(kote),"stm_executed":bool(stm),"examples":len(examples)},ensure_ascii=False))

if __name__=="__main__":main()
