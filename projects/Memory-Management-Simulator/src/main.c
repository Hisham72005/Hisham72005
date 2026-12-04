#include "memory_sim.h"

#include <stdio.h>
#include <stdlib.h>

static int read_positive(const char *prompt, int minimum, int maximum, int *value) {
    printf("%s", prompt);
    if (scanf("%d", value) != 1 || *value < minimum || *value > maximum) {
        fputs("Invalid numeric input.\n", stderr);
        return 0;
    }
    return 1;
}

static void run_paging(void) {
    int references[MAX_PAGE_REFERENCES];
    int count, frames, choice, i, j;
    PageResult *result;
    PagePolicy policy;

    if (!read_positive("Number of page references: ", 1, MAX_PAGE_REFERENCES, &count)) return;
    puts("Enter page reference sequence:");
    for (i = 0; i < count; ++i) {
        if (!read_positive("Page number: ", 0, 100000000, &references[i])) return;
    }
    if (!read_positive("Number of frames: ", 1, MAX_PAGE_FRAMES, &frames)) return;
    puts("Policy: 1. FIFO  2. LRU  3. Optimal");
    if (!read_positive("Choice: ", 1, 3, &choice)) return;
    policy = (PagePolicy)(choice - 1);

    result = malloc(sizeof(*result));
    if (result == NULL) {
        fputs("Unable to allocate simulation memory.\n", stderr);
        return;
    }
    if (simulate_page_replacement(policy, references, count, frames, result) != 0) {
        fputs("Unable to simulate page replacement.\n", stderr);
        free(result);
        return;
    }

    puts("\nPage\tResult\tFrames");
    for (i = 0; i < result->reference_count; ++i) {
        printf("%d\t%s\t", result->steps[i].page, result->steps[i].hit ? "HIT" : "FAULT");
        for (j = 0; j < result->frame_count; ++j) {
            if (result->steps[i].frames[j] == -1) printf("- ");
            else printf("%d ", result->steps[i].frames[j]);
        }
        if (result->steps[i].victim != -1) printf("(replaced %d)", result->steps[i].victim);
        putchar('\n');
    }
    printf("\nPage faults: %d\nPage hits: %d\n", result->faults, result->hits);
    printf("Fault rate: %.2f%%\n", 100.0 * result->faults / result->reference_count);
    free(result);
}

static void run_allocation(void) {
    int blocks[MAX_MEMORY_BLOCKS], processes[MAX_MEMORY_PROCESSES];
    int block_count, process_count, choice, i;
    AllocationResult result;
    AllocationPolicy policy;

    if (!read_positive("Number of free blocks: ", 1, MAX_MEMORY_BLOCKS, &block_count)) return;
    for (i = 0; i < block_count; ++i) {
        if (!read_positive("Block size: ", 1, 100000000, &blocks[i])) return;
    }
    if (!read_positive("Number of processes: ", 1, MAX_MEMORY_PROCESSES, &process_count)) return;
    for (i = 0; i < process_count; ++i) {
        if (!read_positive("Process memory request: ", 1, 100000000, &processes[i])) return;
    }
    puts("Policy: 1. First Fit  2. Best Fit  3. Worst Fit");
    if (!read_positive("Choice: ", 1, 3, &choice)) return;
    policy = (AllocationPolicy)(choice - 1);

    if (simulate_memory_allocation(policy, blocks, block_count, processes, process_count, &result) != 0) {
        fputs("Unable to simulate memory allocation.\n", stderr);
        return;
    }
    puts("\nProcess\tRequest\tBlock");
    for (i = 0; i < process_count; ++i) {
        if (result.allocation[i] < 0) {
            printf("P%d\t%d\tNot allocated\n", i + 1, processes[i]);
        } else {
            printf("P%d\t%d\t%d\n", i + 1, processes[i], result.allocation[i] + 1);
        }
    }
    puts("\nRemaining free space per original block:");
    for (i = 0; i < block_count; ++i) {
        printf("Block %d: %d\n", i + 1, result.remaining_blocks[i]);
    }
}

int main(void) {
    int choice;
    puts("Memory Management Simulator");
    puts("---------------------------");
    puts("1. Page replacement (FIFO / LRU / Optimal)");
    puts("2. Contiguous allocation (First / Best / Worst Fit)");
    if (!read_positive("Choose simulation: ", 1, 2, &choice)) return EXIT_FAILURE;
    if (choice == 1) run_paging();
    else run_allocation();
    return EXIT_SUCCESS;
}
