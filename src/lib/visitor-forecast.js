import { RandomForestRegression } from "ml-random-forest";

const MIN_HISTORY_DAYS = 30;
const FORECAST_DAYS = 7;

function dayOfYear(date) {
  const start = Date.UTC(date.getUTCFullYear(), 0, 0);
  return Math.floor((date.getTime() - start) / 86400000);
}

function addDays(dateString, days) {
  const date = new Date(`${dateString}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

function createFeatures(dateString, history) {
  const date = new Date(`${dateString}T00:00:00.000Z`);
  const weekday = date.getUTCDay();
  const yearProgress = (dayOfYear(date) / 365) * Math.PI * 2;
  const weekProgress = (weekday / 7) * Math.PI * 2;
  const latestPriorDate = [...history.keys()]
    .filter((historyDate) => historyDate < dateString)
    .sort()
    .at(-1);
  const fallback = latestPriorDate ? history.get(latestPriorDate) : 0;
  const lagValue = (days) => history.get(addDays(dateString, -days)) ?? fallback;
  const recentWeek = [...history.entries()]
    .filter(([historyDate]) => historyDate >= addDays(dateString, -7) && historyDate < dateString)
    .map(([, value]) => value);

  return [
    Math.sin(weekProgress),
    Math.cos(weekProgress),
    Math.sin(yearProgress),
    Math.cos(yearProgress),
    fallback,
    lagValue(7),
    lagValue(14),
    recentWeek.length > 0
      ? recentWeek.reduce((sum, value) => sum + value, 0) / recentWeek.length
      : fallback,
  ];
}

export function predictVisitorsNextWeek(records) {
  const sortedRecords = [...records].sort((a, b) => a.date.localeCompare(b.date));
  if (sortedRecords.length < MIN_HISTORY_DAYS) {
    return {
      predictions: [],
      message: `Dibutuhkan minimal ${MIN_HISTORY_DAYS} hari data historis; saat ini tersedia ${sortedRecords.length} hari.`,
    };
  }

  function createTrainingData(sourceRecords) {
    const trainingSet = [];
    const trainingValues = [];

    for (let index = 14; index < sourceRecords.length; index += 1) {
      const history = new Map(
        sourceRecords.slice(0, index).map((record) => [record.date, record.visitor_count])
      );
      trainingSet.push(createFeatures(sourceRecords[index].date, history));
      trainingValues.push(sourceRecords[index].visitor_count);
    }

    return { trainingSet, trainingValues };
  }

  function createModel(trainingSet, trainingValues) {
    const model = new RandomForestRegression({
      seed: 42,
      maxFeatures: 4,
      nEstimators: 100,
      replacement: false,
      useSampleBagging: true,
      noOOB: false,
      selectionMethod: "mean",
    });
    model.train(trainingSet, trainingValues);
    return model;
  }

  const finalTraining = createTrainingData(sortedRecords);
  const model = createModel(finalTraining.trainingSet, finalTraining.trainingValues);

  const predictions = [];
  const forecastHistory = new Map(
    sortedRecords.map((record) => [record.date, record.visitor_count])
  );
  const latestDate = new Date(`${sortedRecords.at(-1).date}T00:00:00.000Z`);

  for (let offset = 1; offset <= FORECAST_DAYS; offset += 1) {
    const date = addDays(latestDate.toISOString().slice(0, 10), offset);
    const predictedValue = model.predict([
      createFeatures(date, forecastHistory),
    ])[0];
    const visitorCount = Math.max(0, Math.round(predictedValue));
    predictions.push({ date, visitor_count: visitorCount });
    forecastHistory.set(date, visitorCount);
  }

  const evaluationErrors = [];
  const evaluationStart = sortedRecords.length - FORECAST_DAYS;
  if (evaluationStart >= 21) {
    const evaluationTraining = createTrainingData(
      sortedRecords.slice(0, evaluationStart)
    );
    const evaluationModel = createModel(
      evaluationTraining.trainingSet,
      evaluationTraining.trainingValues
    );
    const evaluationHistory = new Map(
      sortedRecords
        .slice(0, evaluationStart)
        .map((record) => [record.date, record.visitor_count])
    );

    for (let index = evaluationStart; index < sortedRecords.length; index += 1) {
      const record = sortedRecords[index];
      const predictedValue = evaluationModel.predict([
        createFeatures(record.date, evaluationHistory),
      ])[0];
      const predictedCount = Math.max(0, Math.round(predictedValue));
      evaluationErrors.push(predictedCount - record.visitor_count);
      evaluationHistory.set(record.date, predictedCount);
    }
  }

  let evaluation = null;
  if (evaluationErrors.length > 0) {
    const absoluteErrors = evaluationErrors.map((error) => Math.abs(error));
    const mae = absoluteErrors.reduce((sum, error) => sum + error, 0)
      / absoluteErrors.length;
    const mse = evaluationErrors.reduce((sum, error) => sum + error * error, 0)
      / evaluationErrors.length;
    evaluation = {
      mae: Math.round(mae),
      rmse: Math.round(Math.sqrt(mse)),
      days: evaluationErrors.length,
    };
  }

  return {
    predictions,
    message: null,
    historyDays: sortedRecords.length,
    model: "Random Forest Regression",
    evaluation,
  };
}
