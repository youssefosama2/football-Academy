import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";

import { useLocation } from "react-router-dom";
import { supabase } from "../utils/supabaseClient";
import { ACADEMY_ID } from "../config/academy";

const ReportContext = createContext();

export const ReportProvider = ({
  playerCode,
  evaluationId,
  children,
}) => {
  const location = useLocation();

  // البيانات التي تم جلبها بالفعل من HeroSection
  const navigationReport = location.state?.reportData;

  const [playerData, setPlayerData] = useState(null);
  const [currentEvaluation, setCurrentEvaluation] = useState(null);
  const [allEvaluations, setAllEvaluations] = useState([]);
  const [academyStats, setAcademyStats] = useState(null);
  const [playerSubscription, setPlayerSubscription] = useState(null);
  const [upcomingActivities, setUpcomingActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadReportData = useCallback(async () => {
    // التحقق من وجود كود اللاعب
    if (!playerCode) {
      setPlayerData(null);
      setCurrentEvaluation(null);
      setAllEvaluations([]);
      setAcademyStats(null);
      setPlayerSubscription(null);
      setUpcomingActivities([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);

      // منع عرض بيانات اللاعب السابق أثناء تحميل التقرير الجديد
      setPlayerData(null);
      setCurrentEvaluation(null);
      setAllEvaluations([]);
      setAcademyStats(null);
      setPlayerSubscription(null);
      setUpcomingActivities([]);

      let reportData = null;

      // استخدام البيانات الموجودة في navigation state
      // بشرط أن تكون تخص نفس كود اللاعب
      if (
        navigationReport?.player &&
        String(navigationReport.player.player_code).trim() ===
          String(playerCode).trim()
      ) {
        reportData = navigationReport;
      } else {
        // تحميل التقرير عند فتح الرابط مباشرة
        const { data, error } = await supabase.rpc(
          "get_public_player_report",
          {
            p_academy_id: ACADEMY_ID,
            p_player_code: String(playerCode).trim(),
          }
        );

        if (error) {
          throw error;
        }

        reportData = data;
      }

      // التحقق من وجود اللاعب
      if (!reportData?.player) {
        setPlayerData(null);
        setCurrentEvaluation(null);
        setAllEvaluations([]);
        setAcademyStats(null);
        setPlayerSubscription(null);
        setUpcomingActivities([]);
        return;
      }

      const player = reportData.player;

      // قراءة ملخص الاشتراك من نفس RPC الخاص بالتقرير العام
      const subscriptionSummary = reportData.subscription ?? null;

      // قراءة المواعيد القادمة من نفس RPC
      const activities = Array.isArray(reportData.upcomingActivities)
        ? reportData.upcomingActivities
        : [];

      // تجهيز التقييمات
      const playerEvaluations = Array.isArray(reportData.evaluations)
        ? reportData.evaluations
        : [];

      // حفظ بيانات اللاعب والتقرير
      setPlayerData(player);
      setAllEvaluations(playerEvaluations);
      setAcademyStats(reportData.academyStats || null);
      setPlayerSubscription(subscriptionSummary);
      setUpcomingActivities(activities);

      // اختيار التقييم الحالي
      if (playerEvaluations.length > 0) {
        const selected = evaluationId
          ? playerEvaluations.find(
              (evaluation) =>
                String(evaluation.id) === String(evaluationId)
            )
          : playerEvaluations[0];

        setCurrentEvaluation(selected || playerEvaluations[0]);
      } else {
        setCurrentEvaluation(null);
      }
    } catch (error) {
      console.error("ReportContext Error:", error);

      setPlayerData(null);
      setCurrentEvaluation(null);
      setAllEvaluations([]);
      setAcademyStats(null);
      setPlayerSubscription(null);
      setUpcomingActivities([]);
    } finally {
      setLoading(false);
    }
  }, [playerCode, evaluationId, navigationReport]);

  useEffect(() => {
    loadReportData();
  }, [loadReportData]);

  return (
    <ReportContext.Provider
      value={{
        playerData,
        currentEvaluation,
        allEvaluations,
        academyStats,
        playerSubscription,
        upcomingActivities,
        loading,
      }}
    >
      {children}
    </ReportContext.Provider>
  );
};

export const useReport = () => useContext(ReportContext);