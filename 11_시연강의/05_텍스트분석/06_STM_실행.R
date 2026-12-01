# Actual structural topic models with document-level covariates.
# No package installation occurs here. Set R_LIBS_USER for an isolated library.
args <- commandArgs(trailingOnly=TRUE)
script_arg <- grep("^--file=", commandArgs(FALSE), value=TRUE)
script_dir <- if(length(script_arg)) dirname(normalizePath(sub("^--file=", "", script_arg[1]))) else getwd()
input <- if(length(args)>=1) args[1] else file.path(script_dir,"02_가상교육후기.csv")
output <- if(length(args)>=2) args[2] else file.path(script_dir,"07_실행결과","02_STM")
for(p in c("stm","jsonlite")) if(!requireNamespace(p,quietly=TRUE)) stop(paste("필요 패키지가 없습니다:",p))
library(stm)
dir.create(output,recursive=TRUE,showWarnings=FALSE)
set.seed(20261201)
started <- Sys.time()
meta <- read.csv(input, fileEncoding="UTF-8-BOM", stringsAsFactors=FALSE)
stopifnot(nrow(meta)>50, !anyDuplicated(meta$document_id), all(meta$is_synthetic==1))
meta$role_pre <- factor(meta$role_pre,levels=c("office","frontline"))
meta$prior_ai_experience_pre <- as.integer(meta$prior_ai_experience_pre)
# Corpus tokens are direct observable string matches defined in 03_전처리사전.csv.
# The synthetic generator's latent theme choices never enter the model.
tokens <- strsplit(meta$tokens," ",fixed=TRUE)
vocab <- sort(unique(unlist(tokens)))
documents <- lapply(tokens,function(x) {
  z <- table(match(x,vocab)); rbind(as.integer(names(z)),as.integer(z))
})
prep <- prepDocuments(documents,vocab,meta,lower.thresh=4)
documents <- prep$documents; vocab <- prep$vocab; meta <- prep$meta
stopifnot(length(documents)==nrow(meta),all(vapply(documents,function(x)sum(x[2,])>0,logical(1))))

prevalence <- ~role_pre + prior_ai_experience_pre + tenure_years_pre
# K=4 was selected as a fixed teaching specification before observing fitted output.
# K=3 and K=5 are diagnostics, not a result-selected replacement.
fit <- stm(documents,vocab,K=4,prevalence=prevalence,data=meta,
           init.type="Spectral",seed=20261201,max.em.its=100,verbose=FALSE)
effect <- estimateEffect(1:4~role_pre+prior_ai_experience_pre+tenure_years_pre,
                         stmobj=fit,metadata=meta,uncertainty="Global",nsims=50)
contrast <- plot(effect,"prior_ai_experience_pre",method="difference",
                 cov.value1=1,cov.value2=0,topics=1:4,model=fit,
                 nsims=1000,omit.plot=TRUE)
ci <- do.call(rbind,contrast$cis)
contrast_table <- data.frame(topic=1:4,estimate=unlist(contrast$means),
                            ci_low=ci[,1],ci_high=ci[,2])
write.csv(contrast_table,file.path(output,"02_사전경험_토픽비중차이.csv"),row.names=FALSE,fileEncoding="UTF-8")
topic_labels <- labelTopics(fit,n=7)
topics <- data.frame(topic=1:4,mean_proportion=colMeans(fit$theta),
                    probability_words=apply(topic_labels$prob,1,paste,collapse=" · "),
                    frex_words=apply(topic_labels$frex,1,paste,collapse=" · "))
write.csv(topics,file.path(output,"01_토픽_상위단어.csv"),row.names=FALSE,fileEncoding="UTF-8")
write.csv(cbind(meta[,c("document_id","role_pre","prior_ai_experience_pre")],fit$theta),
          file.path(output,"03_문서별토픽비중.csv"),row.names=FALSE,fileEncoding="UTF-8")
thoughts <- findThoughts(fit,texts=meta$text,topics=1:4,n=3)
representatives <- do.call(rbind,lapply(1:4,function(k) {
  ids <- thoughts$index[[k]]
  data.frame(topic=k,document_id=meta$document_id[ids],text=meta$text[ids],theta=fit$theta[ids,k])
}))
write.csv(representatives,file.path(output,"04_토픽별대표원문.csv"),row.names=FALSE,fileEncoding="UTF-8")

# Content covariate is a separate fitted model. Its topic IDs are NOT aligned
# automatically to the prevalence-only model.
content_fit <- stm(documents,vocab,K=4,prevalence=prevalence,content=~role_pre,
                   data=meta,init.type="Spectral",seed=20261201,
                   max.em.its=100,verbose=FALSE)
content_beta <- content_fit$beta$logbeta
content_words <- do.call(rbind,lapply(seq_along(content_beta),function(level) {
  b <- exp(content_beta[[level]])
  data.frame(content_level=levels(meta$role_pre)[level],topic=1:4,
             top_words=vapply(1:4,function(k)paste(vocab[order(b[k,],decreasing=TRUE)[1:8]],collapse=" · "),character(1)))
}))
write.csv(content_words,file.path(output,"05_직무별표현_별도모형.csv"),row.names=FALSE,fileEncoding="UTF-8")

diagnostics <- lapply(c(3,4,5),function(k) {
  m <- if(k==4) fit else stm(documents,vocab,K=k,prevalence=prevalence,data=meta,
       init.type="Spectral",seed=20261201,max.em.its=100,verbose=FALSE)
  data.frame(K=k,semantic_coherence_mean=mean(semanticCoherence(m,documents=documents)),
             exclusivity_mean=mean(exclusivity(m)),
             em_iterations=length(m$convergence$bound),
             converged=isTRUE(m$convergence$converged))
})
diagnostic_table <- do.call(rbind,diagnostics)
write.csv(diagnostic_table,file.path(output,"06_K비교_진단.csv"),row.names=FALSE,fileEncoding="UTF-8")
# Random-initialization sensitivity: report magnitude, without claiming topic
# identities match automatically across seeds.
alt <- stm(documents,vocab,K=4,prevalence=prevalence,data=meta,
           init.type="Random",seed=20261202,max.em.its=300,verbose=FALSE)
stability <- list(reference_init="Spectral",alternative_init="Random",alternative_seed=20261202,
                  alternative_max_iterations=300,
                  reference_mean_coherence=mean(semanticCoherence(fit,documents)),
                  alternative_mean_coherence=mean(semanticCoherence(alt,documents)),
                  alternative_converged=isTRUE(alt$convergence$converged),
                  note="Topic IDs may permute. Inspect words and representative documents before matching topics.")

saveRDS(list(model=fit,effect=effect,content_model=content_fit,metadata=meta,vocab=vocab,
             documents=documents),file.path(output,"07_STM_모형.rds"))
capture.output(sessionInfo(),file=file.path(output,"08_R_실행환경.txt"))
summary <- list(status="executed",method="R stm structural topic model",documents=nrow(meta),
               vocabulary=length(vocab),K=4,seed=20261201,
               prevalence="~ role_pre + prior_ai_experience_pre + tenure_years_pre",
               content="~ role_pre (separate fitted model)",
               uncertainty="estimateEffect Global, nsims=50; contrast simulation nsims=1000, 95% intervals",
               contrast="prior AI experience 1 minus 0; other variables held at package default medians",
               causal_interpretation=FALSE,synthetic_data=TRUE,
               no_join_with_240_leader_data=TRUE,
               input_md5=unname(tools::md5sum(input)),
               elapsed_seconds=as.numeric(difftime(Sys.time(),started,units="secs")),
               stm_version=as.character(packageVersion("stm")),
               prevalence_converged=isTRUE(fit$convergence$converged),
               content_converged=isTRUE(content_fit$convergence$converged),
               topics=topics,contrast_table=contrast_table,K_diagnostics=diagnostic_table,
               stability=stability)
jsonlite::write_json(summary,file.path(output,"09_STM_실행요약.json"),auto_unbox=TRUE,pretty=TRUE)
cat(jsonlite::toJSON(summary,auto_unbox=TRUE,pretty=TRUE))
