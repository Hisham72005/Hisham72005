#ifndef MEMORY_SIM_H
#define MEMORY_SIM_H

#define MAX_PAGE_FRAMES 32
#define MAX_PAGE_REFERENCES 512
#define MAX_MEMORY_BLOCKS 64
#define MAX_MEMORY_PROCESSES 64

typedef enum {
    PAGE_FIFO,
    PAGE_LRU,
    PAGE_OPTIMAL
} PagePolicy;

typedef struct {
    int page;
    int hit;
    int victim;
    int frames[MAX_PAGE_FRAMES];
} PageStep;

typedef struct {
    int frame_count;
    int reference_count;
    int hits;
    int faults;
    PageStep steps[MAX_PAGE_REFERENCES];
} PageResult;

typedef enum {
    ALLOC_FIRST_FIT,
    ALLOC_BEST_FIT,
    ALLOC_WORST_FIT
} AllocationPolicy;

typedef struct {
    int block_count;
    int process_count;
    int allocation[MAX_MEMORY_PROCESSES]; /* -1 means not allocated; otherwise zero-based block index. */
    int remaining_blocks[MAX_MEMORY_BLOCKS];
} AllocationResult;

/* Return 0 on success, -1 on invalid input or capacity overflow. */
int simulate_page_replacement(
    PagePolicy policy,
    const int references[],
    int reference_count,
    int frame_count,
    PageResult *result
);

/* Blocks are splittable free regions; processes are handled in input order. */
int simulate_memory_allocation(
    AllocationPolicy policy,
    const int block_sizes[],
    int block_count,
    const int process_sizes[],
    int process_count,
    AllocationResult *result
);

#endif
