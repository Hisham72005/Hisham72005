import json

import pandas as pd
import pytest

from ml_study.experiment import run_experiment


def test_experiment_writes_reproducible_artifacts(tmp_path):
    first = tmp_path / "first"
    second = tmp_path / "second"
    metrics = run_experiment(first, seed=17)
    run_experiment(second, seed=17)

    assert metrics["train_rows"] + metrics["test_rows"] == 178
    assert metrics["dataset"]["features"] == 13
    assert set(metrics["models"]) == {
        "most_frequent_baseline",
        "scaled_logistic_regression",
    }
    for name in ("metrics.json", "predictions.csv", "confusion_matrix.csv"):
        assert (first / name).is_file()
        assert (first / name).read_bytes() == (second / name).read_bytes()

    saved = json.loads((first / "metrics.json").read_text(encoding="utf-8"))
    assert 0 <= saved["models"]["scaled_logistic_regression"]["accuracy"] <= 1
    predictions = pd.read_csv(first / "predictions.csv")
    assert len(predictions) == metrics["test_rows"]
    assert {"actual_class", "predicted_class", "baseline_prediction"} <= set(predictions.columns)


def test_negative_seed_is_rejected(tmp_path):
    with pytest.raises(ValueError, match="non-negative"):
        run_experiment(tmp_path / "bad", seed=-1)
