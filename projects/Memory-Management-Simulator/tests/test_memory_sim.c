#include "memory_sim.h"

#include <assert.h>
#include <stdio.h>

static void test_page_replacement_fault_counts(void) {
    const int references[] = {7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2};
    PageResult result;

    assert(simulate_page_replacement(PAGE_FIFO, references, 13, 3, &result) == 0);
    assert(result.faults == 10);
    assert(result.hits == 3);

    assert(simulate_page_replacement(PAGE_LRU, references, 13, 3, &result) == 0);
    assert(result.faults == 9);
    assert(result.hits == 4);

    assert(simulate_page_replacement(PAGE_OPTIMAL, references, 13, 3, &result) == 0);
    assert(result.faults == 7);
    assert(result.hits == 6);
}

static void test_single_frame_and_snapshot(void) {
    const int references[] = {1, 1, 2};
    PageResult result;
    assert(simulate_page_replacement(PAGE_FIFO, references, 3, 1, &result) == 0);
    assert(result.steps[0].frames[0] == 1);
    assert(result.steps[1].hit == 1);
    assert(result.steps[2].victim == 1);
    assert(result.faults == 2);
    assert(result.hits == 1);
}

static void test_invalid_page_inputs(void) {
    const int references[] = {1, -1, 2};
    PageResult result;
    assert(simulate_page_replacement(PAGE_FIFO, references, 3, 2, &result) == -1);
    assert(simulate_page_replacement(PAGE_FIFO, references, 0, 2, &result) == -1);
    assert(simulate_page_replacement(PAGE_LRU, references, 3, 0, &result) == -1);
    assert(simulate_page_replacement((PagePolicy)99, references, 3, 2, &result) == -1);
}

static void test_memory_allocation_policies(void) {
    const int blocks[] = {100, 500, 200, 300, 600};
    const int processes[] = {212, 417, 112, 426};
    AllocationResult result;

    assert(simulate_memory_allocation(ALLOC_FIRST_FIT, blocks, 5, processes, 4, &result) == 0);
    assert(result.allocation[0] == 1);
    assert(result.allocation[1] == 4);
    assert(result.allocation[2] == 1);
    assert(result.allocation[3] == -1);

    assert(simulate_memory_allocation(ALLOC_BEST_FIT, blocks, 5, processes, 4, &result) == 0);
    assert(result.allocation[0] == 3);
    assert(result.allocation[1] == 1);
    assert(result.allocation[2] == 2);
    assert(result.allocation[3] == 4);

    assert(simulate_memory_allocation(ALLOC_WORST_FIT, blocks, 5, processes, 4, &result) == 0);
    assert(result.allocation[0] == 4);
    assert(result.allocation[1] == 1);
    assert(result.allocation[2] == 4);
    assert(result.allocation[3] == -1);
}

static void test_invalid_allocation_inputs(void) {
    const int blocks[] = {0, 100};
    const int good_blocks[] = {100};
    const int processes[] = {20};
    AllocationResult result;

    assert(simulate_memory_allocation(ALLOC_FIRST_FIT, blocks, 2, processes, 1, &result) == -1);
    assert(simulate_memory_allocation(ALLOC_FIRST_FIT, good_blocks, 1, processes, 0, &result) == -1);
    assert(simulate_memory_allocation((AllocationPolicy)99, good_blocks, 1, processes, 1, &result) == -1);
}

int main(void) {
    test_page_replacement_fault_counts();
    test_single_frame_and_snapshot();
    test_invalid_page_inputs();
    test_memory_allocation_policies();
    test_invalid_allocation_inputs();
    puts("All memory-management tests passed.");
    return 0;
}
