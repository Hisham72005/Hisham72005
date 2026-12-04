# CPU Scheduling Simulator

A C11 command-line teaching project that simulates classic operating-system CPU scheduling policies and reports execution timelines and performance metrics.

## Algorithms

| Algorithm | Policy | Preemptive? | Selection rule |
|---|---|---:|---|
| FCFS | First Come, First Served | No | Earliest arrival; input order breaks ties |
| SJF | Shortest Job First | No | Shortest available CPU burst |
| Priority | Priority Scheduling | No | Lowest numeric priority first |
| Round Robin | Time slicing | Yes | FIFO ready queue with a configurable positive quantum |

SJF and Priority are explicitly non-preemptive. Priority 0 is higher than priority 1. Ties are resolved by earlier arrival time, then original input order.

## Metrics

For each process:

- **Completion time:** time at which its CPU burst finishes.
- **Turnaround time:** completion time − arrival time.
- **Waiting time:** turnaround time − burst time.
- **Response time:** first CPU start − arrival time.

The simulator prints a Gantt chart, per-process metrics, and average waiting, turnaround, and response times. CPU idle periods are shown explicitly.

## Build and run

Requirements: a C11 compiler (GCC or Clang) and Make.

```sh
make
./build/cpu-scheduler
```

Enter the process count, then each process's arrival time, burst time, and priority. Choose an algorithm; Round Robin additionally asks for a time quantum.

Example input:

```text
3
0 5
2
1 3
1
2 1
3
4
2
```

The final two values select Round Robin and a time quantum of 2.

## Tests

```sh
make test
make clean
```

The C assertion-based test suite covers FCFS, SJF, Priority, Round Robin, idle CPU intervals, tie-breaking, input-order preservation, and invalid inputs. GitHub Actions builds with strict compiler warnings and runs the tests for relevant pushes and pull requests.

## Design

- Scheduling logic is isolated in `src/scheduler.c`; the interactive CLI is in `src/main.c`.
- `include/scheduler.h` defines the public API and bounded result structures.
- Results remain in original input order; Gantt segments are chronological.
- Adjacent time slices for the same process are merged in the Gantt chart.
- The implementation validates process count, arrival/burst values, algorithm selection, and Round Robin quantum.
- No operating-system processes are created; this is a deterministic simulator for learning scheduling policies.

## Complexity

Let `n` be the number of processes and `s` the number of Round Robin time slices.

- FCFS, non-preemptive SJF, and non-preemptive Priority use O(n²) selection time.
- Round Robin uses O(s × n) time because it scans the process list for newly arrived jobs at each time slice.
- The fixed-size arrays make the maximum supported process count and Gantt history explicit.

The implementation prioritizes clarity and inspectable state over large-scale simulation performance.

## Scope and limitations

- Fixed maximum of 20 processes and 25,000 Gantt segments.
- Integer time units; no context-switch overhead, I/O blocking, or multicore scheduling.
- SJF and Priority are non-preemptive; SRTF and preemptive priority are possible extensions.
- Priority aging and real kernel integration are out of scope.
