import React, { useEffect, useState } from "react";
import { useReport } from "../../../Context/ReportContext";
import { ACADEMY_ID } from "../../../config/academy";
import { useTranslation } from "react-i18next";
import "./SmartNutritionGuide.css";

const SECTION_IDS = ["pre-training", "post-training", "match-day", "rest-days", "hydration", "sleep", "healthy-meals", "nutrition-insights"];
const MEAL_IDS = [
  ["breakfast", "🍳", ["boiledEggs", "baladiBread", "cheese", "vegetables"], "breakfast"],
  ["breakfast", "🥙", ["fava", "tahini", "baladiBread", "vegetables"], "breakfast", "traditional"],
  ["breakfast", "🥪", ["bread", "cheese", "cucumber", "fruit"], "breakfastSnack", "quick"],
  ["breakfast", "🥣", ["oats", "milk", "banana", "cinnamon"], "breakfast", "adjustable"],
  ["breakfast", "🥔", ["boiledPotatoes", "eggs", "cucumber", "bread"], "breakfast", "simple"],
  ["breakfast", "🥙", ["fava", "bread", "cucumber", "tomato"], "breakfast", "school"],
  ["breakfast", "🧀", ["cottageCheese", "bread", "tomato", "cucumber"], "breakfast", "fruitOptional"],
  ["breakfast", "🥞", ["eggs", "flourOats", "banana", "milk"], "breakfast", "fruitInstead"],
  ["lunch", "🍗", ["rice", "chicken", "cookedVegetables", "salad"], "lunch", "balanced"],
  ["lunch", "🍝", ["pasta", "mincedMeat", "tomatoSauce", "salad"], "lunch", "family"],
  ["lunch", "🐟", ["cookedFish", "rice", "vegetables"], "lunch", "fishAllergy"],
  ["lunch", "🍗", ["chicken", "potatoes", "vegetables", "salad"], "lunch", "oven"],
  ["lunch", "🍖", ["kofta", "rice", "cookedVegetables"], "lunch", "proteinVariety"],
  ["lunch", "🍲", ["molokhia", "rice", "chicken"], "lunch", "egyptian"],
  ["lunch", "🥣", ["lentils", "rice", "salad"], "lunch", "vegetarian"],
  ["lunch", "🥬", ["stuffedVegetables", "vegetables", "protein"], "lunch", "varied"],
  ["lunch", "🍝", ["pasta", "tuna", "vegetables", "lemon"], "lunch", "fishAllergy"],
  ["lunch", "🍚", ["rice", "cookedEggs", "cookedVegetables"], "lunch", "simple"],
  ["dinner", "🥪", ["cookedEggs", "bread", "vegetables"], "dinner", "quick"],
  ["dinner", "🥙", ["fava", "bread", "salad"], "dinner", "traditional"],
  ["dinner", "🥔", ["potatoes", "cheese", "vegetables"], "dinner", "variety"],
  ["dinner", "🥪", ["chicken", "bread", "lettuce"], "dinner", "safeStorage"],
  ["dinner", "🥣", ["yogurt", "fruit", "oats"], "lightDinner", "dairy"],
  ["dinner", "🧀", ["cheese", "bread", "vegetables"], "dinner", "simple"],
  ["snacks", "🍌", ["banana"], "snack", "portable"],
  ["snacks", "🍎", ["apple", "seasonalFruit"], "snack", "variety"],
  ["snacks", "🥪", ["bread", "cheese"], "snack", "practical"],
  ["snacks", "🥣", ["yogurt", "cutFruit"], "snack", "dairy"],
  ["snacks", "🌽", ["boiledCorn"], "snack", "simple"],
  ["snacks", "🥔", ["boiledPotatoes"], "snack", "slices"],
  ["snacks", "🥣", ["oats", "milk"], "snack", "fruitOptional"],
  ["snacks", "🍳", ["cookedEggs", "bread"], "snack", "safeStorage"],
  ["snacks", "🌴", ["dates", "fruit"], "snack", "light"],
  ["snacks", "🥜", ["unsaltedNuts"], "snack", "nutAllergy"],
  ["pre-training", "🍌", ["banana"], "beforeTraining", "familiar"],
  ["pre-training", "🥪", ["bread", "cheese"], "beforeTraining", "digestion"],
  ["pre-training", "🍞", ["toast", "jam"], "beforeActivity", "light"],
  ["pre-training", "🥣", ["yogurt", "fruit"], "beforeTraining", "stomach"],
  ["post-training", "🍗", ["rice", "chicken", "vegetables"], "afterTraining", "balanced"],
  ["post-training", "🥪", ["cookedEggs", "bread", "vegetables"], "afterTraining", "practical"],
  ["post-training", "🍝", ["pasta", "mincedMeat", "sauce"], "afterTraining", "mainMeal"],
  ["post-training", "🥣", ["yogurt", "banana", "oats"], "afterTraining", "snack"],
];

const initialForm = {
  activityLevel: "", trainingDays: "", sessionDuration: "",
  hasAllergies: "no", allergyDetails: "", dislikedFoods: "",
  dietaryPreferences: "", notes: "",
};

const SmartNutritionGuide = () => {
  const { playerData } = useReport();
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language?.startsWith("ar");
  const locale = isArabic ? "ar-EG" : "en-US";
  const playerId = playerData?.new_id;
  const storageKey = playerId && ACADEMY_ID ? `rovela_nutrition_${ACADEMY_ID}_${playerId}` : null;

  const [mealCategory, setMealCategory] = useState("all");
  const [mealSearch, setMealSearch] = useState("");
  const [activeSection, setActiveSection] = useState(null);
  const [profileState, setProfileState] = useState({ key: null, data: null });
  const [form, setForm] = useState(initialForm);
  const [showForm, setShowForm] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const tr = (key, options) => t(`SmartNutritionGuide.${key}`, options);
  const sections = SECTION_IDS.map((id, index) => ({
    id,
    icon: ["🏃", "💪", "⚽", "🌿", "💧", "🌙", "🥗", "📊"][index],
    title: tr(`sections.${id}.title`),
    description: tr(`sections.${id}.description`),
  }));

  const mealCategories = ["all", "breakfast", "lunch", "dinner", "snacks", "pre-training", "post-training"];
  const meals = MEAL_IDS.map(([category, icon, ingredients, timing], index) => ({
    id: index + 1,
    category,
    icon,
    title: tr(`meals.items.${index + 1}.title`),
    ingredients: ingredients.map((item) => tr(`meals.ingredients.${item}`)),
    timing: tr(`meals.timing.${timing}`),
    note: tr(`meals.notes.meal${index + 1}`),
  }));

  const filteredMeals = meals.filter((meal) => {
    const matchesCategory = mealCategory === "all" || meal.category === mealCategory;
    const searchText = `${meal.title} ${meal.ingredients.join(" ")} ${meal.note}`.toLowerCase();
    return matchesCategory && searchText.includes(mealSearch.trim().toLowerCase());
  });

  useEffect(() => {
    setMealCategory("all");
    setMealSearch("");
    setActiveSection(null);

    if (!storageKey) {
      setProfileState({ key: null, data: null });
      setForm(initialForm);
      setShowForm(false);
      return;
    }

    try {
      const savedData = localStorage.getItem(storageKey);
      const parsedData = savedData ? JSON.parse(savedData) : null;
      const oldProfile = parsedData?.profile || null;
      const profile = oldProfile
        ? Object.fromEntries(Object.keys(initialForm).map((key) => [key, oldProfile[key] ?? initialForm[key]]))
        : null;

      setProfileState({ key: storageKey, data: parsedData ? { ...parsedData, profile } : null });
      setForm({ ...initialForm, ...(profile || {}) });
      setShowForm(false);
      setSaveError("");
    } catch {
      setProfileState({ key: storageKey, data: null });
      setForm(initialForm);
      setShowForm(false);
      setSaveError(tr("errors.read"));
    }
  }, [storageKey]);

  const isProfileLoaded = profileState.key === storageKey;
  const savedProfile = isProfileLoaded ? profileState.data?.profile : null;
  const updatedAt = isProfileLoaded ? profileState.data?.updatedAt : null;
  const selectedSection = sections.find((section) => section.id === activeSection);
  const activeContent = activeSection ? tr(`content.${activeSection}`, { returnObjects: true }) : null;

  const isProfileComplete = (profile) => {
    if (!profile) return false;
    const validActivity = ["low", "medium", "high"].includes(profile.activityLevel);
    const days = Number(profile.trainingDays);
    const validDays = Number.isInteger(days) && days >= 1 && days <= 7;
    const validDuration = ["under_one_hour", "one_to_one_half", "over_one_half"].includes(profile.sessionDuration);
    const validAllergies = profile.hasAllergies === "no" || (profile.hasAllergies === "yes" && Boolean(profile.allergyDetails?.trim()));
    return validActivity && validDays && validDuration && validAllergies;
  };

  const completion = savedProfile ? [
    Boolean(savedProfile.activityLevel),
    Boolean(savedProfile.trainingDays),
    Boolean(savedProfile.sessionDuration),
    savedProfile.hasAllergies === "no" || Boolean(savedProfile.allergyDetails?.trim()),
  ].filter(Boolean).length : 0;

  const completionPercentage = Math.round((completion / 4) * 100);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({
      ...previous,
      [name]: value,
      ...(name === "hasAllergies" && value === "no" ? { allergyDetails: "" } : {}),
    }));
  };

  const handleSave = (event) => {
    event.preventDefault();
    setSaveError("");

    if (!storageKey || !playerId) return setSaveError(tr("errors.player"));
    const trainingDays = Number(form.trainingDays);

    if (!["low", "medium", "high"].includes(form.activityLevel)) return setSaveError(tr("errors.activity"));
    if (!Number.isInteger(trainingDays) || trainingDays < 1 || trainingDays > 7) return setSaveError(tr("errors.days"));
    if (!["under_one_hour", "one_to_one_half", "over_one_half"].includes(form.sessionDuration)) return setSaveError(tr("errors.duration"));
    if (form.hasAllergies === "yes" && !form.allergyDetails.trim()) return setSaveError(tr("errors.allergyDetails"));
    if (!["yes", "no"].includes(form.hasAllergies)) return setSaveError(tr("errors.allergyStatus"));

    const cleanProfile = Object.fromEntries(
      Object.keys(initialForm).map((key) => [key, key === "trainingDays" ? trainingDays : form[key] ?? initialForm[key]])
    );
    const profileData = { profile: cleanProfile, updatedAt: new Date().toISOString() };

    try {
      setIsSaving(true);
      localStorage.setItem(storageKey, JSON.stringify(profileData));
      setProfileState({ key: storageKey, data: profileData });
      setForm(cleanProfile);
      setShowForm(false);
      setSaveError("");
    } catch {
      setSaveError(tr("errors.save"));
    } finally {
      setIsSaving(false);
    }
  };

  const handleEdit = () => {
    setForm({ ...initialForm, ...(savedProfile || {}) });
    setShowForm(true);
    setSaveError("");
  };

  const handleCancel = () => {
    setForm({ ...initialForm, ...(savedProfile || {}) });
    setShowForm(false);
    setSaveError("");
  };

  const handleDelete = () => {
    if (!storageKey || !savedProfile) return;
    if (!window.confirm(tr("confirm.delete"))) return;

    try {
      localStorage.removeItem(storageKey);
      setProfileState({ key: storageKey, data: null });
      setForm(initialForm);
      setShowForm(false);
      setActiveSection(null);
      setSaveError("");
    } catch {
      setSaveError(tr("errors.delete"));
    }
  };

  const getPersonalInsights = () => {
    if (!savedProfile) {
      return [{ type: "info", title: tr("insights.start.title"), text: tr("insights.start.text") }];
    }

    const days = Number(savedProfile.trainingDays);
    const duration = savedProfile.sessionDuration;
    const activity = savedProfile.activityLevel;
    const insights = [
      {
        type: "info",
        title: tr("insights.activity.title"),
        text: tr(`insights.activity.${activity}`),
      },
      {
        type: "info",
        title: tr("insights.days.title"),
        text: tr(days >= 5 ? "insights.days.high" : days >= 3 ? "insights.days.medium" : "insights.days.low", { days }),
      },
      {
        type: "info",
        title: tr("insights.duration.title"),
        text: tr(`insights.duration.${duration}`),
      },
    ];

    if (savedProfile.hasAllergies === "yes") {
      insights.push({ type: "warning", title: tr("insights.allergy.title"), text: tr("insights.allergy.yes", { details: savedProfile.allergyDetails }) });
    } else {
      insights.push({ type: "success", title: tr("insights.allergy.title"), text: tr("insights.allergy.no") });
    }

    if (savedProfile.dislikedFoods?.trim()) insights.push({ type: "info", title: tr("insights.disliked.title"), text: tr("insights.disliked.text", { foods: savedProfile.dislikedFoods }) });
    if (savedProfile.dietaryPreferences?.trim()) insights.push({ type: "info", title: tr("insights.preferences.title"), text: savedProfile.dietaryPreferences });
    if (savedProfile.notes?.trim()) insights.push({ type: "info", title: tr("insights.notes.title"), text: savedProfile.notes });
    return insights;
  };

  const handleSectionClick = (sectionId) => {
    const willOpen = activeSection !== sectionId;
    setActiveSection((current) => current === sectionId ? null : sectionId);
    if (willOpen) {
      setTimeout(() => document.getElementById("nutrition-detail-panel")?.scrollIntoView({ behavior: "smooth", block: "nearest" }), 100);
    }
  };

  const renderMealLibrary = () => (
    <div className="nutrition-meal-library">
      <div className="nutrition-meal-heading">
        <div>
          <span className="nutrition-section-kicker">HEALTHY MEAL IDEAS</span>
          <h4>{tr("meals.heading")}</h4>
          <p>{tr("meals.description")}</p>
        </div>
        <span className="nutrition-topic-count">{tr("meals.count", { count: meals.length })}</span>
      </div>
      <div className="nutrition-meal-toolbar">
        <div className="nutrition-meal-search">
          <span>⌕</span>
          <input type="text" placeholder={tr("meals.searchPlaceholder")} value={mealSearch} onChange={(event) => setMealSearch(event.target.value)} aria-label={tr("meals.searchLabel")} />
          {mealSearch && <button type="button" onClick={() => setMealSearch("")} aria-label={tr("meals.clearSearch")}>×</button>}
        </div>
        <span className="nutrition-meal-count">{tr("meals.count", { count: filteredMeals.length })}</span>
      </div>
      <div className="nutrition-meal-filters">
        {mealCategories.map((category) => (
          <button key={category} type="button" className={mealCategory === category ? "active" : ""} onClick={() => setMealCategory(category)}>
            {tr(`meals.categories.${category}`)}
          </button>
        ))}
      </div>
      {filteredMeals.length > 0 ? (
        <div className="nutrition-meals-grid">
          {filteredMeals.map((meal) => (
            <article className="nutrition-meal-card" key={meal.id}>
              <div className="nutrition-meal-card-header">
                <span className="nutrition-meal-icon">{meal.icon}</span>
                <span className="nutrition-meal-category">{tr(`meals.categories.${meal.category}`)}</span>
              </div>
              <h5>{meal.title}</h5>
              <div className="nutrition-meal-ingredients">
                <strong>{tr("meals.ingredientsTitle")}</strong>
                <ul>{meal.ingredients.map((ingredient, index) => <li key={index}>{ingredient}</li>)}</ul>
              </div>
              {meal.timing && <div className="nutrition-meal-timing"><span>🕒</span><p>{meal.timing}</p></div>}
              {meal.note && <div className="nutrition-meal-note"><span>💡</span><p>{meal.note}</p></div>}
            </article>
          ))}
        </div>
      ) : (
        <div className="nutrition-meal-empty">
          <span>🔎</span>
          <h5>{tr("meals.emptyTitle")}</h5>
          <p>{tr("meals.emptyDescription")}</p>
          <button type="button" onClick={() => { setMealSearch(""); setMealCategory("all"); }}>{tr("meals.showAll")}</button>
        </div>
      )}
      <div className="nutrition-meal-library-footer"><span>ℹ️</span><p>{tr("meals.disclaimer")}</p></div>
    </div>
  );

  if (!storageKey || !isProfileLoaded) {
    return <div className="smart-nutrition" dir={isArabic ? "rtl" : "ltr"}><div className="nutrition-loading"><span className="nutrition-loader" />{tr("loading")}</div></div>;
  }

  return (
    <div className="smart-nutrition" dir={isArabic ? "rtl" : "ltr"}>
      <header className="nutrition-main-header">
        <div className="nutrition-header-content">
          <div className="nutrition-title-icon">🥗</div>
          <div>
            <span className="nutrition-eyebrow">ROVELA · SMART NUTRITION GUIDE</span>
            <h2>{tr("header.title")}</h2>
            <p>{tr("header.description")}</p>
          </div>
        </div>
        <div className="nutrition-header-badge"><span />{tr("header.badge")}</div>
      </header>

      <section className="nutrition-profile-banner">
        <div className="nutrition-profile-banner-content">
          <div className="nutrition-profile-icon">📋</div>
          <div>
            <span className="nutrition-section-kicker">PLAYER NUTRITION PROFILE</span>
            <h3>{tr("profile.title")}</h3>
            <p>{savedProfile ? tr("profile.savedDescription") : tr("profile.emptyDescription")}</p>
            {savedProfile && (
              <div className="nutrition-profile-completion">
                <div className="nutrition-completion-track"><span style={{ width: `${completionPercentage}%` }} /></div>
                <small>{isProfileComplete(savedProfile) ? tr("profile.complete") : tr("profile.completion")} · {completionPercentage}%</small>
              </div>
            )}
          </div>
        </div>
        <button type="button" className="nutrition-setup-button" onClick={() => showForm ? handleCancel() : handleEdit()}>
          {savedProfile ? tr("profile.edit") : tr("profile.setup")}<span>←</span>
        </button>
      </section>

      {showForm && (
        <section className="nutrition-form-card">
          <div className="nutrition-form-heading">
            <div>
              <span className="nutrition-section-kicker">PLAYER INFORMATION</span>
              <h3>{tr("form.title")}</h3>
              <p>{tr("form.description")}</p>
            </div>
            <button type="button" className="nutrition-close-button" onClick={handleCancel} aria-label={tr("form.close")}>×</button>
          </div>
          <form onSubmit={handleSave}>
            <div className="nutrition-form-notice"><span>ℹ️</span>{tr("form.notice")}</div>
            <div className="nutrition-form-grid">
              <div className="nutrition-field">
                <label htmlFor="nutrition-activity">{tr("form.activity")} *</label>
                <select id="nutrition-activity" name="activityLevel" value={form.activityLevel} onChange={handleChange} required>
                  <option value="">{tr("form.selectActivity")}</option>
                  {["low", "medium", "high"].map((value) => <option value={value} key={value}>{tr(`form.levels.${value}`)}</option>)}
                </select>
              </div>
              <div className="nutrition-field">
                <label htmlFor="nutrition-days">{tr("form.days")} *</label>
                <select id="nutrition-days" name="trainingDays" value={form.trainingDays} onChange={handleChange} required>
                  <option value="">{tr("form.selectDays")}</option>
                  {[1, 2, 3, 4, 5, 6, 7].map((day) => <option value={day} key={day}>{tr("form.dayOption", { count: day })}</option>)}
                </select>
              </div>
              <div className="nutrition-field nutrition-field-full">
                <label htmlFor="nutrition-duration">{tr("form.duration")} *</label>
                <select id="nutrition-duration" name="sessionDuration" value={form.sessionDuration} onChange={handleChange} required>
                  <option value="">{tr("form.selectDuration")}</option>
                  {["under_one_hour", "one_to_one_half", "over_one_half"].map((value) => <option value={value} key={value}>{tr(`form.durations.${value}`)}</option>)}
                </select>
              </div>
              <div className="nutrition-field nutrition-field-full">
                <label>{tr("form.allergyQuestion")} *</label>
                <div className="nutrition-radio-group">
                  <label><input type="radio" name="hasAllergies" value="no" checked={form.hasAllergies === "no"} onChange={handleChange} />{tr("form.noAllergy")}</label>
                  <label><input type="radio" name="hasAllergies" value="yes" checked={form.hasAllergies === "yes"} onChange={handleChange} />{tr("form.hasAllergy")}</label>
                </div>
              </div>
              {form.hasAllergies === "yes" && (
                <div className="nutrition-field nutrition-field-full">
                  <label htmlFor="nutrition-allergies">{tr("form.allergyDetails")} *</label>
                  <textarea id="nutrition-allergies" name="allergyDetails" value={form.allergyDetails} onChange={handleChange} placeholder={tr("form.allergyPlaceholder")} rows="3" required />
                </div>
              )}
              <div className="nutrition-field nutrition-field-full">
                <label htmlFor="nutrition-disliked">{tr("form.disliked")}</label>
                <textarea id="nutrition-disliked" name="dislikedFoods" value={form.dislikedFoods} onChange={handleChange} placeholder={tr("form.dislikedPlaceholder")} rows="2" />
              </div>
              <div className="nutrition-field nutrition-field-full">
                <label htmlFor="nutrition-preferences">{tr("form.preferences")}</label>
                <textarea id="nutrition-preferences" name="dietaryPreferences" value={form.dietaryPreferences} onChange={handleChange} placeholder={tr("form.preferencesPlaceholder")} rows="2" />
              </div>
              <div className="nutrition-field nutrition-field-full">
                <label htmlFor="nutrition-notes">{tr("form.notes")}</label>
                <textarea id="nutrition-notes" name="notes" value={form.notes} onChange={handleChange} placeholder={tr("form.notesPlaceholder")} rows="3" />
              </div>
            </div>
            {saveError && <div className="nutrition-form-error" role="alert">{saveError}</div>}
            <div className="nutrition-form-actions">
              <button type="button" className="nutrition-cancel-button" onClick={handleCancel} disabled={isSaving}>{tr("form.cancel")}</button>
              <button type="submit" className="nutrition-save-button" disabled={isSaving}>{isSaving ? tr("form.saving") : tr("form.save")}</button>
            </div>
          </form>
        </section>
      )}

      {!showForm && savedProfile && (
        <section className="nutrition-saved-card">
          <div className="nutrition-saved-heading">
            <div><span className="nutrition-saved-badge">✓ {tr("saved.badge")}</span><h3>{tr("saved.title")}</h3></div>
            <div className="nutrition-saved-actions">
              <button type="button" onClick={handleEdit} className="nutrition-edit-button">{tr("saved.edit")}</button>
              <button type="button" onClick={handleDelete} className="nutrition-delete-button">{tr("saved.delete")}</button>
            </div>
          </div>
          <div className="nutrition-summary-grid">
            <div><span>{tr("saved.activity")}</span><strong>{tr(`form.levels.${savedProfile.activityLevel}`, { defaultValue: tr("common.unspecified") })}</strong></div>
            <div><span>{tr("saved.days")}</span><strong>{tr("saved.daysValue", { count: savedProfile.trainingDays })}</strong></div>
            <div><span>{tr("saved.duration")}</span><strong>{tr(`form.durations.${savedProfile.sessionDuration}`, { defaultValue: tr("common.unspecified") })}</strong></div>
            <div><span>{tr("saved.allergy")}</span><strong>{savedProfile.hasAllergies === "yes" ? tr("saved.hasAllergy") : tr("saved.noAllergy")}</strong></div>
          </div>
          {savedProfile.hasAllergies === "yes" && savedProfile.allergyDetails && (
            <div className="nutrition-summary-note"><strong>{tr("saved.allergyDetails")}</strong><p>{savedProfile.allergyDetails}</p></div>
          )}
          <p className="nutrition-updated-at">{tr("saved.updated")}: {updatedAt ? new Date(updatedAt).toLocaleDateString(locale) : tr("common.unavailable")}</p>
        </section>
      )}

      {saveError && !showForm && <div className="nutrition-form-error" role="alert">{saveError}</div>}

      <section className="nutrition-library">
        <div className="nutrition-section-heading">
          <div>
            <span className="nutrition-section-kicker">EXPLORE NUTRITION</span>
            <h3>{tr("library.title")}</h3>
            <p>{tr("library.description")}</p>
          </div>
          <span className="nutrition-topic-count">{tr("library.count", { count: sections.length })}</span>
        </div>
        <div className="nutrition-sections-grid">
          {sections.map((section, index) => (
            <button type="button" className={`nutrition-section-card ${activeSection === section.id ? "nutrition-card-active" : ""}`} key={section.id} onClick={() => handleSectionClick(section.id)} aria-expanded={activeSection === section.id}>
              <div className="nutrition-card-top">
                <div className="nutrition-card-icon">{section.icon}</div>
                <span className="nutrition-card-number">{String(index + 1).padStart(2, "0")}</span>
              </div>
              <h4>{section.title}</h4>
              <p>{section.description}</p>
              <span className="nutrition-card-status">{activeSection === section.id ? tr("library.open") : tr("library.explore")}<span>{activeSection === section.id ? "⌄" : "←"}</span></span>
            </button>
          ))}
        </div>

        {activeSection && activeContent && (
          <section className="nutrition-detail-panel" id="nutrition-detail-panel">
            <header className="nutrition-detail-header">
              <div className="nutrition-detail-icon">{selectedSection?.icon}</div>
              <div className="nutrition-detail-title">
                <span>ROVELA NUTRITION GUIDE</span>
                <h3>{selectedSection?.title}</h3>
                <p>{activeContent.subtitle}</p>
              </div>
              <button type="button" onClick={() => setActiveSection(null)} aria-label={tr("common.close")} className="nutrition-detail-close">×</button>
            </header>
            <div className="nutrition-detail-content">
              {activeSection === "healthy-meals" ? renderMealLibrary() : activeSection === "nutrition-insights" ? (
                <div className="nutrition-insights-list">
                  <div className="nutrition-insights-heading"><h4>{tr("insights.heading")}</h4><span>PERSONAL INSIGHTS</span></div>
                  {getPersonalInsights().map((insight, index) => (
                    <article className={`nutrition-insight-item nutrition-insight-${insight.type}`} key={index}>
                      <span className="nutrition-insight-icon">{insight.type === "warning" ? "⚠️" : insight.type === "success" ? "✓" : "i"}</span>
                      <div><strong>{insight.title}</strong><p>{insight.text}</p></div>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="nutrition-advice-grid">
                  {activeContent.cards.map((card, index) => (
                    <article className="nutrition-advice-card" key={`${activeSection}-${index}`}>
                      <div className="nutrition-advice-icon">{card.icon}</div>
                      <div className="nutrition-advice-body">
                        <h4>{card.title}</h4>
                        {card.text && <p>{card.text}</p>}
                        {card.items && <ul>{card.items.map((item, itemIndex) => <li key={itemIndex}>{item}</li>)}</ul>}
                      </div>
                    </article>
                  ))}
                </div>
              )}
              {savedProfile?.hasAllergies === "yes" && (
                <div className="nutrition-allergy-warning">
                  <span>⚠️</span>
                  <div>
                    <strong>{tr("allergyWarning.title")}</strong>
                    <p>{savedProfile.allergyDetails}</p>
                    <p>{tr("allergyWarning.description")}</p>
                  </div>
                </div>
              )}
              {activeSection !== "healthy-meals" && (
                <div className="nutrition-personal-note">
                  <span>💡</span>
                  <div><strong>{tr("common.importantTip")}</strong><p>{activeContent.tip}</p></div>
                </div>
              )}
            </div>
          </section>
        )}
      </section>

      <aside className="nutrition-disclaimer">
        <div className="nutrition-disclaimer-icon">ℹ️</div>
        <div>
          <h4>{tr("disclaimer.title")}</h4>
          <p>{tr("disclaimer.text")}</p>
        </div>
      </aside>
    </div>
  );
};

export default SmartNutritionGuide;