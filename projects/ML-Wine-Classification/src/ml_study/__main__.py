import argparse

from ml_study.experiment import run_experiment


def main():
    parser = argparse.ArgumentParser(description="Run the reproducible wine classification study.")
    parser.add_argument("--output", default="outputs", help="Directory for metrics and predictions.")
    parser.add_argument("--seed", type=int, default=42, help="Non-negative split/model seed.")
    args = parser.parse_args()
    metrics = run_experiment(args.output, args.seed)
    result = metrics["models"]["scaled_logistic_regression"]
    print(f"Experiment complete: accuracy={result['accuracy']:.3f}, macro-F1={result['macro_f1']:.3f}")
    print(f"Artifacts written to: {args.output}")


if __name__ == "__main__":
    main()
