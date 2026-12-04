#include "memory_sim.h"

#include <limits.h>
#include <string.h>

static int next_use(const int references[], int count, int start, int page) {
    int i;
    for (i = start; i < count; ++i) {
        if (references[i] == page) return i;
    }
    return INT_MAX;
}

int simulate_page_replacement(
    PagePolicy policy,
    const int references[],
    int reference_count,
    int frame_count,
    PageResult *result
) {
    int frames[MAX_PAGE_FRAMES];
    int last_used[MAX_PAGE_FRAMES];
    int next_fifo = 0;
    int i, j;

    if (references == NULL || result == NULL ||
        reference_count < 1 || reference_count > MAX_PAGE_REFERENCES ||
        frame_count < 1 || frame_count > MAX_PAGE_FRAMES ||
        policy < PAGE_FIFO || policy > PAGE_OPTIMAL) {
        return -1;
    }
    for (i = 0; i < reference_count; ++i) {
        if (references[i] < 0) return -1;
    }

    memset(result, 0, sizeof(*result));
    result->frame_count = frame_count;
    result->reference_count = reference_count;
    for (i = 0; i < MAX_PAGE_FRAMES; ++i) {
        frames[i] = -1;
        last_used[i] = -1;
    }

    for (i = 0; i < reference_count; ++i) {
        int slot = -1;
        int victim = -1;
        int hit = 0;

        for (j = 0; j < frame_count; ++j) {
            if (frames[j] == references[i]) {
                slot = j;
                hit = 1;
                break;
            }
        }

        if (hit) {
            result->hits++;
        } else {
            result->faults++;
            for (j = 0; j < frame_count; ++j) {
                if (frames[j] == -1) {
                    slot = j;
                    break;
                }
            }
            if (slot == -1) {
                if (policy == PAGE_FIFO) {
                    slot = next_fifo;
                } else if (policy == PAGE_LRU) {
                    slot = 0;
                    for (j = 1; j < frame_count; ++j) {
                        if (last_used[j] < last_used[slot]) slot = j;
                    }
                } else {
                    int farthest = -1;
                    slot = 0;
                    for (j = 0; j < frame_count; ++j) {
                        int use = next_use(references, reference_count, i + 1, frames[j]);
                        if (use > farthest) {
                            farthest = use;
                            slot = j;
                        }
                    }
                }
            }
            victim = frames[slot];
            frames[slot] = references[i];
            if (policy == PAGE_FIFO) next_fifo = (slot + 1) % frame_count;
        }

        last_used[slot] = i;
        result->steps[i].page = references[i];
        result->steps[i].hit = hit;
        result->steps[i].victim = victim;
        for (j = 0; j < frame_count; ++j) {
            result->steps[i].frames[j] = frames[j];
        }
    }
    return 0;
}

int simulate_memory_allocation(
    AllocationPolicy policy,
    const int block_sizes[],
    int block_count,
    const int process_sizes[],
    int process_count,
    AllocationResult *result
) {
    int i, j;

    if (block_sizes == NULL || process_sizes == NULL || result == NULL ||
        block_count < 1 || block_count > MAX_MEMORY_BLOCKS ||
        process_count < 1 || process_count > MAX_MEMORY_PROCESSES ||
        policy < ALLOC_FIRST_FIT || policy > ALLOC_WORST_FIT) {
        return -1;
    }
    for (i = 0; i < block_count; ++i) {
        if (block_sizes[i] <= 0) return -1;
    }
    for (i = 0; i < process_count; ++i) {
        if (process_sizes[i] <= 0) return -1;
    }

    memset(result, 0, sizeof(*result));
    result->block_count = block_count;
    result->process_count = process_count;
    for (i = 0; i < block_count; ++i) result->remaining_blocks[i] = block_sizes[i];
    for (i = 0; i < process_count; ++i) result->allocation[i] = -1;

    for (i = 0; i < process_count; ++i) {
        int selected = -1;
        for (j = 0; j < block_count; ++j) {
            int available = result->remaining_blocks[j];
            if (available < process_sizes[i]) continue;
            if (policy == ALLOC_FIRST_FIT) {
                selected = j;
                break;
            }
            if (selected == -1 ||
                (policy == ALLOC_BEST_FIT && available < result->remaining_blocks[selected]) ||
                (policy == ALLOC_WORST_FIT && available > result->remaining_blocks[selected])) {
                selected = j;
            }
        }
        if (selected != -1) {
            result->allocation[i] = selected;
            result->remaining_blocks[selected] -= process_sizes[i];
        }
    }
    return 0;
}
