#include "scheduler.h"
#include <assert.h>
#include <stdio.h>

static void test_fcfs(void) {
    const Process p[] = {{1, 0, 5, 0}, {2, 1, 3, 0}};
    Schedule s;
    assert(run_scheduler(SCHEDULE_FCFS, p, 2, 0, &s) == 0);
    assert(s.metrics[0].completion_time == 5);
    assert(s.metrics[1].completion_time == 8);
    assert(s.metrics[1].waiting_time == 4);
    assert(s.average_waiting_time == 2.0);
}
static void test_sjf(void) {
    const Process p[] = {{1, 0, 7, 0}, {2, 2, 4, 0}, {3, 4, 1, 0}};
    Schedule s;
    assert(run_scheduler(SCHEDULE_SJF, p, 3, 0, &s) == 0);
    assert(s.metrics[0].completion_time == 7);
    assert(s.metrics[2].completion_time == 8);
    assert(s.metrics[1].completion_time == 12);
    assert(s.metrics[2].waiting_time == 3);
}
static void test_priority(void) {
    const Process p[] = {{1, 0, 4, 2}, {2, 0, 3, 1}, {3, 1, 1, 0}};
    Schedule s;
    assert(run_scheduler(SCHEDULE_PRIORITY, p, 3, 0, &s) == 0);
    assert(s.metrics[1].completion_time == 3);
    assert(s.metrics[2].completion_time == 4);
    assert(s.metrics[0].completion_time == 8);
}
static void test_round_robin(void) {
    const Process p[] = {{1, 0, 5, 0}, {2, 1, 3, 0}};
    Schedule s;
    assert(run_scheduler(SCHEDULE_ROUND_ROBIN, p, 2, 2, &s) == 0);
    assert(s.metrics[0].completion_time == 8);
    assert(s.metrics[1].completion_time == 7);
    assert(s.metrics[0].waiting_time == 3);
    assert(s.metrics[1].waiting_time == 3);
}
static void test_idle_cpu(void) {
    const Process p[] = {{7, 4, 2, 0}, {8, 9, 1, 0}};
    Schedule s;
    assert(run_scheduler(SCHEDULE_FCFS, p, 2, 0, &s) == 0);
    assert(s.segment_count == 4);
    assert(s.gantt[0].pid == -1 && s.gantt[0].start_time == 0 && s.gantt[0].end_time == 4);
    assert(s.gantt[2].pid == -1 && s.gantt[2].start_time == 6 && s.gantt[2].end_time == 9);
    assert(s.gantt[3].pid == 8);
    assert(s.metrics[0].waiting_time == 0);
}
static void test_validation_and_order(void) {
    const Process p[] = {{30, 3, 2, 0}, {10, 0, 1, 0}, {20, 0, 2, 0}};
    const Process bad[] = {{1, 0, 0, 0}};
    const Process duplicate_ids[] = {{5, 0, 2, 0}, {5, 1, 1, 0}};
    Schedule s;
    assert(run_scheduler(SCHEDULE_FCFS, p, 3, 0, &s) == 0);
    assert(s.metrics[0].pid == 30 && s.metrics[1].pid == 10 && s.metrics[2].pid == 20);
    assert(run_scheduler(SCHEDULE_FCFS, p, 0, 0, &s) == -1);
    assert(run_scheduler(SCHEDULE_FCFS, bad, 1, 0, &s) == -1);
    assert(run_scheduler(SCHEDULE_FCFS, duplicate_ids, 2, 0, &s) == -1);
    assert(run_scheduler(SCHEDULE_ROUND_ROBIN, p, 3, 0, &s) == -1);
    assert(run_scheduler((SchedulingAlgorithm)99, p, 3, 1, &s) == -1);
    assert(run_scheduler(SCHEDULE_FCFS, NULL, 1, 0, &s) == -1);
}
int main(void) {
    test_fcfs(); test_sjf(); test_priority(); test_round_robin();
    test_idle_cpu(); test_validation_and_order();
    puts("All CPU scheduling tests passed.");
    return 0;
}
