#ifndef CPU_SCHEDULER_H
#define CPU_SCHEDULER_H
#define MAX_PROCESSES 20
#define MAX_SEGMENTS 25000

typedef struct { int pid; int arrival_time; int burst_time; int priority; } Process;
typedef struct { int pid; int start_time; int end_time; } GanttSegment;
typedef struct {
    int pid;
    int first_start;
    int completion_time;
    int turnaround_time;
    int waiting_time;
} ProcessMetrics;
typedef struct {
    ProcessMetrics metrics[MAX_PROCESSES];
    GanttSegment gantt[MAX_SEGMENTS];
    int process_count;
    int segment_count;
    double average_waiting_time;
    double average_turnaround_time;
} Schedule;
typedef enum {
    SCHEDULE_FCFS,
    SCHEDULE_SJF,
    SCHEDULE_PRIORITY,
    SCHEDULE_ROUND_ROBIN
} SchedulingAlgorithm;

/* Return 0 on success, -1 for invalid input or output-capacity overflow. */
int run_scheduler(SchedulingAlgorithm algorithm, const Process processes[],
                  int process_count, int quantum, Schedule *schedule);
#endif
