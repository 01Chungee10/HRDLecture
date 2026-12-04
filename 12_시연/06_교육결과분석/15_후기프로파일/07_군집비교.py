"""소규모 고유 후기의 코사인 평균연결 군집, 실루엣, 한 문장 제외 ARI."""
from collections import Counter
from itertools import combinations
from math import comb, sqrt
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


def adjusted_rand(original, replicate, ids):
    base = {i: g for g, group in enumerate(original) for i in group}
    trial = {i: g for g, group in enumerate(replicate) for i in group}

    def pairs(counter):
        return sum(comb(n, 2) for n in counter.values())

    both = pairs(Counter((base[i], trial[i]) for i in ids))
    left = pairs(Counter(base[i] for i in ids))
    right = pairs(Counter(trial[i] for i in ids))
    expected = left * right / comb(len(ids), 2)
    denominator = (left + right) / 2 - expected
    return (both - expected) / denominator if denominator else 1.0


def compare(vectors):
    d = cosine_distances(vectors)
    ids = list(range(len(vectors)))
    if len(ids) < 5:
        raise ValueError("후보 비교와 한 문장 제외 재적합에 고유 문장 5개 이상 필요")
    fits = average_linkage(ids, d, 2)
    candidates = []
    for k in range(2, min(5, len(ids) - 2) + 1):
        groups = fits[k]
        candidates.append(dict(k=k, min_unique=min(map(len, groups)),
                               silhouette=silhouette(groups, d)))
    # 최소 2개 문장을 공유하는 군집이 있는 분할 위주로 비교한다.
    eligible = [row for row in candidates if row["min_unique"] >= 2] or candidates
    choice = max(eligible, key=lambda row: (row["silhouette"], -row["k"]))
    k = choice["k"]
    groups = fits[k]
    aris = []
    for dropped in ids:
        remaining = [i for i in ids if i != dropped]
        trial = average_linkage(remaining, d, k)[k]
        aris.append(adjusted_rand(groups, trial, remaining))
    return d, groups, dict(k=k, silhouette=choice["silhouette"],
                           candidates=candidates, loo_ari_mean=mean(aris),
                           loo_ari_min=min(aris), loo_ari_max=max(aris),
                           loo_ari_by_omitted_text=aris,
                           method="코사인 거리·평균연결·결정론적 계층 군집",
                           selection="각 군집 고유 2문장 이상인 분할 중 실루엣 최대. 전부 단일문장 군집 포함 시 모든 후보 비교. 동률 시 작은 k.")
