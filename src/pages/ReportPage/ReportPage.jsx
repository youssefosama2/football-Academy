import React, { useEffect, useState } from "react";
import "./ReportPage.css";

import { ReportProvider, useReport } from "../../Context/ReportContext";

import PlayerInfoCard from "../../components/PlayerReport/PlayerInfoCard/PlayerInfoCard";
import QuickStatsCards from "../../components/PlayerReport/QuickStatsCards/QuickStatsCards";
import RadarSkillsChart from "../../components/PlayerReport/RadarSkillsChart/RadarSkillsChart";
import PerformanceChart from "../../components/PlayerReport/PerformanceChart/PerformanceChart";
import ComparePlayersCard from "../../components/PlayerReport/ComparePlayersCard/ComparePlayersCard";
import CoachNotesCard from "../../components/PlayerReport/CoachNotesCard/CoachNotesCard";
import EvolutionPerformanceChart from "../../components/PlayerReport/EvolutionPerformanceChart/EvolutionPerformanceChart";
import SkillsOverview from "../../components/PlayerReport/SkillsOverview/SkillsOverview";
import EvaluationsTable from "../../components/PlayerReport/EvaluationsTable/EvaluationsTable";
import SmartNutritionGuide from "../../components/PlayerReport/SmartNutritionGuide/SmartNutritionGuide";
import UpcomingSchedule from "../../components/PlayerReport/UpcomingSchedule/UpcomingSchedule";

import { useInView } from "react-intersection-observer";
import { useParams } from "react-router-dom";
import ReportActions from "../../components/PlayerReport/ReportActions/ReportActions";
import { useTranslation } from "react-i18next";

const TABS = {
  SCHEDULE: "schedule",
  REPORT: "report",
  NUTRITION: "nutrition",
};

function ReportContent() {
  const { playerData, loading } = useReport();
  const { t } = useTranslation();

  const [activeTab, setActiveTab] = useState(TABS.REPORT);

  const {
    ref: radarRef,
    inView: radarInView,
  } = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });

  const {
    ref: performanceRef,
    inView: performanceInView,
  } = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });

  const {
    ref: evolutionRef,
    inView: evolutionInView,
  } = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });

  const {
    ref: compareRef,
    inView: compareInView,
  } = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  if (loading) {
    return (
      <div
        style={{
          height: "100vh",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <h3>{t("report.page.loadingReport")}</h3>
      </div>
    );
  }

  if (!playerData) {
    return (
      <div
        className="container text-center py-5"
        style={{ minHeight: "70vh" }}
      >
        <h1>⚽</h1>
        <h2 className="mb-3">
          {t("report.page.playerNotFound")}
        </h2>
        <p>
          {t("report.page.playerNotFoundDescription")}
        </p>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <main className="main-content">
        <div className="report-page container-fluid">

          <ReportActions />

          <PlayerInfoCard />

          {/* Parent Navigation Tabs */}
          <div className="parent-tabs-wrapper mb-4">
            <div
              className="nav nav-tabs parent-tabs"
              role="tablist"
              aria-label={t("report.page.tabs.label")}
            >
              <button
                type="button"
                className={`nav-link ${
                  activeTab === TABS.SCHEDULE ? "active" : ""
                }`}
                role="tab"
                aria-selected={activeTab === TABS.SCHEDULE}
                onClick={() => setActiveTab(TABS.SCHEDULE)}
              >
                <span className="parent-tab-icon">📅</span>
                <span>{t("report.page.tabs.schedule")}</span>
              </button>

              <button
                type="button"
                className={`nav-link ${
                  activeTab === TABS.REPORT ? "active" : ""
                }`}
                role="tab"
                aria-selected={activeTab === TABS.REPORT}
                onClick={() => setActiveTab(TABS.REPORT)}
              >
                <span className="parent-tab-icon">📊</span>
                <span>{t("report.page.tabs.report")}</span>
              </button>

              <button
                type="button"
                className={`nav-link ${
                  activeTab === TABS.NUTRITION ? "active" : ""
                }`}
                role="tab"
                aria-selected={activeTab === TABS.NUTRITION}
                onClick={() => setActiveTab(TABS.NUTRITION)}
              >
                <span className="parent-tab-icon">🥗</span>
                <span>{t("report.page.tabs.nutrition")}</span>
              </button>
            </div>
          </div>

          {/* Tab Content */}
          <div className="parent-tab-content">

            {/* Upcoming Schedule Tab */}
            {activeTab === TABS.SCHEDULE && (
              <section role="tabpanel">
                <UpcomingSchedule />
              </section>
            )}

            {/* Player Report Tab */}
            {activeTab === TABS.REPORT && (
              <section role="tabpanel">

                <QuickStatsCards />

                <div className="row g-3 mb-4 align-items-stretch">

                  <div className="col-lg-6" ref={radarRef}>
                    <RadarSkillsChart
                      radarInView={radarInView}
                    />
                  </div>

                  <div className="col-lg-6" ref={performanceRef}>
                    <PerformanceChart
                      performanceInView={performanceInView}
                    />
                  </div>

                </div>

                <div className="row g-3 mb-4">

                  <div className="col-lg-3" ref={compareRef}>
                    <ComparePlayersCard
                      compareInView={compareInView}
                    />
                  </div>

                  <div className="col-lg-6" ref={evolutionRef}>
                    <EvolutionPerformanceChart
                      evolutionInView={evolutionInView}
                    />
                  </div>

                  <div className="col-lg-3">
                    <CoachNotesCard />
                  </div>

                </div>

                <SkillsOverview />

                <EvaluationsTable />

              </section>
            )}

            {/* Smart Nutrition Tab */}
            {activeTab === TABS.NUTRITION && (
              <section role="tabpanel">
                <SmartNutritionGuide />
              </section>
            )}

          </div>

        </div>
      </main>
    </div>
  );
}

const ReportPage = () => {
  const { playerCode, evaluationId } = useParams();

  return (
    <ReportProvider
      playerCode={playerCode}
      evaluationId={evaluationId}
    >
      <ReportContent />
    </ReportProvider>
  );
};

export default ReportPage;