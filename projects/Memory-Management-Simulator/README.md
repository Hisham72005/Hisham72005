# Memory Management Simulator

A C11 command-line learning tool covering page replacement and contiguous memory allocation. The implementation is deterministic and keeps the algorithm logic separate from the interactive CLI.

## Page replacement

- FIFO (First In, First Out)
- LRU (Least Recently Used)
- Optimal (replace the page whose next use is farthest in the future)
- Per-reference frame snapshots, hit/fault labels, and victim page
- Total page faults, hits, and fault rate

## Contiguous memory allocation

- First Fit
- Best Fit
- Worst Fit
- Splittable free blocks and input-order process requests
- Allocation result per process and remaining space per original block

## Build and run

Requirements: GCC or Clang with C11 support and Make.

    make
    ./build/memory-simulator

Choose either page replacement or contiguous allocation and follow the prompts.

## Tests

    make test
    make clean

Tests verify a known page-reference trace (FIFO 10 faults, LRU 9, Optimal 7 with three frames), single-frame behavior, allocation choices for all three fit policies, and invalid-input handling. GitHub Actions builds with warnings treated as errors and runs the test executable.

## Design and limitations

- Page references: maximum 512; frames: maximum 32.
- Allocation blocks and processes: maximum 64 each.
- Page IDs and sizes are non-negative/positive integers as appropriate.
- Optimal replacement uses future knowledge and is a theoretical comparison, not an online policy.
- Allocation algorithms process requests in order, split available free space, and do not implement deallocation or coalescing.
- This is an educational simulator, not a physical-memory manager or operating-system kernel component.
