#include "scheduler.h"
#include <stdio.h>
#include <stdlib.h>

static void print_schedule(const Process p[], const Schedule *s) {
    int i;
    puts("\nGantt chart (time units)");
    for (i = 0; i < s->segment_count; ++i) {
        if (s->gantt[i].pid < 0) printf("| IDLE ");
        else printf("| P%d ", s->gantt[i].pid);
    }
    puts("|");
    printf("%-8s", "TIME");
    for (i = 0; i < s->segment_count; ++i) printf("%-8d", s->gantt[i].start_time);
    if (s->segment_count > 0) printf("%d", s->gantt[s->segment_count - 1].end_time);
    puts("\n");
    printf("%-8s %-8s %-8s %-8s %-8s %-8s %-8s\n",
           "PID", "ARRIVAL", "BURST", "FIRST", "COMPLETE", "WAIT", "TURN");
    for (i = 0; i < s->process_count; ++i) {
        const ProcessMetrics *m = &s->metrics[i];
        printf("P%-7d %-8d %-8d %-8d %-8d %-8d %-8d\n",
               m->pid, p[i].arrival_time, p[i].burst_time, m->first_start,
               m->completion_time, m->waiting_time, m->turnaround_time);
    }
    printf("\nAverage waiting time:    %.2f\n", s->average_waiting_time);
    printf("Average turnaround time: %.2f\n", s->average_turnaround_time);
    printf("Average response time:   ");
    {
        double total = 0.0;
        for (i = 0; i < s->process_count; ++i) total += s->metrics[i].first_start - p[i].arrival_time;
        printf("%.2f\n", total / s->process_count);
    }
}

int main(void) {
    Process processes[MAX_PROCESSES];
    Schedule *schedule;
    int count, choice, quantum = 0, i;
    SchedulingAlgorithm algorithm;

    puts("CPU Scheduling Simulator");
    puts("------------------------");
    printf("Number of processes (1-%d): ", MAX_PROCESSES);
    if (scanf("%d", &count) != 1 || count < 1 || count > MAX_PROCESSES) {
        fputs("Invalid process count.\n", stderr);
        return EXIT_FAILURE;
    }
    for (i = 0; i < count; ++i) {
        processes[i].pid = i + 1;
        printf("P%d arrival time and burst time: ", i + 1);
        if (scanf("%d %d", &processes[i].arrival_time, &processes[i].burst_time) != 2) {
            fputs("Invalid process input.\n", stderr);
            return EXIT_FAILURE;
        }
        printf("P%d priority (lower number = higher priority): ", i + 1);
        if (scanf("%d", &processes[i].priority) != 1) {
            fputs("Invalid priority.\n", stderr);
            return EXIT_FAILURE;
        }
    }
    puts("\nChoose algorithm:");
    puts("1. First Come, First Served (FCFS)");
    puts("2. Shortest Job First (non-preemptive)");
    puts("3. Priority (non-preemptive)");
    puts("4. Round Robin");
    printf("Choice: ");
    if (scanf("%d", &choice) != 1 || choice < 1 || choice > 4) {
        fputs("Invalid algorithm choice.\n", stderr);
        return EXIT_FAILURE;
    }
    algorithm = (SchedulingAlgorithm)(choice - 1);
    if (algorithm == SCHEDULE_ROUND_ROBIN) {
        printf("Time quantum: ");
        if (scanf("%d", &quantum) != 1 || quantum <= 0) {
            fputs("Time quantum must be positive.\n", stderr);
            return EXIT_FAILURE;
        }
    }
    schedule = malloc(sizeof(*schedule));
    if (schedule == NULL) {
        fputs("Unable to allocate schedule memory.\n", stderr);
        return EXIT_FAILURE;
    }
    if (run_scheduler(algorithm, processes, count, quantum, schedule) != 0) {
        fputs("Unable to calculate schedule. Check the inputs.\n", stderr);
        free(schedule);
        return EXIT_FAILURE;
    }
    print_schedule(processes, schedule);
    free(schedule);
    return EXIT_SUCCESS;
}
