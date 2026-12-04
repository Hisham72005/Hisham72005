# Reproducible Machine Learning Study: Wine Classification

A small, repeatable multiclass classification experiment. It compares a majority-class baseline with a scaled logistic-regression model and writes machine-readable evaluation artifacts.

## Dataset and provenance

The project uses scikit-learn's bundled Wine Recognition dataset, originally contributed to the UCI Machine Learning Repository. It contains 178 observations, 13 numeric features, and three target classes. The dataset is loaded from the installed scikit-learn package; the experiment does not download data at runtime.

## Method

- Stratified 75/25 train/test split with a fixed random seed
- Most-frequent DummyClassifier baseline
- StandardScaler + LogisticRegression pipeline
- Accuracy, balanced accuracy, macro precision/recall/F1, per-class report, and confusion matrix
- Predictions CSV, confusion-matrix CSV, and metrics JSON
- Fixed versions range, CLI entry point, tests for repeatability, and GitHub Actions CI

Preprocessing is fitted only on the training split because the scaler is part of the scikit-learn Pipeline.

## Run

Use Python 3.12 or newer.

    python -m venv .venv
    source .venv/bin/activate
    pip install -r requirements-dev.txt
    PYTHONPATH=src python -m ml_study --seed 42 --output outputs

The outputs directory contains metrics.json, predictions.csv, and confusion_matrix.csv.

## Test and lint

    PYTHONPATH=src pytest
    ruff check src tests

## Interpretation and limitations

This is a reproducibility and evaluation exercise, not a production model. The dataset is small and curated; a single holdout split is not a substitute for repeated cross-validation or external validation. Results should not be generalized to other wine populations, and no causal conclusions are supported. The majority baseline is included to make the learned model's performance interpretable rather than presenting a standalone accuracy number.
