from pathlib import Path

import pandas as pd
import streamlit as st

st.title("교육 반응평가 돌아보기")
data = pd.read_csv(Path(__file__).with_name("reaction.csv"))
session = st.selectbox("교육 차수", ["전체", *data["차수"].unique()])
view = data if session == "전체" else data[data["차수"] == session]
scores = view["유용성_5점"].dropna()
st.caption(f"후기 {len(view)}건 · 유효 평점 {len(scores)}건")
st.metric("평균 유용성 (5점 만점)", f"{scores.mean():.1f}" if len(scores) else "평점 없음")
st.dataframe(view[["응답ID", "차수", "후기"]], hide_index=True)
