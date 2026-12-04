#include "scheduler.h"
#include <limits.h>
#include <stddef.h>
#include <string.h>

static int validate_input(const Process processes[], int count, const Schedule *schedule) {
    long long total_burst = 0;
    int max_arrival = 0;
    int i, j;
    if (processes == NULL || schedule == NULL || count < 1 || count > MAX_PROCESSES) return 0;
    for (i = 0; i < count; ++i) {
        if (processes[i].pid < 0 || processes[i].arrival_time < 0 || processes[i].burst_time <= 0) return 0;
        total_burst += processes[i].burst_time;
        if (processes[i].arrival_time > max_arrival) max_arrival = processes[i].arrival_time;
        for (j = 0; j < i; ++j) {
            if (processes[i].pid == processes[j].pid) return 0;
        }
    }
    /* Bound total simulated time and worst-case one-unit RR slices. */
    if (total_burst + count > MAX_SEGMENTS || total_burst + max_arrival > INT_MAX) return 0;
    return 1;
}

static int add_segment(Schedule *schedule, int pid, int start, int end) {
    GanttSegment *last;
    if (end <= start) return 1;
    if (schedule->segment_count > 0) {
        last = &schedule->gantt[schedule->segment_count - 1];
        if (last->pid == pid && last->end_time == start) {
            last->end_time = end;
            return 1;
        }
    }
    if (schedule->segment_count >= MAX_SEGMENTS) return 0;
    schedule->gantt[schedule->segment_count++] = (GanttSegment){pid, start, end};
    return 1;
}

static void finish_metrics(const Process processes[], Schedule *schedule) {
    double total_waiting = 0.0, total_turnaround = 0.0;
    int i;
    for (i = 0; i < schedule->process_count; ++i) {
        ProcessMetrics *m = &schedule->metrics[i];
        m->turnaround_time = m->completion_time - processes[i].arrival_time;
        m->waiting_time = m->turnaround_time - processes[i].burst_time;
        total_waiting += m->waiting_time;
        total_turnaround += m->turnaround_time;
    }
    schedule->average_waiting_time = total_waiting / schedule->process_count;
    schedule->average_turnaround_time = total_turnaround / schedule->process_count;
}

static int is_better(SchedulingAlgorithm algorithm, const Process p[], int candidate, int current) {
    const Process *a = &p[candidate], *b = &p[current];
    if (algorithm == SCHEDULE_SJF && a->burst_time != b->burst_time) return a->burst_time < b->burst_time;
    if (algorithm == SCHEDULE_PRIORITY && a->priority != b->priority) return a->priority < b->priority;
    if (a->arrival_time != b->arrival_time) return a->arrival_time < b->arrival_time;
    return candidate < current;
}

static int run_non_preemptive(SchedulingAlgorithm algorithm, const Process p[], int count, Schedule *s) {
    int completed[MAX_PROCESSES] = {0};
    int time = 0, done = 0;
    while (done < count) {
        int selected = -1, next_arrival = INT_MAX, i;
        for (i = 0; i < count; ++i) {
            if (completed[i]) continue;
            if (p[i].arrival_time < next_arrival) next_arrival = p[i].arrival_time;
            if (p[i].arrival_time <= time && (selected < 0 || is_better(algorithm, p, i, selected))) selected = i;
        }
        if (selected < 0) {
            if (next_arrival == INT_MAX || !add_segment(s, -1, time, next_arrival)) return 0;
            time = next_arrival;
            continue;
        }
        s->metrics[selected].first_start = time;
        if (!add_segment(s, p[selected].pid, time, time + p[selected].burst_time)) return 0;
        time += p[selected].burst_time;
        s->metrics[selected].completion_time = time;
        completed[selected] = 1;
        done++;
    }
    return 1;
}

static int enqueue(int queue[], int *tail, int *size, int value) {
    if (*size >= MAX_PROCESSES) return 0;
    queue[*tail] = value;
    *tail = (*tail + 1) % MAX_PROCESSES;
    (*size)++;
    return 1;
}
static int dequeue(int queue[], int *head, int *size) {
    int value = queue[*head];
    *head = (*head + 1) % MAX_PROCESSES;
    (*size)--;
    return value;
}

static int run_round_robin(const Process p[], int count, int quantum, Schedule *s) {
    int remaining[MAX_PROCESSES], started[MAX_PROCESSES] = {0}, completed[MAX_PROCESSES] = {0};
    int queue[MAX_PROCESSES], head = 0, tail = 0, size = 0, time = 0, done = 0, i;
    for (i = 0; i < count; ++i) remaining[i] = p[i].burst_time;

    while (done < count) {
        int next_arrival = INT_MAX;
        for (i = 0; i < count; ++i) {
            if (!completed[i] && !started[i] && p[i].arrival_time <= time) {
                if (!enqueue(queue, &tail, &size, i)) return 0;
                started[i] = 1;
            }
            if (!completed[i] && !started[i] && p[i].arrival_time < next_arrival) next_arrival = p[i].arrival_time;
        }
        if (size == 0) {
            if (next_arrival == INT_MAX || !add_segment(s, -1, time, next_arrival)) return 0;
            time = next_arrival;
            continue;
        }
        {
            int current = dequeue(queue, &head, &size);
            int slice = remaining[current] < quantum ? remaining[current] : quantum;
            int end = time + slice;
            if (s->metrics[current].first_start < 0) s->metrics[current].first_start = time;
            if (!add_segment(s, p[current].pid, time, end)) return 0;
            time = end;
            remaining[current] -= slice;

            /* Arrivals during the slice join the ready queue before re-queuing current. */
            for (i = 0; i < count; ++i) {
                if (!completed[i] && !started[i] && p[i].arrival_time <= time) {
                    if (!enqueue(queue, &tail, &size, i)) return 0;
                    started[i] = 1;
                }
            }
            if (remaining[current] == 0) {
                completed[current] = 1;
                s->metrics[current].completion_time = time;
                done++;
            } else if (!enqueue(queue, &tail, &size, current)) return 0;
        }
    }
    return 1;
}

int run_scheduler(SchedulingAlgorithm algorithm, const Process processes[], int count,
                  int quantum, Schedule *schedule) {
    int i, success;
    if (!validate_input(processes, count, schedule)) return -1;
    if (algorithm < SCHEDULE_FCFS || algorithm > SCHEDULE_ROUND_ROBIN) return -1;
    if (algorithm == SCHEDULE_ROUND_ROBIN && quantum <= 0) return -1;

    memset(schedule, 0, sizeof(*schedule));
    schedule->process_count = count;
    for (i = 0; i < count; ++i) {
        schedule->metrics[i].pid = processes[i].pid;
        schedule->metrics[i].first_start = -1;
    }
    success = algorithm == SCHEDULE_ROUND_ROBIN
        ? run_round_robin(processes, count, quantum, schedule)
        : run_non_preemptive(algorithm, processes, count, schedule);
    if (!success) return -1;
    finish_metrics(processes, schedule);
    return 0;
}
