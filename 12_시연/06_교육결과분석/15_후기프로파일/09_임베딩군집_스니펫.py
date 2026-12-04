"""가상 후기 CSV와 문장 임베딩 JSON에서 군집을 직접 계산합니다."""
import csv
import json
from collections import defaultdict
from itertools import combinations
from math import sqrt
from pathlib import Path
from statistics import mean


def cosine_distances(vectors):
    rows = []
    for row in vectors:
        norm = sqrt(sum(x * x for x in row))
        if norm == 0:
            raise ValueError("0 벡터는 코사인 거리 계산 불가")
        rows.append([x / norm for x in row])
    return [[max(0.0, 1.0 - sum(a * b for a, b in zip(left, right)))
             for right in rows] for left in rows]


def average_linkage(ids, distances, min_k):
    """동거리 병합 시 고유 문장의 첫 등장 순서 사용."""
    groups = [(i,) for i in ids]
    partitions = {len(groups): list(groups)}
    while len(groups) > min_k:
        def between(pair):
            left, right = pair
            return (mean(distances[i][j] for i in left for j in right), left, right)
        left, right = min(combinations(groups, 2), key=between)
        groups = [group for group in groups if group != left and group != right]
        groups.append(tuple(sorted(left + right)))
        groups.sort()
        partitions[len(groups)] = list(groups)
    return partitions


def silhouette(groups, distances):
    scores = []
    for group in groups:
        for i in group:
            if len(group) == 1:
                scores.append(0.0)
                continue
            within = mean(distances[i][j] for j in group if j != i)
            nearest = min(mean(distances[i][j] for j in other)
                          for other in groups if other != group)
            largest = max(within, nearest)
            scores.append((nearest - within) / largest if largest else 0.0)
    return mean(scores)


def rank_partitions(fits, distances):
    candidates = []
    n = len(distances)
    for k in range(2, min(5, n - 2) + 1):
        groups = fits[k]
        candidates.append(dict(k=k, min_unique=min(map(len, groups)),
                               silhouette=silhouette(groups, distances)))
    eligible = [row for row in candidates if row["min_unique"] >= 2] or candidates
    best = max(eligible, key=lambda row: (row["silhouette"], -row["k"]))
    return candidates, best


def main():
    # 저장소에서 실행하거나 CSV와 JSON을 현재 작업 폴더에 둡니다.
    here = Path.cwd()
    evaluation = Path("12_시연/06_교육결과분석")
    survey_name = "02_가상반응설문.csv"
    prepared = evaluation / "02_준비자료" / survey_name
    root = next((p for p in (here, *here.parents) if (p / prepared).is_file()), None)
    survey = root / prepared if root else here / survey_name
    vectors_folder = root / evaluation / "15_후기프로파일" if root else here
    output = (root / "08_실습산출물/05_AX시연" if root else here) / "후기군집실습"
    vectors_file = output / "내_문장임베딩.json"
    if not vectors_file.exists():
        vectors_file = vectors_folder / "05_문장별모델값.json"
    model = json.loads(vectors_file.read_text(encoding="utf-8"))

    # 고유 문장마다 한 번만 군집을 계산하고, 응답 ID로 반복 건수를 복원합니다.
    responses = defaultdict(list)
    with survey.open(encoding="utf-8-sig", newline="") as file:
        for row in csv.DictReader(file):
            text = row["comment"].strip()
            if text:
                responses[text].append(row["response_id"])
    texts = list(responses)
    vectors = model["embeddings"]
    if texts != model["texts"] or len(vectors) != len(texts):
        raise ValueError("입력 CSV의 고유 문장과 JSON의 벡터 순서를 확인하세요.")
    if len(texts) < 5 or any(len(vector) != 384 for vector in vectors):
        raise ValueError("이 실습에는 고유 문장 5개 이상과 384차원 E5 벡터가 필요합니다.")

    distances = cosine_distances(vectors)
    partitions = average_linkage(range(len(texts)), distances, min_k=2)
    candidates, best = rank_partitions(partitions, distances)
    print(f"입력 {vectors_file.name} · 유효 후기 {sum(map(len, responses.values()))}건 · 고유 {len(texts)}문장")
    for row in candidates:
        print(f"  k={row['k']}  실루엣 {row['silhouette']:.3f}  최소 {row['min_unique']}문장")
    print(f"선정 k={best['k']} · 실루엣 {best['silhouette']:.3f}")

    output.mkdir(parents=True, exist_ok=True)
    destination = output / "문장별_군집.csv"
    with destination.open("w", encoding="utf-8-sig", newline="") as file:
        writer = csv.writer(file)
        writer.writerow(["군집", "원문", "응답수", "응답ID", "대표문장"])
        for number, group in enumerate(partitions[best["k"]], start=1):
            center = min(group, key=lambda i: sum(distances[i][j] for j in group if i != j))
            count = sum(len(responses[texts[i]]) for i in group)
            print(f"G{number} · {len(group)}문장 · {count}건 · {responses[texts[center]][0]} {texts[center]}")
            for i in group:
                ids = responses[texts[i]]
                writer.writerow([f"G{number}", texts[i], len(ids), "|".join(ids), int(i == center)])
    print(f"저장 {destination}")


if __name__ == "__main__":
    main()
