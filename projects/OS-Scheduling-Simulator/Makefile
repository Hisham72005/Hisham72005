CC ?= gcc
CFLAGS ?= -std=c11 -Wall -Wextra -Wpedantic -Werror -O2
BUILD_DIR := build

.PHONY: all test clean
all: $(BUILD_DIR)/cpu-scheduler

$(BUILD_DIR):
	mkdir -p $(BUILD_DIR)

$(BUILD_DIR)/cpu-scheduler: src/scheduler.c src/main.c include/scheduler.h | $(BUILD_DIR)
	$(CC) $(CFLAGS) -Iinclude src/scheduler.c src/main.c -o $@

$(BUILD_DIR)/test-scheduler: src/scheduler.c tests/test_scheduler.c include/scheduler.h | $(BUILD_DIR)
	$(CC) $(CFLAGS) -Iinclude src/scheduler.c tests/test_scheduler.c -o $@

test: $(BUILD_DIR)/test-scheduler
	./$(BUILD_DIR)/test-scheduler

clean:
	rm -rf $(BUILD_DIR)
