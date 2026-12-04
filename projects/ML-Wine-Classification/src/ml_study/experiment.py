import json
from pathlib import Path

import pandas as pd
import sklearn
from sklearn.datasets import load_wine
from sklearn.dummy import DummyClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    accuracy_score,
    balanced_accuracy_score,
    classification_report,
    confusion_matrix,
    f1_score,
    precision_score,
    recall_score,
)
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler


def load_dataset():
    dataset = load_wine(as_frame=True)
    return dataset.data, dataset.target, {
        "name": "Wine recognition",
        "source": "UCI Machine Learning Repository; bundled by scikit-learn load_wine",
        "observations": int(dataset.data.shape[0]),
        "features": int(dataset.data.shape[1]),
        "classes": [str(label) for label in dataset.target_names],
        "feature_names": list(dataset.feature_names),
    }


def _evaluate(model, x_test, y_test, class_labels):
    predictions = model.predict(x_test)
    return {
        "accuracy": float(accuracy_score(y_test, predictions)),
        "balanced_accuracy": float(balanced_accuracy_score(y_test, predictions)),
        "macro_precision": float(precision_score(y_test, predictions, average="macro", zero_division=0)),
        "macro_recall": float(recall_score(y_test, predictions, average="macro", zero_division=0)),
        "macro_f1": float(f1_score(y_test, predictions, average="macro", zero_division=0)),
        "classification_report": classification_report(
            y_test,
            predictions,
            labels=list(range(len(class_labels))),
            target_names=class_labels,
            output_dict=True,
            zero_division=0,
        ),
        "predictions": predictions,
    }


def run_experiment(output_dir: str | Path, seed: int = 42) -> dict:
    if seed < 0:
        raise ValueError("seed must be non-negative")
    output_path = Path(output_dir)
    output_path.mkdir(parents=True, exist_ok=True)

    features, target, dataset_info = load_dataset()
    x_train, x_test, y_train, y_test = train_test_split(
        features,
        target,
        test_size=0.25,
        random_state=seed,
        stratify=target,
    )
    class_labels = dataset_info["classes"]

    baseline = DummyClassifier(strategy="most_frequent")
    baseline.fit(x_train, y_train)
    baseline_results = _evaluate(baseline, x_test, y_test, class_labels)

    model = Pipeline(
        [
            ("scale", StandardScaler()),
            ("classifier", LogisticRegression(max_iter=2000, random_state=seed)),
        ]
    )
    model.fit(x_train, y_train)
    model_results = _evaluate(model, x_test, y_test, class_labels)

    metrics = {
        "experiment": "wine-classification-baseline",
        "random_seed": seed,
        "test_fraction": 0.25,
        "train_rows": int(len(x_train)),
        "test_rows": int(len(x_test)),
        "dataset": dataset_info,
        "versions": {"scikit_learn": sklearn.__version__, "pandas": pd.__version__},
        "models": {
            "most_frequent_baseline": {key: value for key, value in baseline_results.items() if key != "predictions"},
            "scaled_logistic_regression": {key: value for key, value in model_results.items() if key != "predictions"},
        },
    }

    predictions_frame = pd.DataFrame(
        {
            "row_index": x_test.index,
            "actual_class": [class_labels[int(value)] for value in y_test],
            "predicted_class": [class_labels[int(value)] for value in model_results["predictions"]],
            "baseline_prediction": [
                class_labels[int(value)] for value in baseline_results["predictions"]
            ],
        }
    ).sort_values("row_index")
    predictions_frame.to_csv(output_path / "predictions.csv", index=False)

    matrix = confusion_matrix(y_test, model_results["predictions"], labels=list(range(len(class_labels))))
    pd.DataFrame(matrix, index=class_labels, columns=class_labels).to_csv(
        output_path / "confusion_matrix.csv", index_label="actual_predicted"
    )
    (output_path / "metrics.json").write_text(
        json.dumps(metrics, indent=2, sort_keys=True) + "\n",
        encoding="utf-8",
    )
    return metrics
