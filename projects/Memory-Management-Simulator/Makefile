CC ?= gcc
CFLAGS ?= -std=c11 -Wall -Wextra -Wpedantic -Werror -O2
BUILD_DIR := build

.PHONY: all test clean
all: $(BUILD_DIR)/memory-simulator

$(BUILD_DIR):
	mkdir -p $(BUILD_DIR)

$(BUILD_DIR)/memory-simulator: src/memory_sim.c src/main.c include/memory_sim.h | $(BUILD_DIR)
	$(CC) $(CFLAGS) -Iinclude src/memory_sim.c src/main.c -o $@

$(BUILD_DIR)/test-memory-sim: src/memory_sim.c tests/test_memory_sim.c include/memory_sim.h | $(BUILD_DIR)
	$(CC) $(CFLAGS) -Iinclude src/memory_sim.c tests/test_memory_sim.c -o $@

test: $(BUILD_DIR)/test-memory-sim
	./$(BUILD_DIR)/test-memory-sim

clean:
	rm -rf $(BUILD_DIR)
