import React, { useMemo } from "react";
import { useReport } from "../../../Context/ReportContext";
import { useTranslation } from "react-i18next";
import "./UpcomingSchedule.css";

const CAIRO_TIME_ZONE = "Africa/Cairo";

const getDateObject = (date) => {
  if (!date) return null;

  const [year, month, day] = String(date).split("-").map(Number);

  if (!year || !month || !day) return null;

  return new Date(year, month - 1, day, 12);
};

const getTimeValue = (activity) => {
  return activity.start_time || activity.time || null;
};

const formatTime = (time, isArabic) => {
  if (!time) return null;

  const [hourString, minuteString] = String(time).slice(0, 5).split(":");

  const hour = Number(hourString);
  const minute = Number(minuteString);

  if (
    !Number.isInteger(hour) ||
    !Number.isInteger(minute) ||
    hour < 0 ||
    hour > 23 ||
    minute < 0 ||
    minute > 59
  ) {
    return time;
  }

  const period = isArabic
    ? hour >= 12 ? "م" : "ص"
    : hour >= 12 ? "PM" : "AM";

  const displayHour = hour % 12 || 12;

  return `${String(displayHour).padStart(2, "0")}:${String(
    minute
  ).padStart(2, "0")} ${period}`;
};

const getDateKey = (date) => {
  if (!date) return "";

  return String(date).slice(0, 10);
};

function UpcomingSchedule() {
  const { upcomingActivities = [] } = useReport();
  const { t, i18n } = useTranslation();

  const isArabic = i18n.language?.startsWith("ar");

  const locale = isArabic ? "ar-EG" : "en-US";

  const dateFormatter = useMemo(
    () =>
      new Intl.DateTimeFormat(locale, {
        weekday: "long",
        day: "numeric",
        month: "long",
        timeZone: CAIRO_TIME_ZONE,
      }),
    [locale]
  );

  const shortDateFormatter = useMemo(
    () =>
      new Intl.DateTimeFormat(locale, {
        day: "numeric",
        month: "short",
        timeZone: CAIRO_TIME_ZONE,
      }),
    [locale]
  );

  const activities = useMemo(() => {
    if (!Array.isArray(upcomingActivities)) return [];

    return [...upcomingActivities].sort((a, b) => {
      const dateComparison = getDateKey(a.date).localeCompare(
        getDateKey(b.date)
      );

      if (dateComparison !== 0) return dateComparison;

      return String(getTimeValue(a) || "00:00").localeCompare(
        String(getTimeValue(b) || "00:00")
      );
    });
  }, [upcomingActivities]);

  const nextActivity = activities.find(
    (activity) => activity.status !== "cancelled"
  );

  const getActivityType = (type) => {
    if (type === "training") {
      return {
        label: t("ReportPage.upcomingSchedule.training"),
        icon: "⚽",
        className: "training",
      };
    }

    if (type === "match") {
      return {
        label: t("ReportPage.upcomingSchedule.match"),
        icon: "🏆",
        className: "match",
      };
    }

    return {
      label: type,
      icon: "📅",
      className: "default",
    };
  };

  const formatActivityDate = (date) => {
    const dateObject = getDateObject(date);

    if (!dateObject) return t("ReportPage.upcomingSchedule.unknownDate");

    return dateFormatter.format(dateObject);
  };

  const formatDayNumber = (date) => {
    const dateObject = getDateObject(date);

    if (!dateObject) return "--";

    return new Intl.DateTimeFormat(locale, {
      day: "numeric",
      timeZone: CAIRO_TIME_ZONE,
    }).format(dateObject);
  };

  const formatMonth = (date) => {
    const dateObject = getDateObject(date);

    if (!dateObject) return "";

    return new Intl.DateTimeFormat(locale, {
      month: "short",
      timeZone: CAIRO_TIME_ZONE,
    }).format(dateObject);
  };

  const formatActivityTime = (activity) => {
    const startTime = getTimeValue(activity);
    const endTime = activity.end_time;

    if (!startTime && !endTime) {
      return t("ReportPage.upcomingSchedule.timeNotSpecified");
    }

    if (startTime && endTime) {
      return `${formatTime(startTime)} - ${formatTime(endTime)}`;
    }

    return formatTime(startTime || endTime);
  };

  const renderActivityCard = (activity, featured = false) => {
    const type = getActivityType(activity.type);
    const isCancelled = activity.status === "cancelled";

    return (
      <article
        key={activity.id}
        className={`schedule-card ${featured ? "featured-card" : ""} ${
          isCancelled ? "cancelled-card" : ""
        }`}
      >
        <div className="schedule-card-main">

          <div className="schedule-date-box">
            <span className="schedule-date-day">
              {formatDayNumber(activity.date)}
            </span>

            <span className="schedule-date-month">
              {formatMonth(activity.date)}
            </span>
          </div>

          <div className="schedule-card-info">

            <div className="schedule-card-topline">
              <span className={`schedule-type-badge ${type.className}`}>
                <span>{type.icon}</span>
                {type.label}
              </span>

              {isCancelled && (
                <span className="schedule-cancelled-badge">
                  {t("ReportPage.upcomingSchedule.cancelled")}
                </span>
              )}
            </div>

            <h3 className="schedule-card-title">
              {activity.title}
            </h3>

            <div className="schedule-card-meta">

              <div className="schedule-meta-item">
                <span className="schedule-meta-icon">📅</span>
                <span>{formatActivityDate(activity.date)}</span>
              </div>

              <div className="schedule-meta-item">
                <span className="schedule-meta-icon">🕒</span>
                <span>{formatActivityTime(activity)}</span>
              </div>

              {activity.location && (
                <div className="schedule-meta-item">
                  <span className="schedule-meta-icon">📍</span>
                  <span>{activity.location}</span>
                </div>
              )}

            </div>

            {activity.description && (
              <p className="schedule-card-description">
                {activity.description}
              </p>
            )}

          </div>
        </div>
      </article>
    );
  };

  return (
    <div className="upcoming-schedule">

      {/* Header */}
      <div className="schedule-section-header">

        <div>
          <div className="schedule-section-eyebrow">
            <span className="schedule-header-icon">📅</span>
            {t("ReportPage.upcomingSchedule.eyebrow")}
          </div>

          <h2 className="schedule-section-title">
            {t("ReportPage.upcomingSchedule.title")}
          </h2>

          <p className="schedule-section-description">
            {t("ReportPage.upcomingSchedule.description")}
          </p>
        </div>

        <div className="schedule-count">
          <span className="schedule-count-number">
            {activities.length}
          </span>

          <span className="schedule-count-label">
            {t("ReportPage.upcomingSchedule.activitiesCount")}
          </span>
        </div>

      </div>

      {/* Empty State */}
      {activities.length === 0 ? (
        <div className="schedule-empty-state">

          <div className="schedule-empty-icon">
            📅
          </div>

          <h3>
            {t("ReportPage.upcomingSchedule.emptyTitle")}
          </h3>

          <p>
            {t("ReportPage.upcomingSchedule.emptyDescription")}
          </p>

        </div>
      ) : (
        <>
          {/* Next Activity */}
          {nextActivity && (
            <div className="schedule-next-section">

              <div className="schedule-subsection-title">
                <span className="schedule-live-dot" />
                {t("ReportPage.upcomingSchedule.nextActivity")}
              </div>

              <div className="schedule-featured-wrapper">
                {renderActivityCard(nextActivity, true)}
              </div>

            </div>
          )}

          {/* All Activities */}
          <div className="schedule-list-section">

            <div className="schedule-list-header">
              <h3>
                {t("ReportPage.upcomingSchedule.allActivities")}
              </h3>

              <span>
                {activities.length}{" "}
                {t("ReportPage.upcomingSchedule.activities")}
              </span>
            </div>

            <div className="schedule-list">
              {activities.map((activity) =>
                renderActivityCard(activity)
              )}
            </div>

          </div>
        </>
      )}

      {/* Footer */}
      <div className="schedule-footer">
        <span>ℹ️</span>

        <p>
          {t("ReportPage.upcomingSchedule.footerNote")}
        </p>
      </div>

    </div>
  );
}

export default UpcomingSchedule;