#!/usr/bin/env Rscript
# Reproducible teaching analysis. Base R only; no package installation or downloads.
# CLI: Rscript '05_평가/03_PSM_DID_분석.R' [repo_root] [output_dir]
# Inputs: 04_운영/01_전체리더_참석현황.csv and
#         05_평가/05_원자료/02_리더시점_패널.csv ONLY.
# A single course: actual attendees (any attendance hours > 0) versus nonattendees.
# Invitation and completion are separate administrative fields, not PS covariates.
# All seven PS covariates and business context were measured before this course.
# Never read the simulator's truth file or use outcomes to select/tune matches.
# Sources: https://doi.org/10.1093/biomet/70.1.41
# R documentation: https://stat.ethz.ch/R-manual/R-devel/library/stats/html/glm.html
#                  https://stat.ethz.ch/R-manual/R-devel/library/stats/html/TDist.html

HRD_COVARIATES <- c("pre_ai_score", "leader_tenure_years", "team_size",
                    "digital_readiness", "prior_ai_hours", "manager_support",
                    "workload_index")
HRD_WAVES <- c("PRE1", "PRE2", "PRE3", "POST1", "POST2")
HRD_OUTCOMES <- c("score_external_100", "score_stable_raters_100")
HRD_OUTPUT_FILES <- c(matched_pairs = "01_매칭쌍.csv",
  propensity_scores = "02_성향점수.csv", balance_diagnostics = "03_공변량균형.csv",
  analysis_panel = "04_매칭후패널.csv", did_results = "05_DID결과.csv",
  wave_summary = "06_시점별요약.csv", attrition_diagnostics = "07_결측탈락.csv",
  matching_summary = "08_매칭요약.csv")
HRD_PS_FORMULA <- paste("attended ~",
                        paste(sprintf("scale(%s)", HRD_COVARIATES), collapse = " + "),
                        "+ factor(business_context_code)")

fail <- function(...) stop(paste0(...), call. = FALSE)
require_columns <- function(x, wanted, label) {
  missing <- setdiff(wanted, names(x))
  if (length(missing)) fail(label, ": missing columns: ", paste(missing, collapse = ", "))
}
as_number <- function(x, label, allow_missing = FALSE) {
  original <- as.character(x)
  blank <- is.na(original) | trimws(original) == "" | original == "NA"
  value <- suppressWarnings(as.numeric(original))
  if (any(!blank & !is.finite(value))) fail(label, ": invalid/nonfinite numeric value")
  if (!allow_missing && any(blank)) fail(label, ": missing values are not allowed")
  value[blank] <- NA_real_
  value
}
read_input <- function(path) {
  if (!file.exists(path)) fail("Missing input: ", path)
  read.csv(path, stringsAsFactors = FALSE, check.names = FALSE,
           colClasses = "character", na.strings = c("", "NA"),
           strip.white = TRUE, fileEncoding = "UTF-8")
}
valid_synthetic <- function(x) {
  !is.na(x) & tolower(trimws(as.character(x))) %in% c("true", "1")
}

validate_inputs <- function(leaders, panel, strict_design = TRUE) {
  require_columns(leaders, c("leader_id", "unit_id", "business_context_code",
                            "attended", "invited_to_course", "attendance_hours",
                            "course_id", "scenario_id", "is_synthetic", HRD_COVARIATES),
                  "01_전체리더_참석현황.csv")
  require_columns(panel, c("leader_id", "wave_id", HRD_OUTCOMES,
                          "attended", "course_id", "is_synthetic", "scenario_id"),
                  "02_리더시점_패널.csv")
  if (anyDuplicated(names(leaders)) || anyDuplicated(names(panel))) fail("Duplicate column names")
  if (!nrow(leaders) || !nrow(panel)) fail("Inputs must contain records")
  for (field in c("leader_id", "unit_id", "business_context_code")) {
    leaders[[field]] <- as.character(leaders[[field]])
    if (anyNA(leaders[[field]]) || any(!nzchar(trimws(leaders[[field]]))))
      fail("Attendance-status input: empty ", field)
  }
  if (anyDuplicated(leaders$leader_id)) fail("Attendance-status input: duplicate leader_id")
  leaders$attended <- as_number(leaders$attended, "attended")
  if (any(!leaders$attended %in% c(0, 1)) ||
      length(unique(leaders$attended)) != 2L)
    fail("attended must contain both 0 and 1")
  leaders$attended <- as.integer(leaders$attended)
  leaders$invited_to_course <- as_number(leaders$invited_to_course, "invited_to_course")
  if (any(!leaders$invited_to_course %in% c(0, 1))) fail("invited_to_course must be 0 or 1")
  leaders$invited_to_course <- as.integer(leaders$invited_to_course)
  leaders$attendance_hours <- as_number(leaders$attendance_hours, "attendance_hours")
  if (any(leaders$attendance_hours < 0)) fail("attendance_hours must be nonnegative")
  if (any(leaders$attended != as.integer(leaders$attendance_hours > 0)))
    fail("attended must equal as.integer(attendance_hours > 0)")
  if (any(leaders$attended > leaders$invited_to_course))
    fail("Every actual attendee must be invited to this single course")
  if ("scheduled_hours" %in% names(leaders)) {
    leaders$scheduled_hours <- as_number(leaders$scheduled_hours, "scheduled_hours")
    if (any(leaders$scheduled_hours <= 0) ||
        any(leaders$attendance_hours > leaders$scheduled_hours))
      fail("Attendance hours must not exceed positive scheduled hours")
  }
  for (field in HRD_COVARIATES) {
    leaders[[field]] <- as_number(leaders[[field]], field)
    if (sd(leaders[[field]]) == 0) fail("Zero-variance PS covariate: ", field)
  }
  if (any(!valid_synthetic(leaders$is_synthetic)))
    fail("Attendance-status input must be entirely synthetic")
  if (any(!valid_synthetic(panel$is_synthetic))) fail("panel must be entirely synthetic")
  leaders$is_synthetic <- panel$is_synthetic <- TRUE
  for (field in c("scenario_id", "course_id")) {
    if (anyNA(leaders[[field]]) || any(!nzchar(trimws(leaders[[field]]))) ||
        length(unique(leaders[[field]])) != 1L ||
        anyNA(panel[[field]]) || any(!nzchar(trimws(panel[[field]]))) ||
        length(unique(panel[[field]])) != 1L)
      fail("Exactly one nonempty ", field, " is required in both inputs")
    if (unique(leaders[[field]]) != unique(panel[[field]]))
      fail("Attendance-status input and panel ", field, " differ")
  }
  scenario <- unique(panel$scenario_id)
  course <- unique(panel$course_id)
  if (anyNA(panel$leader_id) || any(!panel$leader_id %in% leaders$leader_id))
    fail("Panel has unknown/empty leader_id")
  panel$attended <- as_number(panel$attended, "panel attended")
  if (any(!panel$attended %in% c(0, 1))) fail("panel attended must be 0 or 1")
  panel$attended <- as.integer(panel$attended)
  leader_index <- match(panel$leader_id, leaders$leader_id)
  if (any(panel$attended != leaders$attended[leader_index]))
    fail("Panel attended differs from actual attendance status")
  for (field in c("unit_id", "business_context_code")) {
    if (field %in% names(panel) &&
        (anyNA(panel[[field]]) || any(panel[[field]] != leaders[[field]][leader_index])))
      fail("Panel ", field, " differs from attendance-status input")
  }
  if (anyNA(panel$wave_id) || any(!panel$wave_id %in% HRD_WAVES)) fail("Unknown panel wave_id")
  if (anyDuplicated(paste(panel$leader_id, panel$wave_id, sep = "\r")))
    fail("Duplicate leader-wave rows")
  for (field in HRD_OUTCOMES) {
    panel[[field]] <- as_number(panel[[field]], field, allow_missing = TRUE)
    if (any(panel[[field]] < 0 | panel[[field]] > 100, na.rm = TRUE))
      fail(field, ": observed scores must be within 0..100")
  }
  units <- split(seq_len(nrow(leaders)), leaders$unit_id)
  if (any(vapply(units, function(i) length(unique(leaders$business_context_code[i])) != 1L,
                 logical(1)))) fail("A unit spans multiple business contexts")
  if (strict_design) {
    if (nrow(leaders) != 240L || length(units) != 24L ||
        length(unique(leaders$business_context_code)) != 8L)
      fail("Fixed design requires 240 leaders, 24 units and 8 business contexts")
    if (any(table(leaders$business_context_code) != 30L)) fail("Each context must have 30 leaders")
    good_unit <- vapply(units, function(i) length(i) == 10L &&
                          length(unique(leaders$attended[i])) == 2L, logical(1))
    if (!all(good_unit)) fail("Each unit must have 10 leaders and both attendance groups")
    if (any(table(vapply(units, function(i) leaders$business_context_code[i[1L]],
                         character(1))) != 3L)) fail("Each context must have 3 units")
  }
  leaders <- leaders[order(leaders$leader_id, method = "radix"), , drop = FALSE]
  panel <- panel[order(panel$leader_id, match(panel$wave_id, HRD_WAVES), method = "radix"), , drop = FALSE]
  rownames(leaders) <- rownames(panel) <- NULL
  list(leaders = leaders, panel = panel, scenario_id = scenario, course_id = course)
}

# Fixed original-group pooled sample SD; used before and after matching.
# This is the within-group, degrees-of-freedom-weighted pooled SD, not sd(c(x1,x0)).
pooled_sd <- function(x1, x0) {
  n1 <- length(x1); n0 <- length(x0)
  if (n1 < 2L || n0 < 2L) return(NA_real_)
  sqrt(((n1 - 1) * var(x1) + (n0 - 1) * var(x0)) / (n1 + n0 - 2))
}

fit_propensity <- function(leaders) {
  model_data <- leaders
  model_data$business_context_code <- factor(model_data$business_context_code,
      levels = sort(unique(model_data$business_context_code), method = "radix"))
  warnings <- character()
  fit <- withCallingHandlers(
    glm(as.formula(HRD_PS_FORMULA), data = model_data, family = binomial(link = "logit"),
        control = glm.control(maxit = 100L)),
    warning = function(w) { warnings <<- c(warnings, conditionMessage(w)); invokeRestart("muffleWarning") })
  if (!isTRUE(fit$converged)) fail("PS model did not converge; no alternative model/tuning attempted")
  if (anyNA(coef(fit)) || any(!is.finite(coef(fit)))) fail("PS model is rank-deficient or nonfinite")
  logit <- as.numeric(predict(fit, type = "link"))
  if (any(!is.finite(logit))) fail("Nonfinite logit propensity")
  t <- leaders$attended == 1L
  width_sd <- pooled_sd(logit[t], logit[!t])
  if (!is.finite(width_sd)) fail("Cannot calculate pooled logit SD")
  # Global support, deliberately NOT unit-specific trimming in these small units.
  lower <- max(min(logit[t]), min(logit[!t]))
  upper <- min(max(logit[t]), max(logit[!t]))
  list(logit = logit, ps = plogis(logit), pooled_logit_sd = width_sd,
       caliper = 0.2 * width_sd, support_lower = lower, support_upper = upper,
       in_support = logit >= lower & logit <= upper,
       warnings = unique(warnings), converged = fit$converged)
}

empty_pairs <- function() data.frame(
  pair_id = character(), unit_id = character(), business_context_code = character(),
  attendee_leader_id = character(), nonattendee_leader_id = character(),
  attendee_propensity_score = numeric(), nonattendee_propensity_score = numeric(),
  attendee_logit_propensity = numeric(), nonattendee_logit_propensity = numeric(),
  absolute_logit_distance = numeric(), caliper_logit = numeric(), stringsAsFactors = FALSE)

match_propensity <- function(leaders, ps) {
  n <- nrow(leaders); t <- leaders$attended == 1L
  in_support <- ps$in_support
  available <- !t & in_support
  candidate_count <- integer(n)
  tolerance <- 1e-12 # floating-point comparison tolerance only, not a tuned caliper
  for (i in which(in_support)) {
    candidate_count[i] <- sum(in_support & t != t[i] &
        leaders$unit_id == leaders$unit_id[i] &
        abs(ps$logit - ps$logit[i]) <= ps$caliper + tolerance)
  }
  order_t <- which(t & in_support)
  order_t <- order_t[order(-ps$logit[order_t], leaders$leader_id[order_t], method = "radix")]
  rows <- list()
  for (i in order_t) {
    candidates <- which(available & leaders$unit_id == leaders$unit_id[i] &
                        abs(ps$logit - ps$logit[i]) <= ps$caliper + tolerance)
    if (!length(candidates)) next
    distance <- abs(ps$logit[candidates] - ps$logit[i])
    j <- candidates[order(distance, leaders$leader_id[candidates], method = "radix")[1L]]
    available[j] <- FALSE
    k <- length(rows) + 1L
    rows[[k]] <- data.frame(
      pair_id = sprintf("PAIR%03d", k), unit_id = leaders$unit_id[i],
      business_context_code = leaders$business_context_code[i],
      attendee_leader_id = leaders$leader_id[i], nonattendee_leader_id = leaders$leader_id[j],
      attendee_propensity_score = ps$ps[i], nonattendee_propensity_score = ps$ps[j],
      attendee_logit_propensity = ps$logit[i], nonattendee_logit_propensity = ps$logit[j],
      absolute_logit_distance = abs(ps$logit[i] - ps$logit[j]),
      caliper_logit = ps$caliper, stringsAsFactors = FALSE)
  }
  pairs <- if (length(rows)) do.call(rbind, rows) else empty_pairs()
  pair_lookup <- c(setNames(pairs$pair_id, pairs$attendee_leader_id),
                   setNames(pairs$pair_id, pairs$nonattendee_leader_id))
  pair_id <- unname(pair_lookup[leaders$leader_id])
  matched <- !is.na(pair_id)
  reason <- rep("eligible_unselected_nonattendee", n)
  reason[!in_support] <- "outside_global_common_support"
  reason[in_support & candidate_count == 0L] <- "no_counterpart_in_unit_caliper"
  reason[in_support & t & candidate_count > 0L] <- "counterpart_used_by_prior_greedy_match"
  reason[matched] <- "matched"
  scores <- data.frame(leader_id = leaders$leader_id, unit_id = leaders$unit_id,
    business_context_code = leaders$business_context_code, attended = leaders$attended,
    propensity_score = ps$ps, logit_propensity = ps$logit,
    global_support_lower_logit = ps$support_lower, global_support_upper_logit = ps$support_upper,
    within_global_support = in_support, caliper_logit = ps$caliper,
    original_feasible_counterparts = candidate_count, matched = matched,
    pair_id = pair_id, matching_status = reason, stringsAsFactors = FALSE)
  list(pairs = pairs, scores = scores)
}

make_balance <- function(leaders, pairs) {
  t <- leaders$attended == 1L
  it <- match(pairs$attendee_leader_id, leaders$leader_id)
  ic <- match(pairs$nonattendee_leader_id, leaders$leader_id)
  variables <- setNames(lapply(HRD_COVARIATES, function(v) leaders[[v]]), HRD_COVARIATES)
  kinds <- rep("continuous", length(variables))
  for (field in c("business_context_code", "unit_id")) {
    for (level in sort(unique(leaders[[field]]), method = "radix")) {
      key <- paste(field, level, sep = "=")
      variables[[key]] <- as.numeric(leaders[[field]] == level)
      kinds <- c(kinds, if (field == "unit_id") "exact_unit_dummy" else "business_dummy")
    }
  }
  safe_mean <- function(x) if (length(x)) mean(x) else NA_real_
  do.call(rbind, lapply(seq_along(variables), function(k) {
    x <- variables[[k]]; denom <- pooled_sd(x[t], x[!t])
    before <- mean(x[t]) - mean(x[!t]); after <- safe_mean(x[it]) - safe_mean(x[ic])
    std <- function(d) if (is.na(d)) NA_real_ else if (denom == 0) {
      if (d == 0) 0 else NA_real_
    } else d / denom
    smd_before <- std(before); smd_after <- std(after)
    data.frame(variable = names(variables)[k], variable_type = kinds[k],
      in_propensity_model = kinds[k] != "exact_unit_dummy", n_attendee_before = sum(t),
      n_nonattendee_before = sum(!t), n_attendee_after = length(it), n_nonattendee_after = length(ic),
      mean_attendee_before = mean(x[t]), mean_nonattendee_before = mean(x[!t]),
      mean_attendee_after = safe_mean(x[it]), mean_nonattendee_after = safe_mean(x[ic]),
      original_pooled_sd_fixed = denom, smd_before = smd_before, smd_after = smd_after,
      abs_smd_before = abs(smd_before), abs_smd_after = abs(smd_after),
      abs_smd_after_gt_0_10 = if (is.na(smd_after)) NA else abs(smd_after) > 0.10,
      denominator = "original within-group df-weighted pooled sample SD", stringsAsFactors = FALSE)
  }))
}

id_wave_key <- function(ids, waves) {
  # paste(character(0), scalar) is length 1 in R, so guard empty cohorts explicitly.
  if (!length(ids)) return(character())
  paste(ids, waves, sep = "\r")
}
panel_lookup <- function(panel, ids, wave, outcome) {
  key <- id_wave_key(panel$leader_id, panel$wave_id)
  ix <- match(id_wave_key(ids, wave), key)
  as.numeric(panel[[outcome]][ix])
}
comparison_plan <- function() data.frame(
  comparison_id = c("primary_post2", "secondary_post1", "placebo_pre1_pre2",
                    "placebo_pre2_pre3", "sensitivity_stable_post2",
                    "sensitivity_all_same_sample_post2"),
  role = c("primary", "secondary", "placebo", "placebo", "sensitivity", "sensitivity"),
  outcome = c(rep("score_external_100", 4L), "score_stable_raters_100", "score_external_100"),
  from_wave = c("PRE3", "PRE3", "PRE1", "PRE2", "PRE3", "PRE3"),
  to_wave = c("POST2", "POST1", "PRE2", "PRE3", "POST2", "POST2"), stringsAsFactors = FALSE)

pair_changes <- function(pairs, panel, outcome, from_wave, to_wave) {
  out <- pairs[, c("pair_id", "unit_id", "attendee_leader_id", "nonattendee_leader_id"), drop = FALSE]
  out$attendee_from <- panel_lookup(panel, pairs$attendee_leader_id, from_wave, outcome)
  out$attendee_to <- panel_lookup(panel, pairs$attendee_leader_id, to_wave, outcome)
  out$nonattendee_from <- panel_lookup(panel, pairs$nonattendee_leader_id, from_wave, outcome)
  out$nonattendee_to <- panel_lookup(panel, pairs$nonattendee_leader_id, to_wave, outcome)
  out$complete_pair <- complete.cases(out[, c("attendee_from", "attendee_to", "nonattendee_from", "nonattendee_to")])
  out$own_outcome_complete_pair <- out$complete_pair
  out$attendee_change <- out$attendee_to - out$attendee_from
  out$nonattendee_change <- out$nonattendee_to - out$nonattendee_from
  out$pair_did <- out$attendee_change - out$nonattendee_change
  out
}

# OLS on pair-specific DID values with an intercept only (K=1).
# CR1 = G/(G-1) * (N-1)/(N-K) * sum_g(sum_i e_i)^2/N^2.
# The second factor is 1 here. Unit, not individual rater or matched pair, is the cluster.
cluster_mean <- function(d, unit) {
  if (length(d) != length(unit) || anyNA(d) || anyNA(unit)) fail("Invalid complete-pair changes")
  n <- length(d); g <- length(unique(unit))
  result <- list(estimate = if (n) mean(d) else NA_real_, n_pairs = n, n_clusters = g,
    cluster_se_cr1 = NA_real_, cluster_df = if (g >= 2L) g - 1L else NA_integer_,
    ci_low = NA_real_, ci_high = NA_real_, p_value_two_sided = NA_real_,
    pair_independent_se = if (n >= 2L) sd(d) / sqrt(n) else NA_real_)
  if (g >= 2L) {
    unit_scores <- tapply(d - result$estimate, unit, sum)
    se <- sqrt((g / (g - 1)) * sum(unit_scores^2) / n^2)
    critical <- qt(0.975, df = g - 1L)
    result$cluster_se_cr1 <- se
    result$ci_low <- result$estimate - critical * se
    result$ci_high <- result$estimate + critical * se
    result$p_value_two_sided <- if (se == 0) {
      if (result$estimate == 0) 1 else 0
    } else 2 * pt(-abs(result$estimate / se), df = g - 1L)
  }
  result
}

make_did_results <- function(pairs, panel) {
  plan <- comparison_plan()
  detail <- setNames(vector("list", nrow(plan)), plan$comparison_id)
  rows <- vector("list", nrow(plan))
  for (i in seq_len(nrow(plan))) {
    p <- plan[i, ]
    detail[[p$comparison_id]] <- pair_changes(pairs, panel, p$outcome, p$from_wave, p$to_wave)
  }
  # Separate rater-composition sensitivity from changes in the leader/pair sample.
  # Both sensitivity rows use exactly the same pairs, complete for BOTH outcomes.
  common_sensitivity <- detail$primary_post2$own_outcome_complete_pair &
                        detail$sensitivity_stable_post2$own_outcome_complete_pair
  sensitivity_ids <- c("sensitivity_stable_post2", "sensitivity_all_same_sample_post2")
  for (id in sensitivity_ids) detail[[id]]$complete_pair <- common_sensitivity
  for (i in seq_len(nrow(plan))) {
    p <- plan[i, ]; d <- detail[[p$comparison_id]]
    cc <- d$complete_pair; fit <- cluster_mean(d$pair_did[cc], d$unit_id[cc])
    rows[[i]] <- data.frame(p, n_matched_pairs_fixed = nrow(pairs),
      n_own_outcome_complete_pairs = sum(d$own_outcome_complete_pair),
      n_excluded_for_common_outcome_sample = sum(d$own_outcome_complete_pair) - fit$n_pairs,
      n_complete_pairs = fit$n_pairs, n_excluded_pairs = nrow(pairs) - fit$n_pairs,
      n_leaders_analyzed = 2L * fit$n_pairs, n_unit_clusters = fit$n_clusters,
      mean_change_attendee = if (any(cc)) mean(d$attendee_change[cc]) else NA_real_,
      mean_change_nonattendee = if (any(cc)) mean(d$nonattendee_change[cc]) else NA_real_,
      did_points = fit$estimate, unit_cluster_se_cr1 = fit$cluster_se_cr1,
      t_df = fit$cluster_df, ci95_low = fit$ci_low, ci95_high = fit$ci_high,
      p_value_two_sided = fit$p_value_two_sided, pair_independent_se_secondary = fit$pair_independent_se,
      uncertainty_scope = "conditional on fitted PS, selected matches and endpoint-complete pairs",
      treatment_basis = "actual attendance: attendance_hours > 0; completion is separate",
      estimand = "attendance-based ATT-like contrast among matched endpoint-complete attendees",
      sample_definition = if (p$comparison_id %in% sensitivity_ids)
        "identical pairs with both external-all and stable-rater scores at PRE3 and POST2 for both leaders" else
        "pairs with this outcome observed at both endpoints for both leaders",
      inference_note = if (fit$n_clusters < 2L) "insufficient unit clusters for interval" else
        "unit CR1 with t(G-1); at most 24 units; PS/matching uncertainty excluded; no multiplicity correction",
      stringsAsFactors = FALSE)
  }
  list(results = do.call(rbind, rows), details = detail)
}

make_analysis_panel <- function(leaders, panel, pairs, scores, did) {
  ids <- c(pairs$attendee_leader_id, pairs$nonattendee_leader_id)
  ids <- sort(ids, method = "radix")
  grid <- expand.grid(wave_id = HRD_WAVES, leader_id = ids, stringsAsFactors = FALSE)
  ix <- match(id_wave_key(grid$leader_id, grid$wave_id),
              id_wave_key(panel$leader_id, panel$wave_id))
  li <- match(grid$leader_id, leaders$leader_id); si <- match(grid$leader_id, scores$leader_id)
  out <- data.frame(scenario_id = rep(unique(panel$scenario_id), nrow(grid)),
    is_synthetic = rep(TRUE, nrow(grid)), pair_id = scores$pair_id[si], leader_id = grid$leader_id,
    unit_id = leaders$unit_id[li], business_context_code = leaders$business_context_code[li],
    attended = leaders$attended[li], wave_id = grid$wave_id,
    wave_order = match(grid$wave_id, HRD_WAVES), input_row_present = !is.na(ix),
    score_external_100 = panel$score_external_100[ix],
    score_stable_raters_100 = panel$score_stable_raters_100[ix],
    propensity_score = scores$propensity_score[si], logit_propensity = scores$logit_propensity[si],
    stringsAsFactors = FALSE)
  for (comparison in c("primary_post2", "secondary_post1", "sensitivity_stable_post2",
                        "sensitivity_all_same_sample_post2")) {
    detail <- did$details[[comparison]]
    good <- detail$pair_id[detail$complete_pair]
    out[[paste0(comparison, "_complete_pair")]] <- out$pair_id %in% good
  }
  out[order(out$pair_id, -out$attended, out$wave_order, method = "radix"), , drop = FALSE]
}

make_wave_summary <- function(leaders, panel, pairs, did) {
  primary <- did$details$primary_post2
  primary <- primary[primary$complete_pair, , drop = FALSE]
  common <- did$details$sensitivity_stable_post2
  common <- common[common$complete_pair, , drop = FALSE]
  populations <- list(full_course_population = leaders$leader_id,
    matched_fixed_sample = c(pairs$attendee_leader_id, pairs$nonattendee_leader_id),
    primary_endpoint_complete_pairs = c(primary$attendee_leader_id, primary$nonattendee_leader_id),
    stable_all_common_endpoint_pairs = c(common$attendee_leader_id, common$nonattendee_leader_id))
  keys <- id_wave_key(panel$leader_id, panel$wave_id)
  rows <- list()
  for (population in names(populations)) for (outcome in HRD_OUTCOMES)
    for (wave in HRD_WAVES) for (arm in c(1L, 0L)) {
      ids <- leaders$leader_id[leaders$leader_id %in% populations[[population]] &
                              leaders$attended == arm]
      idx <- match(id_wave_key(ids, wave), keys)
      x <- panel[[outcome]][idx]; observed <- x[!is.na(x)]
      rows[[length(rows) + 1L]] <- data.frame(population = population, outcome = outcome,
        wave_id = wave, attended = arm, n_target_leaders = length(ids),
        n_rows_present = sum(!is.na(idx)), n_valid_scores = length(observed),
        n_missing_scores = sum(is.na(x)), mean_score = if (length(observed)) mean(observed) else NA_real_,
        sd_score = if (length(observed) >= 2L) sd(observed) else NA_real_,
        interpretation = "descriptive observed mean; sample size may vary by wave", stringsAsFactors = FALSE)
    }
  do.call(rbind, rows)
}

make_attrition <- function(leaders, panel, pairs, did) {
  plan <- comparison_plan(); rows <- list()
  keys <- id_wave_key(panel$leader_id, panel$wave_id)
  for (i in seq_len(nrow(plan))) for (population in c("full_course_population", "matched_fixed_sample"))
    for (arm in c(1L, 0L)) {
      p <- plan[i, ]
      ids <- if (population == "full_course_population") leaders$leader_id[leaders$attended == arm] else
        if (arm == 1L) pairs$attendee_leader_id else pairs$nonattendee_leader_id
      start <- panel_lookup(panel, ids, p$from_wave, p$outcome)
      end <- panel_lookup(panel, ids, p$to_wave, p$outcome)
      start_ok <- !is.na(start); end_ok <- !is.na(end)
      good <- did$details[[p$comparison_id]]$complete_pair
      own_pair_good <- did$details[[p$comparison_id]]$own_outcome_complete_pair
      n_pair <- if (population == "matched_fixed_sample") sum(good) else NA_integer_
      n_own_pair <- if (population == "matched_fixed_sample") sum(own_pair_good) else NA_integer_
      rows[[length(rows) + 1L]] <- data.frame(comparison_id = p$comparison_id,
        outcome = p$outcome, from_wave = p$from_wave, to_wave = p$to_wave,
        population = population, attended = arm, n_target = length(ids),
        n_start_observed = sum(start_ok), n_end_observed = sum(end_ok),
        n_both_own_endpoints_observed = sum(start_ok & end_ok),
        n_missing_start_only = sum(!start_ok & end_ok), n_missing_end_only = sum(start_ok & !end_ok),
        n_missing_both = sum(!start_ok & !end_ok),
        n_missing_input_row_start = sum(!id_wave_key(ids, p$from_wave) %in% keys),
        n_missing_input_row_end = sum(!id_wave_key(ids, p$to_wave) %in% keys),
        n_pairs_complete_for_own_outcome = n_own_pair,
        n_retained_in_complete_pairs = n_pair,
        n_lost_only_because_partner_incomplete = if (is.na(n_own_pair)) NA_integer_ else sum(start_ok & end_ok) - n_own_pair,
        n_lost_for_other_outcome_common_sample = n_own_pair - n_pair,
        note = "no imputation or rematching; endpoint-complete sample can be selected by attrition",
        stringsAsFactors = FALSE)
    }
  do.call(rbind, rows)
}

make_matching_summary <- function(leaders, ps, matched, did) {
  scores <- matched$scores; pairs <- matched$pairs
  unit_levels <- sort(unique(leaders$unit_id), method = "radix")
  rows <- lapply(c("ALL", unit_levels), function(unit) {
    keep <- if (unit == "ALL") rep(TRUE, nrow(leaders)) else leaders$unit_id == unit
    s <- scores[keep, , drop = FALSE]; t <- s$attended == 1L
    d <- did$details$primary_post2
    ds <- did$details$sensitivity_stable_post2
    if (unit != "ALL") d <- d[d$unit_id == unit, , drop = FALSE]
    if (unit != "ALL") ds <- ds[ds$unit_id == unit, , drop = FALSE]
    data.frame(scope = if (unit == "ALL") "global" else "unit", unit_id = unit,
      business_context_code = if (unit == "ALL") NA_character_ else unique(s$business_context_code),
      n_total = nrow(s), n_attendee = sum(t), n_nonattendee = sum(!t),
      n_attendee_in_global_support = sum(t & s$within_global_support),
      n_nonattendee_in_global_support = sum(!t & s$within_global_support),
      n_attendee_outside_global_support = sum(t & !s$within_global_support),
      n_nonattendee_outside_global_support = sum(!t & !s$within_global_support),
      n_matched_pairs = sum(t & s$matched), n_unmatched_attendee = sum(t & !s$matched),
      n_unmatched_nonattendee = sum(!t & !s$matched),
      n_attendee_no_feasible_counterpart = sum(t & s$within_global_support & s$original_feasible_counterparts == 0L),
      n_attendee_counterpart_already_used = sum(t & s$matching_status == "counterpart_used_by_prior_greedy_match"),
      matched_fraction_of_attendee = sum(t & s$matched) / sum(t),
      n_primary_complete_pairs = sum(d$complete_pair),
      n_primary_unit_clusters = length(unique(d$unit_id[d$complete_pair])),
      n_stable_all_common_complete_pairs = sum(ds$complete_pair),
      global_support_lower_logit = ps$support_lower, global_support_upper_logit = ps$support_upper,
      original_pooled_logit_sd = ps$pooled_logit_sd, caliper_multiplier = 0.2,
      caliper_logit = ps$caliper, ps_converged = ps$converged,
      ps_warning = if (length(ps$warnings)) paste(ps$warnings, collapse = " | ") else "none",
      propensity_formula = HRD_PS_FORMULA,
      pooled_sd_definition = "sqrt(((n1-1)*var1+(n0-1)*var0)/(n1+n0-2)) on original groups",
      support_definition = "global intersection of original attendee/nonattendee logit PS ranges; inclusive bounds",
      matching_algorithm = "exact unit; 1:1 greedy without replacement; descending attendee logit PS; ID ties",
      result_tuning = "none; no outcome/PS model/caliper/rematching search",
      stringsAsFactors = FALSE)
  })
  do.call(rbind, rows)
}

run_analysis <- function(leaders, panel, strict_design = TRUE) {
  data <- validate_inputs(leaders, panel, strict_design)
  leaders <- data$leaders; panel <- data$panel
  ps <- fit_propensity(leaders)
  matched <- match_propensity(leaders, ps)
  did <- make_did_results(matched$pairs, panel)
  result <- list(matched_pairs = matched$pairs, propensity_scores = matched$scores,
    balance_diagnostics = make_balance(leaders, matched$pairs),
    analysis_panel = make_analysis_panel(leaders, panel, matched$pairs, matched$scores, did),
    did_results = did$results, wave_summary = make_wave_summary(leaders, panel, matched$pairs, did),
    attrition_diagnostics = make_attrition(leaders, panel, matched$pairs, did),
    matching_summary = make_matching_summary(leaders, ps, matched, did))
  # All outputs identify the single course and scenario, without exposing simulator truth.
  for (name in names(result)) {
    if (!"course_id" %in% names(result[[name]]))
      result[[name]]$course_id <- rep(data$course_id, nrow(result[[name]]))
    if (!"scenario_id" %in% names(result[[name]]))
      result[[name]]$scenario_id <- rep(data$scenario_id, nrow(result[[name]]))
    if (!"is_synthetic" %in% names(result[[name]]))
      result[[name]]$is_synthetic <- rep(TRUE, nrow(result[[name]]))
    rownames(result[[name]]) <- NULL
  }
  result
}

write_deterministic_csv <- function(x, path) {
  # Fixed decimal serialization and no clock fields make byte-for-byte reruns possible.
  for (field in names(x)) if (is.double(x[[field]])) {
    value <- x[[field]]
    if (any(!is.finite(value) & !is.na(value))) fail("Nonfinite output column: ", field)
    value[!is.na(value) & abs(value) < 0.5e-10] <- 0
    x[[field]] <- ifelse(is.na(value), NA_character_,
                         formatC(value, format = "f", digits = 10L, decimal.mark = "."))
  }
  write.table(x, file = path, sep = ",", row.names = FALSE, col.names = TRUE,
              quote = TRUE, na = "", eol = "\n", fileEncoding = "UTF-8", qmethod = "double")
}

hrd_main <- function(args = commandArgs(trailingOnly = TRUE)) {
  if (length(args) > 2L) fail("Usage: Rscript '05_평가/03_PSM_DID_분석.R' [repo_root] [output_dir]")
  root <- if (length(args) >= 1L) normalizePath(args[1L], mustWork = TRUE) else normalizePath(getwd())
  output <- if (length(args) >= 2L) args[2L] else file.path(root, "05_평가", "06_분석결과")
  leaders_path <- file.path(root, "04_운영", "01_전체리더_참석현황.csv")
  panel_path <- file.path(root, "05_평가", "05_원자료", "02_리더시점_패널.csv")
  leaders <- read_input(leaders_path)
  panel <- read_input(panel_path)
  result <- run_analysis(leaders, panel, strict_design = TRUE)
  if (!dir.exists(output) && !dir.create(output, recursive = TRUE)) fail("Cannot create output directory")
  output <- normalizePath(output, mustWork = TRUE)
  input_paths <- normalizePath(c(leaders_path, panel_path), mustWork = TRUE)
  if (!identical(names(result), names(HRD_OUTPUT_FILES))) fail("Output file contract mismatch")
  output_paths <- file.path(output, unname(HRD_OUTPUT_FILES[names(result)]))
  if (any(output_paths %in% input_paths)) fail("Output must not overwrite inputs")
  for (i in seq_along(result)) write_deterministic_csv(result[[i]], output_paths[i])
  primary <- result$did_results[result$did_results$comparison_id == "primary_post2", , drop = FALSE]
  cat(sprintf("Analysis complete: %d fixed matched pairs; %d primary complete pairs; %d unit clusters.\n",
              nrow(result$matched_pairs), primary$n_complete_pairs, primary$n_unit_clusters))
  cat("Single synthetic course: actual attendees versus nonattendees. Completion is separate.\n")
  cat("Conditional intervals exclude PS/matching uncertainty; attendance selection is not randomized.\n")
  invisible(result)
}

if (sys.nframe() == 0L) hrd_main()
