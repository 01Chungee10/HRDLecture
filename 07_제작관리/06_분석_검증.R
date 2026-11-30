#!/usr/bin/env Rscript
# Base-R verification, entirely in memory. No package installs or disk outputs.
# CLI: Rscript '07_제작관리/06_분석_검증.R' [repo_root]
# Always tests a seeded synthetic fixture; also tests the two real project CSV
# inputs if both exist. "Real project" here still means wholly synthetic data.
# Reads no simulator truth, analysis outputs, raw ratings, or other data files.

make_validation_fixture <- function() {
  set.seed(77123)
  n <- 240L
  leaders <- data.frame(
    leader_id = sprintf("L%03d", seq_len(n)),
    unit_id = rep(sprintf("U%02d", 1:24), each = 10),
    business_context_code = rep(sprintf("B%02d", 1:8), each = 30),
    pre_ai_score = runif(n, 20, 80), leader_tenure_years = runif(n, 1, 15),
    team_size = sample(4:20, n, replace = TRUE), digital_readiness = runif(n, 20, 80),
    prior_ai_hours = runif(n, 0, 25), manager_support = runif(n, 20, 80),
    workload_index = runif(n, 20, 80), invited_to_course = 0L,
    is_synthetic = TRUE, scenario_id = "in_memory_validation",
    course_id = "SYN_COURSE_IN_MEMORY_VALIDATION", stringsAsFactors = FALSE)
  selection <- scale(leaders$pre_ai_score)[, 1L] * 0.25 + rnorm(n)
  for (unit in unique(leaders$unit_id)) {
    i <- which(leaders$unit_id == unit)
    leaders$invited_to_course[i[order(-selection[i])[1:4]]] <- 1L
  }
  # Invitation is not the treatment: six invited leaders never attend.
  # This fixture deliberately has different attendance counts across units.
  no_shows <- vapply(unique(leaders$unit_id)[1:6], function(unit)
    which(leaders$unit_id == unit & leaders$invited_to_course == 1L)[1L], integer(1))
  leaders$attendance_hours <- ifelse(leaders$invited_to_course == 1L, 12, 0)
  leaders$attendance_hours[no_shows] <- 0
  leaders$attended <- as.integer(leaders$attendance_hours > 0)
  partial <- which(leaders$attended == 1L)[1:16]
  leaders$attendance_hours[partial] <- 6
  leaders$scheduled_hours <- 12
  leaders$completed <- as.integer(leaders$attendance_hours >= 9.6)
  leaders$completion_status <- ifelse(leaders$completed == 1L, "completed",
    ifelse(leaders$attended == 1L, "not_completed", "not_attended"))
  waves <- c("PRE1", "PRE2", "PRE3", "POST1", "POST2")
  panel <- expand.grid(wave_id = waves, leader_id = leaders$leader_id, stringsAsFactors = FALSE)
  li <- match(panel$leader_id, leaders$leader_id); wi <- match(panel$wave_id, waves)
  panel$score_external_100 <- 50 + 0.15 * (leaders$pre_ai_score[li] - 50) + wi * 0.5 +
    leaders$attended[li] * pmax(wi - 3, 0) + rnorm(nrow(panel), 0, 2)
  panel$score_stable_raters_100 <- panel$score_external_100 + rnorm(nrow(panel), 0, 0.3)
  panel$attended <- leaders$attended[li]
  panel$is_synthetic <- TRUE; panel$scenario_id <- "in_memory_validation"
  panel$course_id <- "SYN_COURSE_IN_MEMORY_VALIDATION"
  list(leaders = leaders, panel = panel)
}

csv_in_memory <- function(analyzer, table) {
  buffer <- character()
  connection <- textConnection("buffer", "w", local = TRUE)
  on.exit(close(connection))
  analyzer$write_deterministic_csv(table, connection)
  buffer
}

assert_error <- function(expression) {
  if (!inherits(try(force(expression), silent = TRUE), "try-error"))
    stop("Expected validation error was not raised", call. = FALSE)
}

verify_hand_calculation_and_edges <- function(a) {
  # Mean=4, residual unit sums=(-4,4), CR1 variance=2*(16+16)/4^2=4.
  fit <- a$cluster_mean(c(1, 3, 5, 7), c("U1", "U1", "U2", "U2"))
  stopifnot(fit$estimate == 4, abs(fit$cluster_se_cr1 - 2) < 1e-12,
            fit$cluster_df == 1L,
            abs(fit$ci_low - (4 - qt(0.975, 1) * 2)) < 1e-12)
  one_unit <- a$cluster_mean(c(1, 2), c("U1", "U1"))
  stopifnot(is.na(one_unit$cluster_se_cr1), is.na(one_unit$ci_low))
  zero <- a$cluster_mean(c(0, 0), c("U1", "U2"))
  stopifnot(zero$estimate == 0, zero$cluster_se_cr1 == 0, zero$p_value_two_sided == 1)
  no_pairs <- a$cluster_mean(numeric(), character())
  stopifnot(no_pairs$n_pairs == 0L, is.na(no_pairs$estimate))

  # Verify deterministic equal-PS/equal-distance ties without fitting another model.
  leaders <- data.frame(leader_id = c("T2", "T1", "C2", "C1"), unit_id = "U1",
    business_context_code = "B1", attended = c(1L, 1L, 0L, 0L), stringsAsFactors = FALSE)
  ps <- list(logit = c(0.2, 0.2, 0.15, 0.15), ps = plogis(c(0.2, 0.2, 0.15, 0.15)),
    caliper = 0.1, in_support = rep(TRUE, 4), support_lower = 0, support_upper = 1)
  matched <- a$match_propensity(leaders, ps)$pairs
  stopifnot(identical(matched$attendee_leader_id, c("T1", "T2")),
            identical(matched$nonattendee_leader_id, c("C1", "C2")))
  invisible(TRUE)
}

verify_dataset <- function(a, leaders, panel, label) {
  clean <- a$validate_inputs(leaders, panel)
  leaders <- clean$leaders; panel <- clean$panel
  result <- a$run_analysis(leaders, panel)
  pairs <- result$matched_pairs; m <- nrow(pairs)
  stopifnot(length(result) == 8L, nrow(result$did_results) == 6L,
            !anyDuplicated(pairs$attendee_leader_id), !anyDuplicated(pairs$nonattendee_leader_id),
            all(pairs$absolute_logit_distance <= pairs$caliper_logit + 1e-12))
  stopifnot(all(leaders$attendance_hours >= 0),
            identical(leaders$attended, as.integer(leaders$attendance_hours > 0)),
            all(leaders$attended <= leaders$invited_to_course),
            setequal(all.vars(as.formula(a$HRD_PS_FORMULA)),
                     c("attended", a$HRD_COVARIATES, "business_context_code")))
  ti <- match(pairs$attendee_leader_id, leaders$leader_id)
  ci <- match(pairs$nonattendee_leader_id, leaders$leader_id)
  stopifnot(all(leaders$unit_id[ti] == leaders$unit_id[ci]),
            all(leaders$attended[ti] == 1L), all(leaders$attended[ci] == 0L),
            all(result$propensity_scores$within_global_support[result$propensity_scores$matched]))
  reversed <- a$run_analysis(leaders[nrow(leaders):1, ], panel[nrow(panel):1, ])
  stopifnot(identical(result, reversed))
  for (name in names(result)) {
    stopifnot(all(result[[name]]$course_id == clean$course_id),
              all(result[[name]]$scenario_id == clean$scenario_id),
              all(result[[name]]$is_synthetic),
              !any(grepl("early|waitlist|assignment", names(result[[name]]))))
    stopifnot(identical(csv_in_memory(a, result[[name]]), csv_in_memory(a, reversed[[name]])))
  }

  # Neither outcomes nor administrative fields determine PS or matching.
  # Hours may vary within the attended/nonattended categories. Invitation may
  # vary among nonattendees. The actual attended indicator remains fixed.
  changed_leaders <- leaders
  changed_leaders$completed <- rep(c(0L, 1L), length.out = nrow(leaders))
  changed_leaders$completion_status <- ifelse(changed_leaders$completed == 1L,
    "completed", "not_completed")
  changed_leaders$attendance_hours <- ifelse(changed_leaders$attended == 1L, 0.5, 0)
  nonattendee <- changed_leaders$attended == 0L
  changed_leaders$invited_to_course[nonattendee] <-
    1L - changed_leaders$invited_to_course[nonattendee]
  changed_panel <- panel
  for (outcome in a$HRD_OUTCOMES) changed_panel[[outcome]] <- 100 - changed_panel[[outcome]]
  changed <- a$run_analysis(changed_leaders, changed_panel)
  stopifnot(identical(result$matched_pairs, changed$matched_pairs),
            identical(result$propensity_scores, changed$propensity_scores),
            identical(result$balance_diagnostics, changed$balance_diagnostics))

  balance <- result$balance_diagnostics
  b <- balance[balance$variable == "pre_ai_score", ]
  denom <- a$pooled_sd(leaders$pre_ai_score[leaders$attended == 1L],
                       leaders$pre_ai_score[leaders$attended == 0L])
  stopifnot(abs(b$original_pooled_sd_fixed - denom) < 1e-12)
  if (m) {
    expected <- (mean(leaders$pre_ai_score[ti]) - mean(leaders$pre_ai_score[ci])) / denom
    stopifnot(abs(b$smd_after - expected) < 1e-12,
              all(abs(balance$smd_after[balance$variable_type != "continuous"]) < 1e-12))
  }
  own <- a$make_did_results(pairs, panel)
  stable <- own$details$sensitivity_stable_post2
  all_same <- own$details$sensitivity_all_same_sample_post2
  stopifnot(identical(stable$complete_pair, all_same$complete_pair))
  common <- own$details$primary_post2$own_outcome_complete_pair & stable$own_outcome_complete_pair
  stopifnot(identical(stable$complete_pair, common))
  same_rows <- result$did_results$comparison_id %in%
    c("sensitivity_stable_post2", "sensitivity_all_same_sample_post2")
  stopifnot(length(unique(result$did_results$n_complete_pairs[same_rows])) == 1L,
            length(unique(result$did_results$n_unit_clusters[same_rows])) == 1L)

  complete_primary <- own$details$primary_post2
  complete_primary <- complete_primary[complete_primary$complete_pair, , drop = FALSE]
  if (nrow(complete_primary)) {
    id <- complete_primary$attendee_leader_id[1L]
    missing <- panel
    for (outcome in a$HRD_OUTCOMES)
      missing[[outcome]][missing$leader_id == id & missing$wave_id == "POST2"] <- NA_real_
    missing_result <- a$run_analysis(leaders, missing)
    stopifnot(identical(pairs, missing_result$matched_pairs),
      missing_result$did_results$n_complete_pairs[1L] == result$did_results$n_complete_pairs[1L] - 1L)
  }
  # Deliberately make one pair incomplete only for stable scores and another
  # incomplete only for all-rater scores. Both sensitivity rows must drop both.
  if (sum(common) >= 2L) {
    ids <- pairs$attendee_leader_id[which(common)[1:2]]
    altered <- panel
    altered$score_stable_raters_100[altered$leader_id == ids[1L] & altered$wave_id == "POST2"] <- NA_real_
    altered$score_external_100[altered$leader_id == ids[2L] & altered$wave_id == "POST2"] <- NA_real_
    altered_result <- a$run_analysis(leaders, altered)
    s <- altered_result$did_results[altered_result$did_results$comparison_id %in%
      c("sensitivity_stable_post2", "sensitivity_all_same_sample_post2"), ]
    stopifnot(all(s$n_complete_pairs == sum(common) - 2L),
              all(s$n_excluded_for_common_outcome_sample >= 1L),
              identical(pairs, altered_result$matched_pairs))
    ap <- altered_result$analysis_panel
    stopifnot(identical(ap$sensitivity_stable_post2_complete_pair,
                        ap$sensitivity_all_same_sample_post2_complete_pair))
    attr <- altered_result$attrition_diagnostics
    attr <- attr[attr$population == "matched_fixed_sample", ]
    accounted <- attr$n_missing_start_only + attr$n_missing_end_only + attr$n_missing_both +
      attr$n_lost_only_because_partner_incomplete + attr$n_lost_for_other_outcome_common_sample
    stopifnot(all(attr$n_target - attr$n_retained_in_complete_pairs == accounted))
  }

  ps <- a$fit_propensity(leaders); ps$in_support[] <- FALSE
  empty <- a$match_propensity(leaders, ps)
  empty_did <- a$make_did_results(empty$pairs, panel)
  empty_panel <- a$make_analysis_panel(leaders, panel, empty$pairs, empty$scores, empty_did)
  empty_wave <- a$make_wave_summary(leaders, panel, empty$pairs, empty_did)
  empty_attr <- a$make_attrition(leaders, panel, empty$pairs, empty_did)
  stopifnot(nrow(empty$pairs) == 0L, nrow(empty_panel) == 0L,
    all(empty_did$results$n_complete_pairs == 0L),
    all(empty_wave$n_missing_scores[empty_wave$n_target_leaders == 0L] == 0L),
    all(empty_attr$n_missing_input_row_start[empty_attr$n_target == 0L] == 0L))
  assert_error(a$validate_inputs(leaders, rbind(panel, panel[1L, ])))
  not_synthetic <- panel; not_synthetic$is_synthetic[1L] <- FALSE
  assert_error(a$validate_inputs(leaders, not_synthetic))
  negative_hours <- leaders; negative_hours$attendance_hours[1L] <- -1
  assert_error(a$validate_inputs(negative_hours, panel))
  missing_hours <- leaders; missing_hours$attendance_hours[1L] <- NA_real_
  assert_error(a$validate_inputs(missing_hours, panel))
  inconsistent_attendance <- leaders
  inconsistent_attendance$attended[1L] <- 1L - inconsistent_attendance$attended[1L]
  assert_error(a$validate_inputs(inconsistent_attendance, panel))
  inconsistent_panel <- panel; inconsistent_panel$attended[1L] <- 1L - inconsistent_panel$attended[1L]
  assert_error(a$validate_inputs(leaders, inconsistent_panel))
  inconsistent_invitation <- leaders
  inconsistent_invitation$invited_to_course[which(leaders$attended == 1L)[1L]] <- 0L
  assert_error(a$validate_inputs(inconsistent_invitation, panel))
  multiple_courses <- leaders; multiple_courses$course_id[1L] <- "OTHER_COURSE"
  assert_error(a$validate_inputs(multiple_courses, panel))
  wrong_course <- panel; wrong_course$course_id[] <- "OTHER_COURSE"
  assert_error(a$validate_inputs(leaders, wrong_course))
  wrong_scenario <- panel; wrong_scenario$scenario_id[] <- "OTHER_SCENARIO"
  assert_error(a$validate_inputs(leaders, wrong_scenario))
  missing_field <- leaders; missing_field$course_id <- NULL
  assert_error(a$validate_inputs(missing_field, panel))
  # No fixed 4:6 attendance ratio is required, but both groups must exist in
  # every 10-leader unit in this design.
  one_arm <- leaders; unit <- one_arm$unit_id[1L]
  one_arm$attended[one_arm$unit_id == unit] <- 0L
  one_arm$attendance_hours[one_arm$unit_id == unit] <- 0
  one_arm_panel <- panel
  one_arm_panel$attended <- one_arm$attended[match(panel$leader_id, one_arm$leader_id)]
  assert_error(a$validate_inputs(one_arm, one_arm_panel))
  cat(sprintf("PASS [%s]: %d fixed pairs; %d primary complete pairs; %d common sensitivity pairs; %d primary units.\n",
    label, m, result$did_results$n_complete_pairs[1L], sum(common),
    result$did_results$n_unit_clusters[1L]))
  invisible(result)
}

run_validation <- function(analyzer, actual_leaders = NULL, actual_panel = NULL) {
  verify_hand_calculation_and_edges(analyzer)
  fixture <- make_validation_fixture()
  verify_dataset(analyzer, fixture$leaders, fixture$panel, "seeded memory fixture")
  if (!is.null(actual_leaders) && !is.null(actual_panel)) {
    clean <- analyzer$validate_inputs(actual_leaders, actual_panel)
    l <- clean$leaders
    analyzer$require_columns(l, c("completed", "completion_status"), "project attendance status")
    completed <- analyzer$as_number(l$completed, "completed")
    # These are checks of the existing course records, never generation targets
    # or criteria for tuning the PS model, caliper or matched sample.
    stopifnot(clean$course_id == "SYN_COURSE_AI_LEADER_2026_01",
      clean$scenario_id == "FAKE_KYOWON_LEADER_AI_2026_V2",
      nrow(l) == 240L, sum(l$attended == 1L) == 90L, sum(l$attended == 0L) == 150L,
      sum(l$invited_to_course == 1L) == 96L,
      sum(l$invited_to_course == 1L & l$attended == 0L) == 6L,
      sum(l$invited_to_course == 0L) == 144L,
      all(completed %in% c(0, 1)),
      all(completed == as.integer(l$attendance_hours >= 9.6)),
      sum(completed == 1L) == 74L,
      sum(l$attended == 1L & completed == 0L) == 16L,
      all(l$completion_status == ifelse(completed == 1L, "completed",
        ifelse(l$attended == 1L, "not_completed", "not_attended"))))
    verify_dataset(analyzer, actual_leaders, actual_panel, "project synthetic CSV inputs")
  }
  cat("PASS: CR1 hand calculation; fixed global support/exact unit/caliper; no reuse; row-order and serialization determinism; outcomes/invitation/completion/dose independence conditional on attended; actual attendance consistency; single-course identity; fixed SMD; common sensitivity sample; attrition accounting; empty samples; validation errors. No disk outputs.\n")
  invisible(TRUE)
}

validation_main <- function(args = commandArgs(trailingOnly = TRUE)) {
  if (length(args) > 1L) stop("Usage: Rscript '07_제작관리/06_분석_검증.R' [repo_root]", call. = FALSE)
  root <- normalizePath(if (length(args)) args[1L] else getwd(), mustWork = TRUE)
  analyzer <- new.env(parent = globalenv())
  source(file.path(root, "05_평가", "03_PSM_DID_분석.R"), local = analyzer)
  inputs <- c(file.path(root, "04_운영", "01_전체리더_참석현황.csv"),
              file.path(root, "05_평가", "05_원자료", "02_리더시점_패널.csv"))
  exists <- file.exists(inputs)
  if (any(exists) && !all(exists)) stop("Only one of the two project CSV inputs exists", call. = FALSE)
  if (all(exists)) {
    run_validation(analyzer, analyzer$read_input(inputs[1L]), analyzer$read_input(inputs[2L]))
  } else {
    run_validation(analyzer)
    cat("Project CSV inputs absent: actual-file check skipped; fixture checks completed.\n")
  }
}

if (sys.nframe() == 0L) validation_main()
